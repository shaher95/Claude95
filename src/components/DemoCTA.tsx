"use client";

import { useState } from "react";

export default function DemoCTA() {
  const [submitted, setSubmitted] = useState(false);

  return (
    <section id="demo" className="relative scroll-mt-16 overflow-hidden py-20 sm:py-28">
      <div className="glow absolute inset-0" aria-hidden="true" />
      <div
        className="animate-aurora absolute -bottom-32 left-1/3 h-80 w-80 rounded-full bg-primary/15 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="gradient-border rounded-3xl bg-surface/90 px-6 py-14 text-center shadow-2xl shadow-black/40 backdrop-blur sm:px-14">
          <h2 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">
            Put your ads on <span className="text-gradient">autopilot</span> this week
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-lg leading-relaxed text-muted">
            Start a free trial or book a 20-minute demo — we&apos;ll connect your
            accounts and build your first automation live on the call.
          </p>

          {submitted ? (
            <div
              className="mx-auto mt-10 max-w-md rounded-2xl border border-accent/40 bg-accent/10 p-8"
              role="status"
            >
              <p className="flex items-center justify-center gap-2 text-lg font-semibold text-accent">
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" aria-hidden="true">
                  <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.8" />
                  <path d="m7.5 12.5 3 3 6-7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                You&apos;re on the list
              </p>
              <p className="mt-2 text-sm text-muted">
                Our team will reach out within one business day to set up your
                trial and demo.
              </p>
            </div>
          ) : (
            <form
              className="mx-auto mt-10 flex max-w-lg flex-col gap-3 sm:flex-row"
              onSubmit={(e) => {
                e.preventDefault();
                setSubmitted(true);
              }}
            >
              <label htmlFor="work-email" className="sr-only">
                Work email
              </label>
              <input
                id="work-email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@company.com"
                className="flex-1 rounded-xl border border-border bg-background px-5 py-3.5 text-sm transition-colors placeholder:text-muted focus:border-primary-light"
              />
              <button
                type="submit"
                className="rounded-xl bg-gradient-to-r from-primary to-primary-dark px-8 py-3.5 text-sm font-semibold text-white shadow-lg shadow-primary/30 transition-all hover:shadow-xl hover:shadow-primary/40 hover:brightness-110"
              >
                Get started free
              </button>
            </form>
          )}

          <p className="mt-5 text-xs text-muted">
            14-day trial · Full feature access · Cancel anytime
          </p>
        </div>
      </div>
    </section>
  );
}
