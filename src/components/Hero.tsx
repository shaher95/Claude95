import Link from "next/link";
import { trustedBy } from "@/data/site";
import DashboardPreview from "./DashboardPreview";

export default function Hero() {
  return (
    <section className="relative overflow-hidden">
      {/* Atmosphere layers */}
      <div className="glow absolute inset-0" aria-hidden="true" />
      <div className="bg-grid absolute inset-0" aria-hidden="true" />
      {/* Animated blur blobs are desktop-only: they cost phones scroll smoothness for a barely visible effect */}
      <div
        className="animate-aurora absolute -top-40 left-1/4 hidden h-96 w-96 rounded-full bg-primary/20 blur-3xl sm:block"
        aria-hidden="true"
      />
      <div
        className="animate-aurora absolute -top-24 right-1/5 hidden h-80 w-80 rounded-full bg-accent/10 blur-3xl [animation-delay:4s] sm:block"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-7xl px-4 pt-12 pb-14 sm:px-6 sm:pt-28 sm:pb-16 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <p className="animate-fade-in-up mb-5 inline-flex items-center gap-2 rounded-full border border-border bg-surface/80 px-4 py-1.5 text-xs font-medium text-muted backdrop-blur sm:mb-6">
            <span className="relative flex h-1.5 w-1.5 shrink-0" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60 motion-reduce:animate-none" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-accent" />
            </span>
            <span className="sm:hidden">Early access · 3 platforms, 1 autopilot</span>
            <span className="hidden sm:inline">Early access · One autopilot for all three ad platforms</span>
          </p>

          <h1 className="animate-fade-in-up text-4xl leading-[1.12] font-bold tracking-tight text-balance sm:text-6xl sm:leading-[1.08]">
            Every ad dollar goes{" "}
            <span className="text-gradient">where it converts.</span>
          </h1>

          <p className="animate-fade-in-up mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted [animation-delay:100ms] sm:mt-6 sm:text-lg">
            AdOrbit watches your Meta, TikTok & Snapchat campaigns nonstop and
            rebalances budget toward winning ads every hour — automatically,
            inside guardrails you set. No more spend burning on ads that
            stopped working.
          </p>

          <div className="animate-fade-in-up mt-8 flex flex-col items-center justify-center gap-3 sm:mt-10 sm:flex-row sm:gap-4 [animation-delay:200ms]">
            <Link
              href="/signup"
              className="group w-full rounded-xl bg-gradient-to-r from-primary to-primary-dark px-8 py-3.5 text-base font-semibold text-white shadow-lg shadow-primary/30 transition-all hover:shadow-xl hover:shadow-primary/40 hover:brightness-110 sm:w-auto"
            >
              Start free — no card needed
              <span className="ml-2 inline-block transition-transform group-hover:translate-x-0.5" aria-hidden="true">
                →
              </span>
            </Link>
            <a
              href="#how-it-works"
              className="w-full rounded-xl border border-border bg-surface/80 px-8 py-3.5 text-base font-semibold backdrop-blur transition-colors hover:border-primary/50 hover:bg-surface-raised sm:w-auto"
            >
              See how it works
            </a>
          </div>

          <p className="animate-fade-in-up mt-4 text-xs text-muted [animation-delay:300ms] max-lg:text-balance">
            {/* Phones and tablets: break only between phrases. lg+: the original single line. */}
            <span className="lg:hidden">
              <span className="whitespace-nowrap">14-day full-feature trial</span> ·{" "}
              <span className="whitespace-nowrap">Set up in 2 minutes</span> ·{" "}
              <span className="whitespace-nowrap">Cancel anytime</span>
            </span>
            <span className="hidden lg:inline">14-day full-feature trial · Set up in 2 minutes · Cancel anytime</span>
          </p>

          <div
            className="animate-fade-in-up mt-7 flex flex-wrap items-center justify-center gap-2 [animation-delay:350ms] sm:mt-8 sm:gap-2.5"
            aria-label="Example automation rules"
          >
            {[
              { cond: "if CPA > target", then: "pause ad set" },
              { cond: "if ROAS > 3.5×", then: "scale budget +20%" },
              { cond: "if frequency > 4", then: "rotate creative" },
            ].map((rule) => (
              <span
                key={rule.cond}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface/70 px-3 py-1.5 font-mono text-[11px] text-muted backdrop-blur transition-colors hover:border-primary/40 hover:text-foreground"
              >
                <span className="text-primary-light">{rule.cond}</span>
                <span aria-hidden="true">→</span>
                <span className="text-accent">{rule.then}</span>
              </span>
            ))}
          </div>
        </div>

        <DashboardPreview />

        <div className="mt-14 overflow-hidden sm:mt-20">
          <p className="mb-5 text-center text-xs font-semibold tracking-widest text-muted uppercase max-lg:text-balance sm:mb-6">
            Trusted by growth teams and agencies
          </p>
          <div className="relative [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
            <div className="animate-marquee flex w-max gap-12">
              {[...trustedBy, ...trustedBy].map((name, i) => (
                <span
                  key={`${name}-${i}`}
                  className="text-lg font-semibold whitespace-nowrap text-muted/50 transition-colors hover:text-muted"
                >
                  {name}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
