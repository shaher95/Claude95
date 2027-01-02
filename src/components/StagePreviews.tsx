import { Fragment, type ReactNode } from "react";
import { platforms } from "@/data/site";
import { Glyph, GLYPH } from "./HomeIcons";
import PlatformIcon from "./PlatformIcon";

/**
 * Product previews for the five workflow steps on the homepage.
 *
 * They are pictures of the screens, not the screens themselves: decorative,
 * hidden from assistive tech, and filled with the sample data a new workspace
 * starts with (research) or illustrative figures (ads).
 */

const label = "text-[10px] font-medium tracking-wide text-muted uppercase sm:text-[11px]";
const panel = "rounded-xl border border-border bg-background/60 p-3.5 sm:p-4";

function Frame({ title, badge, children }: { title: string; badge?: ReactNode; children: ReactNode }) {
  return (
    <div aria-hidden="true" className="relative mx-auto w-full max-w-xl lg:max-w-none">
      <div className="absolute -inset-3 rounded-[2rem] bg-gradient-to-br from-primary/15 via-transparent to-accent/10 blur-2xl" />
      <div className="relative rounded-2xl border border-border bg-surface shadow-2xl shadow-black/40">
        <div className="flex items-center gap-3 border-b border-border px-4 py-3">
          <span className="flex gap-1.5">
            <span className="h-2 w-2 rounded-full bg-muted/30" />
            <span className="h-2 w-2 rounded-full bg-muted/30" />
            <span className="h-2 w-2 rounded-full bg-muted/30" />
          </span>
          <span className="text-xs font-medium text-muted">{title}</span>
          {badge && <span className="ml-auto">{badge}</span>}
        </div>
        <div className="flex flex-col gap-3 p-3 sm:gap-4 sm:p-5">{children}</div>
      </div>
    </div>
  );
}

function SampleTag() {
  return (
    <span className="rounded-full border border-star/40 bg-star/10 px-2 py-0.5 text-[11px] font-medium text-star">
      Sample data
    </span>
  );
}

/* ------------------------------------------------------------------ 01 Research */

const responses = [
  { name: "Match price", hint: "Move your price to $239.99", suggested: false },
  { name: "Value bundle", hint: "Add extras, keep your price", suggested: true },
  { name: "Premium positioning", hint: "Keep your price, lead with quality", suggested: false },
];

const matrix = [
  { product: "Wireless Headphones - Pro Model", yours: "$84.99", lowest: "$76.49", position: "review" as const },
  { product: "Smart Watch Series 5", yours: "$279.99", lowest: "$239.99", position: "review" as const },
  { product: "Bluetooth Speaker - Portable", yours: "$89.99", lowest: "$84.99", position: "competitive" as const },
];

const positionChip = {
  review: { text: "Review", chip: "bg-star/15 text-star", icon: GLYPH.alert },
  competitive: { text: "Competitive", chip: "bg-primary/20 text-primary-light", icon: GLYPH.equal },
};

export function ResearchPreview() {
  return (
    <Frame title="Price intelligence" badge={<SampleTag />}>
      <div className="rounded-xl border border-danger/35 bg-background/60 p-3.5 sm:p-4">
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-star/30 bg-star/10 text-star">
            <Glyph path={GLYPH.percent} />
          </span>
          <div className="min-w-0">
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-semibold">
              Promotion
              <span className="inline-flex items-center gap-1 rounded-full bg-danger/15 px-2 py-0.5 text-[11px] font-semibold text-danger">
                <Glyph path={GLYPH.alert} className="h-3 w-3" />
                Urgent
              </span>
              <span className="text-[11px] font-normal text-muted">5h ago</span>
            </p>
            <p className="mt-0.5 text-sm">Smart Watch Series 5</p>
            <p className="text-xs text-muted">Competitor B</p>
          </div>
        </div>

        <div className="mt-3.5 grid grid-cols-3 gap-2 rounded-lg border border-border bg-background/70 p-3 tabular-nums">
          <div className="min-w-0">
            <p className={label}>Was</p>
            <p className="mt-1 text-sm text-muted">$299.99</p>
          </div>
          <div className="min-w-0">
            <p className={label}>Now</p>
            <p className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-sm font-bold">
              $239.99
              <span className="rounded-full bg-danger/15 px-1.5 py-0.5 text-[10px] font-semibold text-danger">−20%</span>
            </p>
          </div>
          <div className="min-w-0">
            <p className={label}>Your price</p>
            <p className="mt-1 text-sm font-bold">$279.99</p>
          </div>
        </div>

        <p className={`${label} mt-3.5`}>Log your response</p>
        {/* Phones: three chips. sm+: the cards with their hints, as in the app. */}
        <div className="mt-2 flex flex-wrap gap-2 sm:grid sm:grid-cols-3">
          {responses.map((response) => (
            <div
              key={response.name}
              className={`rounded-lg border px-3 py-2 ${
                response.suggested ? "border-primary/60 bg-primary/15" : "border-border bg-background/70"
              }`}
            >
              <p className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-xs font-semibold">
                <span className="whitespace-nowrap">{response.name}</span>
                {response.suggested && (
                  <span className="rounded-full bg-primary/35 px-1.5 py-0.5 text-[10px] font-semibold text-foreground">
                    Suggested
                  </span>
                )}
              </p>
              <p className="mt-0.5 hidden text-[11px] leading-snug text-muted sm:block">{response.hint}</p>
            </div>
          ))}
        </div>
      </div>

      <div className={panel}>
        <p className="text-xs font-semibold">Competitive pricing matrix</p>
        {/* One grid for the whole table, so columns line up in every browser; cells carry the row lines. */}
        <div className="mt-2.5 grid grid-cols-[minmax(0,1fr)_auto_auto] text-xs tabular-nums sm:grid-cols-[minmax(0,1fr)_5.5rem_5.5rem_auto]">
          <p className={`${label} border-b border-border pb-2`}>Product</p>
          <p className={`${label} border-b border-border pb-2 pl-3 text-right sm:pl-4`}>Yours</p>
          <p className={`${label} hidden border-b border-border pb-2 pl-4 text-right sm:block`}>Lowest</p>
          <p className={`${label} border-b border-border pb-2 pl-3 text-right sm:pl-4`}>Position</p>
          {matrix.map((row, i) => {
            const chip = positionChip[row.position];
            const cell = `items-center ${i < matrix.length - 1 ? "border-b border-border/60 py-2.5" : "pt-2.5"}`;
            return (
              <Fragment key={row.product}>
                <p className={`flex ${cell} leading-snug font-medium`}>{row.product}</p>
                <p className={`flex ${cell} justify-end pl-3 font-semibold sm:pl-4`}>{row.yours}</p>
                <p className={`hidden ${cell} justify-end pl-4 text-muted sm:flex`}>{row.lowest}</p>
                <p className={`flex ${cell} justify-end pl-3 sm:pl-4`}>
                  <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${chip.chip}`}>
                    <Glyph path={chip.icon} className="h-3 w-3" />
                    {chip.text}
                  </span>
                </p>
              </Fragment>
            );
          })}
        </div>
      </div>
    </Frame>
  );
}

/* ------------------------------------------------------------------ 02 Create */

const funnel = [
  { short: "TOF", name: "Top of funnel", goal: "Brand awareness and reach" },
  { short: "MOF", name: "Middle of funnel", goal: "Consideration and engagement" },
  { short: "BOF", name: "Bottom of funnel", goal: "Conversion and retargeting" },
];

const videoChecklist = ["Hook viewers in the first 3 seconds", "Keep videos to 15–30 seconds", "End with a clear call to action"];

export function CreativePreview() {
  return (
    <Frame title="Creative hub">
      <div className="rounded-xl border border-primary/40 bg-primary/10 p-3.5 sm:p-4">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
          <span className={label}>Campaign idea</span>
          <span className="rounded-full bg-primary/30 px-2 py-0.5 text-[11px] font-medium text-foreground">
            Follows your response: Value bundle
          </span>
        </p>
        <p className="mt-2 text-sm font-semibold sm:text-base">Launch a bundle campaign for Smart Watch Series 5</p>
        <p className="mt-1 text-xs leading-relaxed text-muted">
          Show everything in the bundle in one frame and lead with the total value, not a discount.
        </p>
      </div>

      <div className={panel}>
        <p className="text-xs font-semibold">Campaign structure template</p>
        <ol className="mt-2.5 flex flex-col gap-2">
          {funnel.map((stage, i) => (
            <li key={stage.short} className="flex items-center gap-3 rounded-lg border border-border bg-background/70 px-3 py-2">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-primary/20 text-xs font-bold text-primary-light">
                {i + 1}
              </span>
              <span className="min-w-0 flex-1 sm:flex sm:items-baseline sm:justify-between sm:gap-3">
                <span className="block text-xs font-semibold">
                  {stage.name} <span className="font-mono text-[10px] font-normal text-muted">{stage.short}</span>
                </span>
                <span className="block text-[11px] text-muted sm:text-xs">{stage.goal}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
        {/* Phones show the idea, the funnel and one script pattern; the checklist joins from sm. */}
        <div className={`${panel} hidden sm:block`}>
          <p className="flex items-center gap-2 text-xs font-semibold">
            <Glyph path={GLYPH.play} className="h-3.5 w-3.5 text-primary-light" />
            Video ads checklist
          </p>
          <ul className="mt-2.5 flex flex-col gap-1.5 text-[11px] leading-snug text-foreground/85 sm:text-xs">
            {videoChecklist.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <Glyph path={GLYPH.check} className="mt-px h-3.5 w-3.5 text-accent" />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div className={panel}>
          <p className="flex items-center gap-2 text-xs font-semibold">
            <Glyph path={GLYPH.quote} className="h-3.5 w-3.5 text-primary-light" />
            UGC script pattern
          </p>
          <p className="mt-2.5 text-sm font-semibold">“I was skeptical, but…”</p>
          <p className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] text-muted">
            {["Doubt", "Discovery", "Transformation"].map((step, i) => (
              <span key={step} className="inline-flex items-center gap-1.5">
                {i > 0 && <Glyph path={GLYPH.arrowRight} className="h-3 w-3 text-muted/70" />}
                <span className="rounded-md border border-border bg-surface px-1.5 py-0.5">{step}</span>
              </span>
            ))}
          </p>
        </div>
      </div>
    </Frame>
  );
}

/* ------------------------------------------------------------------ 03 Launch */

const platformChip: Record<string, string> = {
  meta: "bg-meta/15",
  tiktok: "bg-tiktok/15",
  snapchat: "bg-snapchat/10",
};

export function LaunchPreview() {
  return (
    <Frame title="New campaign">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 px-1">
        <p className="text-sm font-semibold sm:text-base">Smart Watch bundle</p>
        <p className="text-xs text-muted">1 build · 3 platforms</p>
      </div>

      {platforms.map((platform) => (
        <div key={platform.id} className={panel}>
          <div className="flex items-center gap-3">
            <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${platformChip[platform.id]}`}>
              <PlatformIcon platform={platform.id} className={`h-5 w-5 ${platform.colorClass}`} />
            </span>
            <p className="text-sm font-semibold">{platform.name}</p>
            <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-accent/15 px-2 py-0.5 text-[11px] font-semibold text-accent">
              <Glyph path={GLYPH.check} className="h-3 w-3" />
              Ready
            </span>
          </div>
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {platform.placements.map((placement) => (
              <li key={placement} className="rounded-full border border-border bg-surface-raised px-2.5 py-0.5 text-[11px] text-muted">
                {placement}
              </li>
            ))}
          </ul>
        </div>
      ))}

      <div className="flex flex-col gap-3 px-1 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted">Formats, placements and specs adapted per platform</p>
        <span className="rounded-lg bg-gradient-to-r from-primary to-primary-dark px-4 py-2 text-center text-xs font-semibold text-white shadow-md shadow-primary/30">
          Launch on all three
        </span>
      </div>
    </Frame>
  );
}

/* ------------------------------------------------------------------ 04 Automate */

const budgets = [
  { id: "meta" as const, name: "Meta", share: "48%", barClass: "bg-meta", iconClass: "text-meta" },
  { id: "tiktok" as const, name: "TikTok", share: "34%", barClass: "bg-tiktok", iconClass: "text-tiktok" },
  { id: "snapchat" as const, name: "Snapchat", share: "18%", barClass: "bg-snapchat", iconClass: "text-snapchat" },
];

const logRows = [
  { id: "tiktok" as const, iconClass: "text-tiktok", text: "Paused ad set “UGC-07” — CPA $31 over $25 target", time: "2m ago", dot: "bg-danger" },
  { id: "meta" as const, iconClass: "text-meta", text: "Shifted $1,200/day from “Prospecting-US” to “Reels-Broad”", time: "18m ago", dot: "bg-accent" },
  { id: "snapchat" as const, iconClass: "text-snapchat", text: "Mirrored winning campaign “Spring-Drop” to Snap Ads", time: "1h ago", dot: "bg-primary-light" },
];

const activeRules = [
  { cond: "if CPA > target ×1.25 for 2d", then: "pause ad set" },
  { cond: "if ROAS > 3.5× for 3d", then: "scale budget +20%" },
];

export function AutomatePreview() {
  return (
    <Frame title="Automation">
      <div className="grid gap-3 sm:grid-cols-5 sm:gap-4">
        <div className={`${panel} sm:col-span-2`}>
          <p className={label}>Budget allocation · auto</p>
          <ul className="mt-3.5 flex flex-col gap-3">
            {budgets.map((budget) => (
              <li key={budget.id}>
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <PlatformIcon platform={budget.id} className={`h-3.5 w-3.5 ${budget.iconClass}`} />
                    {budget.name}
                  </span>
                  <span className="text-muted tabular-nums">{budget.share}</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-surface-raised">
                  <div className={`h-full rounded-full ${budget.barClass}`} style={{ width: budget.share }} />
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className={`${panel} sm:col-span-3`}>
          <div className="flex items-center justify-between gap-3">
            <p className={label}>Automation log</p>
            <span className="text-[11px] text-muted">Today · 14 actions</span>
          </div>
          <ul className="mt-2 flex flex-col divide-y divide-border/60">
            {logRows.map((row) => (
              <li key={row.text} className="flex items-center gap-2.5 py-2.5 last:pb-0">
                <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${row.dot}`} />
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-border bg-surface">
                  <PlatformIcon platform={row.id} className={`h-3.5 w-3.5 ${row.iconClass}`} />
                </span>
                <span className="line-clamp-2 min-w-0 flex-1 text-xs leading-snug text-foreground/85">{row.text}</span>
                <span className="shrink-0 text-[11px] text-muted tabular-nums">{row.time}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* From sm only: on phones the band of example rules follows straight after this preview. */}
      <div className={`${panel} hidden sm:block`}>
        <p className={label}>Active rules</p>
        <ul className="mt-2.5 flex flex-col gap-2">
          {activeRules.map((rule) => (
            <li key={rule.cond} className="flex items-center gap-3 rounded-lg border border-border bg-background/70 px-3 py-2">
              <span className="min-w-0 flex-1 font-mono text-[11px] leading-snug sm:text-xs">
                <span className="text-primary-light">{rule.cond}</span> <span className="text-muted">→</span>{" "}
                <span className="text-accent">{rule.then}</span>
              </span>
              <span className="flex h-4 w-7 shrink-0 items-center justify-end rounded-full bg-accent/80 px-0.5">
                <span className="h-3 w-3 rounded-full bg-white" />
              </span>
            </li>
          ))}
        </ul>
      </div>
    </Frame>
  );
}

/* ------------------------------------------------------------------ 05 Report */

const kpis = [
  { name: "Spend", value: "$12,480", points: "0,20 12,18 24,21 36,14 48,16 60,10 72,12 82,6", color: "text-primary-light" },
  { name: "ROAS", value: "3.4×", points: "0,22 12,20 24,16 36,18 48,12 60,13 72,8 82,5", color: "text-accent" },
  { name: "CPA", value: "$11.20", points: "0,6 12,9 24,8 36,13 48,12 60,17 72,16 82,21", color: "text-meta-light" },
];

const reportTiles = [
  { value: "3", name: "Competitors tracked" },
  { value: "3", name: "Products tracked" },
  { value: "3", name: "Open alerts" },
  { value: "3", name: "Suggested responses" },
];

const reportActions = [
  { name: "Print / Save as PDF", icon: GLYPH.printer, primary: true },
  { name: "Download CSV", icon: GLYPH.download, primary: false },
  { name: "Email summary", icon: GLYPH.mail, primary: false },
];

export function ReportPreview() {
  return (
    <Frame title="Reports">
      <div className="grid grid-cols-3 gap-2 sm:gap-4">
        {kpis.map((kpi) => (
          <div key={kpi.name} className="min-w-0 rounded-xl border border-border bg-background/60 p-2.5 sm:p-3.5">
            <p className={label}>{kpi.name}</p>
            <p className="mt-1 text-sm font-bold tabular-nums min-[360px]:text-base sm:text-xl">{kpi.value}</p>
            <svg viewBox="0 0 84 28" className={`mt-1.5 h-6 w-full ${kpi.color}`} preserveAspectRatio="none">
              <polyline
                points={kpi.points}
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          </div>
        ))}
      </div>

      {/* The report itself is a white page, as it is in the app and on paper. */}
      <div className="rounded-xl bg-white p-4 text-slate-900 shadow-lg shadow-black/30 sm:p-5">
        <p className="text-[10px] font-semibold tracking-widest text-indigo-700 uppercase">AdOrbit market research</p>
        <p className="mt-1.5 text-base font-bold tracking-tight sm:text-lg">Competitive intelligence report</p>
        <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600">
          Your workspace
          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-900">Sample data</span>
        </p>

        <div className="mt-3.5 grid grid-cols-4 gap-1.5 sm:gap-2.5">
          {reportTiles.map((tile) => (
            <div key={tile.name} className="min-w-0 rounded-lg border border-slate-200 bg-slate-50 p-2 sm:p-2.5">
              <p className="text-lg font-bold sm:text-xl">{tile.value}</p>
              <p className="mt-0.5 text-[10px] leading-tight text-slate-600 sm:text-[11px]">{tile.name}</p>
            </div>
          ))}
        </div>

        <div className="mt-3 flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 p-2.5 sm:p-3">
          <Glyph path={GLYPH.alert} className="mt-0.5 h-3.5 w-3.5 text-rose-700" />
          <div className="min-w-0">
            <p className="text-xs font-semibold">Urgent price alert</p>
            <p className="mt-0.5 text-[11px] leading-snug text-slate-700 sm:text-xs">
              Competitor B is running a 20% promotion on Smart Watch Series 5. A response is recommended.
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {reportActions.map((action) => (
          <span
            key={action.name}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold ${
              action.primary
                ? "bg-gradient-to-r from-primary to-primary-dark text-white shadow-md shadow-primary/30"
                : "border border-border bg-background/60 text-foreground/90"
            }`}
          >
            <Glyph path={action.icon} className="h-3.5 w-3.5" />
            {action.name}
          </span>
        ))}
      </div>
    </Frame>
  );
}
