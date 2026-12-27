import { getSessionUser } from "@/lib/auth";
import { getKpis, getLog, getPlatformSplit, getTrend } from "@/lib/queries";
import { fmtDelta, fmtInt, fmtMoney, timeAgo } from "@/lib/format";
import { TrendChart, PlatformSplitBars } from "@/components/dashboard/charts";
import PlatformIcon from "@/components/PlatformIcon";

function Delta({ pct, invert = false }: { pct: number | null; invert?: boolean }) {
  const delta = fmtDelta(pct, invert);
  if (!delta) return null;
  return (
    <span
      className={`rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums ${
        delta.good ? "bg-accent/10 text-accent" : "bg-danger/10 text-danger"
      }`}
    >
      {delta.text}
    </span>
  );
}

const KIND_DOTS: Record<string, string> = {
  pause: "bg-danger",
  budget: "bg-accent",
  scale: "bg-accent",
  rotate: "bg-primary-light",
  mirror: "bg-primary-light",
  suggest: "bg-star",
};

export default async function OverviewPage() {
  const user = (await getSessionUser())!;
  const [kpis, trend, split, log] = await Promise.all([
    getKpis(user.workspaceId),
    getTrend(user.workspaceId),
    getPlatformSplit(user.workspaceId),
    getLog(user.workspaceId, 8),
  ]);

  const cards = [
    { label: "Spend (7d)", value: fmtMoney(kpis.spend), delta: <Delta pct={kpis.spendDelta} /> },
    { label: "Conversions (7d)", value: fmtInt(kpis.conversions), delta: <Delta pct={kpis.conversionsDelta} /> },
    { label: "Blended CPA (7d)", value: kpis.cpa !== null ? fmtMoney(kpis.cpa, 2) : "—", delta: <Delta pct={kpis.cpaDelta} invert /> },
    { label: "Blended ROAS (7d)", value: kpis.roas !== null ? `${kpis.roas.toFixed(2)}×` : "—", delta: <Delta pct={kpis.roasDelta} /> },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Overview</h1>
        <p className="mt-1 text-sm text-muted">
          Cross-platform performance for {user.workspaceName}, compared with the prior 7 days.
        </p>
      </div>

      <section aria-label="Key metrics" className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className="rounded-2xl border border-border bg-surface p-5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium tracking-wide text-muted uppercase">{card.label}</p>
              {card.delta}
            </div>
            <p className="mt-2 text-2xl font-bold tabular-nums sm:text-3xl">{card.value}</p>
          </div>
        ))}
      </section>

      <div className="grid gap-6 xl:grid-cols-5">
        <section className="rounded-2xl border border-border bg-surface p-6 xl:col-span-3">
          <h2 className="text-sm font-semibold">Spend & conversions · last 30 days</h2>
          <div className="mt-4">
            <TrendChart points={trend} />
          </div>
        </section>

        <section className="rounded-2xl border border-border bg-surface p-6 xl:col-span-2">
          <h2 className="text-sm font-semibold">Budget split by platform · 30 days</h2>
          <div className="mt-5">
            <PlatformSplitBars split={split} />
          </div>
          <p className="mt-5 rounded-lg border border-border bg-background px-3.5 py-2.5 text-xs leading-relaxed text-muted">
            Budgets rebalance hourly toward your best blended CPA. Guardrails:
            max ±20% per day, $50 floor per ad set.
          </p>
        </section>
      </div>

      <section className="rounded-2xl border border-border bg-surface p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold">Automation log</h2>
          <span className="text-xs text-muted">{log.length} most recent actions</span>
        </div>
        <ul className="mt-3 divide-y divide-border/60">
          {log.map((entry) => (
            <li key={entry.id} className="flex items-center gap-3 py-3">
              <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${KIND_DOTS[entry.kind] ?? "bg-muted"}`} aria-hidden="true" />
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-border bg-background">
                <PlatformIcon
                  platform={entry.platform}
                  className={`h-4 w-4 ${
                    entry.platform === "meta" ? "text-meta" : entry.platform === "tiktok" ? "text-tiktok" : "text-snapchat"
                  }`}
                />
              </span>
              <span className="min-w-0 flex-1 text-sm text-foreground/90">{entry.message}</span>
              <span className="shrink-0 text-xs text-muted tabular-nums">{timeAgo(entry.createdAt)}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
