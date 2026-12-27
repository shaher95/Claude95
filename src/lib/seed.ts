import { nowIso, type Stmt } from "./db";

/** Deterministic PRNG so each workspace gets stable, plausible demo data. */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashStr(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Multi-row INSERT: values is an array of rows (equal length). */
function insertStmt(table: string, columns: string[], rows: unknown[][]): Stmt {
  const params: unknown[] = [];
  const tuples = rows.map((row) => {
    const placeholders = row.map((value) => {
      params.push(value);
      return `$${params.length}`;
    });
    return `(${placeholders.join(",")})`;
  });
  return {
    text: `INSERT INTO ${table} (${columns.join(",")}) VALUES ${tuples.join(",")}`,
    params,
  };
}

type CampaignSeed = {
  platform: "meta" | "tiktok" | "snapchat";
  name: string;
  status: "active" | "paused";
  budget: number; // dollars/day
  targetCpa: number; // dollars
  cvr: number; // conversions per click
  cpc: number; // dollars per click
  aov: number; // dollars per conversion (revenue)
};

const CAMPAIGNS: CampaignSeed[] = [
  { platform: "meta", name: "Prospecting-US · Advantage+", status: "active", budget: 850, targetCpa: 24, cvr: 0.055, cpc: 1.1, aov: 86 },
  { platform: "meta", name: "Reels-Broad · Creators", status: "active", budget: 620, targetCpa: 22, cvr: 0.06, cpc: 0.95, aov: 82 },
  { platform: "meta", name: "Retargeting-DPA 30d", status: "active", budget: 340, targetCpa: 14, cvr: 0.11, cpc: 0.8, aov: 95 },
  { platform: "tiktok", name: "UGC-Hooks-07 · Spark", status: "active", budget: 540, targetCpa: 25, cvr: 0.04, cpc: 0.75, aov: 74 },
  { platform: "tiktok", name: "TopView-Launch Week", status: "paused", budget: 400, targetCpa: 30, cvr: 0.03, cpc: 0.9, aov: 74 },
  { platform: "tiktok", name: "Search-Brand Terms", status: "active", budget: 180, targetCpa: 16, cvr: 0.09, cpc: 0.6, aov: 78 },
  { platform: "snapchat", name: "Spring-Drop · Story Ads", status: "active", budget: 260, targetCpa: 21, cvr: 0.045, cpc: 0.55, aov: 70 },
  { platform: "snapchat", name: "AR-Lens Launch", status: "paused", budget: 150, targetCpa: 28, cvr: 0.025, cpc: 0.5, aov: 70 },
];

const RULES = [
  { name: "Pause ad sets 25% over target CPA", platform: null, metric: "cpa", operator: ">", threshold: 1.25, window: 3, action: "pause", mode: "auto" },
  { name: "Shift budget to ROAS winners", platform: null, metric: "roas", operator: ">", threshold: 3, window: 1, action: "shift_budget", mode: "auto" },
  { name: "Rotate creatives on CTR decay", platform: "tiktok", metric: "ctr", operator: "<", threshold: 0.8, window: 5, action: "rotate_creative", mode: "suggest" },
  { name: "Scale winners +20%", platform: "meta", metric: "roas", operator: ">", threshold: 3.5, window: 7, action: "scale_budget", mode: "suggest" },
] as const;

const LOG_TEMPLATES = [
  { platform: "tiktok", kind: "pause", message: "Paused ad set “UGC-07” — CPA $31.40 ran 26% over the $25 target for 3 days" },
  { platform: "meta", kind: "budget", message: "Shifted $1,200/day from “Prospecting-US” to “Reels-Broad” (ROAS 4.1× vs 2.3×)" },
  { platform: "snapchat", kind: "mirror", message: "Mirrored winning campaign “Spring-Drop” from Meta to Snap Ads" },
  { platform: "meta", kind: "rotate", message: "Rotated creative variant B into “Reels-Broad” — variant A CTR fell 22% over 5 days" },
  { platform: "tiktok", kind: "scale", message: "Scaled “Search-Brand Terms” budget +20% — ROAS 4.6× above 3.5× threshold for 7 days" },
  { platform: "meta", kind: "suggest", message: "Suggestion: duplicate “Retargeting-DPA 30d” to cold lookalikes (projected CPA $17)" },
  { platform: "snapchat", kind: "budget", message: "Raised “Spring-Drop · Story Ads” bid cap 8% to hold delivery during weekend auction" },
  { platform: "tiktok", kind: "suggest", message: "Suggestion: boost organic post “office tour” as Spark Ad — engagement 3.2× account median" },
  { platform: "meta", kind: "pause", message: "Paused audience overlap: “Broad-US” excluded from “Retargeting-DPA 30d”" },
  { platform: "snapchat", kind: "rotate", message: "Refreshed AR Lens preview creative — frequency reached 4.2" },
  { platform: "meta", kind: "budget", message: "Rebalanced $640/day toward “Reels-Broad” after CPM dropped 11%" },
  { platform: "tiktok", kind: "scale", message: "Raised “UGC-Hooks-07” daily budget to $620 within guardrail ceiling" },
  { platform: "snapchat", kind: "suggest", message: "Suggestion: enable Collection Ads for “Spring-Drop” (catalog detected)" },
  { platform: "meta", kind: "rotate", message: "Queued 3 fresh statics from “April-Batch” into “Prospecting-US”" },
] as const;

/** Build the demo-data INSERT statements for a fresh workspace. */
export function buildSeedStatements(workspaceId: string): Stmt[] {
  const rand = mulberry32(hashStr(workspaceId));
  const stmts: Stmt[] = [];
  const createdAt = nowIso();

  stmts.push(
    insertStmt(
      "ad_connections",
      ["id", "workspace_id", "platform", "status", "connected_at"],
      ["meta", "tiktok", "snapchat"].map((platform) => [
        crypto.randomUUID(), workspaceId, platform, "demo", createdAt,
      ])
    )
  );

  const campaignRows: unknown[][] = [];
  const metricRows: unknown[][] = [];
  const DAYS = 30;
  const today = new Date();

  for (const c of CAMPAIGNS) {
    const id = crypto.randomUUID();
    campaignRows.push([
      id, workspaceId, c.platform, c.name, c.status,
      Math.round(c.budget * 100), Math.round(c.targetCpa * 100),
    ]);

    // Mild upward performance drift so the 7-day deltas read positive
    for (let d = DAYS - 1; d >= 0; d--) {
      const date = new Date(today);
      date.setDate(date.getDate() - d);
      const iso = date.toISOString().slice(0, 10);

      if (c.status === "paused" && d < 6) continue; // paused campaigns stop reporting

      const weekend = [0, 6].includes(date.getDay()) ? 0.85 : 1;
      const drift = 1 + ((DAYS - d) / DAYS) * 0.12;
      const spend = c.budget * weekend * (0.82 + rand() * 0.22);
      const cpc = c.cpc * (0.9 + rand() * 0.25);
      const clicks = Math.max(1, Math.round(spend / cpc));
      const impressions = Math.round(clicks * (28 + rand() * 30));
      const conversions = Math.max(0, Math.round(clicks * c.cvr * drift * (0.75 + rand() * 0.5)));
      const revenue = conversions * c.aov * (0.9 + rand() * 0.25);

      metricRows.push([
        id, iso, Math.round(spend * 100), impressions, clicks,
        conversions, Math.round(revenue * 100),
      ]);
    }
  }

  stmts.push(
    insertStmt(
      "campaigns",
      ["id", "workspace_id", "platform", "name", "status", "daily_budget_cents", "target_cpa_cents"],
      campaignRows
    ),
    insertStmt(
      "metrics_daily",
      ["campaign_id", "date", "spend_cents", "impressions", "clicks", "conversions", "revenue_cents"],
      metricRows
    )
  );

  stmts.push(
    insertStmt(
      "rules",
      ["id", "workspace_id", "name", "platform", "metric", "operator", "threshold", "window_days", "action", "mode", "enabled", "last_triggered_at", "created_at"],
      RULES.map((r, i) => {
        const triggered = new Date(today);
        triggered.setHours(triggered.getHours() - (3 + i * 9));
        return [
          crypto.randomUUID(), workspaceId, r.name, r.platform, r.metric, r.operator,
          r.threshold, r.window, r.action, r.mode, 1, triggered.toISOString(), createdAt,
        ];
      })
    ),
    insertStmt(
      "automation_log",
      ["id", "workspace_id", "platform", "kind", "message", "created_at"],
      LOG_TEMPLATES.map((entry, i) => {
        const at = new Date(today);
        at.setMinutes(at.getMinutes() - Math.round(8 + i * (170 + rand() * 160)));
        return [crypto.randomUUID(), workspaceId, entry.platform, entry.kind, entry.message, at.toISOString()];
      })
    )
  );

  return stmts;
}
