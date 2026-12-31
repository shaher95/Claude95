import PlatformIcon from "./PlatformIcon";

function Sparkline({ points, className }: { points: string; className: string }) {
  return (
    <svg viewBox="0 0 84 28" className={`h-7 w-full ${className}`} preserveAspectRatio="none">
      <polyline
        points={points}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={points.split(" ").at(-1)?.split(",")[0]} cy={points.split(" ").at(-1)?.split(",")[1]} r="2.5" fill="currentColor" />
    </svg>
  );
}

const statCards = [
  { label: "Spend today", short: "Spend", value: "$12,480", delta: "+8.2%", up: true, points: "0,20 12,18 24,21 36,14 48,16 60,10 72,12 82,6", color: "text-primary-light" },
  { label: "Blended ROAS", short: "ROAS", value: "3.4×", delta: "+0.3", up: true, points: "0,22 12,20 24,16 36,18 48,12 60,13 72,8 82,5", color: "text-accent" },
  { label: "Blended CPA", short: "CPA", value: "$11.20", delta: "−14%", up: true, points: "0,6 12,9 24,8 36,13 48,12 60,17 72,16 82,21", color: "text-meta-light" },
];

const budgets = [
  { id: "meta" as const, name: "Meta", share: "48%", width: "48%", barClass: "bg-meta", iconClass: "text-meta", delay: "200ms" },
  { id: "tiktok" as const, name: "TikTok", share: "34%", width: "34%", barClass: "bg-tiktok", iconClass: "text-tiktok", delay: "350ms" },
  { id: "snapchat" as const, name: "Snapchat", share: "18%", width: "18%", barClass: "bg-snapchat", iconClass: "text-snapchat", delay: "500ms" },
];

const logRows = [
  {
    id: "tiktok" as const,
    iconClass: "text-tiktok",
    text: "Paused ad set “UGC-07” — CPA $31 over $25 target",
    time: "2m ago",
    dot: "bg-danger",
  },
  {
    id: "meta" as const,
    iconClass: "text-meta",
    text: "Shifted $1,200/day from “Prospecting-US” to “Reels-Broad”",
    time: "18m ago",
    dot: "bg-accent",
  },
  {
    id: "snapchat" as const,
    iconClass: "text-snapchat",
    text: "Mirrored winning campaign “Spring-Drop” to Snap Ads",
    time: "1h ago",
    dot: "bg-primary-light",
  },
];

/**
 * Pure-CSS product mockup shown in the hero. Decorative: the numbers are
 * illustrative, so the whole block is hidden from assistive tech.
 */
export default function DashboardPreview() {
  return (
    <div aria-hidden="true" className="relative mx-auto mt-12 max-w-5xl sm:mt-20">
      {/* Glow behind the frame */}
      <div className="absolute -inset-3 rounded-[2rem] bg-gradient-to-r from-primary/25 via-accent/10 to-primary/25 blur-2xl sm:-inset-6" />

      <div className="relative [perspective:1600px]">
        {/*
          Flat on phones: tilting a frame this tall on a narrow screen skews it visibly.
          max-sm (not sm:) so the tilt, its hover state and the reduced-motion opt-out keep their original order from sm up.
        */}
        <div className="gradient-border rounded-2xl bg-surface shadow-2xl shadow-black/50 transition-transform duration-500 [transform:rotateX(6deg)] hover:[transform:rotateX(2deg)] motion-reduce:transform-none max-sm:transform-none">
          {/* Title bar */}
          <div className="flex items-center gap-3 border-b border-border px-4 py-3 sm:px-5">
            <span className="flex gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-danger/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-star/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-accent/70" />
            </span>
            <span className="hidden flex-1 justify-center sm:flex">
              <span className="rounded-md border border-border bg-background px-8 py-1 text-[11px] text-muted">
                app.adorbit.io/dashboard
              </span>
            </span>
            <span className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-accent/10 px-2.5 py-0.5 text-[11px] font-medium text-accent sm:ml-0">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60 motion-reduce:animate-none" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-accent" />
              </span>
              Live sync
            </span>
          </div>

          {/* Body */}
          <div className="grid grid-cols-1 gap-3 p-3 sm:gap-5 sm:p-6 lg:grid-cols-5">
            {/* Stat cards */}
            <div className="grid grid-cols-3 gap-2 sm:gap-4 lg:col-span-5">
              {statCards.map((stat) => (
                <div key={stat.label} className="min-w-0 rounded-xl border border-border bg-background/60 p-2.5 sm:p-4">
                  <div className="flex items-baseline justify-between gap-1">
                    <p className="truncate text-[10px] font-medium tracking-wide text-muted uppercase sm:text-[11px]">
                      <span className="sm:hidden">{stat.short}</span>
                      <span className="hidden sm:inline">{stat.label}</span>
                    </p>
                    <span className="hidden shrink-0 text-[10px] font-semibold text-accent tabular-nums min-[360px]:inline sm:rounded-full sm:bg-accent/10 sm:px-1.5 sm:py-0.5 sm:text-[11px]">
                      {stat.delta}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-bold tabular-nums min-[360px]:text-base sm:mt-1.5 sm:text-2xl">{stat.value}</p>
                  <div className="mt-1.5 sm:mt-2">
                    <Sparkline points={stat.points} className={stat.color} />
                  </div>
                </div>
              ))}
            </div>

            {/* Budget allocation */}
            <div className="min-w-0 rounded-xl border border-border bg-background/60 p-3.5 sm:p-4 lg:col-span-2">
              <p className="text-[11px] font-medium tracking-wide text-muted uppercase">
                Budget allocation · auto
              </p>
              <ul className="mt-4 flex flex-col gap-3.5">
                {budgets.map((b) => (
                  <li key={b.id}>
                    <div className="mb-1.5 flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-1.5 font-medium">
                        <PlatformIcon platform={b.id} className={`h-3.5 w-3.5 ${b.iconClass}`} />
                        {b.name}
                      </span>
                      <span className="text-muted tabular-nums">{b.share}</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-surface-raised">
                      <div
                        className={`animate-grow-x h-full rounded-full ${b.barClass}`}
                        style={{ width: b.width, animationDelay: b.delay }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* Automation log */}
            <div className="min-w-0 rounded-xl border border-border bg-background/60 p-3.5 sm:p-4 lg:col-span-3">
              <div className="flex items-center justify-between gap-3">
                <p className="text-[11px] font-medium tracking-wide text-muted uppercase">Automation log</p>
                <span className="text-[11px] text-muted">Today · 14 actions</span>
              </div>
              <ul className="mt-2 flex flex-col divide-y divide-border/60 sm:mt-3">
                {logRows.map((row) => (
                  <li key={row.text} className="flex items-center gap-2.5 py-2.5 sm:gap-3">
                    <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${row.dot}`} />
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-border bg-surface">
                      <PlatformIcon platform={row.id} className={`h-3.5 w-3.5 ${row.iconClass}`} />
                    </span>
                    <span className="line-clamp-2 min-w-0 flex-1 text-left text-xs leading-snug text-foreground/85 sm:block sm:truncate lg:leading-4">{row.text}</span>
                    <span className="shrink-0 text-[11px] text-muted tabular-nums">{row.time}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Floating callouts */}
        <div className="animate-floaty absolute -top-6 -right-4 hidden w-56 rounded-xl border border-border bg-surface-raised/95 p-3.5 shadow-xl shadow-black/40 backdrop-blur lg:block">
          <p className="flex items-center gap-2 text-xs font-semibold">
            <svg viewBox="0 0 20 20" className="h-4 w-4 text-star" fill="none">
              <path d="M10 3 11.8 7.6 16.5 8l-3.4 3.2.9 4.8L10 13.8 6 16l.9-4.8L3.5 8l4.7-.4L10 3Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
            </svg>
            Creative fatigue detected
          </p>
          <p className="mt-1.5 text-[11px] leading-relaxed text-muted">
            CTR −22% over 5 days. Variant B rotated in automatically.
          </p>
        </div>

        <div className="animate-floaty absolute -bottom-5 -left-4 hidden rounded-xl border border-border bg-surface-raised/95 px-4 py-3 shadow-xl shadow-black/40 backdrop-blur [animation-delay:1.2s] lg:block">
          <p className="text-xl font-bold text-accent tabular-nums">+41% ROAS</p>
          <p className="text-[11px] text-muted">vs. last quarter, cross-platform</p>
        </div>
      </div>
    </div>
  );
}
