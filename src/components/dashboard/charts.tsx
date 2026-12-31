import type { TrendPoint, PlatformSplit } from "@/lib/queries";
import { fmtMoney } from "@/lib/format";
import PlatformIcon from "@/components/PlatformIcon";

/** Tiny server-rendered sparkline used inside KPI cards. */
export function Sparkline({
  values,
  stroke,
  id,
}: {
  values: number[];
  stroke: string;
  id: string;
}) {
  if (values.length < 2) return null;
  const W = 120;
  const H = 32;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const x = (i: number) => (i / (values.length - 1)) * (W - 6) + 3;
  const y = (v: number) => H - 5 - ((v - min) / range) * (H - 10);
  const line = values.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  const area = `${line} L${x(values.length - 1).toFixed(1)},${H - 1} L${x(0).toFixed(1)},${H - 1} Z`;
  const lastX = x(values.length - 1);
  const lastY = y(values[values.length - 1]);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-8 w-full" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id={`spark-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={stroke} stopOpacity="0.25" />
          <stop offset="100%" stopColor={stroke} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#spark-${id})`} />
      <path d={line} fill="none" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={lastX} cy={lastY} r="2.4" fill={stroke} />
    </svg>
  );
}

/**
 * Several drawings of the same chart. SVG text scales with the viewBox, so one
 * layout can't serve every width: the wide one squeezed into a phone renders
 * its labels at ~4px, and the phone one stretched across a tablet renders them
 * at ~22px. Below lg each drawing is sized for a band of chart widths and the
 * figure's container query shows exactly one. From lg up (the desktop layout)
 * the `desktop` drawing — the original chart, untouched — is pinned regardless
 * of container width.
 */
const TREND_VARIANTS = {
  compact: {
    W: 320,
    H: 208,
    PAD: { top: 16, right: 44, bottom: 28, left: 42 },
    text: "text-[12px]",
    labelGap: 6,
    axisGap: 7,
    separateEndLabels: true,
    svgClass: "w-full @min-[25rem]:hidden lg:hidden!",
  },
  medium: {
    W: 480,
    H: 226,
    PAD: { top: 16, right: 48, bottom: 28, left: 44 },
    text: "text-[12px]",
    labelGap: 7,
    axisGap: 8,
    separateEndLabels: true,
    svgClass: "hidden w-full @min-[25rem]:block @min-[37.5rem]:hidden lg:hidden!",
  },
  // Tablets and phones held sideways: the desktop geometry, plus the end-label separation the small drawings have.
  wide: {
    W: 720,
    H: 230,
    PAD: { top: 18, right: 56, bottom: 24, left: 46 },
    text: "text-[11px]",
    labelGap: 7,
    axisGap: 8,
    separateEndLabels: true,
    svgClass: "hidden w-full @min-[37.5rem]:block lg:hidden!",
  },
  // The original desktop chart: its labels stay exactly where they always were.
  desktop: {
    W: 720,
    H: 230,
    PAD: { top: 18, right: 56, bottom: 24, left: 46 },
    text: "text-[11px]",
    labelGap: 7,
    axisGap: 8,
    separateEndLabels: false,
    svgClass: "hidden w-full lg:block!",
  },
} as const;

function TrendSvg({ points, variant }: { points: TrendPoint[]; variant: keyof typeof TREND_VARIANTS }) {
  const { W, H, PAD, text, labelGap, axisGap, separateEndLabels, svgClass } = TREND_VARIANTS[variant];
  const iw = W - PAD.left - PAD.right;
  const ih = H - PAD.top - PAD.bottom;
  // Each drawing needs its own gradient id: a shared id resolves to the first one in the DOM, and a hidden drawing's gradient paints nothing.
  const fillId = `spendFill-${variant}`;

  const peakSpend = Math.max(...points.map((p) => p.spend));
  const maxSpend = peakSpend * 1.08;
  const maxConv = Math.max(...points.map((p) => p.conversions)) * 1.15;

  const x = (i: number) => PAD.left + (i / (points.length - 1)) * iw;
  const ySpend = (v: number) => PAD.top + ih - (v / maxSpend) * ih;
  const yConv = (v: number) => PAD.top + ih - (v / maxConv) * ih;

  const spendPath = points.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${ySpend(p.spend).toFixed(1)}`).join(" ");
  const areaPath = `${spendPath} L${x(points.length - 1).toFixed(1)},${PAD.top + ih} L${PAD.left},${PAD.top + ih} Z`;
  const convPath = points.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${yConv(p.conversions).toFixed(1)}`).join(" ");

  const last = points[points.length - 1];
  const lastX = x(points.length - 1);
  const mid = Math.floor(points.length / 2);

  // Every drawing except the original desktop one: keep the two end-point value labels from printing on top of each other when the lines finish close together.
  const minLabelGap = 14;
  let spendLabelY = ySpend(last.spend) + 4;
  let convLabelY = yConv(last.conversions) + 4;
  if (separateEndLabels && Math.abs(spendLabelY - convLabelY) < minLabelGap) {
    const midY = (spendLabelY + convLabelY) / 2;
    const spendOnTop = spendLabelY <= convLabelY;
    spendLabelY = midY + (spendOnTop ? -minLabelGap / 2 : minLabelGap / 2);
    convLabelY = midY + (spendOnTop ? minLabelGap / 2 : -minLabelGap / 2);
  }

  const gridLines = [0.25, 0.5, 0.75, 1].map((f) => PAD.top + ih - f * ih);
  const fmtDay = (iso: string) => {
    const d = new Date(`${iso}T00:00:00`);
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={svgClass} role="img" aria-label="Daily spend and conversions, last 30 days">
      <defs>
        <linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.38" />
          <stop offset="55%" stopColor="var(--primary)" stopOpacity="0.12" />
          <stop offset="100%" stopColor="var(--primary)" stopOpacity="0.02" />
        </linearGradient>
      </defs>
      {gridLines.map((gy) => (
        <line key={gy} x1={PAD.left} x2={W - PAD.right} y1={gy} y2={gy} stroke="var(--border)" strokeWidth="1" strokeDasharray="2 4" />
      ))}
      <path d={areaPath} fill={`url(#${fillId})`} />
      <path d={spendPath} fill="none" stroke="var(--primary-light)" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" />
      <path d={convPath} fill="none" stroke="var(--accent)" strokeWidth="1.8" strokeDasharray="5 4" strokeLinejoin="round" strokeLinecap="round" />

      {/* Live end-point markers with current values */}
      <circle cx={lastX} cy={ySpend(last.spend)} r="4.5" fill="var(--primary-light)" opacity="0.25" />
      <circle cx={lastX} cy={ySpend(last.spend)} r="2.6" fill="var(--primary-light)" />
      <text x={lastX + labelGap} y={spendLabelY} className={`fill-[var(--primary-light)] ${text} font-semibold tabular-nums`}>
        {fmtMoney(last.spend / 1000, 1)}k
      </text>
      <circle cx={lastX} cy={yConv(last.conversions)} r="2.6" fill="var(--accent)" />
      <text x={lastX + labelGap} y={convLabelY} className={`fill-[var(--accent)] ${text} font-semibold tabular-nums`}>
        {last.conversions}
      </text>

      {/* Axes */}
      <text x={PAD.left - axisGap} y={ySpend(peakSpend) + 4} textAnchor="end" className={`fill-[var(--muted)] ${text} tabular-nums`}>
        {fmtMoney(peakSpend / 1000, 1)}k
      </text>
      <text x={PAD.left - axisGap} y={ySpend(peakSpend / 2) + 4} textAnchor="end" className={`fill-[var(--muted)] ${text} tabular-nums`}>
        {fmtMoney(peakSpend / 2000, 1)}k
      </text>
      <text x={PAD.left - axisGap} y={PAD.top + ih + 4} textAnchor="end" className={`fill-[var(--muted)] ${text}`}>0</text>
      <text x={PAD.left} y={H - 6} className={`fill-[var(--muted)] ${text}`}>{fmtDay(points[0].date)}</text>
      <text x={x(mid)} y={H - 6} textAnchor="middle" className={`fill-[var(--muted)] ${text}`}>{fmtDay(points[mid].date)}</text>
      <text x={W - PAD.right} y={H - 6} textAnchor="end" className={`fill-[var(--muted)] ${text}`}>
        {fmtDay(last.date)}
      </text>
    </svg>
  );
}

/** Server-rendered SVG area chart of daily spend with a conversions line. */
export function TrendChart({ points }: { points: TrendPoint[] }) {
  if (points.length < 2) {
    return <p className="py-10 text-center text-sm text-muted">Not enough data yet.</p>;
  }

  return (
    <figure className="@container">
      <TrendSvg points={points} variant="compact" />
      <TrendSvg points={points} variant="medium" />
      <TrendSvg points={points} variant="wide" />
      <TrendSvg points={points} variant="desktop" />
      <figcaption className="mt-3 flex items-center gap-5 text-xs text-muted">
        <span className="flex items-center gap-2">
          <span className="h-0.5 w-5 rounded bg-primary-light" aria-hidden="true" /> Spend
        </span>
        <span className="flex items-center gap-2">
          <span className="h-0.5 w-5 rounded border-b-2 border-dashed border-accent" aria-hidden="true" /> Conversions
        </span>
      </figcaption>
    </figure>
  );
}

const SPLIT_STYLES: Record<string, { bar: string; icon: string; label: string }> = {
  meta: { bar: "bg-meta", icon: "text-meta", label: "Meta" },
  tiktok: { bar: "bg-tiktok", icon: "text-tiktok", label: "TikTok" },
  snapchat: { bar: "bg-snapchat", icon: "text-snapchat", label: "Snapchat" },
};

export function PlatformSplitBars({ split }: { split: PlatformSplit[] }) {
  const total = split.reduce((sum, row) => sum + row.spend, 0);
  return (
    <div>
      {/* Single stacked bar of the whole budget */}
      <div className="flex items-baseline justify-between text-sm">
        <span className="text-xs font-medium tracking-wide text-muted uppercase">Total 30-day spend</span>
        <span className="text-lg font-bold tabular-nums">{fmtMoney(total)}</span>
      </div>
      <div className="mt-2 flex h-2.5 overflow-hidden rounded-full bg-surface-raised">
        {split.map((row) => (
          <div
            key={row.platform}
            className={`h-full ${SPLIT_STYLES[row.platform]?.bar ?? "bg-muted"} first:rounded-l-full last:rounded-r-full`}
            style={{ width: `${row.share}%` }}
          />
        ))}
      </div>

      <ul className="mt-5 flex flex-col gap-4">
        {split.map((row) => {
          const style = SPLIT_STYLES[row.platform];
          return (
            <li key={row.platform}>
              <div className="mb-1.5 flex items-center justify-between text-sm">
                <span className="inline-flex items-center gap-2 font-medium">
                  <PlatformIcon platform={row.platform as "meta" | "tiktok" | "snapchat"} className={`h-4 w-4 ${style.icon}`} />
                  {style.label}
                  <span className="rounded-full bg-surface-raised px-2 py-0.5 text-[11px] font-semibold text-muted tabular-nums">
                    {row.share.toFixed(0)}%
                  </span>
                </span>
                <span className="text-muted tabular-nums">{fmtMoney(row.spend)}</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-surface-raised">
                <div className={`h-full rounded-full ${style.bar}`} style={{ width: `${row.share}%` }} />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
