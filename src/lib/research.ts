import "server-only";
import { nowIso, q, qOne, runBatch, type Stmt } from "./db";
import type { Alert, Competitor, Price, Product, ResearchData } from "./research-model";

/**
 * Market research data access.
 *
 * Every workspace starts with the same sample set (three competitors, five
 * products, their prices and three alerts) so the workflow can be tried before
 * any live price source exists. Sample rows use ids derived from the workspace
 * id, which makes seeding idempotent: running it twice, or at the same moment
 * from two requests, can never create duplicates.
 */

const SAMPLE_COMPETITORS = [
  { key: "a", name: "Competitor A", domain: "competitor-a.com" },
  { key: "b", name: "Competitor B", domain: "competitor-b.com" },
  { key: "c", name: "Competitor C", domain: "competitor-c.com" },
] as const;

type CompetitorKey = (typeof SAMPLE_COMPETITORS)[number]["key"];

const SAMPLE_PRODUCTS: {
  key: string;
  name: string;
  sku: string;
  price: number; // cents
  tracked: boolean;
  prices: Record<CompetitorKey, number>; // cents
}[] = [
  { key: "wh", name: "Wireless Headphones - Pro Model", sku: "WH-PRO-001", price: 8499, tracked: true, prices: { a: 7649, b: 9299, c: 8999 } },
  { key: "sw", name: "Smart Watch Series 5", sku: "SW-S5-002", price: 27999, tracked: true, prices: { a: 29999, b: 23999, c: 28999 } },
  { key: "bs", name: "Bluetooth Speaker - Portable", sku: "BS-PORT-003", price: 8999, tracked: true, prices: { a: 8499, b: 9499, c: 9999 } },
  { key: "ft", name: "Fitness Tracker Band", sku: "FT-BAND-004", price: 4999, tracked: false, prices: { a: 5499, b: 5249, c: 5999 } },
  { key: "we", name: "Wireless Earbuds - Sport", sku: "WE-SPORT-005", price: 5999, tracked: false, prices: { a: 5799, b: 6499, c: 6299 } },
];

const SAMPLE_ALERTS: {
  key: string;
  competitor: CompetitorKey;
  product: string;
  kind: Alert["kind"];
  severity: Alert["severity"];
  previous: number; // cents
  next: number; // cents — always the competitor's current sample price
  hoursAgo: number;
  impact: string;
}[] = [
  { key: "1", competitor: "a", product: "wh", kind: "price_drop", severity: "high", previous: 8999, next: 7649, hoursAgo: 2, impact: "Protect $4,200/week in revenue" },
  { key: "2", competitor: "b", product: "sw", kind: "promotion", severity: "high", previous: 29999, next: 23999, hoursAgo: 5, impact: "Improve margin by 8–12%" },
  { key: "3", competitor: "c", product: "bs", kind: "price_increase", severity: "low", previous: 7999, next: 9999, hoursAgo: 26, impact: "Potential +15% margin" },
];

const competitorId = (workspaceId: string, key: string) => `rc_${workspaceId}_${key}`;
const productId = (workspaceId: string, key: string) => `rp_${workspaceId}_${key}`;
const alertId = (workspaceId: string, key: string) => `ra_${workspaceId}_${key}`;

function insertIgnore(table: string, columns: string[], rows: unknown[][], conflict: string): Stmt {
  const params: unknown[] = [];
  const tuples = rows.map((row) => {
    const placeholders = row.map((value) => {
      params.push(value);
      return `$${params.length}`;
    });
    return `(${placeholders.join(",")})`;
  });
  return {
    text: `INSERT INTO ${table} (${columns.join(",")}) VALUES ${tuples.join(",")} ON CONFLICT (${conflict}) DO NOTHING`,
    params,
  };
}

/**
 * Statements that put the sample set in place for a workspace. Anything that
 * already exists is left exactly as it is, so this is also how removed sample
 * competitors are restored.
 */
export function researchSeedStatements(workspaceId: string): Stmt[] {
  const now = new Date();
  const createdAt = now.toISOString();

  return [
    insertIgnore(
      "research_competitors",
      ["id", "workspace_id", "name", "domain", "category", "is_sample", "created_at"],
      SAMPLE_COMPETITORS.map((c) => [competitorId(workspaceId, c.key), workspaceId, c.name, c.domain, "Electronics", 1, createdAt]),
      "id"
    ),
    insertIgnore(
      "research_products",
      ["id", "workspace_id", "name", "sku", "price_cents", "tracked", "position"],
      SAMPLE_PRODUCTS.map((p, i) => [productId(workspaceId, p.key), workspaceId, p.name, p.sku, p.price, p.tracked ? 1 : 0, i]),
      "id"
    ),
    insertIgnore(
      "research_prices",
      ["competitor_id", "product_id", "price_cents", "updated_at"],
      SAMPLE_PRODUCTS.flatMap((p) =>
        SAMPLE_COMPETITORS.map((c) => [competitorId(workspaceId, c.key), productId(workspaceId, p.key), p.prices[c.key], createdAt])
      ),
      "competitor_id, product_id"
    ),
    insertIgnore(
      "research_alerts",
      ["id", "workspace_id", "competitor_id", "product_id", "kind", "severity", "previous_cents", "new_cents", "impact", "detected_at", "status"],
      SAMPLE_ALERTS.map((a) => {
        const detected = new Date(now.getTime() - a.hoursAgo * 3600_000);
        return [
          alertId(workspaceId, a.key), workspaceId, competitorId(workspaceId, a.competitor), productId(workspaceId, a.product),
          a.kind, a.severity, a.previous, a.next, a.impact, detected.toISOString(), "open",
        ];
      }),
      "id"
    ),
    {
      text: `INSERT INTO research_state (workspace_id, seeded_at) VALUES ($1, $2) ON CONFLICT (workspace_id) DO NOTHING`,
      params: [workspaceId, createdAt],
    },
  ];
}

/** Workspaces created before market research existed get their sample set on first visit. */
async function ensureSeeded(workspaceId: string): Promise<void> {
  const seeded = await qOne(`SELECT 1 AS ok FROM research_state WHERE workspace_id = $1`, [workspaceId]);
  if (!seeded) await runBatch(researchSeedStatements(workspaceId));
}

export async function restoreSampleSet(workspaceId: string): Promise<void> {
  await runBatch(researchSeedStatements(workspaceId));
}

export const SAMPLE_COMPETITOR_COUNT = SAMPLE_COMPETITORS.length;

export async function loadResearch(workspaceId: string): Promise<ResearchData> {
  await ensureSeeded(workspaceId);
  const [competitors, products, prices, alerts] = await Promise.all([
    q<Competitor>(
      `SELECT id, name, domain, category,
              (is_sample = 1) AS "isSample",
              created_at AS "createdAt"
         FROM research_competitors
        WHERE workspace_id = $1
        ORDER BY is_sample DESC, CASE WHEN is_sample = 1 THEN name END, created_at, name`,
      [workspaceId]
    ),
    q<Product>(
      `SELECT id, name, sku,
              price_cents AS "priceCents",
              (tracked = 1) AS tracked
         FROM research_products
        WHERE workspace_id = $1
        ORDER BY position, name`,
      [workspaceId]
    ),
    q<Price>(
      `SELECT p.competitor_id AS "competitorId",
              p.product_id AS "productId",
              p.price_cents AS "priceCents"
         FROM research_prices p
         JOIN research_competitors c ON c.id = p.competitor_id
        WHERE c.workspace_id = $1`,
      [workspaceId]
    ),
    q<Alert>(
      `SELECT id,
              competitor_id AS "competitorId",
              product_id AS "productId",
              kind, severity,
              previous_cents AS "previousCents",
              new_cents AS "newCents",
              impact,
              detected_at AS "detectedAt",
              status, response,
              resolved_at AS "resolvedAt"
         FROM research_alerts
        WHERE workspace_id = $1
        ORDER BY detected_at DESC`,
      [workspaceId]
    ),
  ]);
  return { competitors, products, prices, alerts };
}

/** When a report or export was produced (kept out of components: render must stay pure). */
export function generatedAt(): string {
  return nowIso();
}
