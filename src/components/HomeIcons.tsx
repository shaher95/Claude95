import type { StageId } from "@/data/site";

/** Line icons for the homepage, drawn in the same stroke style as the app's own icons. */
export const GLYPH = {
  check: "m5 12.5 4.5 4.5L19 7.5",
  arrowRight: "M5 12h14m0 0-6-6m6 6-6 6",
  arrowDown: "M12 5v14m0 0-6-6m6 6 6-6",
  arrowUp: "M12 19V5m0 0-6 6m6-6 6 6",
  percent: "M19 5 5 19M7.5 9a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Zm9 9a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z",
  alert: "M12 8.5v4.5m0 3.5h.01M10.3 4.2 2.9 17a2 2 0 0 0 1.7 3h14.8a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0Z",
  equal: "M6 9.5h12M6 14.5h12",
  scale: "M12 4v16m-6 0h12M5 8h14M5 8l-2.5 6a3 3 0 0 0 5 0L5 8Zm14 0-2.5 6a3 3 0 0 0 5 0L19 8Z",
  play: "M8 5.5v13l10.5-6.5L8 5.5Z",
  quote: "M9.5 7.5H6a1 1 0 0 0-1 1V12a1 1 0 0 0 1 1h2.5v1a2.5 2.5 0 0 1-2.5 2.5M18.5 7.5H15a1 1 0 0 0-1 1V12a1 1 0 0 0 1 1h2.5v1a2.5 2.5 0 0 1-2.5 2.5",
  printer: "M7 9V4h10v5M7 18H5a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M7 14h10v6H7v-6Z",
  download: "M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 19.5h14",
  mail: "M4 6h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1Zm-1 1 9 7 9-7",
  users: "M15.5 19v-1a4 4 0 0 0-4-4h-4a4 4 0 0 0-4 4v1M9.5 10.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm11 8.5v-1a4 4 0 0 0-3-3.85M15 3.65a3.5 3.5 0 0 1 0 6.7",
  megaphone: "M4 10v4a1 1 0 0 0 1 1h2l5 4V5L7 9H5a1 1 0 0 0-1 1Zm12-1a4 4 0 0 1 0 6m2.5-9a8 8 0 0 1 0 12",
  tag: "M20.4 13.6 13.6 20.4a2 2 0 0 1-2.8 0L3.5 13.1V4.5a1 1 0 0 1 1-1h8.6l7.3 7.3a2 2 0 0 1 0 2.8ZM8 8h.01",
} as const;

/** One icon per workflow step; Research and Create match the icons the app uses for those areas. */
export const STAGE_GLYPH: Record<StageId, string> = {
  research: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Zm9 2-4.1-4.1M8.5 12.5v-2m2.5 2V8.5m2.5 4v-3",
  creative: "M9.5 18h5M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.5 1.1 1.3 1.1 2.2h5c0-.9.4-1.7 1.1-2.2A6 6 0 0 0 12 3Z",
  launch: "M12 3c3.5 1.8 5 5.2 5 9l2.5 3.5-3 .5-1.5 3-3-1.5-3 1.5-1.5-3-3-.5L7 12c0-3.8 1.5-7.2 5-9Zm0 6a1.75 1.75 0 1 0 0 3.5A1.75 1.75 0 0 0 12 9Z",
  automation: "M6 7h12M6 12h12M6 17h7m4-1.5 1.5 1.5 3-3",
  reporting: "M5 20V10m5 10V4m5 16v-7m5 7V8",
};

export function Glyph({ path, className = "h-4 w-4" }: { path: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} fill="none" aria-hidden="true">
      <path d={path} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
