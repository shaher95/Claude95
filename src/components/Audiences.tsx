import { audiences, type Audience } from "@/data/site";
import { Glyph, GLYPH } from "./HomeIcons";
import Reveal from "./Reveal";

const audienceIcon: Record<Audience["id"], string> = {
  agencies: GLYPH.users,
  "in-house": GLYPH.megaphone,
  ecommerce: GLYPH.tag,
};

export default function Audiences() {
  return (
    <section id="teams" className="scroll-mt-16 bg-surface py-16 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-widest text-primary-light uppercase">Who it&apos;s for</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-balance sm:text-4xl">
            Built for the people who run the whole campaign
          </h2>
          <p className="mt-4 text-base text-muted sm:text-lg">
            One brand or twenty clients, the work follows the same five steps.
          </p>
        </Reveal>

        <div className="mt-10 grid gap-4 sm:mt-14 sm:gap-6 md:grid-cols-3">
          {audiences.map((audience, i) => (
            <Reveal key={audience.id} delay={i * 80}>
              <article className="flex h-full flex-col rounded-2xl border border-border bg-background p-6 transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/5 sm:p-8">
                {/* Phones: icon beside the title. sm+: icon above it. */}
                <div className="flex items-center gap-3.5 sm:block">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary/25 to-accent/10 text-primary-light ring-1 ring-primary/25 sm:h-12 sm:w-12">
                    <Glyph path={audienceIcon[audience.id]} className="h-5 w-5 sm:h-6 sm:w-6" />
                  </span>
                  <h3 className="text-xl font-semibold sm:mt-5">{audience.title}</h3>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-muted sm:mt-2">{audience.pitch}</p>
                <ul className="mt-5 flex flex-col gap-3 border-t border-border pt-5">
                  {audience.points.map((point) => (
                    <li key={point} className="flex items-start gap-2.5 text-sm leading-relaxed text-foreground/90">
                      <Glyph path={GLYPH.check} className="mt-0.5 h-4 w-4 text-accent" />
                      {point}
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
