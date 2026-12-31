import { testimonials } from "@/data/site";
import Reveal from "./Reveal";

const avatarGradients = [
  "from-primary to-meta",
  "from-tiktok to-primary",
  "from-accent to-meta",
];

function Stars() {
  return (
    <span className="flex gap-0.5 text-star" aria-label="5 out of 5 stars" role="img">
      {Array.from({ length: 5 }).map((_, i) => (
        <svg key={i} viewBox="0 0 20 20" className="h-4 w-4" fill="currentColor" aria-hidden="true">
          <path d="M10 2.5 12.2 7l5 .6-3.7 3.4 1 4.9L10 13.5 5.5 15.9l1-4.9L2.8 7.6l5-.6L10 2.5Z" />
        </svg>
      ))}
    </span>
  );
}

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("");
}

export default function Testimonials() {
  return (
    <section className="bg-surface py-16 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">
            Teams that switched don&apos;t go back
          </h2>
        </Reveal>

        <div className="mt-10 grid gap-4 sm:mt-14 sm:gap-6 md:grid-cols-3">
          {testimonials.map((testimonial, i) => (
            <Reveal key={testimonial.name} delay={i * 80}>
              <figure className="flex h-full flex-col justify-between rounded-2xl border border-border bg-background p-6 transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 sm:p-8 hover:shadow-xl hover:shadow-primary/5">
                <div>
                  <Stars />
                  <blockquote className="mt-4 text-sm leading-relaxed text-foreground/90">
                    “{testimonial.quote}”
                  </blockquote>
                </div>
                <figcaption className="mt-6 flex items-center gap-3 border-t border-border pt-5">
                  <span
                    aria-hidden="true"
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-sm font-bold text-white ${avatarGradients[i % avatarGradients.length]}`}
                  >
                    {initials(testimonial.name)}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold">{testimonial.name}</span>
                    <span className="mt-0.5 block text-xs text-muted">{testimonial.role}</span>
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
