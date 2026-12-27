"use server";

import { redirect } from "next/navigation";
import { getDb } from "@/lib/db";
import {
  clearSessionCookie,
  getSessionUser,
  hashPassword,
  setSessionCookie,
  verifyPassword,
} from "@/lib/auth";
import { seedWorkspace } from "@/lib/seed";

export type AuthState = { error: string } | null;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function signup(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const company = String(formData.get("company") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!name) return { error: "Please enter your name." };
  if (!EMAIL_RE.test(email)) return { error: "Please enter a valid work email." };
  if (password.length < 8) return { error: "Password must be at least 8 characters." };

  const db = getDb();
  const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(email);
  if (existing) return { error: "An account with this email already exists. Try logging in." };

  const userId = crypto.randomUUID();
  const workspaceId = crypto.randomUUID();
  const workspaceName = company || `${name.split(" ")[0]}'s workspace`;

  db.exec("BEGIN");
  try {
    db.prepare("INSERT INTO users (id, email, name, password_hash) VALUES (?, ?, ?, ?)").run(
      userId, email, name, hashPassword(password)
    );
    db.prepare("INSERT INTO workspaces (id, name) VALUES (?, ?)").run(workspaceId, workspaceName);
    db.prepare(
      "INSERT INTO workspace_members (workspace_id, user_id, role) VALUES (?, ?, 'owner')"
    ).run(workspaceId, userId);
    seedWorkspace(workspaceId);
    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }

  await setSessionCookie(userId);
  redirect("/dashboard");
}

export async function login(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  const user = getDb()
    .prepare("SELECT id, password_hash AS passwordHash FROM users WHERE email = ?")
    .get(email) as { id: string; passwordHash: string } | undefined;

  if (!user || !verifyPassword(password, user.passwordHash)) {
    return { error: "Incorrect email or password." };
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
