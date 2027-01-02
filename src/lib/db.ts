import { mkdirSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { neon } from "@neondatabase/serverless";

/**
 * Data layer: Postgres everywhere.
 * - Production (DATABASE_URL set): Neon serverless Postgres over HTTP.
 * - Local dev / tests (no DATABASE_URL): PGlite, a real in-process Postgres,
 *   persisted under the data dir — so both environments run identical SQL.
 */

export type Row = Record<string, unknown>;
export type Stmt = { text: string; params?: unknown[] };

/** Where local data lives (PGlite files, generated auth secret). */
export function dataDir(): string {
  if (process.env.ADORBIT_DATA_DIR) return process.env.ADORBIT_DATA_DIR;
  if (process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME) {
    return path.join(os.tmpdir(), "adorbit-data");
  }
  return path.join(process.cwd(), ".data");
}

const SCHEMA: string[] = [
  `CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS workspaces (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    plan TEXT NOT NULL DEFAULT 'growth-trial',
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS workspace_members (
    workspace_id TEXT NOT NULL REFERENCES workspaces(id),
    user_id TEXT NOT NULL REFERENCES users(id),
    role TEXT NOT NULL DEFAULT 'owner',
    PRIMARY KEY (workspace_id, user_id)
  )`,
  `CREATE TABLE IF NOT EXISTS ad_connections (
    id TEXT PRIMARY KEY,
    workspace_id TEXT NOT NULL REFERENCES workspaces(id),
    platform TEXT NOT NULL CHECK (platform IN ('meta','tiktok','snapchat')),
    status TEXT NOT NULL DEFAULT 'demo',
    connected_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS campaigns (
    id TEXT PRIMARY KEY,
    workspace_id TEXT NOT NULL REFERENCES workspaces(id),
    platform TEXT NOT NULL CHECK (platform IN ('meta','tiktok','snapchat')),
    name TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'active',
    objective TEXT NOT NULL DEFAULT 'conversions',
    daily_budget_cents INTEGER NOT NULL,
    target_cpa_cents INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS metrics_daily (
    campaign_id TEXT NOT NULL REFERENCES campaigns(id),
    date TEXT NOT NULL,
    spend_cents INTEGER NOT NULL,
    impressions INTEGER NOT NULL,
    clicks INTEGER NOT NULL,
    conversions INTEGER NOT NULL,
    revenue_cents INTEGER NOT NULL,
    PRIMARY KEY (campaign_id, date)
  )`,
  `CREATE INDEX IF NOT EXISTS idx_metrics_date ON metrics_daily(date)`,
  `CREATE TABLE IF NOT EXISTS rules (
    id TEXT PRIMARY KEY,
    workspace_id TEXT NOT NULL REFERENCES workspaces(id),
    name TEXT NOT NULL,
    platform TEXT,
    metric TEXT NOT NULL,
    operator TEXT NOT NULL,
    threshold DOUBLE PRECISION NOT NULL,
    window_days INTEGER NOT NULL DEFAULT 3,
    action TEXT NOT NULL,
    mode TEXT NOT NULL DEFAULT 'suggest',
    enabled INTEGER NOT NULL DEFAULT 1,
    last_triggered_at TEXT,
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS automation_log (
    id TEXT PRIMARY KEY,
    workspace_id TEXT NOT NULL REFERENCES workspaces(id),
    platform TEXT NOT NULL,
    kind TEXT NOT NULL,
    message TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_log_ws ON automation_log(workspace_id, created_at DESC)`,

  // ---- Market research ----
  // One row per workspace once its sample data exists, so a workspace that has
  // removed every competitor is never re-seeded.
  `CREATE TABLE IF NOT EXISTS research_state (
    workspace_id TEXT PRIMARY KEY REFERENCES workspaces(id),
    seeded_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS research_competitors (
    id TEXT PRIMARY KEY,
    workspace_id TEXT NOT NULL REFERENCES workspaces(id),
    name TEXT NOT NULL,
    domain TEXT NOT NULL,
    category TEXT NOT NULL,
    is_sample INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_rcomp_ws ON research_competitors(workspace_id, created_at)`,
  `CREATE TABLE IF NOT EXISTS research_products (
    id TEXT PRIMARY KEY,
    workspace_id TEXT NOT NULL REFERENCES workspaces(id),
    name TEXT NOT NULL,
    sku TEXT NOT NULL,
    price_cents INTEGER NOT NULL,
    tracked INTEGER NOT NULL DEFAULT 0,
    position INTEGER NOT NULL DEFAULT 0
  )`,
  `CREATE INDEX IF NOT EXISTS idx_rprod_ws ON research_products(workspace_id, position)`,
  `CREATE TABLE IF NOT EXISTS research_prices (
    competitor_id TEXT NOT NULL REFERENCES research_competitors(id) ON DELETE CASCADE,
    product_id TEXT NOT NULL REFERENCES research_products(id) ON DELETE CASCADE,
    price_cents INTEGER NOT NULL,
    updated_at TEXT NOT NULL,
    PRIMARY KEY (competitor_id, product_id)
  )`,
  `CREATE TABLE IF NOT EXISTS research_alerts (
    id TEXT PRIMARY KEY,
    workspace_id TEXT NOT NULL REFERENCES workspaces(id),
    competitor_id TEXT NOT NULL REFERENCES research_competitors(id) ON DELETE CASCADE,
    product_id TEXT NOT NULL REFERENCES research_products(id) ON DELETE CASCADE,
    kind TEXT NOT NULL CHECK (kind IN ('price_drop','promotion','price_increase')),
    severity TEXT NOT NULL CHECK (severity IN ('high','low')),
    previous_cents INTEGER NOT NULL,
    new_cents INTEGER NOT NULL,
    impact TEXT,
    detected_at TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','resolved')),
    response TEXT CHECK (response IN ('match','bundle','premium','none')),
    resolved_at TEXT
  )`,
  `CREATE INDEX IF NOT EXISTS idx_ralert_ws ON research_alerts(workspace_id, detected_at DESC)`,
];

interface Backend {
  query(text: string, params: unknown[]): Promise<Row[]>;
  /** Run statements atomically (single transaction). */
  batch(stmts: Stmt[]): Promise<void>;
}

function neonBackend(url: string): Backend {
  const sql = neon(url);
  return {
    async query(text, params) {
      return (await sql.query(text, params)) as Row[];
    },
    async batch(stmts) {
      // Queries passed to transaction() must be unawaited promises from
      // the same client; Neon sends them as one atomic batch.
      await sql.transaction(stmts.map((s) => sql.query(s.text, s.params ?? [])));
    },
  };
}

async function pgliteBackend(): Promise<Backend> {
  const { PGlite } = await import("@electric-sql/pglite");
  const dir = path.join(dataDir(), "pg");
  mkdirSync(dir, { recursive: true });
  const db = new PGlite(dir);
  return {
    async query(text, params) {
      return (await db.query(text, params)).rows as Row[];
    },
    async batch(stmts) {
      await db.transaction(async (tx) => {
        for (const s of stmts) await tx.query(s.text, s.params ?? []);
      });
    },
  };
}

async function init(): Promise<Backend> {
  const url = process.env.DATABASE_URL ?? process.env.POSTGRES_URL;
  const backend = url ? neonBackend(url) : await pgliteBackend();
  await backend.batch(SCHEMA.map((text) => ({ text })));
  return backend;
}

// One connection + schema check per process (survives dev-server reloads).
const g = globalThis as unknown as { __adorbitPg?: Promise<Backend> };

function getBackend(): Promise<Backend> {
  g.__adorbitPg ??= init().catch((err) => {
    g.__adorbitPg = undefined; // allow retry after a transient failure
    throw err;
  });
  return g.__adorbitPg;
}

export async function q<T = Row>(text: string, params: unknown[] = []): Promise<T[]> {
  return (await (await getBackend()).query(text, params)) as T[];
}

export async function qOne<T = Row>(text: string, params: unknown[] = []): Promise<T | undefined> {
  return (await q<T>(text, params))[0];
}

export async function runBatch(stmts: Stmt[]): Promise<void> {
  await (await getBackend()).batch(stmts);
}

export function nowIso(): string {
  return new Date().toISOString();
}

/** UTC calendar date (YYYY-MM-DD) n days ago — used for date-range bounds. */
export function dateDaysAgo(n: number): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - n);
  return d.toISOString().slice(0, 10);
}
