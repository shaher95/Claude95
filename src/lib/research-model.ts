import { fmtCents, fmtPct } from "./format";

/**
 * Market research: types and pure calculations.
 *
 * There is no database access in this file. Every number on the research pages
 * (summary tiles, pricing matrix, report, CSV export) is derived here from the
 * same four lists, so the screens can never disagree with each other.
 */

export type AlertKind = "price_drop" | "promotion" | "price_increase";
export type Severity = "high" | "low";
export type ResponseKey = "match" | "bundle" | "premium" | "none";
export type Position = "lowest" | "competitive" | "review";

export type Competitor = {
  id: string;
  name: string;
  domain: string;
  category: string;
  isSample: boolean;
  createdAt: string;
};

export type Product = {
  id: string;
  name: string;
  sku: string;
  priceCents: number;
  tracked: boolean;
};

export type Price = { competitorId: string; productId: string; priceCents: number };

export type Alert = {
  id: string;
  competitorId: string;
  productId: string;
  kind: AlertKind;
  severity: Severity;
  previousCents: number;
  newCents: number;
  /** Sample estimate shipped with the sample alerts; null for anything else. */
  impact: string | null;
  detectedAt: string;
  status: "open" | "resolved";
  response: ResponseKey | null;
  resolvedAt: string | null;
};

export type ResearchData = {
  competitors: Competitor[];
  products: Product[];
  prices: Price[];
  alerts: Alert[];
};

export const CATEGORIES = [
  "Electronics",
  "Fashion",
  "Home & garden",
  "Beauty",
  "Sports & outdoors",
  "Other",
] as const;

export const MAX_COMPETITORS = 8;

/** A price up to this share above the lowest competitor still counts as competitive. */
export const COMPETITIVE_MARGIN = 0.1;

export const ALERT_KINDS: Record<AlertKind, { label: string }> = {
  price_drop: { label: "Price drop" },
  promotion: { label: "Promotion" },
  price_increase: { label: "Price increase" },
};

export const RESPONSE_KEYS: ResponseKey[] = ["match", "bundle", "premium", "none"];

export const RESPONSES: Record<ResponseKey, { label: string; hint: string; logged: string }> = {
  match: {
    label: "Match price",
    hint: "Move your price level with theirs",
    logged: "Match price",
  },
  bundle: {
    label: "Value bundle",
    hint: "Add extras, keep your price",
    logged: "Value bundle",
  },
  premium: {
    label: "Premium positioning",
    hint: "Keep your price, lead with quality",
    logged: "Premium positioning",
  },
  none: {
    label: "No action",
    hint: "Close the alert without a change",
    logged: "No action",
  },
};

export const POSITIONS: Record<Position, { label: string; description: string }> = {
  lowest: { label: "Lowest price", description: "At or below every competitor" },
  competitive: { label: "Competitive", description: "Within 10% of the lowest competitor" },
  review: { label: "Review", description: "More than 10% above the lowest competitor" },
};

export const POSITION_ORDER: Position[] = ["lowest", "competitive", "review"];

export function pctChange(from: number, to: number): number {
  return from ? ((to - from) / from) * 100 : 0;
}

/** The response the rules suggest for each kind of price change. */
export function recommendedResponse(kind: AlertKind): Exclude<ResponseKey, "none"> {
  if (kind === "price_drop") return "match";
  if (kind === "promotion") return "bundle";
  return "premium";
}

/** Where your price sits against the lowest competitor price. */
export function positionOf(yourCents: number, lowCents: number | null): Position | null {
  if (lowCents === null) return null;
  if (yourCents <= lowCents) return "lowest";
  if (yourCents <= lowCents * (1 + COMPETITIVE_MARGIN)) return "competitive";
  return "review";
}

// ---------------------------------------------------------------- alerts

export type AlertView = Alert & {
  competitorName: string;
  productName: string;
  yourPriceCents: number;
  /** The competitor's own price change, in percent. */
  changePct: number;
  /** Your price against their new price, in percent (positive = you are higher). */
  gapPct: number;
  recommended: Exclude<ResponseKey, "none">;
};

/**
 * Alerts for tracked products only, newest first. Untracking a product hides
 * its alerts everywhere at once; tracking it again brings them back.
 */
export function alertViews(data: ResearchData): AlertView[] {
  const competitors = new Map(data.competitors.map((c) => [c.id, c]));
  const products = new Map(data.products.map((p) => [p.id, p]));
  const views: AlertView[] = [];
  for (const alert of data.alerts) {
    const competitor = competitors.get(alert.competitorId);
    const product = products.get(alert.productId);
    if (!competitor || !product || !product.tracked) continue;
    views.push({
      ...alert,
      competitorName: competitor.name,
      productName: product.name,
      yourPriceCents: product.priceCents,
      changePct: pctChange(alert.previousCents, alert.newCents),
      gapPct: pctChange(alert.newCents, product.priceCents),
      recommended: recommendedResponse(alert.kind),
    });
  }
  return views.sort((a, b) => b.detectedAt.localeCompare(a.detectedAt));
}

/** "Competitor A dropped the price of Wireless Headphones by 15%" */
export function alertSentence(a: AlertView): string {
  const size = `${Math.abs(Math.round(a.changePct))}%`;
  if (a.kind === "price_drop") return `${a.competitorName} dropped the price of ${a.productName} by ${size}`;
  if (a.kind === "promotion") return `${a.competitorName} is running a ${size} promotion on ${a.productName}`;
  return `${a.competitorName} raised the price of ${a.productName} by ${size}`;
}

/** "Your price is 11% higher" / "Your price is 10% lower" / "Your price is the same" */
export function gapSentence(a: AlertView): string {
  const size = Math.abs(Math.round(a.gapPct));
  if (size === 0) return "Your price is the same";
  return `Your price is ${size}% ${a.gapPct > 0 ? "higher" : "lower"}`;
}

/** What each response would mean for this particular alert. */
export function responseHint(a: AlertView, key: ResponseKey): string {
  if (key === "match") return `Move your price to ${fmtCents(a.newCents)}`;
  return RESPONSES[key].hint;
}

// ---------------------------------------------------------------- matrix

export type MatrixCell = {
  competitorId: string;
  priceCents: number | null;
  /** Set when an alert recorded a change on this exact price. */
  changePct: number | null;
};

export type MatrixRow = {
  product: Product;
  cells: MatrixCell[];
  lowCents: number | null;
  highCents: number | null;
  avgCents: number | null;
  position: Position | null;
  /** Your price against the lowest competitor, in percent. */
  vsLowPct: number | null;
  /** Your price against the competitor average, in percent. */
  vsAvgPct: number | null;
};

export type Matrix = {
  /** Competitors that have at least one price for the listed products. */
  columns: Competitor[];
  rows: MatrixRow[];
  /** Competitors with no price data for the listed products. */
  withoutData: Competitor[];
};

export function buildMatrix(data: ResearchData, opts: { trackedOnly: boolean }): Matrix {
  const products = opts.trackedOnly ? data.products.filter((p) => p.tracked) : data.products;
  const productIds = new Set(products.map((p) => p.id));

  const priceBy = new Map<string, number>();
  const competitorsWithData = new Set<string>();
  for (const price of data.prices) {
    if (!productIds.has(price.productId)) continue;
    priceBy.set(`${price.competitorId}|${price.productId}`, price.priceCents);
    competitorsWithData.add(price.competitorId);
  }

  // Newest alert per competitor + product explains the change shown in a cell.
  const changeBy = new Map<string, number>();
  const newestFirst = [...data.alerts].sort((a, b) => b.detectedAt.localeCompare(a.detectedAt));
  for (const alert of newestFirst) {
    const key = `${alert.competitorId}|${alert.productId}`;
    if (changeBy.has(key)) continue;
    if (priceBy.get(key) !== alert.newCents) continue;
    changeBy.set(key, pctChange(alert.previousCents, alert.newCents));
  }

  const columns = data.competitors.filter((c) => competitorsWithData.has(c.id));
  const withoutData = data.competitors.filter((c) => !competitorsWithData.has(c.id));

  const rows = products.map((product): MatrixRow => {
    const cells = columns.map((c): MatrixCell => {
      const key = `${c.id}|${product.id}`;
      return {
        competitorId: c.id,
        priceCents: priceBy.get(key) ?? null,
        changePct: changeBy.get(key) ?? null,
      };
    });
    const known = cells.map((cell) => cell.priceCents).filter((v): v is number => v !== null);
    const lowCents = known.length ? Math.min(...known) : null;
    const highCents = known.length ? Math.max(...known) : null;
    const avgCents = known.length ? known.reduce((sum, v) => sum + v, 0) / known.length : null;
    return {
      product,
      cells,
      lowCents,
      highCents,
      avgCents,
      position: positionOf(product.priceCents, lowCents),
      vsLowPct: lowCents === null ? null : pctChange(lowCents, product.priceCents),
      vsAvgPct: avgCents === null ? null : pctChange(avgCents, product.priceCents),
    };
  });

  return { columns, rows, withoutData };
}

// ---------------------------------------------------------------- summary

export type Summary = {
  competitorCount: number;
  productCount: number;
  trackedCount: number;
  totalAlerts: number;
  openAlerts: number;
  urgentAlerts: number;
  resolvedAlerts: number;
  /** Average of each tracked product's price against its competitor average. */
  vsMarketPct: number | null;
  positions: Record<Position, number>;
  /** Tracked products that have competitor prices to compare against. */
  positionedCount: number;
};

export function summarize(data: ResearchData): Summary {
  const alerts = alertViews(data);
  const { rows } = buildMatrix(data, { trackedOnly: true });
  const positions: Record<Position, number> = { lowest: 0, competitive: 0, review: 0 };
  const gaps: number[] = [];
  for (const row of rows) {
    if (row.position) positions[row.position] += 1;
    if (row.vsAvgPct !== null) gaps.push(row.vsAvgPct);
  }
  const open = alerts.filter((a) => a.status === "open");
  return {
    competitorCount: data.competitors.length,
    productCount: data.products.length,
    trackedCount: data.products.filter((p) => p.tracked).length,
    totalAlerts: alerts.length,
    openAlerts: open.length,
    urgentAlerts: open.filter((a) => a.severity === "high").length,
    resolvedAlerts: alerts.length - open.length,
    vsMarketPct: gaps.length ? gaps.reduce((sum, v) => sum + v, 0) / gaps.length : null,
    positions,
    positionedCount: positions.lowest + positions.competitive + positions.review,
  };
}

/** Plain-language reading of the "price vs competitors" figure. */
export function vsMarketLabel(pct: number | null): string {
  if (pct === null) return "No competitor prices yet";
  if (pct <= -0.5) return "Below the competitor average";
  if (pct >= 0.5) return "Above the competitor average";
  return "In line with competitors";
}

// ---------------------------------------------------------------- suggestions

export type Suggestion = {
  alertId: string;
  productName: string;
  response: Exclude<ResponseKey, "none">;
  severity: Severity;
  title: string;
  body: string;
  /** Sample estimate, when the sample data carries one. */
  impact: string | null;
};

/** Rule-based pricing suggestions: one per open alert, by the kind of change. */
export function suggestions(alerts: AlertView[]): Suggestion[] {
  return alerts
    .filter((a) => a.status === "open")
    .map((a): Suggestion => {
      const base = {
        alertId: a.id,
        productName: a.productName,
        response: a.recommended,
        severity: a.severity,
        impact: a.impact,
      };
      if (a.kind === "price_drop") {
        return {
          ...base,
          title: `Match ${a.competitorName} on ${a.productName}`,
          body: `Reduce your price to ${fmtCents(a.newCents)} to stay level with the lowest price and protect conversions.`,
        };
      }
      if (a.kind === "promotion") {
        return {
          ...base,
          title: `Create a value bundle for ${a.productName}`,
          body: "Add accessories and keep your current price, so the offer carries more value without a discount.",
        };
      }
      return {
        ...base,
        title: `Premium positioning for ${a.productName}`,
        body: `${a.competitorName} raised its price ${Math.abs(Math.round(a.changePct))}%. Keep your price and lead with quality and warranty.`,
      };
    });
}

export type CreativeIdea = {
  alertId: string;
  productName: string;
  severity: Severity;
  /** Whether the idea follows the response you logged, or the suggested one. */
  basis: "chosen" | "suggested";
  response: Exclude<ResponseKey, "none">;
  title: string;
  how: string;
  why: string;
};

/**
 * Creative ideas that answer each price change. They follow the response you
 * logged for the alert; while an alert is open they follow the suggested one.
 */
export function creativeIdeas(alerts: AlertView[]): CreativeIdea[] {
  const ideas: CreativeIdea[] = [];
  for (const a of alerts) {
    if (a.status === "resolved" && (a.response === "none" || a.response === null)) continue;
    const chosen = a.status === "resolved" && a.response && a.response !== "none" ? a.response : null;
    const response = chosen ?? a.recommended;
    const copy =
      response === "match"
        ? {
            title: `Announce the new price on ${a.productName}`,
            how: "Put the price in the first three seconds, then retarget visitors who left without buying.",
          }
        : response === "bundle"
          ? {
              title: `Launch a bundle campaign for ${a.productName}`,
              how: "Show everything in the bundle in one frame and lead with the total value, not a discount.",
            }
          : {
              title: `Show why ${a.productName} is worth more`,
              how: "Use a comparison video or customer testimonials that lead with quality and warranty.",
            };
    ideas.push({
      alertId: a.id,
      productName: a.productName,
      severity: a.severity,
      basis: chosen ? "chosen" : "suggested",
      response,
      ...copy,
      why: `${alertSentence(a)}.`,
    });
  }
  return ideas;
}

// ---------------------------------------------------------------- report

export type Finding = { tone: "good" | "warn" | "info"; title: string; body: string };

export type Report = {
  summary: Summary;
  matrix: Matrix;
  findings: Finding[];
  suggestions: Suggestion[];
};

export function buildReport(data: ResearchData): Report {
  const summary = summarize(data);
  const matrix = buildMatrix(data, { trackedOnly: true });
  const alerts = alertViews(data);
  const open = alerts.filter((a) => a.status === "open");
  const findings: Finding[] = [];

  if (summary.positionedCount === 0) {
    findings.push({
      tone: "info",
      title: "Pricing position",
      body: "There are no competitor prices to compare against yet.",
    });
  } else {
    const ok = summary.positions.lowest + summary.positions.competitive;
    findings.push({
      tone: ok === summary.positionedCount ? "good" : "info",
      title: "Pricing position",
      body: `${ok} of ${summary.positionedCount} tracked ${summary.positionedCount === 1 ? "product is" : "products are"} priced at or within 10% of the lowest competitor.`,
    });
  }

  const urgent = open
    .filter((a) => a.severity === "high")
    .sort((a, b) => Math.abs(b.changePct) - Math.abs(a.changePct))[0];
  if (urgent) {
    findings.push({
      tone: "warn",
      title: "Urgent price alert",
      body: `${alertSentence(urgent)}. A response is recommended.`,
    });
  } else {
    findings.push({
      tone: "good",
      title: "No urgent alerts",
      body: "No urgent price alerts are open.",
    });
  }

  const opportunity = open.find((a) => a.kind === "price_increase");
  if (opportunity) {
    findings.push({
      tone: "good",
      title: "Market opportunity",
      body: `${alertSentence(opportunity)}. There is room for premium positioning.`,
    });
  }

  return { summary, matrix, findings, suggestions: suggestions(alerts) };
}

// ---------------------------------------------------------------- exports

/** Quote a CSV cell and defuse values a spreadsheet would run as a formula. */
export function csvCell(value: string | number | null): string {
  if (value === null) return "";
  let text = String(value);
  if (typeof value === "string" && /^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

const dollars = (cents: number | null) => (cents === null ? null : (cents / 100).toFixed(2));

export function reportCsv(matrix: Matrix): string {
  const header = [
    "Product",
    "SKU",
    "Your price (USD)",
    ...matrix.columns.map((c) => `${c.name} (USD)`),
    "Market low (USD)",
    "Market high (USD)",
    "Position",
  ];
  const lines = [header.map(csvCell).join(",")];
  for (const row of matrix.rows) {
    lines.push(
      [
        csvCell(row.product.name),
        csvCell(row.product.sku),
        dollars(row.product.priceCents),
        ...row.cells.map((cell) => dollars(cell.priceCents) ?? ""),
        dollars(row.lowCents) ?? "",
        dollars(row.highCents) ?? "",
        csvCell(row.position ? POSITIONS[row.position].label : "No data"),
      ].join(",")
    );
  }
  return lines.join("\r\n") + "\r\n";
}

/** Plain-text summary for the "Email summary" link. */
export function reportEmail(report: Report, workspaceName: string, dateLabel: string) {
  const { summary } = report;
  const lines = [
    `Competitive pricing summary for ${workspaceName}`,
    `${dateLabel} (sample data)`,
    "",
    `Competitors tracked: ${summary.competitorCount}`,
    `Products tracked: ${summary.trackedCount}`,
    `Open alerts: ${summary.openAlerts} (${summary.urgentAlerts} urgent)`,
    summary.vsMarketPct === null
      ? "Price vs competitors: no data yet"
      : `Price vs competitors: ${fmtPct(summary.vsMarketPct, 1)} (${vsMarketLabel(summary.vsMarketPct).toLowerCase()})`,
    "",
    "Key findings",
    ...report.findings.map((f) => `- ${f.title}: ${f.body}`),
  ];
  if (report.suggestions.length) {
    lines.push("", "Suggested responses", ...report.suggestions.map((s) => `- ${s.title}`));
  }
  lines.push("", "Sent from AdOrbit. Sample data, not real market prices.");
  return {
    subject: `Competitive pricing summary: ${workspaceName}`,
    body: lines.join("\n"),
  };
}
