import type { TrendPoint, PlatformSplit } from "@/lib/queries";
import { fmtMoney } from "@/lib/format";
import PlatformIcon from "@/components/PlatformIcon";

/** Server-rendered SVG area chart of daily spend with a conversions line. */
export function TrendChart({ points }: { points: TrendPoint[] }) {
  if (points.length < 2) {
    return <p className="py-10 text-center text-sm text-muted">Not enough data yet.</p>;
  }

  const W = 720;
  const H = 220;
  const PAD = { top: 16, right: 8, bottom: 24, left: 46 };
  const iw = W - PAD.left - PAD.right;
  const ih = H - PAD.top - PAD.bottom;

  const maxSpend = Math.max(...points.map((p) => p.spend)) * 1.08;
  const maxConv = Math.max(...points.map((p) => p.conversions)) * 1.15;

  const x = (i: number) => PAD.left + (i / (points.length - 1)) * iw;
  const ySpend = (v: number) => PAD.top + ih - (v / maxSpend) * ih;
  const yConv = (v: number) => PAD.top + ih - (v / maxConv) * ih;

  const spendPath = points.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${ySpend(p.spend).toFixed(1)}`).join(" ");
  const areaPath = `${spendPath} L${x(points.length - 1).toFixed(1)},${PAD.top + ih} L${PAD.left},${PAD.top + ih} Z`;
  const convPath = points.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${yConv(p.conversions).toFixed(1)}`).join(" ");

  const gridLines = [0.25, 0.5, 0.75, 1].map((f) => PAD.top + ih - f * ih);
  const fmtDay = (iso: string) => {
    const d = new Date(`${iso}T00:00:00`);
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Daily spend and conversions, last 30 days">
        <defs>
          <linearGradient id="spendFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.35" />
            <stop offset="100%" stopColor="var(--primary)" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        {gridLines.map((gy) => (
          <line key={gy} x1={PAD.left} x2={W - PAD.right} y1={gy} y2={gy} stroke="var(--border)" strokeWidth="1" strokeDasharray="2 4" />
        ))}
        <path d={areaPath} fill="url(#spendFill)" />
        <path d={spendPath} fill="none" stroke="var(--primary-light)" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" />
        <path d={convPath} fill="none" stroke="var(--accent)" strokeWidth="1.8" strokeDasharray="5 4" strokeLinejoin="round" strokeLinecap="round" />
        <text x={PAD.left - 8} y={ySpend(maxSpend / 1.08) + 4} textAnchor="end" className="fill-[var(--muted)] text-[11px] tabular-nums">
          {fmtMoney(maxSpend / 1.08 / 1000, 1)}k
        </text>
        <text x={PAD.left - 8} y={PAD.top + ih + 4} textAnchor="end" className="fill-[var(--muted)] text-[11px]">0</text>
        <text x={PAD.left} y={H - 6} className="fill-[var(--muted)] text-[11px]">{fmtDay(points[0].date)}</text>
        <text x={W - PAD.right} y={H - 6} textAnchor="end" className="fill-[var(--muted)] text-[11px]">
          {fmtDay(points[points.length - 1].date)}
        </text>
      </svg>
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
  return (
    <ul className="flex flex-col gap-4">
      {split.map((row) => {
        const style = SPLIT_STYLES[row.platform];
        return (
          <li key={row.platform}>
            <div className="mb-1.5 flex items-center justify-between text-sm">
              <span className="inline-flex items-center gap-2 font-medium">
                <PlatformIcon platform={row.platform as "meta" | "tiktok" | "snapchat"} className={`h-4 w-4 ${style.icon}`} />
                {style.label}
              </span>
              <span className="text-muted tabular-nums">
                {fmtMoney(row.spend)} · {row.share.toFixed(0)}%
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-surface-raised">
              <div className={`h-full rounded-full ${style.bar}`} style={{ width: `${row.share}%` }} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
