import { steps, stats } from "@/data/site";
import Reveal from "./Reveal";

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-16 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">
            Live in an afternoon, not a quarter
          </h2>
          <p className="mt-4 text-lg text-muted">
            No migrations, no relaunches. AdOrbit layers on top of your existing
            ad accounts.
          </p>
        </Reveal>

        <ol className="mt-14 grid gap-10 md:grid-cols-3 md:gap-8">
          {steps.map((step, i) => (
            <li key={step.title} className="relative">
              <Reveal delay={i * 120}>
                <div className="flex items-center gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary-dark text-sm font-bold text-white shadow-lg shadow-primary/30 ring-4 ring-primary/10">
                    {i + 1}
                  </span>
                  {i < steps.length - 1 && (
                    <span
                      className="hidden h-px flex-1 bg-gradient-to-r from-primary/40 to-transparent md:block"
                      aria-hidden="true"
                    />
                  )}
                </div>
                <h3 className="mt-5 text-lg font-semibold">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {step.description}
                </p>
              </Reveal>
            </li>
          ))}
        </ol>

        <Reveal>
          <dl className="gradient-border mt-20 grid grid-cols-2 gap-6 rounded-2xl bg-surface p-8 sm:p-10 lg:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.label} className="flex flex-col text-center">
                <dt className="order-2 mt-2 block text-xs text-muted sm:text-sm">
                  {stat.label}
                </dt>
                <dd className="text-gradient order-1 text-3xl font-bold tabular-nums sm:text-4xl">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </section>
  );
}
