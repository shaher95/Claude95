import Link from "next/link";
import { getSessionUser } from "@/lib/auth";
import { trialStatus } from "@/lib/format";

function CheckIcon() {
  return (
    <svg viewBox="0 0 20 20" className="mt-0.5 h-4 w-4 shrink-0 text-accent" fill="none" aria-hidden="true">
      <path d="M4 10.5 8 14.5 16 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const TRIAL_DAYS = 14;

const GROWTH_FEATURES = [
  "Up to $150k monthly ad spend",
  "Unlimited automation rules",
  "Creative fatigue detection",
  "Audience sync & mirroring",
  "Slack reports & alerts",
  "Priority support",
];

export default async function BillingPage() {
  const user = (await getSessionUser())!;

  const { daysLeft, progress } = trialStatus(user.workspaceCreatedAt, TRIAL_DAYS);

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Billing</h1>
        <p className="mt-1 text-sm text-muted">Manage your plan and trial.</p>
      </div>

      <section className="gradient-border rounded-2xl bg-surface p-5 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium tracking-wide text-muted uppercase">Current plan</p>
            <p className="mt-1 text-2xl font-bold">
              Growth <span className="ml-1 align-middle rounded-full bg-accent/10 px-2.5 py-1 text-xs font-semibold text-accent">Free trial</span>
            </p>
          </div>
          <div className="text-right">
            <p className="text-3xl font-bold tabular-nums">{daysLeft}</p>
            <p className="text-xs text-muted">days left in trial</p>
          </div>
        </div>

        <div className="mt-5 h-2 overflow-hidden rounded-full bg-surface-raised" role="progressbar" aria-valuenow={Math.round(progress)} aria-valuemin={0} aria-valuemax={100} aria-label="Trial progress">
          <div className="h-full rounded-full bg-gradient-to-r from-primary to-accent" style={{ width: `${progress}%` }} />
        </div>

        <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
          {GROWTH_FEATURES.map((feature) => (
            <li key={feature} className="flex items-start gap-2.5 text-sm text-foreground/90">
              <CheckIcon />
              {feature}
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
        <h2 className="text-sm font-semibold">Payment method</h2>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
          Self-serve checkout (Stripe) is being wired up. Until then your trial
          runs without a card, and upgrades are handled by our team — compare
          plans and pick the one that fits your spend.
        </p>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Link
            href="/#pricing"
            className="rounded-xl bg-gradient-to-r from-primary to-primary-dark px-5 py-3 text-center text-sm font-semibold text-white shadow-lg shadow-primary/25 transition-all hover:brightness-110 sm:py-2.5"
          >
            Compare plans
          </Link>
          <a
            href="mailto:sales@adorbit.example"
            className="rounded-xl border border-border px-5 py-3 text-center text-sm font-semibold transition-colors hover:border-primary/50 sm:py-2.5"
          >
            Talk to sales
          </a>
        </div>
      </section>
    </div>
  );
}
