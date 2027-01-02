import Reveal from "./Reveal";

type Ticker = { cond: string; then: string };

const ROW_A: Ticker[] = [
  { cond: "if CPA > target ×1.25 for 2d", then: "pause ad set" },
  { cond: "if ROAS > 3.5× for 3d", then: "scale budget +20%" },
  { cond: "if frequency > 4", then: "rotate in fresh creative" },
  { cond: "if CTR drops 20% vs baseline", then: "swap variant B" },
  { cond: "if spend > $2,000/day", then: "notify #growth on Slack" },
];

const ROW_B: Ticker[] = [
  { cond: "if Meta campaign wins 7d straight", then: "mirror to Snapchat" },
  { cond: "if CPA < target ×0.8", then: "raise daily budget cap" },
  { cond: "if no conversions for 48h", then: "pause & flag for review" },
  { cond: "if TikTok Spark Ad beats paid", then: "shift 30% of budget" },
  { cond: "if weekend CPA spikes", then: "apply dayparting schedule" },
];

function TickerRow({ rules, reverse }: { rules: Ticker[]; reverse?: boolean }) {
  const doubled = [...rules, ...rules];
  return (
    <div className="relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
      <div className={`flex w-max gap-3 ${reverse ? "animate-marquee-reverse" : "animate-marquee"}`}>
        {doubled.map((rule, i) => (
          <span
            key={`${rule.cond}-${i}`}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-border bg-surface px-4 py-2.5 font-mono text-xs whitespace-nowrap transition-colors hover:border-primary/40"
          >
            <span className="text-primary-light">{rule.cond}</span>
            <span className="text-muted" aria-hidden="true">→</span>
            <span className="text-accent">{rule.then}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

/**
 * Full-width band of example rules. It closes the Automate chapter of the
 * workflow, so its heading sits one level below that chapter's own.
 */
export default function RuleTicker() {
  return (
    <div className="border-y border-border/60 bg-surface/40 py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h4 className="text-2xl font-bold tracking-tight text-balance sm:text-3xl">
            Automations you write in plain English
          </h4>
          <p className="mt-3 text-muted max-lg:text-balance">
            If this, then that — for your ad spend. No scripts, no SQL, no 2am
            dashboard checks.
          </p>
        </Reveal>
      </div>
      <div className="mt-8 flex flex-col gap-3 sm:mt-10">
        <TickerRow rules={ROW_A} />
        <TickerRow rules={ROW_B} reverse />
      </div>
    </div>
  );
}
