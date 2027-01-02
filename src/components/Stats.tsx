import { stats } from "@/data/site";
import Reveal from "./Reveal";

/** Headline numbers band. */
export default function Stats() {
  return (
    <section aria-label="AdOrbit in numbers" className="py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <dl className="gradient-border grid grid-cols-2 gap-x-4 gap-y-7 rounded-2xl bg-surface px-4 py-8 sm:gap-6 sm:p-10 lg:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.label} className="flex flex-col text-center">
                <dt className="order-2 mt-2 block text-xs text-muted sm:text-sm">{stat.label}</dt>
                <dd className="text-gradient order-1 text-3xl font-bold tabular-nums sm:text-4xl">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </section>
  );
}
