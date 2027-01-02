"use client";

import { useState } from "react";
import { plans } from "@/data/site";

function CheckIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      className="mt-0.5 h-4 w-4 shrink-0 text-accent"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M4 10.5 8 14.5 16 6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function Pricing() {
  const [annual, setAnnual] = useState(false);

  return (
    <section id="pricing" className="scroll-mt-16 py-16 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">
            Pricing that scales with your spend
          </h2>
          <p className="mt-4 text-base text-muted sm:text-lg">
            {/* Phones and tablets: keep "14-day" together when the line wraps. lg+: the original single text run. */}
            <span className="lg:hidden">
              Every plan includes market research, the creative hub, all three ad platforms and a{" "}
              <span className="whitespace-nowrap">14-day</span> free trial.
            </span>
            <span className="hidden lg:inline">
              Every plan includes market research, the creative hub, all three ad platforms and a 14-day free trial.
            </span>
          </p>

          <div
            className="mt-8 inline-flex items-center rounded-full border border-border bg-surface p-1"
            role="group"
            aria-label="Billing period"
          >
            <button
              type="button"
              onClick={() => setAnnual(false)}
              aria-pressed={!annual}
              className={`rounded-full px-5 py-2.5 text-sm font-medium transition-colors lg:py-2 ${
                !annual ? "bg-primary text-white" : "text-muted hover:text-foreground"
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setAnnual(true)}
              aria-pressed={annual}
              className={`flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition-colors lg:py-2 ${
                annual ? "bg-primary text-white" : "text-muted hover:text-foreground"
              }`}
            >
              Annual
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                  annual ? "bg-white/20 text-white" : "bg-accent/15 text-accent"
                }`}
              >
                −17%
              </span>
            </button>
          </div>
        </div>

        <div className="mt-12 grid gap-6 sm:mt-14 lg:grid-cols-3">
          {plans.map((plan) => {
            const price = annual ? plan.annualPrice : plan.price;
            const isCustom = plan.price === "Custom";
            return (
              <article
                key={plan.name}
                className={`relative flex flex-col rounded-2xl p-6 transition-transform duration-300 hover:-translate-y-1 sm:p-8 ${
                  plan.highlighted
                    ? "gradient-border bg-surface shadow-2xl shadow-primary/15"
                    : "border border-border bg-surface hover:border-muted/40"
                }`}
              >
                {plan.highlighted && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-primary to-primary-dark px-3.5 py-1 text-xs font-semibold text-white shadow-md shadow-primary/30">
                    Most popular
                  </span>
                )}
                <h3 className="text-lg font-semibold">{plan.name}</h3>
                <p className="mt-1 text-sm text-muted">{plan.description}</p>
                <p className="mt-6 flex flex-wrap items-baseline gap-x-1">
                  <span className="text-4xl font-bold tabular-nums">{price}</span>
                  {!isCustom && (
                    <span className="text-sm text-muted">
                      /month{annual && ", billed annually"}
                    </span>
                  )}
                </p>
                {!isCustom && annual && (
                  <p className="mt-1 text-xs font-medium text-accent">
                    Two months free vs. monthly billing
                  </p>
                )}
                <ul className="mt-8 flex flex-1 flex-col gap-3">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5 text-sm text-foreground/90">
                      <CheckIcon />
                      {feature}
                    </li>
                  ))}
                </ul>
                <a
                  href={plan.cta.toLowerCase().includes("trial") ? "/signup" : "#demo"}
                  className={`mt-8 rounded-xl px-5 py-3.5 text-center text-sm font-semibold transition-all sm:py-3 ${
                    plan.highlighted
                      ? "bg-gradient-to-r from-primary to-primary-dark text-white shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/35 hover:brightness-110"
                      : "border border-border hover:border-primary/50 hover:bg-surface-raised"
                  }`}
                >
                  {plan.cta}
                </a>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
