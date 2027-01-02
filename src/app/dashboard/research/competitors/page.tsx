import type { Metadata } from "next";
import { getSessionUser } from "@/lib/auth";
import { restoreSampleCompetitors } from "@/lib/actions/research";
import { loadResearch, SAMPLE_COMPETITOR_COUNT } from "@/lib/research";
import { MAX_COMPETITORS, alertViews, buildMatrix } from "@/lib/research-model";
import AddCompetitorForm from "@/components/research/AddCompetitorForm";
import FormButton from "@/components/research/FormButton";
import ProductTracker from "@/components/research/ProductTracker";
import RemoveCompetitor from "@/components/research/RemoveCompetitor";
import { Card, EmptyState, ICON, Icon, PageHeader, smallButton } from "@/components/research/ui";

export const metadata: Metadata = { title: "Competitors | AdOrbit" };

/** "Competitor A" → "CA", "Acme" → "A": enough to tell the cards apart at a glance. */
function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const first = words[0]?.charAt(0) ?? "";
  const last = words.length > 1 ? words[words.length - 1].charAt(0) : "";
  return (first + last).toUpperCase();
}

export default async function CompetitorsPage() {
  const user = (await getSessionUser())!;
  const data = await loadResearch(user.workspaceId);

  const alerts = alertViews(data);
  const tracked = new Set(data.products.filter((p) => p.tracked).map((p) => p.id));
  // All products, so the tracking list can show how each compares before it is tracked.
  const allProducts = buildMatrix(data, { trackedOnly: false });
  const vsAvg = new Map(allProducts.rows.map((row) => [row.product.id, row.vsAvgPct]));

  const cards = data.competitors.map((competitor) => {
    const priced = data.prices.filter((p) => p.competitorId === competitor.id);
    return {
      competitor,
      hasPrices: priced.length > 0,
      trackedWithPrices: priced.filter((p) => tracked.has(p.productId)).length,
      openAlerts: alerts.filter((a) => a.competitorId === competitor.id && a.status === "open").length,
    };
  });

  const sampleMissing = data.competitors.filter((c) => c.isSample).length < SAMPLE_COMPETITOR_COUNT;
  const atLimit = data.competitors.length >= MAX_COMPETITORS;

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      <PageHeader title="Competitors" subtitle="Choose which competitors and products to compare.">
        <AddCompetitorForm atLimit={atLimit} limit={MAX_COMPETITORS} />
      </PageHeader>

      <section aria-labelledby="competitors-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="competitors-heading" className="text-sm font-semibold">
            Active competitors ({data.competitors.length})
          </h2>
          {sampleMissing && (
            <form action={restoreSampleCompetitors}>
              <FormButton className={smallButton}>
                <Icon path={ICON.undo} className="h-3.5 w-3.5" />
                Restore sample competitors
              </FormButton>
            </form>
          )}
        </div>

        {cards.length === 0 ? (
          <div className="mt-3">
            <EmptyState title="No competitors yet">
              Add a competitor above, or restore the sample competitors to see the workflow with data.
            </EmptyState>
          </div>
        ) : (
          <ul className="mt-3 grid grid-cols-1 gap-3 sm:gap-4 lg:grid-cols-2 xl:grid-cols-3">
            {cards.map(({ competitor, hasPrices, trackedWithPrices, openAlerts }) => (
              <li key={competitor.id} className="flex min-w-0 flex-col rounded-2xl border border-border bg-surface p-4 sm:p-5">
                <div className="flex items-start gap-3">
                  <span
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-raised text-sm font-bold text-primary-light ring-1 ring-border"
                    aria-hidden="true"
                  >
                    {initials(competitor.name)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-semibold break-words">{competitor.name}</h3>
                    <p className="mt-0.5 text-xs break-all text-muted">{competitor.domain}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-surface-raised px-2 py-0.5 text-[11px] font-semibold text-muted">
                    {competitor.category}
                  </span>
                </div>

                <dl className="mt-4 flex flex-col gap-2 text-sm">
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-muted">Prices</dt>
                    <dd className="font-medium">
                      {hasPrices ? (
                        <span className="inline-flex items-center gap-1.5 text-star">
                          <span className="h-1.5 w-1.5 rounded-full bg-star" aria-hidden="true" />
                          Sample data
                        </span>
                      ) : (
                        <span className="text-muted">No price data yet</span>
                      )}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-muted">Tracked products with prices</dt>
                    <dd className="font-medium tabular-nums">{trackedWithPrices}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-muted">Open alerts</dt>
                    <dd className="font-medium tabular-nums">{openAlerts}</dd>
                  </div>
                </dl>

                <div className="mt-4 flex justify-end border-t border-border pt-3.5">
                  <RemoveCompetitor id={competitor.id} name={competitor.name} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Card
        title="Product benchmarking"
        subtitle="Choose the products to compare across all competitors. Only tracked products appear in alerts, the pricing matrix and reports."
      >
        <ProductTracker
          competitorCount={data.competitors.length}
          products={data.products.map((product) => ({
            ...product,
            vsAvgPct: vsAvg.get(product.id) ?? null,
          }))}
        />
      </Card>
    </div>
  );
}
