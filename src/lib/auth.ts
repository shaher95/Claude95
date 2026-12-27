import "server-only";
import crypto from "node:crypto";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { dataDir, getDb } from "./db";

export const SESSION_COOKIE = "adorbit_session";
const SESSION_DAYS = 30;

function secret(): Buffer {
  if (process.env.AUTH_SECRET) return Buffer.from(process.env.AUTH_SECRET, "utf8");
  // Dev/self-host fallback: persist a random secret next to the database so
  // sessions survive restarts without requiring configuration. On serverless,
  // set AUTH_SECRET so sessions stay valid across instances.
  const dir = dataDir();
  const file = path.join(dir, "auth-secret");
  try {
    return readFileSync(file);
  } catch {
    mkdirSync(dir, { recursive: true });
    const s = crypto.randomBytes(32);
    writeFileSync(file, s, { mode: 0o600 });
    return s;
  }
}

function b64url(buf: Buffer): string {
  return buf.toString("base64url");
}

function sign(payload: string): string {
  return b64url(crypto.createHmac("sha256", secret()).update(payload).digest());
}

export function createSessionToken(userId: string): string {
  const payload = b64url(
    Buffer.from(JSON.stringify({ uid: userId, exp: Date.now() + SESSION_DAYS * 86400_000 }))
  );
  return `${payload}.${sign(payload)}`;
}

export function verifySessionToken(token: string | undefined): string | null {
  if (!token) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  const expected = sign(payload);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (typeof data.uid !== "string" || typeof data.exp !== "number") return null;
    if (data.exp < Date.now()) return null;
    return data.uid;
  } catch {
    return null;
  }
}

export async function setSessionCookie(userId: string) {
  const store = await cookies();
  store.set(SESSION_COOKIE, createSessionToken(userId), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: SESSION_DAYS * 86400,
    path: "/",
  });
}

export async function clearSessionCookie() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  workspaceId: string;
  workspaceName: string;
  plan: string;
  workspaceCreatedAt: string;
};

export async function getSessionUser(): Promise<SessionUser | null> {
  const store = await cookies();
  const userId = verifySessionToken(store.get(SESSION_COOKIE)?.value);
  if (!userId) return null;
  const row = getDb()
    .prepare(
      `SELECT u.id, u.email, u.name,
              w.id AS workspaceId, w.name AS workspaceName, w.plan,
              w.created_at AS workspaceCreatedAt
         FROM users u
         JOIN workspace_members m ON m.user_id = u.id
         JOIN workspaces w ON w.id = m.workspace_id
        WHERE u.id = ?`
    )
    .get(userId) as SessionUser | undefined;
  return row ?? null;
}

export function hashPassword(password: string): string {
  return bcrypt.hashSync(password, 10);
}

export function verifyPassword(password: string, hash: string): boolean {
  return bcrypt.compareSync(password, hash);
}
