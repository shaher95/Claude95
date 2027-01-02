"use client";

import { useActionState, useState } from "react";
import { saveTrackedProducts } from "@/lib/actions/research";
import { fmtCents, fmtPct } from "@/lib/format";
import { ICON, Icon, inputClass, primaryButton } from "./ui";

export type TrackerProduct = {
  id: string;
  name: string;
  sku: string;
  priceCents: number;
  tracked: boolean;
  /** Your price against the competitor average, in percent; null without competitor prices. */
  vsAvgPct: number | null;
};

export default function ProductTracker({
  products,
  competitorCount,
}: {
  products: TrackerProduct[];
  competitorCount: number;
}) {
  const [selected, setSelected] = useState(
    () => new Set(products.filter((p) => p.tracked).map((p) => p.id))
  );
  const [query, setQuery] = useState("");
  const [state, formAction, pending] = useActionState(saveTrackedProducts, null);

  const needle = query.trim().toLowerCase();
  const matches = (p: TrackerProduct) =>
    !needle || p.name.toLowerCase().includes(needle) || p.sku.toLowerCase().includes(needle);
  const visibleCount = products.filter(matches).length;

  // "Changed" compares the ticks on screen with what is saved (the `tracked` flags from the server).
  const changed = products.some((p) => p.tracked !== selected.has(p.id));

  function toggle(id: string) {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <form action={formAction}>
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-0 flex-1 basis-56">
          <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-muted">
            <Icon path={ICON.search} />
          </span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            // Enter in the search box filters; it should not save the selection.
            onKeyDown={(event) => {
              if (event.key === "Enter") event.preventDefault();
            }}
            aria-label="Search products"
            placeholder="Search products…"
            className={`${inputClass} pl-10`}
          />
        </div>
        <span className="inline-flex shrink-0 items-center rounded-full bg-primary/15 px-2.5 py-1 text-xs font-semibold text-primary-light tabular-nums">
          {selected.size} selected
        </span>
      </div>

      <ul className="mt-4 flex flex-col gap-2">
        {products.map((product) => {
          const on = selected.has(product.id);
          return (
            // Filtered-out rows stay in the form (hidden) so saving never drops their ticks.
            <li key={product.id} hidden={!matches(product)}>
              <label
                className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-3 transition-colors ${
                  on ? "border-primary/40 bg-primary/10" : "border-border bg-background hover:border-muted/40"
                }`}
              >
                <input
                  type="checkbox"
                  name="tracked"
                  value={product.id}
                  checked={on}
                  onChange={() => toggle(product.id)}
                  className="h-5 w-5 shrink-0 accent-primary"
                />
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="text-sm font-medium break-words">{product.name}</span>
                    {on && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-primary/30 px-2 py-0.5 text-[11px] leading-none font-semibold text-foreground">
                        <Icon path={ICON.check} className="h-3 w-3" />
                        Tracking
                      </span>
                    )}
                  </span>
                  <span className="mt-0.5 block text-xs text-muted">
                    {product.sku} · Your price {fmtCents(product.priceCents)}
                  </span>
                </span>
                {product.vsAvgPct !== null && (
                  <span className="flex shrink-0 flex-col items-end text-right">
                    <span className="text-sm font-medium tabular-nums">{fmtPct(product.vsAvgPct, 1)}</span>
                    <span className="text-[11px] text-muted">vs market avg.</span>
                  </span>
                )}
              </label>
            </li>
          );
        })}
      </ul>

      {visibleCount === 0 && (
        <p className="mt-2 rounded-xl border border-dashed border-border px-4 py-6 text-center text-sm text-muted">
          No products match &ldquo;{query.trim()}&rdquo;.
        </p>
      )}

      <div className="mt-5 flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 text-sm text-muted">
          <p>
            {selected.size} {selected.size === 1 ? "product" : "products"} selected · compared across{" "}
            {competitorCount} {competitorCount === 1 ? "competitor" : "competitors"}
          </p>
          {state?.error && (
            <p role="alert" className="mt-1 text-danger">
              {state.error}
            </p>
          )}
          {state?.saved !== undefined && !changed && !pending && (
            <p role="status" className="mt-1 inline-flex items-center gap-1.5 font-medium text-accent">
              <Icon path={ICON.check} className="h-3.5 w-3.5" />
              Saved
            </p>
          )}
        </div>
        <button type="submit" disabled={pending || !changed} className={`${primaryButton} shrink-0`}>
          {pending ? "Saving…" : "Save selection"}
        </button>
      </div>
    </form>
  );
}
