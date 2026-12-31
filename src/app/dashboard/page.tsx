import Link from "next/link";
import { getSessionUser } from "@/lib/auth";
import { getCampaigns, getKpis, getLog, getPlatformSplit, getTrend } from "@/lib/queries";
import { fmtDelta, fmtInt, fmtMoney, timeAgo } from "@/lib/format";
import { TrendChart, PlatformSplitBars, Sparkline } from "@/components/dashboard/charts";
import PlatformIcon from "@/components/PlatformIcon";

function Delta({ pct, invert = false }: { pct: number | null; invert?: boolean }) {
  const delta = fmtDelta(pct, invert);
  if (!delta) return null;
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold whitespace-nowrap tabular-nums ${
        delta.good ? "bg-accent/10 text-accent" : "bg-danger/10 text-danger"
      }`}
    >
      <svg viewBox="0 0 12 12" className="h-2.5 w-2.5" aria-hidden="true">
        <path
          d={delta.text.startsWith("+") ? "M2 8l4-4 4 4" : "M2 4l4 4 4-4"}
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </svg>
      {delta.text}
    </span>
  );
}

const KPI_ICONS: Record<string, string> = {
  spend: "M12 4v16m4.2-13.2c-.8-1-2.3-1.6-4.2-1.6-2.5 0-4.4 1.1-4.4 2.8 0 3.9 8.8 2 8.8 6.1 0 1.8-1.9 2.9-4.4 2.9-2 0-3.6-.7-4.4-1.7",
  conversions: "m8.5 12.5 2.5 2.5 5-5.5M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z",
  cpa: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-4a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm0-4a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z",
  roas: "M4 17l5-6 4 3 6-8m-4.5 0H19v4.5",
};

function KpiIcon({ path, className = "" }: { path: string; className?: string }) {
  return (
    <span
      className={`flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-primary/20 to-accent/10 text-primary-light ring-1 ring-primary/20 ${className}`}
    >
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden="true">
        <path d={path} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

const KIND_META: Record<string, { label: string; chip: string; dot: string }> = {
  pause: { label: "Paused", chip: "bg-danger/10 text-danger", dot: "bg-danger" },
  budget: { label: "Budget", chip: "bg-accent/10 text-accent", dot: "bg-accent" },
  scale: { label: "Scaled", chip: "bg-accent/10 text-accent", dot: "bg-accent" },
  rotate: { label: "Creative", chip: "bg-primary/15 text-primary-light", dot: "bg-primary-light" },
  mirror: { label: "Mirrored", chip: "bg-primary/15 text-primary-light", dot: "bg-primary-light" },
  suggest: { label: "Suggested", chip: "bg-star/10 text-star", dot: "bg-star" },
};

const PLATFORM_COLOR: Record<string, string> = {
  meta: "text-meta",
  tiktok: "text-tiktok",
  snapchat: "text-snapchat",
};

export default async function OverviewPage() {
  const user = (await getSessionUser())!;
  const [kpis, trend, split, log, campaigns] = await Promise.all([
    getKpis(user.workspaceId),
    getTrend(user.workspaceId),
    getPlatformSplit(user.workspaceId),
    getLog(user.workspaceId, 7),
    getCampaigns(user.workspaceId),
  ]);

  const recent = trend.slice(-14);
  const sparkSeries = {
    spend: recent.map((p) => p.spend),
    conversions: recent.map((p) => p.conversions),
    cpa: recent.map((p) => p.spend / Math.max(1, p.conversions)),
    roas: recent.map((p) => p.revenue / Math.max(1, p.spend)),
  };

  const cards = [
    {
      key: "spend",
      label: "Spend (7d)",
      short: "Spend · 7d",
      value: fmtMoney(kpis.spend),
      delta: <Delta pct={kpis.spendDelta} />,
      stroke: "var(--primary-light)",
      spark: sparkSeries.spend,
    },
    {
      key: "conversions",
      label: "Conversions (7d)",
      short: "Conv. · 7d",
      value: fmtInt(kpis.conversions),
      delta: <Delta pct={kpis.conversionsDelta} />,
      stroke: "var(--accent)",
      spark: sparkSeries.conversions,
    },
    {
      key: "cpa",
      label: "Blended CPA (7d)",
      short: "CPA · 7d",
      value: kpis.cpa !== null ? fmtMoney(kpis.cpa, 2) : "—",
      delta: <Delta pct={kpis.cpaDelta} invert />,
      stroke: "var(--meta-light)",
      spark: sparkSeries.cpa,
    },
    {
      key: "roas",
      label: "Blended ROAS (7d)",
      short: "ROAS · 7d",
      value: kpis.roas !== null ? `${kpis.roas.toFixed(2)}×` : "—",
      delta: <Delta pct={kpis.roasDelta} />,
      stroke: "var(--accent)",
      spark: sparkSeries.roas,
    },
  ];

  const topCampaigns = [...campaigns]
    .filter((c) => c.roas !== null)
    .sort((a, b) => (b.roas ?? 0) - (a.roas ?? 0))
    .slice(0, 4);

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight break-words">
            Welcome back, {user.name.split(" ")[0]}
          </h1>
          <p className="mt-1 text-sm text-muted">
            Cross-platform performance for {user.workspaceName}, compared with the prior 7 days.
          </p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3.5 py-1.5 text-xs font-medium text-muted">
          <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60 motion-reduce:animate-none" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-accent" />
          </span>
          Syncing hourly · Last 30 days
        </span>
      </div>

      <section aria-label="Key metrics" className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {cards.map((card) => (
          <div
            key={card.key}
            className="group @container min-w-0 rounded-2xl border border-border bg-surface p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5 sm:p-5"
          >
            {/*
              Phones and tablets: the card can be very narrow, so its header keys off the card's own width:
              narrow → icon and trend badge on the top row with the label below; wide (≥16rem) → icon · label · badge inline.
            */}
            <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-2.5 lg:hidden">
              <KpiIcon path={KPI_ICONS[card.key]} className="shrink-0" />
              <p className="order-last w-full truncate text-[11px] font-medium tracking-wide text-muted uppercase @min-[10rem]:text-xs @min-[16rem]:order-none @min-[16rem]:w-auto @min-[16rem]:min-w-0 @min-[16rem]:flex-1">
                <span className="@min-[10rem]:hidden">{card.short}</span>
                <span className="hidden @min-[10rem]:inline">{card.label}</span>
              </p>
              {card.delta}
            </div>
            {/* Desktop (lg+): the original header, kept exactly as it was before the phone layout existed */}
            <div className="hidden items-center justify-between gap-2 lg:flex">
              <span className="flex items-center gap-2">
                <KpiIcon path={KPI_ICONS[card.key]} />
                <p className="text-xs font-medium tracking-wide text-muted uppercase">{card.label}</p>
              </span>
              {card.delta}
            </div>
            <p className="mt-1.5 text-xl font-bold tabular-nums @min-[7.5rem]:text-2xl @min-[11rem]:mt-2 @min-[11rem]:text-3xl @min-[16rem]:mt-3 lg:mt-3! lg:text-3xl!">{card.value}</p>
            <div className="mt-2.5 opacity-80 transition-opacity group-hover:opacity-100 @min-[11rem]:mt-3 lg:mt-3!">
              <Sparkline values={card.spark} stroke={card.stroke} id={card.key} />
            </div>
          </div>
        ))}
      </section>

      <div className="grid grid-cols-1 gap-4 sm:gap-6 xl:grid-cols-5">
        <section className="min-w-0 rounded-2xl border border-border bg-surface p-4 sm:p-6 xl:col-span-3">
          <h2 className="text-sm font-semibold">Spend & conversions · last 30 days</h2>
          <div className="mt-4">
            <TrendChart points={trend} />
          </div>
        </section>

        <section className="min-w-0 rounded-2xl border border-border bg-surface p-4 sm:p-6 xl:col-span-2">
          <h2 className="text-sm font-semibold">Budget split by platform</h2>
          <div className="mt-5">
            <PlatformSplitBars split={split} />
          </div>
          <p className="mt-5 rounded-lg border border-border bg-background px-3.5 py-2.5 text-xs leading-relaxed text-muted">
            Budgets rebalance hourly toward your best blended CPA. Guardrails:
            max ±20% per day, $50 floor per ad set.
          </p>
        </section>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:gap-6 xl:grid-cols-5">
        <section className="min-w-0 rounded-2xl border border-border bg-surface p-4 sm:p-6 xl:col-span-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-semibold">Automation log</h2>
            <span className="text-xs text-muted min-[400px]:hidden">{log.length} recent actions</span>
            <span className="hidden text-xs text-muted min-[400px]:inline">{log.length} most recent actions</span>
          </div>
          <ul className="mt-3 divide-y divide-border/60">
            {log.map((entry) => {
              const kind = KIND_META[entry.kind] ?? { label: entry.kind, chip: "bg-surface-raised text-muted", dot: "bg-muted" };
              return (
                // Phones: the message wraps in full under a kind · time line. sm+: single truncated row.
                <li key={entry.id} className="flex items-start gap-3 py-3 sm:items-center">
                  <span className={`mt-[11px] h-1.5 w-1.5 shrink-0 rounded-full sm:mt-0 ${kind.dot}`} aria-hidden="true" />
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-border bg-background">
                    <PlatformIcon platform={entry.platform} className={`h-4 w-4 ${PLATFORM_COLOR[entry.platform]}`} />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-center sm:gap-3">
                    <span className="flex items-center justify-between gap-2 sm:contents">
                      <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${kind.chip}`}>
                        {kind.label}
                      </span>
                      <span className="shrink-0 text-xs text-muted tabular-nums sm:order-last">{timeAgo(entry.createdAt)}</span>
                    </span>
                    <span className="min-w-0 text-sm leading-snug text-foreground/90 sm:flex-1 sm:truncate lg:leading-5">{entry.message}</span>
                  </span>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="min-w-0 rounded-2xl border border-border bg-surface p-4 sm:p-6 xl:col-span-2">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-semibold">Top campaigns by ROAS</h2>
            <Link href="/dashboard/campaigns" className="-my-3 py-3 text-xs font-semibold text-primary-light hover:underline lg:my-0 lg:py-0">
              View all →
            </Link>
          </div>
          <ul className="mt-3 divide-y divide-border/60">
            {topCampaigns.map((campaign, i) => (
              <li key={campaign.id} className="flex items-center gap-3 py-3">
                <span className="w-4 shrink-0 text-xs font-semibold text-muted tabular-nums">{i + 1}</span>
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-border bg-background">
                  <PlatformIcon platform={campaign.platform} className={`h-4 w-4 ${PLATFORM_COLOR[campaign.platform]}`} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm leading-snug font-medium sm:truncate lg:leading-5">{campaign.name}</span>
                  <span className="mt-0.5 block text-xs text-muted tabular-nums lg:mt-0">{fmtMoney(campaign.spend)} spend · 30d</span>
                </span>
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-bold tabular-nums ${
                    (campaign.roas ?? 0) >= 2.5
                      ? "bg-accent/10 text-accent"
                      : (campaign.roas ?? 0) >= 1
                        ? "bg-surface-raised text-foreground/90"
                        : "bg-danger/10 text-danger"
                  }`}
                >
                  {campaign.roas?.toFixed(1)}×
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
