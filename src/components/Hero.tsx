import Link from "next/link";
import { trustedBy } from "@/data/site";
import DashboardPreview from "./DashboardPreview";

export default function Hero() {
  return (
    <section className="relative overflow-hidden">
      {/* Atmosphere layers */}
      <div className="glow absolute inset-0" aria-hidden="true" />
      <div className="bg-grid absolute inset-0" aria-hidden="true" />
      <div
        className="animate-aurora absolute -top-40 left-1/4 h-96 w-96 rounded-full bg-primary/20 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="animate-aurora absolute -top-24 right-1/5 h-80 w-80 rounded-full bg-accent/10 blur-3xl [animation-delay:4s]"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-7xl px-4 pt-20 pb-16 sm:px-6 sm:pt-28 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <p className="animate-fade-in-up mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-surface/80 px-4 py-1.5 text-xs font-medium text-muted backdrop-blur">
            <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60 motion-reduce:animate-none" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-accent" />
            </span>
            Now automating $40M+ in monthly ad spend
          </p>

          <h1 className="animate-fade-in-up text-4xl font-bold tracking-tight text-balance sm:text-6xl sm:leading-[1.08]">
            Your social ads, on autopilot across{" "}
            <span className="text-gradient">Meta, TikTok & Snapchat</span>
          </h1>

          <p className="animate-fade-in-up mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-muted [animation-delay:100ms]">
            AdOrbit launches your campaigns on all three platforms at once, then
            rebalances budgets, rotates creatives, and kills underperformers
            automatically — so your team scales results, not spreadsheets.
          </p>

          <div className="animate-fade-in-up mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row [animation-delay:200ms]">
            <Link
              href="/signup"
              className="group w-full rounded-xl bg-gradient-to-r from-primary to-primary-dark px-8 py-3.5 text-base font-semibold text-white shadow-lg shadow-primary/30 transition-all hover:shadow-xl hover:shadow-primary/40 hover:brightness-110 sm:w-auto"
            >
              Start 14-day free trial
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

          <p className="animate-fade-in-up mt-4 text-xs text-muted [animation-delay:300ms]">
            No credit card required · Connect your ad accounts in 2 minutes
          </p>
        </div>

        <DashboardPreview />

        <div className="mt-20 overflow-hidden">
          <p className="mb-6 text-center text-xs font-semibold tracking-widest text-muted uppercase">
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
