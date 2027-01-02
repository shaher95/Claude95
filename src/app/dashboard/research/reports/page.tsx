import type { Metadata } from "next";
import { getSessionUser } from "@/lib/auth";
import { fmtCents, fmtDate } from "@/lib/format";
import { generatedAt, loadResearch } from "@/lib/research";
import {
  POSITIONS,
  RESPONSES,
  buildReport,
  reportEmail,
  type Finding,
  type Position,
  type Severity,
} from "@/lib/research-model";
import PrintButton from "@/components/research/PrintButton";
import { ICON, Icon, PageHeader, quietButton } from "@/components/research/ui";

export const metadata: Metadata = { title: "Reports | AdOrbit" };

// The report is a white page, so its chips use light-surface colours of their own.
const paperChip = "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold whitespace-nowrap";

const PAPER_POSITION: Record<Position, { chip: string; icon: string }> = {
  lowest: { chip: "bg-emerald-100 text-emerald-800", icon: ICON.check },
  competitive: { chip: "bg-indigo-100 text-indigo-800", icon: ICON.equal },
  review: { chip: "bg-amber-100 text-amber-900", icon: ICON.alert },
};

function PaperPosition({ position }: { position: Position | null }) {
  if (!position) return <span className="text-xs text-slate-600">No data</span>;
  const style = PAPER_POSITION[position];
  return (
    <span className={`${paperChip} ${style.chip}`}>
      <Icon path={style.icon} className="h-3 w-3" />
      {POSITIONS[position].label}
    </span>
  );
}

function PaperPriority({ severity }: { severity: Severity }) {
  return severity === "high" ? (
    <span className={`${paperChip} bg-rose-100 text-rose-800`}>
      <Icon path={ICON.alert} className="h-3 w-3" />
      Urgent
    </span>
  ) : (
    <span className={`${paperChip} bg-slate-100 text-slate-700`}>Low priority</span>
  );
}

const FINDING_STYLE: Record<Finding["tone"], { box: string; icon: string; iconColor: string }> = {
  good: { box: "border-emerald-200 bg-emerald-50", icon: ICON.check, iconColor: "text-emerald-700" },
  warn: { box: "border-rose-200 bg-rose-50", icon: ICON.alert, iconColor: "text-rose-700" },
  info: { box: "border-slate-200 bg-slate-50", icon: ICON.scale, iconColor: "text-slate-700" },
};

// `break-after-avoid` keeps a printed heading on the same page as the content it introduces.
const sectionTitle = "break-after-avoid text-xs font-semibold tracking-widest text-slate-500 uppercase";

export default async function ReportsPage() {
  const user = (await getSessionUser())!;
  const data = await loadResearch(user.workspaceId);
  const report = buildReport(data);
  const { summary, matrix } = report;
  const dateLabel = fmtDate(generatedAt());

  const email = reportEmail(report, user.workspaceName, dateLabel);
  const mailto = `mailto:?subject=${encodeURIComponent(email.subject)}&body=${encodeURIComponent(
    email.body.replace(/\n/g, "\r\n")
  )}`;

  const tiles = [
    { label: "Competitors tracked", value: summary.competitorCount },
    { label: "Products tracked", value: summary.trackedCount },
    { label: "Open alerts", value: summary.openAlerts },
    { label: "Suggested responses", value: report.suggestions.length },
  ];

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      <div className="print:hidden">
        <PageHeader
          title="Reports"
          subtitle="A summary of your competitive position to print, export or email."
        >
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap">
            <PrintButton />
            <a href="/dashboard/research/reports/export" download className={quietButton}>
              <Icon path={ICON.download} />
              Download CSV
            </a>
            <a href={mailto} className={quietButton}>
              <Icon path={ICON.mail} />
              Email summary
            </a>
          </div>
        </PageHeader>
      </div>

      <article
        aria-label="Competitive intelligence report"
        className="print-exact rounded-2xl bg-white p-5 text-slate-900 shadow-xl shadow-black/30 sm:p-8 lg:p-10 print:rounded-none print:p-0 print:shadow-none"
      >
        <header className="border-b border-slate-200 pb-5">
          <p className="text-xs font-semibold tracking-widest text-indigo-700 uppercase">AdOrbit market research</p>
          <h2 className="mt-2 text-xl font-bold tracking-tight break-words sm:text-2xl">
            Competitive intelligence report
          </h2>
          <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-600">
            <span className="break-words">{user.workspaceName}</span>
            <span aria-hidden="true">·</span>
            <span>Generated {dateLabel}</span>
            <span className={`${paperChip} bg-amber-100 text-amber-900`}>Sample data</span>
          </p>
        </header>

        <section className="mt-6">
          <h3 className={sectionTitle}>Executive summary</h3>
          <dl className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {tiles.map((tile) => (
              <div key={tile.label} className="min-w-0 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <dd className="text-2xl font-bold sm:text-3xl">{tile.value}</dd>
                <dt className="mt-1 text-xs leading-snug text-slate-600">{tile.label}</dt>
              </div>
            ))}
          </dl>
        </section>

        <section className="mt-7">
          <h3 className={sectionTitle}>Key findings</h3>
          <ul className="mt-3 flex flex-col gap-2.5">
            {report.findings.map((finding) => {
              const style = FINDING_STYLE[finding.tone];
              return (
                <li key={finding.title} className={`flex items-start gap-3 rounded-xl border p-3.5 ${style.box}`}>
                  <Icon path={style.icon} className={`mt-0.5 h-4 w-4 ${style.iconColor}`} />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">{finding.title}</p>
                    <p className="mt-0.5 text-sm leading-relaxed break-words text-slate-700">{finding.body}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="mt-7">
          <h3 className={sectionTitle}>Competitive pricing overview</h3>
          {matrix.rows.length === 0 ? (
            <p className="mt-3 rounded-xl border border-dashed border-slate-300 px-4 py-6 text-center text-sm text-slate-600">
              No products are tracked, so there is nothing to compare.
            </p>
          ) : (
            <>
              {/* Phones read one card per product; wider screens and the printed page get the table. */}
              <ul className="mt-3 flex flex-col gap-2.5 sm:hidden print:hidden">
                {matrix.rows.map((row) => (
                  <li key={row.product.id} className="rounded-xl border border-slate-200 p-3.5">
                    <div className="flex items-start justify-between gap-3">
                      <p className="min-w-0 text-sm font-semibold break-words">{row.product.name}</p>
                      <PaperPosition position={row.position} />
                    </div>
                    <dl className="mt-2.5 grid grid-cols-3 gap-2 text-sm">
                      <div>
                        <dt className="text-xs text-slate-600">Your price</dt>
                        <dd className="mt-0.5 font-semibold tabular-nums">{fmtCents(row.product.priceCents)}</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-slate-600">Market low</dt>
                        <dd className="mt-0.5 tabular-nums">{row.lowCents === null ? "—" : fmtCents(row.lowCents)}</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-slate-600">Market high</dt>
                        <dd className="mt-0.5 tabular-nums">{row.highCents === null ? "—" : fmtCents(row.highCents)}</dd>
                      </div>
                    </dl>
                  </li>
                ))}
              </ul>

              <div className="mt-3 hidden sm:block print:block">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-300 text-left text-xs tracking-wide text-slate-600 uppercase">
                      <th scope="col" className="py-2.5 pr-3 font-semibold">Product</th>
                      <th scope="col" className="px-3 py-2.5 text-right font-semibold">Your price</th>
                      <th scope="col" className="px-3 py-2.5 text-right font-semibold">Market low</th>
                      <th scope="col" className="px-3 py-2.5 text-right font-semibold">Market high</th>
                      <th scope="col" className="py-2.5 pl-3 text-right font-semibold">Position</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {matrix.rows.map((row) => (
                      <tr key={row.product.id}>
                        <th scope="row" className="py-3 pr-3 text-left font-medium break-words">{row.product.name}</th>
                        <td className="px-3 py-3 text-right font-semibold tabular-nums">{fmtCents(row.product.priceCents)}</td>
                        <td className="px-3 py-3 text-right tabular-nums">{row.lowCents === null ? "—" : fmtCents(row.lowCents)}</td>
                        <td className="px-3 py-3 text-right tabular-nums">{row.highCents === null ? "—" : fmtCents(row.highCents)}</td>
                        <td className="py-3 pl-3 text-right">
                          <PaperPosition position={row.position} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-slate-600">
                Market low and high are the lowest and highest competitor prices. Position compares your price with the
                market low: at or below it is &ldquo;Lowest price&rdquo;, up to 10% above is &ldquo;Competitive&rdquo;, more
                than 10% above is &ldquo;Review&rdquo;.
              </p>
            </>
          )}
        </section>

        <section className="mt-7">
          <h3 className={sectionTitle}>Suggested responses</h3>
          {report.suggestions.length === 0 ? (
            <p className="mt-3 rounded-xl border border-dashed border-slate-300 px-4 py-6 text-center text-sm text-slate-600">
              No alerts are open, so there are no suggestions.
            </p>
          ) : (
            <ul className="mt-3 flex flex-col gap-2.5">
              {report.suggestions.map((suggestion) => (
                <li key={suggestion.alertId} className="break-inside-avoid rounded-xl border border-slate-200 p-3.5">
                  <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1.5">
                    <p className="min-w-0 text-sm font-semibold break-words">{suggestion.title}</p>
                    <PaperPriority severity={suggestion.severity} />
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                    <span className="font-semibold text-slate-900">{RESPONSES[suggestion.response].label}.</span>{" "}
                    {suggestion.body}
                  </p>
                  {suggestion.impact && (
                    <p className="mt-1.5 text-xs text-slate-600">
                      <span className="font-semibold text-amber-800">Sample estimate:</span> {suggestion.impact}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>

        <footer className="mt-8 border-t border-slate-200 pt-4 text-xs leading-relaxed text-slate-600">
          Generated by AdOrbit on {dateLabel}. This report uses sample data, not real market prices. Suggestions follow
          simple rules based on the kind of price change.
        </footer>
      </article>

      <section className="rounded-2xl border border-border bg-surface p-4 sm:p-6 print:hidden">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <h2 className="text-sm font-semibold">White-label reports</h2>
          <span className="rounded-full border border-border bg-surface-raised px-2.5 py-0.5 text-[11px] font-semibold text-muted">
            Not available yet
          </span>
        </div>
        <p className="mt-1.5 text-sm leading-relaxed text-muted">
          Planned for agencies: put your own branding on reports before sending them to clients.
        </p>
        <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {["Your logo", "Custom colour scheme", "Client-specific notes"].map((item) => (
            <li
              key={item}
              className="rounded-xl border border-dashed border-border px-3.5 py-3 text-sm text-muted"
            >
              {item}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
