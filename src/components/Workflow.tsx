import type { ReactNode } from "react";
import Link from "next/link";
import { stages, type StageId } from "@/data/site";
import { Glyph, GLYPH, STAGE_GLYPH } from "./HomeIcons";
import Reveal from "./Reveal";
import RuleTicker from "./RuleTicker";
import { AutomatePreview, CreativePreview, LaunchPreview, ReportPreview, ResearchPreview } from "./StagePreviews";

const previews: Record<StageId, ReactNode> = {
  research: <ResearchPreview />,
  creative: <CreativePreview />,
  launch: <LaunchPreview />,
  automation: <AutomatePreview />,
  reporting: <ReportPreview />,
};

/**
 * The core of the homepage: the five steps of a campaign, in working order.
 * Each step is a chapter with its own anchor (the step id), so the navigation
 * and the step rail below the heading can jump straight to it.
 */
export default function Workflow() {
  return (
    <section id="workflow" className="scroll-mt-16 pt-16 sm:pt-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-widest text-primary-light uppercase">The workflow</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-balance sm:text-4xl">
            Five steps, in the order you actually work
          </h2>
          <p className="mt-4 text-base text-muted sm:text-lg">
            Most teams run a campaign across a competitor tracker, a swipe file, three ads managers and a
            reporting deck. AdOrbit puts those steps side by side, so a competitor&apos;s price move can turn
            into a campaign idea in the same sitting.
          </p>
        </Reveal>

        {/* Step rail: tablets and up. Phones go straight into the chapters, which carry their own step marker. */}
        <Reveal className="hidden sm:block">
          <nav aria-label="Workflow steps" className="relative mx-auto mt-12 max-w-4xl">
            <span
              className="absolute top-[1.375rem] right-[10%] left-[10%] h-px bg-gradient-to-r from-primary via-primary-light to-accent"
              aria-hidden="true"
            />
            <ol className="relative grid grid-cols-5">
              {stages.map((stage, i) => (
                <li key={stage.id}>
                  <a href={`#${stage.id}`} className="group flex flex-col items-center gap-2.5 rounded-xl text-center">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full border border-primary/40 bg-surface-raised text-primary-light ring-4 ring-background transition-colors group-hover:border-primary-light group-hover:text-foreground">
                      <Glyph path={STAGE_GLYPH[stage.id]} className="h-5 w-5" />
                    </span>
                    <span className="text-sm font-medium text-muted transition-colors group-hover:text-foreground">
                      <span className="font-mono text-xs">0{i + 1}</span> {stage.label}
                    </span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </Reveal>
      </div>

      <div className="mt-4 sm:mt-8">
        {stages.map((stage, i) => (
          <article key={stage.id} id={stage.id} aria-labelledby={`${stage.id}-title`} className="scroll-mt-16">
            {/* Hairline between chapters; the rule band under step 4 already draws its own */}
            {i > 0 && stages[i - 1].id !== "automation" && (
              <div
                className="mx-auto h-px max-w-5xl bg-gradient-to-r from-transparent via-border to-transparent"
                aria-hidden="true"
              />
            )}

            <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:gap-12 sm:px-6 sm:py-20 lg:grid-cols-12 lg:gap-16 lg:px-8 lg:py-24">
              {/* Copy first in the source on every screen; on desktop, even steps move it to the right. */}
              <Reveal className={`mx-auto w-full max-w-xl lg:col-span-5 lg:max-w-none ${i % 2 === 1 ? "lg:order-last" : ""}`}>
                <div className="flex items-center gap-3.5">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-primary-dark text-white shadow-lg shadow-primary/30 ring-4 ring-primary/10">
                    <Glyph path={STAGE_GLYPH[stage.id]} className="h-6 w-6" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold tracking-widest text-primary-light uppercase">{stage.label}</p>
                    <p className="mt-0.5 font-mono text-xs text-muted">
                      Step {i + 1} of {stages.length}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex gap-1.5" aria-hidden="true">
                  {stages.map((other, j) => (
                    <span key={other.id} className={`h-1 w-10 rounded-full ${j <= i ? "bg-primary-light" : "bg-border"}`} />
                  ))}
                </div>

                <h3 id={`${stage.id}-title`} className="mt-6 text-2xl font-bold tracking-tight text-balance sm:text-3xl">
                  {stage.title}
                </h3>
                <p className="mt-4 text-base leading-relaxed text-muted">{stage.body}</p>

                <ul className="mt-6 flex flex-col gap-3.5">
                  {stage.points.map((point) => (
                    <li key={point.lead} className="flex gap-3 text-sm leading-relaxed">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent/15 text-accent">
                        <Glyph path={GLYPH.check} className="h-3 w-3" />
                      </span>
                      <span className="text-muted">
                        <strong className="font-semibold text-foreground">{point.lead}.</strong> {point.text}
                      </span>
                    </li>
                  ))}
                </ul>

                {stage.id === "research" && (
                  <p className="mt-6 rounded-xl border border-star/30 bg-star/5 px-4 py-3 text-sm leading-relaxed text-muted">
                    <span className="font-semibold text-star">Early access.</span>{" "}
                    Research runs on sample data for now; live competitor price feeds aren&apos;t connected yet.
                  </p>
                )}
              </Reveal>

              <Reveal delay={120} className="min-w-0 lg:col-span-7">
                {previews[stage.id]}
              </Reveal>
            </div>

            {stage.id === "automation" && <RuleTicker />}
          </article>
        ))}
      </div>

      <div className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 sm:pb-28 lg:px-8">
        <Reveal>
          <div className="gradient-border flex flex-col gap-5 rounded-2xl bg-surface p-6 sm:flex-row sm:items-center sm:justify-between sm:gap-8 sm:p-8">
            <div className="max-w-2xl">
              <p className="text-lg font-semibold sm:text-xl">Explore all five steps in your first session</p>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">
                Every new workspace starts with sample data, so each screen has something to show before you
                connect an ad account.
              </p>
            </div>
            <Link
              href="/signup"
              className="shrink-0 rounded-xl bg-gradient-to-r from-primary to-primary-dark px-6 py-3.5 text-center text-sm font-semibold text-white shadow-lg shadow-primary/25 transition-all hover:shadow-xl hover:shadow-primary/35 hover:brightness-110 sm:py-3"
            >
              Start free trial
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
