import type { Metadata } from "next";
import Link from "next/link";
import { getSessionUser } from "@/lib/auth";
import { reopenAlert, respondToAlert } from "@/lib/actions/research";
import { fmtCents, timeAgo } from "@/lib/format";
import { loadResearch } from "@/lib/research";
import {
  ALERT_KINDS,
  RESPONSES,
  alertViews,
  buildMatrix,
  gapSentence,
  responseHint,
  suggestions,
  type AlertView,
} from "@/lib/research-model";
import FormButton from "@/components/research/FormButton";
import {
  Card,
  ChangeChip,
  EmptyState,
  ICON,
  Icon,
  KindTile,
  PageHeader,
  PositionChip,
  SeverityChip,
  smallButton,
} from "@/components/research/ui";

export const metadata: Metadata = { title: "Price intelligence | AdOrbit" };

type Props = { searchParams: Promise<{ [key: string]: string | string[] | undefined }> };

const BASE = "/dashboard/research/prices";
const RESPONSE_OPTIONS = ["match", "bundle", "premium"] as const;

function AlertCard({ alert }: { alert: AlertView }) {
  const open = alert.status === "open";
  const urgent = open && alert.severity === "high";

  return (
    <article
      className={`rounded-2xl border bg-surface p-4 sm:p-5 ${urgent ? "border-danger/30" : "border-border"}`}
    >
      <div className="flex items-start gap-3">
        <KindTile kind={alert.kind} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
            <h3 className="text-sm font-semibold">{ALERT_KINDS[alert.kind].label}</h3>
            {open ? (
              <SeverityChip severity={alert.severity} />
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-surface-raised px-2 py-0.5 text-xs font-semibold text-muted">
                <Icon path={ICON.check} className="h-3 w-3" />
                Resolved
              </span>
            )}
            <span className="text-xs text-muted">{timeAgo(alert.detectedAt)}</span>
          </div>
          <p className="mt-1 text-sm break-words">{alert.productName}</p>
          <p className="mt-0.5 text-xs text-muted">{alert.competitorName}</p>
        </div>
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-x-3 gap-y-3.5 rounded-xl border border-border bg-background p-3.5 sm:grid-cols-4">
        <div className="min-w-0">
          <dt className="text-[11px] font-medium tracking-wide text-muted uppercase">Their price was</dt>
          <dd className="mt-1 text-sm text-muted tabular-nums">{fmtCents(alert.previousCents)}</dd>
        </div>
        <div className="min-w-0">
          <dt className="text-[11px] font-medium tracking-wide text-muted uppercase">Their price now</dt>
          <dd className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-semibold tabular-nums">
            {fmtCents(alert.newCents)}
            <ChangeChip pct={alert.changePct} />
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="text-[11px] font-medium tracking-wide text-muted uppercase">Your price</dt>
          <dd className="mt-1 text-sm font-semibold tabular-nums">{fmtCents(alert.yourPriceCents)}</dd>
        </div>
        <div className="min-w-0">
          <dt className="text-[11px] font-medium tracking-wide text-muted uppercase">Against theirs</dt>
          <dd className="mt-1 text-sm">{gapSentence(alert).replace("Your price is ", "")}</dd>
        </div>
      </dl>

      {open ? (
        <form action={respondToAlert} className="mt-4">
          <input type="hidden" name="id" value={alert.id} />
          <p className="text-[11px] font-medium tracking-wide text-muted uppercase">Log your response</p>
          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
            {RESPONSE_OPTIONS.map((key) => {
              const suggested = key === alert.recommended;
              return (
                <FormButton
                  key={key}
                  name="response"
                  value={key}
                  className={`flex min-h-14 flex-col items-start justify-center rounded-xl border px-3.5 py-2.5 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                    suggested
                      ? "border-primary/50 bg-primary/15 hover:bg-primary/25"
                      : "border-border bg-background hover:border-muted/50"
                  }`}
                >
                  <span className="flex w-full flex-wrap items-center justify-between gap-x-2 gap-y-1 text-sm font-semibold">
                    {RESPONSES[key].label}
                    {suggested && (
                      <span className="rounded-full bg-primary/30 px-1.5 py-0.5 text-[11px] leading-none font-semibold text-foreground">
                        Suggested
                      </span>
                    )}
                  </span>
                  <span className="mt-0.5 text-xs text-muted">{responseHint(alert, key)}</span>
                </FormButton>
              );
            })}
          </div>
          <div className="mt-1 flex flex-wrap items-center justify-between gap-x-4 sm:mt-3">
            <a
              href={`#suggestion-${alert.id}`}
              className="inline-flex min-h-11 items-center text-xs font-semibold text-primary-light hover:underline sm:min-h-0 sm:pointer-coarse:min-h-11"
            >
              Why this is suggested ↓
            </a>
            <FormButton
              name="response"
              value="none"
              className="inline-flex min-h-11 items-center text-xs font-medium text-muted underline-offset-2 hover:text-foreground hover:underline disabled:cursor-not-allowed disabled:opacity-60 sm:min-h-0 sm:pointer-coarse:min-h-11"
            >
              No action needed
            </FormButton>
          </div>
        </form>
      ) : (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-background px-3.5 py-3">
          <p className="min-w-0 text-sm">
            <span className="text-muted">Response logged: </span>
            <span className="font-semibold">{alert.response ? RESPONSES[alert.response].logged : "Resolved"}</span>
            {alert.resolvedAt && <span className="text-xs text-muted"> · {timeAgo(alert.resolvedAt)}</span>}
          </p>
          <form action={reopenAlert}>
            <input type="hidden" name="id" value={alert.id} />
            <FormButton className={smallButton}>
              <Icon path={ICON.undo} className="h-3.5 w-3.5" />
              Reopen
            </FormButton>
          </form>
        </div>
      )}
    </article>
  );
}

export default async function PricesPage({ searchParams }: Props) {
  const user = (await getSessionUser())!;
  const [data, params] = await Promise.all([loadResearch(user.workspaceId), searchParams]);
  const filter = params.filter === "urgent" || params.filter === "resolved" ? params.filter : "all";

  const alerts = alertViews(data);
  const open = alerts.filter((a) => a.status === "open");
  const urgent = open.filter((a) => a.severity === "high");
  const resolved = alerts
    .filter((a) => a.status === "resolved")
    .sort((a, b) => (b.resolvedAt ?? "").localeCompare(a.resolvedAt ?? ""));

  const shown = filter === "urgent" ? urgent : filter === "resolved" ? resolved : [...open, ...resolved];
  const matrix = buildMatrix(data, { trackedOnly: true });
  const ideas = suggestions(alerts);

  const filters = [
    { key: "all", label: "All", count: alerts.length, href: BASE },
    { key: "urgent", label: "Urgent", count: urgent.length, href: `${BASE}?filter=urgent` },
    { key: "resolved", label: "Resolved", count: resolved.length, href: `${BASE}?filter=resolved` },
  ];

  const emptyCopy =
    filter === "urgent"
      ? { title: "No urgent alerts", body: "Nothing needs a quick response right now." }
      : filter === "resolved"
        ? { title: "No resolved alerts yet", body: "Alerts move here once you log a response." }
        : { title: "No alerts yet", body: "Alerts appear when a competitor changes the price of a product you track." };

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      <PageHeader
        title="Price intelligence"
        subtitle="Competitor price changes on the products you track, and how to respond."
      >
        {urgent.length > 0 ? (
          <span className="inline-flex items-center gap-2 rounded-full border border-danger/40 bg-danger/10 px-3.5 py-1.5 text-xs font-semibold text-danger">
            <Icon path={ICON.alert} className="h-3.5 w-3.5" />
            {urgent.length} urgent {urgent.length === 1 ? "alert" : "alerts"}
          </span>
        ) : (
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3.5 py-1.5 text-xs font-medium text-muted">
            <Icon path={ICON.check} className="h-3.5 w-3.5" />
            No urgent alerts
          </span>
        )}
      </PageHeader>

      <section aria-labelledby="alerts-heading" className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="alerts-heading" className="text-sm font-semibold">
            Alerts
          </h2>
          <nav aria-label="Filter alerts">
            <ul className="flex flex-wrap gap-2">
              {filters.map((item) => {
                const current = item.key === filter;
                return (
                  <li key={item.key}>
                    <Link
                      href={item.href}
                      scroll={false}
                      aria-current={current ? "true" : undefined}
                      className={`inline-flex h-11 items-center gap-1.5 rounded-full border px-4 text-sm font-medium transition-colors sm:h-8 sm:px-3.5 sm:text-xs sm:pointer-coarse:h-11 ${
                        current
                          ? "border-primary/40 bg-primary/15 text-foreground"
                          : "border-border text-muted hover:border-muted/50 hover:text-foreground"
                      }`}
                    >
                      {item.label}
                      <span className="tabular-nums opacity-80">{item.count}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>

        {shown.length === 0 ? (
          <EmptyState title={emptyCopy.title}>{emptyCopy.body}</EmptyState>
        ) : (
          <ul className="flex flex-col gap-3">
            {shown.map((alert) => (
              <li key={alert.id}>
                <AlertCard alert={alert} />
              </li>
            ))}
          </ul>
        )}

        <p className="text-xs leading-relaxed text-muted">
          Logging a response records your decision and closes the alert. It doesn&apos;t change any
          price in your store.
        </p>
      </section>

      <Card
        title="Competitive pricing matrix"
        subtitle="Your price beside each competitor's, for every tracked product."
      >
        {matrix.rows.length === 0 ? (
          <EmptyState title="No products tracked">
            <Link href="/dashboard/research/competitors" className="font-semibold text-primary-light hover:underline">
              Choose products to track
            </Link>
          </EmptyState>
        ) : matrix.columns.length === 0 ? (
          <EmptyState title="No competitor prices yet">
            None of your competitors has price data for the tracked products.
          </EmptyState>
        ) : (
          <>
            {/* Below lg the matrix reads as one card per product; from lg it is a table. */}
            <ul className="flex flex-col gap-3 lg:hidden">
              {matrix.rows.map((row) => (
                <li key={row.product.id} className="rounded-xl border border-border bg-background p-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium break-words">{row.product.name}</p>
                      <p className="mt-0.5 text-xs text-muted">{row.product.sku}</p>
                    </div>
                    <PositionChip position={row.position} />
                  </div>
                  <dl className="mt-3 flex flex-col gap-2 text-sm">
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-muted">Your price</dt>
                      <dd className="font-semibold tabular-nums">{fmtCents(row.product.priceCents)}</dd>
                    </div>
                    {row.cells.map((cell, i) => (
                      <div key={cell.competitorId} className="flex items-center justify-between gap-3">
                        <dt className="min-w-0 break-words text-muted">{matrix.columns[i].name}</dt>
                        <dd className="flex shrink-0 items-center gap-2 tabular-nums">
                          {cell.changePct !== null && <ChangeChip pct={cell.changePct} />}
                          {cell.priceCents === null ? <span className="text-muted">No data</span> : fmtCents(cell.priceCents)}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </li>
              ))}
            </ul>

            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full min-w-[640px] text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs tracking-wide text-muted uppercase">
                    <th scope="col" className="py-3 pr-4 font-medium">Product</th>
                    <th scope="col" className="px-4 py-3 text-right font-medium">Your price</th>
                    {matrix.columns.map((competitor) => (
                      <th key={competitor.id} scope="col" className="px-4 py-3 text-right font-medium">
                        {competitor.name}
                      </th>
                    ))}
                    <th scope="col" className="py-3 pl-4 text-right font-medium">Position</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {matrix.rows.map((row) => (
                    <tr key={row.product.id}>
                      <th scope="row" className="py-3.5 pr-4 text-left font-medium">
                        {row.product.name}
                        <span className="mt-0.5 block text-xs font-normal text-muted">{row.product.sku}</span>
                      </th>
                      <td className="px-4 py-3.5 text-right font-semibold tabular-nums">
                        {fmtCents(row.product.priceCents)}
                      </td>
                      {row.cells.map((cell) => (
                        <td key={cell.competitorId} className="px-4 py-3.5 text-right tabular-nums">
                          {cell.priceCents === null ? (
                            <span className="text-muted">No data</span>
                          ) : (
                            <span className="inline-flex flex-col items-end gap-1">
                              {fmtCents(cell.priceCents)}
                              {cell.changePct !== null && <ChangeChip pct={cell.changePct} />}
                            </span>
                          )}
                        </td>
                      ))}
                      <td className="py-3.5 pl-4 text-right">
                        <PositionChip position={row.position} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        <p className="mt-4 text-xs leading-relaxed text-muted">
          Position compares your price with the lowest competitor price: <strong className="font-semibold text-foreground">Lowest price</strong> is
          at or below it, <strong className="font-semibold text-foreground">Competitive</strong> is up to 10% above, and{" "}
          <strong className="font-semibold text-foreground">Review</strong> is more than 10% above.
          {matrix.withoutData.length > 0 && matrix.rows.length > 0 && (
            <> No price data yet for {matrix.withoutData.map((c) => c.name).join(", ")}.</>
          )}
        </p>
      </Card>

      <Card
        title="Suggested responses"
        subtitle="One suggestion per open alert, chosen by simple rules from the kind of price change. Impact figures are sample estimates."
      >
        {ideas.length === 0 ? (
          <EmptyState title="Nothing to suggest">Suggestions appear when an alert is open.</EmptyState>
        ) : (
          <ul className="grid grid-cols-1 gap-3 xl:grid-cols-3">
            {ideas.map((idea) => (
              <li
                key={idea.alertId}
                id={`suggestion-${idea.alertId}`}
                className="flex min-w-0 scroll-mt-24 flex-col rounded-xl border border-border bg-background p-4"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-primary/15 px-2 py-0.5 text-xs font-semibold text-primary-light">
                    {RESPONSES[idea.response].label}
                  </span>
                  <SeverityChip severity={idea.severity} />
                </div>
                <h3 className="mt-2.5 text-sm font-semibold break-words">{idea.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{idea.body}</p>
                {idea.impact && (
                  <p className="mt-auto pt-3 text-xs text-muted">
                    <span className="font-semibold text-star">Sample estimate:</span> {idea.impact}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
