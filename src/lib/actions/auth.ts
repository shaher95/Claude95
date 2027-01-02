"use server";

import { redirect } from "next/navigation";
import { nowIso, qOne, runBatch, type Stmt } from "@/lib/db";
import {
  clearSessionCookie,
  getSessionUser,
  hashPassword,
  setSessionCookie,
  verifyPassword,
} from "@/lib/auth";
import { buildSeedStatements } from "@/lib/seed";
import { researchSeedStatements } from "@/lib/research";

/**
 * `values` echoes back what was typed (never the password). React resets a form
 * to its default values after an action runs, so without this a failed attempt
 * wipes every field and the user retypes them all, which is painful on a phone.
 */
export type AuthState = { error: string; values?: Record<string, string> } | null;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function signup(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const company = String(formData.get("company") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  const fail = (error: string): AuthState => ({
    error,
    values: { name, company, email: String(formData.get("email") ?? "").trim() },
  });

  if (!name) return fail("Please enter your name.");
  if (!EMAIL_RE.test(email)) return fail("Please enter a valid work email.");
  if (password.length < 8) return fail("Password must be at least 8 characters.");

  const existing = await qOne("SELECT id FROM users WHERE email = $1", [email]);
  if (existing) return fail("An account with this email already exists. Try logging in.");

  const userId = crypto.randomUUID();
  const workspaceId = crypto.randomUUID();
  const workspaceName = company || `${name.split(" ")[0]}'s workspace`;
  const createdAt = nowIso();

  const stmts: Stmt[] = [
    {
      text: "INSERT INTO users (id, email, name, password_hash, created_at) VALUES ($1, $2, $3, $4, $5)",
      params: [userId, email, name, hashPassword(password), createdAt],
    },
    {
      text: "INSERT INTO workspaces (id, name, plan, created_at) VALUES ($1, $2, 'growth-trial', $3)",
      params: [workspaceId, workspaceName, createdAt],
    },
    {
      text: "INSERT INTO workspace_members (workspace_id, user_id, role) VALUES ($1, $2, 'owner')",
      params: [workspaceId, userId],
    },
    ...buildSeedStatements(workspaceId),
    ...researchSeedStatements(workspaceId),
  ];

  try {
    await runBatch(stmts);
  } catch (err) {
    console.error("signup failed:", err);
    return fail("Could not create the account. If you already signed up, try logging in.");
  }

  await setSessionCookie(userId);
  redirect("/dashboard");
}

export async function login(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  const user = await qOne<{ id: string; passwordHash: string }>(
    `SELECT id, password_hash AS "passwordHash" FROM users WHERE email = $1`,
    [email]
  );

  if (!user || !verifyPassword(password, user.passwordHash)) {
    return {
      error: "Incorrect email or password.",
      values: { email: String(formData.get("email") ?? "").trim() },
    };
  }

  await setSessionCookie(user.id);
  redirect("/dashboard");
}

export async function logout() {
  await clearSessionCookie();
  redirect("/login");
}

export async function redirectIfAuthenticated() {
  const user = await getSessionUser();
  if (user) redirect("/dashboard");
}
