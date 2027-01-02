export function fmtMoney(value: number, decimals = 0): string {
  return value.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function fmtInt(value: number): string {
  return value.toLocaleString("en-US");
}

export function fmtDelta(pct: number | null, invert = false): { text: string; good: boolean } | null {
  if (pct === null || !isFinite(pct)) return null;
  const good = invert ? pct <= 0 : pct >= 0;
  const sign = pct >= 0 ? "+" : "−";
  return { text: `${sign}${Math.abs(pct).toFixed(1)}%`, good };
}

export function trialStatus(
  createdAtUtc: string,
  trialDays: number
): { daysLeft: number; progress: number } {
  // Accepts full ISO strings and legacy "YYYY-MM-DD HH:MM:SS" UTC values.
  const normalized = createdAtUtc.includes("T")
    ? createdAtUtc
    : `${createdAtUtc.replace(" ", "T")}Z`;
  const startedAt = new Date(normalized).getTime();
  const elapsedDays = Math.floor((Date.now() - startedAt) / 86400_000);
  return {
    daysLeft: Math.max(0, trialDays - elapsedDays),
    progress: Math.min(100, (elapsedDays / trialDays) * 100),
  };
}

/** Human threshold for a rule, matching how each metric is measured. */
export function fmtThreshold(metric: string, value: number): string {
  if (metric === "spend") return `${fmtMoney(value)}/day`;
  if (metric === "frequency") return value.toLocaleString("en-US", { maximumFractionDigits: 1 });
  return `${value.toLocaleString("en-US", { maximumFractionDigits: 2 })}×`;
}

export function timeAgo(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.max(1, Math.round(diffMs / 60000));
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}

/** Money from integer cents, always with cents: 7649 → "$76.49". */
export function fmtCents(cents: number): string {
  return fmtMoney(cents / 100, 2);
}

/** Signed whole-number percent with a real minus sign: -15 → "−15%", 25 → "+25%". */
export function fmtPct(pct: number, digits = 0): string {
  const rounded = Number(pct.toFixed(digits));
  const sign = rounded > 0 ? "+" : rounded < 0 ? "−" : "";
  return `${sign}${Math.abs(rounded).toFixed(digits)}%`;
}

/** Calendar date for reports: "Jan 2, 2027" (UTC, so server and print agree). */
export function fmtDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}
