import Link from "next/link";
import { trustedBy } from "@/data/site";
import WorkflowPreview from "./WorkflowPreview";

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
            <span className="sm:hidden">Early access · Full-stack marketing</span>
            <span className="hidden sm:inline">Early access · The full-stack marketing platform</span>
          </p>

          <h1 className="animate-fade-in-up text-4xl leading-[1.12] font-bold tracking-tight text-balance sm:text-6xl sm:leading-[1.08]">
            Your whole campaign,{" "}
            <span className="text-gradient">from research to ROAS.</span>
          </h1>

          <p className="animate-fade-in-up mx-auto mt-5 max-w-2xl text-base leading-relaxed text-pretty text-muted [animation-delay:100ms] sm:mt-6 sm:text-lg">
            AdOrbit is the full-stack marketing platform for agencies and
            in-house marketers. Track competitors and prices, plan the
            creative, launch on Meta, TikTok & Snapchat, then let automation
            move budget to what converts — all in one workspace.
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
              href="#workflow"
              className="w-full rounded-xl border border-border bg-surface/80 px-8 py-3.5 text-base font-semibold backdrop-blur transition-colors hover:border-primary/50 hover:bg-surface-raised sm:w-auto"
            >
              See the workflow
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
        </div>

        <WorkflowPreview />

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
