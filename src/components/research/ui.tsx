import type { ReactNode } from "react";
import { fmtPct } from "@/lib/format";
import { ALERT_KINDS, POSITIONS, type AlertKind, type Position, type Severity } from "@/lib/research-model";

/** Shared building blocks for the market research pages (server-safe, no state). */

export const ICON = {
  arrowDown: "M12 5v14m0 0-6-6m6 6 6-6",
  arrowUp: "M12 19V5m0 0-6 6m6-6 6 6",
  percent: "M19 5 5 19M7.5 9a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Zm9 9a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z",
  check: "m5 12.5 4.5 4.5L19 7.5",
  alert: "M12 8.5v4.5m0 3.5h.01M10.3 4.2 2.9 17a2 2 0 0 0 1.7 3h14.8a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0Z",
  equal: "M6 9.5h12M6 14.5h12",
  plus: "M12 5v14M5 12h14",
  close: "M6 6l12 12M18 6 6 18",
  users: "M15.5 19v-1a4 4 0 0 0-4-4h-4a4 4 0 0 0-4 4v1M9.5 10.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm11 8.5v-1a4 4 0 0 0-3-3.85M15 3.65a3.5 3.5 0 0 1 0 6.7",
  bell: "M6 9a6 6 0 1 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9Zm4 11.5a2.2 2.2 0 0 0 4 0",
  scale: "M12 4v16m-6 0h12M5 8h14M5 8l-2.5 6a3 3 0 0 0 5 0L5 8Zm14 0-2.5 6a3 3 0 0 0 5 0L19 8Z",
  tag: "M20.4 13.6 13.6 20.4a2 2 0 0 1-2.8 0L3.5 13.1V4.5a1 1 0 0 1 1-1h8.6l7.3 7.3a2 2 0 0 1 0 2.8ZM8 8h.01",
  bulb: "M9.5 18h5M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.5 1.1 1.3 1.1 2.2h5c0-.9.4-1.7 1.1-2.2A6 6 0 0 0 12 3Z",
  doc: "M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Zm0 0v5h5M9 13h6m-6 4h6",
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Zm9 2-4.1-4.1",
  play: "M8 5.5v13l10.5-6.5L8 5.5Z",
  image: "M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Zm-1 12 4.5-4.5 3.5 3.5 2.5-2.5L20 17M9 9h.01",
  pen: "M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17v3Zm9.5-12.5 3 3",
  megaphone: "M4 10v4a1 1 0 0 0 1 1h2l5 4V5L7 9H5a1 1 0 0 0-1 1Zm12-1a4 4 0 0 1 0 6m2.5-9a8 8 0 0 1 0 12",
  mail: "M4 6h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1Zm-1 1 9 7 9-7",
  download: "M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 19.5h14",
  printer: "M7 9V4h10v5M7 18H5a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M7 14h10v6H7v-6Z",
  undo: "M9 14 4.5 9.5 9 5M5 9.5h9a5.5 5.5 0 0 1 0 11h-3",
} as const;

export function Icon({ path, className = "h-4 w-4" }: { path: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} fill="none" aria-hidden="true">
      <path d={path} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Small rounded tile that carries a section or stat icon. */
export function IconTile({ path, className = "" }: { path: string; className?: string }) {
  return (
    <span
      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-primary/20 to-accent/10 text-primary-light ring-1 ring-primary/20 ${className}`}
    >
      <Icon path={path} />
    </span>
  );
}

export function PageHeader({ title, subtitle, children }: { title: string; subtitle: string; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold tracking-tight break-words">{title}</h1>
        <p className="mt-1 text-sm text-muted">{subtitle}</p>
      </div>
      {children}
    </div>
  );
}

export function SampleNote({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-2xl border border-star/30 bg-star/5 p-4 text-sm leading-relaxed text-muted sm:p-5">
      <span className="font-semibold text-star">Sample data.</span> {children}
    </p>
  );
}

export function Card({
  title,
  subtitle,
  action,
  children,
  className = "",
  id,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <section id={id} className={`min-w-0 rounded-2xl border border-border bg-surface p-4 sm:p-6 ${className}`}>
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold">{title}</h2>
          {subtitle && <p className="mt-1 text-xs leading-relaxed text-muted">{subtitle}</p>}
        </div>
        {action}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-border px-4 py-8 text-center">
      <p className="text-sm font-semibold">{title}</p>
      {children && <div className="mt-1.5 text-sm text-muted">{children}</div>}
    </div>
  );
}

const chip = "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold whitespace-nowrap";

export function SeverityChip({ severity }: { severity: Severity }) {
  if (severity === "high") {
    return (
      <span className={`${chip} bg-danger/10 text-danger`}>
        <Icon path={ICON.alert} className="h-3 w-3" />
        Urgent
      </span>
    );
  }
  return <span className={`${chip} bg-surface-raised text-muted`}>Low priority</span>;
}

const POSITION_STYLE: Record<Position, { chip: string; icon: string }> = {
  lowest: { chip: "bg-accent/10 text-accent", icon: ICON.check },
  competitive: { chip: "bg-primary/15 text-primary-light", icon: ICON.equal },
  review: { chip: "bg-star/10 text-star", icon: ICON.alert },
};

/** Position always carries an icon and a word, never colour alone. */
export function PositionChip({ position }: { position: Position | null }) {
  if (!position) return <span className="text-xs text-muted">No data</span>;
  const style = POSITION_STYLE[position];
  return (
    <span className={`${chip} ${style.chip}`} title={POSITIONS[position].description}>
      <Icon path={style.icon} className="h-3 w-3" />
      {POSITIONS[position].label}
    </span>
  );
}

const KIND_STYLE: Record<AlertKind, { tile: string; icon: string }> = {
  price_drop: { tile: "bg-danger/10 text-danger ring-danger/25", icon: ICON.arrowDown },
  promotion: { tile: "bg-star/10 text-star ring-star/25", icon: ICON.percent },
  price_increase: { tile: "bg-accent/10 text-accent ring-accent/25", icon: ICON.arrowUp },
};

export function KindTile({ kind }: { kind: AlertKind }) {
  const style = KIND_STYLE[kind];
  return (
    <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ring-1 ${style.tile}`}>
      <Icon path={style.icon} />
      <span className="sr-only">{ALERT_KINDS[kind].label}</span>
    </span>
  );
}

/** A competitor's price move: down is pressure on you (red), up is room for you (green). */
export function ChangeChip({ pct }: { pct: number }) {
  const down = pct < 0;
  return (
    <span className={`${chip} tabular-nums ${down ? "bg-danger/10 text-danger" : "bg-accent/10 text-accent"}`}>
      {fmtPct(pct)}
    </span>
  );
}

/*
 * Sizing convention for controls: full 44px+ touch targets on phones, compact from `sm` up,
 * and `sm:pointer-coarse:` puts the 44px back on wide touch screens (tablets, phones held sideways).
 */
export const primaryButton =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary to-primary-dark px-5 py-3 text-base font-semibold text-white shadow-lg shadow-primary/25 transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60 sm:py-2.5 sm:text-sm sm:pointer-coarse:py-3";

/** Secondary button sized to sit beside the primary one. */
export const quietButton =
  "inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-border px-5 text-base font-medium text-muted transition-colors hover:border-muted/50 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-60 sm:h-10 sm:text-sm sm:pointer-coarse:h-11";

/** Compact button for rows and cards: a full 44px touch target on phones, slim on desktop. */
export const smallButton =
  "inline-flex h-11 items-center justify-center gap-1.5 rounded-lg border border-border px-3.5 text-sm font-medium text-muted transition-colors hover:border-muted/50 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-60 sm:h-8 sm:px-3 sm:text-xs sm:pointer-coarse:h-11";

export const inputClass =
  "w-full min-w-0 rounded-xl border border-border bg-background px-3.5 py-3 text-base transition-colors focus:border-primary-light sm:py-2.5 sm:text-sm sm:pointer-coarse:py-3 sm:pointer-coarse:text-base";
