import { steps, stats } from "@/data/site";
import Reveal from "./Reveal";

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-16 py-16 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">
            Live in an afternoon, not a quarter
          </h2>
          <p className="mt-4 text-base text-muted sm:text-lg">
            No migrations, no relaunches. AdOrbit layers on top of your existing
            ad accounts.
          </p>
        </Reveal>

        <ol className="mt-10 grid sm:mt-14 md:grid-cols-3 md:gap-8">
          {steps.map((step, i) => (
            <li key={step.title} className="relative">
              {/* Phones: vertical timeline (number rail left, copy right). md+: numbered columns. */}
              <Reveal delay={i * 120} className="flex gap-4 md:block">
                <div className="flex flex-col items-center md:flex-row md:gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary-dark text-sm font-bold text-white shadow-lg shadow-primary/30 ring-4 ring-primary/10">
                    {i + 1}
                  </span>
                  {i < steps.length - 1 && (
                    <span
                      className="mt-2 w-px flex-1 bg-gradient-to-b from-primary/40 to-primary/5 md:mt-0 md:h-px md:w-auto md:bg-gradient-to-r md:to-transparent"
                      aria-hidden="true"
                    />
                  )}
                </div>
                <div className={`min-w-0 pt-2 md:pt-0 ${i < steps.length - 1 ? "pb-8 md:pb-0" : ""}`}>
                  <h3 className="text-lg font-semibold md:mt-5">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {step.description}
                  </p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>

        <Reveal>
          <dl className="gradient-border mt-14 grid grid-cols-2 gap-x-4 gap-y-7 rounded-2xl bg-surface px-4 py-8 sm:mt-20 sm:gap-6 sm:p-10 lg:grid-cols-4">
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
