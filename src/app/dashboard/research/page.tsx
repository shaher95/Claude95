import type { Metadata } from "next";
import Link from "next/link";
import { getSessionUser } from "@/lib/auth";
import { fmtCents, fmtMoney, fmtPct, timeAgo } from "@/lib/format";
import { getCampaigns, getKpis } from "@/lib/queries";
import { loadResearch } from "@/lib/research";
import { GUIDE_COUNT } from "@/lib/research-content";
import {
  ALERT_KINDS,
  POSITIONS,
  POSITION_ORDER,
  RESPONSES,
  alertViews,
  summarize,
  vsMarketLabel,
  type Position,
} from "@/lib/research-model";
import {
  Card,
  ChangeChip,
  EmptyState,
  ICON,
  Icon,
  IconTile,
  KindTile,
  PageHeader,
  SampleNote,
  SeverityChip,
} from "@/components/research/ui";

export const metadata: Metadata = { title: "Market research | AdOrbit" };

// Validated as a set on the card surface (lightness band, colour-blind separation, 3:1 contrast).
const POSITION_FILL: Record<Position, string> = {
  lowest: "bg-accent-dark",
  competitive: "bg-primary-light",
  review: "bg-star-dark",
};

export default async function ResearchSummaryPage() {
  const user = (await getSessionUser())!;
  const [data, kpis, campaigns] = await Promise.all([
    loadResearch(user.workspaceId),
    getKpis(user.workspaceId),
    getCampaigns(user.workspaceId),
  ]);
  const summary = summarize(data);
  const alerts = alertViews(data);
  const recent = alerts.slice(0, 3);
  const activeCampaigns = campaigns.filter((c) => c.status === "active").length;

  const tiles = [
    {
      key: "competitors",
      icon: ICON.users,
      label: "Competitors",
      value: String(summary.competitorCount),
      note: `${summary.trackedCount} of ${summary.productCount} products tracked`,
    },
    {
      key: "alerts",
      icon: ICON.bell,
      label: "Open alerts",
      value: String(summary.openAlerts),
      note: `${summary.urgentAlerts} urgent · ${summary.resolvedAlerts} resolved`,
    },
    {
      key: "price",
      icon: ICON.scale,
      label: "Price vs market",
      value: summary.vsMarketPct === null ? "—" : fmtPct(summary.vsMarketPct, 1),
      note: vsMarketLabel(summary.vsMarketPct),
    },
    {
      key: "guides",
      icon: ICON.bulb,
      label: "Creative guides",
      value: String(GUIDE_COUNT),
      note: "Playbooks, checklists and scripts",
    },
  ];

  const actions = [
    {
      href: "/dashboard/research/prices",
      icon: ICON.tag,
      title: "Price intelligence",
      body: "Alerts and the pricing matrix",
      meta: `${summary.openAlerts} open`,
    },
    {
      href: "/dashboard/research/creative",
      icon: ICON.bulb,
      title: "Creative hub",
      body: "Playbooks and best practices",
      meta: `${GUIDE_COUNT} guides`,
    },
    {
      href: "/dashboard/research/reports",
      icon: ICON.doc,
      title: "Reports",
      body: "Print, export or email a summary",
      meta: "Export",
    },
  ];

  const positionSummary = POSITION_ORDER.map(
    (position) => `${summary.positions[position]} ${POSITIONS[position].label.toLowerCase()}`
  ).join(", ");

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      <PageHeader
        title="Market research"
        subtitle={`Competitor prices, alerts and creative guidance for ${user.workspaceName}.`}
      />

      <SampleNote>
        The competitors, prices and alerts here are examples so you can try the workflow. Live price
        tracking isn&apos;t connected yet.
      </SampleNote>

      <section aria-label="Research summary" className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {tiles.map((tile) => (
          <div key={tile.key} className="min-w-0 rounded-2xl border border-border bg-surface p-4 sm:p-5">
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-2">
              <IconTile path={tile.icon} />
              <p className="min-w-0 text-[11px] font-medium tracking-wide text-muted uppercase sm:text-xs">
                {tile.label}
              </p>
            </div>
            <p className="mt-2 text-2xl font-bold sm:mt-3 sm:text-3xl">{tile.value}</p>
            <p className="mt-1.5 text-xs leading-relaxed text-muted">{tile.note}</p>
          </div>
        ))}
      </section>

      <section aria-label="Quick actions" className="grid grid-cols-1 gap-3 sm:gap-4 lg:grid-cols-3">
        {actions.map((action) => (
          <Link
            key={action.href}
            href={action.href}
            className="group flex min-w-0 items-center gap-3.5 rounded-2xl border border-border bg-surface p-4 transition-colors hover:border-primary/40 sm:p-5"
          >
            <IconTile path={action.icon} className="h-10 w-10 rounded-xl" />
            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="text-sm font-semibold">{action.title}</span>
                <span className="rounded-full bg-surface-raised px-2 py-0.5 text-[11px] font-semibold text-muted tabular-nums">
                  {action.meta}
                </span>
              </span>
              <span className="mt-0.5 block text-xs text-muted">{action.body}</span>
            </span>
            <span
              className="shrink-0 text-sm font-semibold text-primary-light transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
              aria-hidden="true"
            >
              →
            </span>
          </Link>
        ))}
      </section>

      <Card
        title="Recent alerts"
        action={
          <Link
            href="/dashboard/research/prices"
            className="-my-2 inline-flex min-h-11 items-center text-xs font-semibold text-primary-light hover:underline sm:my-0 sm:min-h-0 sm:pointer-coarse:-my-2 sm:pointer-coarse:min-h-11"
          >
            View all →
          </Link>
        }
      >
        {recent.length === 0 ? (
          <EmptyState title="No alerts yet">
            Alerts appear when a competitor changes the price of a product you track.
          </EmptyState>
        ) : (
          <ul className="divide-y divide-border/60">
            {recent.map((alert) => (
              <li key={alert.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3.5 first:pt-0 last:pb-0">
                <KindTile kind={alert.kind} />
                <div className="min-w-0 flex-1 basis-48">
                  <p className="text-sm font-medium break-words">
                    {ALERT_KINDS[alert.kind].label}: {alert.productName}
                  </p>
                  <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
                    <span>{alert.competitorName}</span>
                    <span aria-hidden="true">·</span>
                    <span>{timeAgo(alert.detectedAt)}</span>
                    {alert.status === "open" ? (
                      <SeverityChip severity={alert.severity} />
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-surface-raised px-2 py-0.5 text-xs font-semibold text-muted">
                        <Icon path={ICON.check} className="h-3 w-3" />
                        {alert.response ? RESPONSES[alert.response].logged : "Resolved"}
                      </span>
                    )}
                  </p>
                </div>
                <p className="flex shrink-0 items-center gap-2 text-sm tabular-nums">
                  <span className="text-muted">
                    {fmtCents(alert.previousCents)} <span aria-hidden="true">→</span>
                    <span className="sr-only">to</span>
                  </span>
                  <span className="font-semibold">{fmtCents(alert.newCents)}</span>
                  <ChangeChip pct={alert.changePct} />
                </p>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-2">
        <Card
          title="Competitive position"
          subtitle="Your price against the lowest competitor price, for each tracked product."
        >
          {summary.positionedCount === 0 ? (
            <EmptyState title="Nothing to compare yet">
              <Link href="/dashboard/research/competitors" className="font-semibold text-primary-light hover:underline">
                Choose products to track
              </Link>
            </EmptyState>
          ) : (
            <>
              <div
                role="img"
                aria-label={`Of ${summary.positionedCount} tracked products: ${positionSummary}`}
                className="flex h-2 gap-0.5 overflow-hidden rounded-full"
              >
                {POSITION_ORDER.filter((position) => summary.positions[position] > 0).map((position) => (
                  <span
                    key={position}
                    title={`${POSITIONS[position].label}: ${summary.positions[position]} of ${summary.positionedCount}`}
                    className={`h-full ${POSITION_FILL[position]}`}
                    style={{ flexGrow: summary.positions[position] }}
                  />
                ))}
              </div>
              <ul className="mt-4 flex flex-col gap-3.5">
                {POSITION_ORDER.map((position) => (
                  <li key={position} className="flex items-center justify-between gap-3">
                    <span className="flex min-w-0 items-start gap-2.5">
                      <span
                        className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-[3px] ${POSITION_FILL[position]}`}
                        aria-hidden="true"
                      />
                      <span className="min-w-0">
                        <span className="block text-sm font-medium">{POSITIONS[position].label}</span>
                        <span className="block text-xs text-muted">{POSITIONS[position].description}</span>
                      </span>
                    </span>
                    <span className="shrink-0 text-sm text-muted tabular-nums">
                      <span className="font-semibold text-foreground">{summary.positions[position]}</span> of{" "}
                      {summary.positionedCount}
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </Card>

        <Card
          title="Your ads, last 7 days"
          subtitle="Results from the ads side of this workspace."
          action={
            <Link
              href="/dashboard"
              className="-my-2 inline-flex min-h-11 items-center text-xs font-semibold text-primary-light hover:underline sm:my-0 sm:min-h-0 sm:pointer-coarse:-my-2 sm:pointer-coarse:min-h-11"
            >
              Ads overview →
            </Link>
          }
        >
          <dl className="grid grid-cols-3 gap-3">
            {[
              { label: "Active campaigns", value: String(activeCampaigns) },
              { label: "Blended ROAS", value: kpis.roas !== null ? `${kpis.roas.toFixed(2)}×` : "—" },
              { label: "Blended CPA", value: kpis.cpa !== null ? fmtMoney(kpis.cpa, 2) : "—" },
            ].map((stat) => (
              <div key={stat.label} className="min-w-0 rounded-xl border border-border bg-background px-3 py-3.5 sm:px-4">
                <dt className="text-[11px] leading-snug font-medium tracking-wide text-muted uppercase">{stat.label}</dt>
                <dd className="mt-1.5 text-lg font-bold break-words sm:text-xl">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </Card>
      </div>
    </div>
  );
}
