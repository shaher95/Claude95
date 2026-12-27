import { getDb } from "./db";

export type Kpis = {
  spend: number;
  conversions: number;
  cpa: number | null;
  roas: number | null;
  spendDelta: number | null;
  conversionsDelta: number | null;
  cpaDelta: number | null;
  roasDelta: number | null;
};

type Totals = { spend: number; conversions: number; revenue: number };

function totals(workspaceId: string, fromDaysAgo: number, toDaysAgo: number): Totals {
  const row = getDb()
    .prepare(
      `SELECT COALESCE(SUM(m.spend_cents),0)/100.0 AS spend,
              COALESCE(SUM(m.conversions),0) AS conversions,
              COALESCE(SUM(m.revenue_cents),0)/100.0 AS revenue
         FROM metrics_daily m
         JOIN campaigns c ON c.id = m.campaign_id
        WHERE c.workspace_id = ?
          AND m.date >= date('now', ?)
          AND m.date < date('now', ?)`
    )
    .get(workspaceId, `-${fromDaysAgo} days`, `-${toDaysAgo} days`) as Totals;
  return row;
}

function pctDelta(now: number, prev: number): number | null {
  if (!prev) return null;
  return ((now - prev) / prev) * 100;
}

export function getKpis(workspaceId: string): Kpis {
  const cur = totals(workspaceId, 7, 0);
  const prev = totals(workspaceId, 14, 7);
  const cpa = cur.conversions ? cur.spend / cur.conversions : null;
  const prevCpa = prev.conversions ? prev.spend / prev.conversions : null;
  const roas = cur.spend ? cur.revenue / cur.spend : null;
  const prevRoas = prev.spend ? prev.revenue / prev.spend : null;
  return {
    spend: cur.spend,
    conversions: cur.conversions,
    cpa,
    roas,
    spendDelta: pctDelta(cur.spend, prev.spend),
    conversionsDelta: pctDelta(cur.conversions, prev.conversions),
    cpaDelta: cpa !== null && prevCpa !== null ? pctDelta(cpa, prevCpa) : null,
    roasDelta: roas !== null && prevRoas !== null ? pctDelta(roas, prevRoas) : null,
  };
}

export type TrendPoint = { date: string; spend: number; conversions: number };

export function getTrend(workspaceId: string, days = 30): TrendPoint[] {
  return getDb()
    .prepare(
      `SELECT m.date AS date,
              SUM(m.spend_cents)/100.0 AS spend,
              SUM(m.conversions) AS conversions
         FROM metrics_daily m
         JOIN campaigns c ON c.id = m.campaign_id
        WHERE c.workspace_id = ? AND m.date >= date('now', ?)
        GROUP BY m.date ORDER BY m.date`
    )
    .all(workspaceId, `-${days} days`) as TrendPoint[];
}

export type PlatformSplit = { platform: string; spend: number; share: number };

export function getPlatformSplit(workspaceId: string, days = 30): PlatformSplit[] {
  const rows = getDb()
    .prepare(
      `SELECT c.platform AS platform, SUM(m.spend_cents)/100.0 AS spend
         FROM metrics_daily m
         JOIN campaigns c ON c.id = m.campaign_id
        WHERE c.workspace_id = ? AND m.date >= date('now', ?)
        GROUP BY c.platform ORDER BY spend DESC`
    )
    .all(workspaceId, `-${days} days`) as { platform: string; spend: number }[];
  const total = rows.reduce((sum, r) => sum + r.spend, 0) || 1;
  return rows.map((r) => ({ ...r, share: (r.spend / total) * 100 }));
}

export type CampaignRow = {
  id: string;
  platform: "meta" | "tiktok" | "snapchat";
  name: string;
  status: string;
  dailyBudget: number;
  targetCpa: number;
  spend: number;
  conversions: number;
  cpa: number | null;
  roas: number | null;
};

export function getCampaigns(workspaceId: string, days = 30): CampaignRow[] {
  const rows = getDb()
    .prepare(
      `SELECT c.id, c.platform, c.name, c.status,
              c.daily_budget_cents/100.0 AS dailyBudget,
              c.target_cpa_cents/100.0 AS targetCpa,
              COALESCE(SUM(m.spend_cents),0)/100.0 AS spend,
              COALESCE(SUM(m.conversions),0) AS conversions,
              COALESCE(SUM(m.revenue_cents),0)/100.0 AS revenue
         FROM campaigns c
         LEFT JOIN metrics_daily m
           ON m.campaign_id = c.id AND m.date >= date('now', ?)
        WHERE c.workspace_id = ?
        GROUP BY c.id
        ORDER BY spend DESC`
    )
    .all(`-${days} days`, workspaceId) as (Omit<CampaignRow, "cpa" | "roas"> & { revenue: number })[];
  return rows.map((r) => ({
    ...r,
    cpa: r.conversions ? r.spend / r.conversions : null,
    roas: r.spend ? r.revenue / r.spend : null,
  }));
}

export type Rule = {
  id: string;
  name: string;
  platform: string | null;
  metric: string;
  operator: string;
  threshold: number;
  windowDays: number;
  action: string;
  mode: string;
  enabled: number;
  lastTriggeredAt: string | null;
};

export function getRules(workspaceId: string): Rule[] {
  return getDb()
    .prepare(
      `SELECT id, name, platform, metric, operator, threshold,
              window_days AS windowDays, action, mode, enabled,
              last_triggered_at AS lastTriggeredAt
         FROM rules WHERE workspace_id = ? ORDER BY created_at`
    )
    .all(workspaceId) as Rule[];
}

export type LogEntry = {
  id: string;
  platform: "meta" | "tiktok" | "snapchat";
  kind: string;
  message: string;
  createdAt: string;
};

export function getLog(workspaceId: string, limit = 10): LogEntry[] {
  return getDb()
    .prepare(
      `SELECT id, platform, kind, message, created_at AS createdAt
         FROM automation_log WHERE workspace_id = ?
        ORDER BY created_at DESC LIMIT ?`
    )
    .all(workspaceId, limit) as LogEntry[];
}

export function getConnections(workspaceId: string) {
  return getDb()
    .prepare(
      `SELECT platform, status, connected_at AS connectedAt
         FROM ad_connections WHERE workspace_id = ? ORDER BY platform`
    )
    .all(workspaceId) as { platform: "meta" | "tiktok" | "snapchat"; status: string; connectedAt: string }[];
}
