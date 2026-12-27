import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import os from "node:os";
import path from "node:path";

/**
 * Where the SQLite file and auth secret live. On serverless hosts the
 * project directory is read-only, so fall back to the OS temp dir there
 * (ephemeral: fine for the demo, swapped for Postgres in production).
 */
export function dataDir(): string {
  if (process.env.ADORBIT_DATA_DIR) return process.env.ADORBIT_DATA_DIR;
  if (process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME) {
    return path.join(os.tmpdir(), "adorbit-data");
  }
  return path.join(process.cwd(), ".data");
}

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS workspaces (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  plan TEXT NOT NULL DEFAULT 'growth-trial',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS workspace_members (
  workspace_id TEXT NOT NULL REFERENCES workspaces(id),
  user_id TEXT NOT NULL REFERENCES users(id),
  role TEXT NOT NULL DEFAULT 'owner',
  PRIMARY KEY (workspace_id, user_id)
);

CREATE TABLE IF NOT EXISTS ad_connections (
  id TEXT PRIMARY KEY,
  workspace_id TEXT NOT NULL REFERENCES workspaces(id),
  platform TEXT NOT NULL CHECK (platform IN ('meta','tiktok','snapchat')),
  status TEXT NOT NULL DEFAULT 'demo',
  connected_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS campaigns (
  id TEXT PRIMARY KEY,
  workspace_id TEXT NOT NULL REFERENCES workspaces(id),
  platform TEXT NOT NULL CHECK (platform IN ('meta','tiktok','snapchat')),
  name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active',
  objective TEXT NOT NULL DEFAULT 'conversions',
  daily_budget_cents INTEGER NOT NULL,
  target_cpa_cents INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS metrics_daily (
  campaign_id TEXT NOT NULL REFERENCES campaigns(id),
  date TEXT NOT NULL,
  spend_cents INTEGER NOT NULL,
  impressions INTEGER NOT NULL,
  clicks INTEGER NOT NULL,
  conversions INTEGER NOT NULL,
  revenue_cents INTEGER NOT NULL,
  PRIMARY KEY (campaign_id, date)
);
CREATE INDEX IF NOT EXISTS idx_metrics_date ON metrics_daily(date);

CREATE TABLE IF NOT EXISTS rules (
  id TEXT PRIMARY KEY,
  workspace_id TEXT NOT NULL REFERENCES workspaces(id),
  name TEXT NOT NULL,
  platform TEXT,
  metric TEXT NOT NULL,
  operator TEXT NOT NULL,
  threshold REAL NOT NULL,
  window_days INTEGER NOT NULL DEFAULT 3,
  action TEXT NOT NULL,
  mode TEXT NOT NULL DEFAULT 'suggest',
  enabled INTEGER NOT NULL DEFAULT 1,
  last_triggered_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS automation_log (
  id TEXT PRIMARY KEY,
  workspace_id TEXT NOT NULL REFERENCES workspaces(id),
  platform TEXT NOT NULL,
  kind TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_log_ws ON automation_log(workspace_id, created_at DESC);
`;

function open(): DatabaseSync {
  const dir = dataDir();
  mkdirSync(dir, { recursive: true });
  const db = new DatabaseSync(path.join(dir, "adorbit.db"));
  db.exec("PRAGMA journal_mode = WAL");
  db.exec("PRAGMA foreign_keys = ON");
  db.exec(SCHEMA);
  return db;
}

// Survive dev-server module reloads with a single connection
const globalForDb = globalThis as unknown as { __adorbitDb?: DatabaseSync };

export function getDb(): DatabaseSync {
  globalForDb.__adorbitDb ??= open();
  return globalForDb.__adorbitDb;
}
