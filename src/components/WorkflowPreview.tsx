import type { ReactNode } from "react";
import { platforms, stages, type StageId } from "@/data/site";
import { Glyph, GLYPH, STAGE_GLYPH } from "./HomeIcons";
import PlatformIcon from "./PlatformIcon";

const budgetBars = [
  { name: "Meta", width: "48%", barClass: "bg-meta" },
  { name: "TikTok", width: "34%", barClass: "bg-tiktok" },
  { name: "Snapchat", width: "18%", barClass: "bg-snapchat" },
];

/** What each step shows for the sample campaign: a headline, one line, and detail for wider screens. */
const cards: Record<StageId, { title: ReactNode; line: ReactNode; extra: ReactNode }> = {
  research: {
    title: (
      <>
        Promotion spotted
        <span className="rounded-full bg-danger/15 px-1.5 py-0.5 text-[10px] font-semibold text-danger tabular-nums">−20%</span>
      </>
    ),
    line: "Competitor B · Smart Watch Series 5",
    extra: (
      <>
        <p className="flex flex-wrap items-baseline gap-x-1.5 tabular-nums">
          <span className="text-[11px] text-muted line-through">$299.99</span>
          <span className="text-sm font-bold">$239.99</span>
        </p>
        <p className="mt-2 inline-flex rounded-md border border-primary/30 bg-primary/10 px-2 py-1 text-[10px] font-medium text-primary-light">
          Response: Value bundle
        </p>
      </>
    ),
  },
  creative: {
    title: "Campaign idea",
    line: "Bundle campaign for Smart Watch Series 5",
    extra: (
      <>
        <ul className="flex flex-col gap-1 text-[11px] text-foreground/85">
          {["Hook in the first 3 seconds", "Captions on"].map((item) => (
            <li key={item} className="flex items-center gap-1.5">
              <Glyph path={GLYPH.check} className="h-3 w-3 text-accent" />
              {item}
            </li>
          ))}
        </ul>
        <p className="mt-2 flex gap-1">
          {["TOF", "MOF", "BOF"].map((stage) => (
            <span key={stage} className="rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-[10px] text-muted">
              {stage}
            </span>
          ))}
        </p>
      </>
    ),
  },
  launch: {
    title: "Live on 3 platforms",
    line: (
      <span className="flex flex-wrap gap-x-2.5 gap-y-1">
        {platforms.map((platform) => (
          <span key={platform.id} className="inline-flex items-center gap-1">
            <PlatformIcon platform={platform.id} className={`h-3.5 w-3.5 ${platform.colorClass}`} />
            {platform.name}
          </span>
        ))}
      </span>
    ),
    extra: (
      <>
        <p className="inline-flex items-center gap-1.5 rounded-md border border-accent/30 bg-accent/10 px-2 py-1 text-[10px] font-medium text-accent">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          Specs adapted per platform
        </p>
        <p className="mt-2 font-mono text-[10px] text-muted">1 build · 12 placements</p>
      </>
    ),
  },
  automation: {
    title: "Budget rebalanced",
    line: (
      <span className="font-mono text-[10px]">
        <span className="text-primary-light">if CPA &gt; target</span> → <span className="text-accent">pause ad set</span>
      </span>
    ),
    extra: (
      <ul className="flex flex-col gap-1.5">
        {budgetBars.map((bar) => (
          <li key={bar.name} className="flex items-center gap-2 text-[10px] text-muted">
            <span className="w-12 shrink-0">{bar.name}</span>
            <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-raised">
              <span className={`block h-full rounded-full ${bar.barClass}`} style={{ width: bar.width }} />
            </span>
          </li>
        ))}
      </ul>
    ),
  },
  reporting: {
    title: "Report ready",
    line: (
      <span className="tabular-nums">
        ROAS <span className="font-semibold text-foreground">3.4×</span> · CPA <span className="font-semibold text-foreground">$11.20</span>
      </span>
    ),
    extra: (
      <>
        <svg viewBox="0 0 84 24" className="h-6 w-full text-accent" preserveAspectRatio="none">
          <polyline
            points="0,19 12,17 24,14 36,15 48,10 60,11 72,6 82,4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <p className="mt-2 flex gap-1">
          {["PDF", "CSV"].map((format) => (
            <span key={format} className="rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-[10px] text-muted">
              {format}
            </span>
          ))}
        </p>
      </>
    ),
  },
};

/**
 * Hero visual: one sample campaign moving through the five steps.
 * Decorative, and its figures are illustrative, so the whole block is hidden
 * from assistive tech; the workflow section below tells the same story in text.
 *
 * Phones: a compact list (step name left, headline right). sm–lg: the same list
 * with the detail in a third column. lg+: five columns.
 */
export default function WorkflowPreview() {
  return (
    <div aria-hidden="true" className="relative mx-auto mt-12 max-w-xl sm:mt-16 sm:max-w-2xl lg:max-w-none">
      {/* Glow behind the frame */}
      <div className="absolute -inset-3 rounded-[2rem] bg-gradient-to-r from-primary/25 via-accent/10 to-primary/25 blur-2xl sm:-inset-6" />

      <div className="gradient-border relative rounded-2xl bg-surface shadow-2xl shadow-black/50">
        {/* Title bar */}
        <div className="flex items-center gap-3 border-b border-border px-4 py-3 sm:px-5">
          <span className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-danger/70" />
            <span className="h-2.5 w-2.5 rounded-full bg-star/70" />
            <span className="h-2.5 w-2.5 rounded-full bg-accent/70" />
          </span>
          <span className="min-w-0 flex-1 truncate text-right text-[11px] text-muted sm:text-center">
            Campaign · <span className="font-medium text-foreground/90">Smart Watch bundle</span>
          </span>
          <span className="hidden rounded-full border border-accent/30 bg-accent/10 px-2.5 py-0.5 text-[11px] font-medium text-accent sm:inline-flex">
            5 steps · 1 workspace
          </span>
        </div>

        <ol className="grid gap-4 p-3 sm:p-5 lg:grid-cols-5 lg:gap-3 xl:gap-4">
          {stages.map((stage, i) => {
            const card = cards[stage.id];
            return (
              <li key={stage.id} className="relative">
                <div className="relative flex h-full items-center gap-3 rounded-xl border border-border bg-background/60 p-3 sm:gap-5 sm:p-4 lg:block lg:p-3 xl:p-4">
                  {/* Lights up in turn, step after step */}
                  <span
                    className="animate-stage pointer-events-none absolute inset-0 rounded-xl shadow-[0_0_28px_-8px] shadow-primary-light/70 ring-1 ring-primary-light/70"
                    style={{ animationDelay: `${i * 2}s` }}
                  />

                  <div className="flex w-[6.5rem] shrink-0 items-center gap-2.5 sm:w-32 lg:w-auto">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-primary/25 to-accent/10 text-primary-light ring-1 ring-primary/25">
                      <Glyph path={STAGE_GLYPH[stage.id]} />
                    </span>
                    <div className="min-w-0 lg:flex lg:flex-1 lg:items-center lg:justify-between lg:gap-2">
                      <p className="text-[11px] font-semibold tracking-wider text-foreground/90 uppercase">{stage.label}</p>
                      <p className="font-mono text-[10px] text-muted lg:text-[11px]">0{i + 1}</p>
                    </div>
                  </div>

                  <div className="min-w-0 flex-1 text-left sm:flex sm:items-center sm:gap-5 lg:mt-3.5 lg:block">
                    <div className="min-w-0 sm:flex-1">
                      <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs font-semibold">{card.title}</p>
                      <div className="mt-1 text-[11px] leading-snug text-muted">{card.line}</div>
                    </div>
                    <div className="hidden sm:block sm:w-44 sm:shrink-0 lg:mt-2.5 lg:w-auto">{card.extra}</div>
                  </div>
                </div>

                {i < stages.length - 1 && (
                  <span className="absolute -bottom-[1.125rem] left-1/2 z-10 flex h-5 w-5 -translate-x-1/2 items-center justify-center rounded-full border border-border bg-surface text-primary-light lg:top-1/2 lg:-right-4 lg:bottom-auto lg:left-auto lg:translate-x-0 lg:-translate-y-1/2 xl:-right-[1.125rem]">
                    <Glyph path={GLYPH.arrowRight} className="h-3 w-3 rotate-90 lg:rotate-0" />
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
