import { dateDaysAgo, q, qOne } from "./db";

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

async function totals(workspaceId: string, fromDaysAgo: number, toDaysAgo: number): Promise<Totals> {
  const row = await qOne<Totals>(
    `SELECT (COALESCE(SUM(m.spend_cents),0)/100.0)::float8 AS spend,
            COALESCE(SUM(m.conversions),0)::int AS conversions,
            (COALESCE(SUM(m.revenue_cents),0)/100.0)::float8 AS revenue
       FROM metrics_daily m
       JOIN campaigns c ON c.id = m.campaign_id
      WHERE c.workspace_id = $1 AND m.date >= $2 AND m.date < $3`,
    [workspaceId, dateDaysAgo(fromDaysAgo), dateDaysAgo(toDaysAgo)]
  );
  return row ?? { spend: 0, conversions: 0, revenue: 0 };
}

function pctDelta(now: number, prev: number): number | null {
  if (!prev) return null;
  return ((now - prev) / prev) * 100;
}

export async function getKpis(workspaceId: string): Promise<Kpis> {
  const [cur, prev] = await Promise.all([
    totals(workspaceId, 7, 0),
    totals(workspaceId, 14, 7),
  ]);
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

export type TrendPoint = { date: string; spend: number; conversions: number; revenue: number };

export async function getTrend(workspaceId: string, days = 30): Promise<TrendPoint[]> {
  return q<TrendPoint>(
    `SELECT m.date AS date,
            (SUM(m.spend_cents)/100.0)::float8 AS spend,
            SUM(m.conversions)::int AS conversions,
            (SUM(m.revenue_cents)/100.0)::float8 AS revenue
       FROM metrics_daily m
       JOIN campaigns c ON c.id = m.campaign_id
      WHERE c.workspace_id = $1 AND m.date >= $2
      GROUP BY m.date ORDER BY m.date`,
    [workspaceId, dateDaysAgo(days)]
  );
}

export type PlatformSplit = { platform: string; spend: number; share: number };

export async function getPlatformSplit(workspaceId: string, days = 30): Promise<PlatformSplit[]> {
  const rows = await q<{ platform: string; spend: number }>(
    `SELECT c.platform AS platform, (SUM(m.spend_cents)/100.0)::float8 AS spend
       FROM metrics_daily m
       JOIN campaigns c ON c.id = m.campaign_id
      WHERE c.workspace_id = $1 AND m.date >= $2
      GROUP BY c.platform ORDER BY spend DESC`,
    [workspaceId, dateDaysAgo(days)]
  );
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

export async function getCampaigns(workspaceId: string, days = 30): Promise<CampaignRow[]> {
  const rows = await q<Omit<CampaignRow, "cpa" | "roas"> & { revenue: number }>(
    `SELECT c.id, c.platform, c.name, c.status,
            (c.daily_budget_cents/100.0)::float8 AS "dailyBudget",
            (c.target_cpa_cents/100.0)::float8 AS "targetCpa",
            (COALESCE(SUM(m.spend_cents),0)/100.0)::float8 AS spend,
            COALESCE(SUM(m.conversions),0)::int AS conversions,
            (COALESCE(SUM(m.revenue_cents),0)/100.0)::float8 AS revenue
       FROM campaigns c
       LEFT JOIN metrics_daily m
         ON m.campaign_id = c.id AND m.date >= $1
      WHERE c.workspace_id = $2
      GROUP BY c.id
      ORDER BY spend DESC`,
    [dateDaysAgo(days), workspaceId]
  );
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

export async function getRules(workspaceId: string): Promise<Rule[]> {
  return q<Rule>(
    `SELECT id, name, platform, metric, operator, threshold,
            window_days AS "windowDays", action, mode, enabled,
            last_triggered_at AS "lastTriggeredAt"
       FROM rules WHERE workspace_id = $1 ORDER BY created_at`,
    [workspaceId]
  );
}

export type LogEntry = {
  id: string;
  platform: "meta" | "tiktok" | "snapchat";
  kind: string;
  message: string;
  createdAt: string;
};

export async function getLog(workspaceId: string, limit = 10): Promise<LogEntry[]> {
  return q<LogEntry>(
    `SELECT id, platform, kind, message, created_at AS "createdAt"
       FROM automation_log WHERE workspace_id = $1
      ORDER BY created_at DESC LIMIT $2`,
    [workspaceId, limit]
  );
}

export type Connection = {
  platform: "meta" | "tiktok" | "snapchat";
  status: string;
  connectedAt: string;
};

export async function getConnections(workspaceId: string): Promise<Connection[]> {
  return q<Connection>(
    `SELECT platform, status, connected_at AS "connectedAt"
       FROM ad_connections WHERE workspace_id = $1 ORDER BY platform`,
    [workspaceId]
  );
}
