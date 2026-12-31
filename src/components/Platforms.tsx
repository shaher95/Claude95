import { platforms } from "@/data/site";
import PlatformIcon from "./PlatformIcon";
import Reveal from "./Reveal";

const cardHover: Record<string, string> = {
  meta: "hover:border-meta/50 hover:shadow-xl hover:shadow-meta/10",
  tiktok: "hover:border-tiktok/50 hover:shadow-xl hover:shadow-tiktok/10",
  snapchat: "hover:border-snapchat/40 hover:shadow-xl hover:shadow-snapchat/10",
};

const iconChip: Record<string, string> = {
  meta: "bg-meta/15",
  tiktok: "bg-tiktok/15",
  snapchat: "bg-snapchat/10",
};

export default function Platforms() {
  return (
    <section id="platforms" className="scroll-mt-16 py-16 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">
            Three platforms. One control room.
          </h2>
          <p className="mt-4 text-base text-muted sm:text-lg">
            Stop juggling three ads managers. AdOrbit speaks each platform&apos;s
            native API and handles the differences for you.
          </p>
        </Reveal>

        <div className="mt-10 grid gap-4 sm:mt-14 sm:gap-6 md:grid-cols-3">
          {platforms.map((platform, i) => (
            <Reveal key={platform.id} delay={i * 80}>
              <article
                className={`group h-full rounded-2xl border border-border bg-surface p-6 transition-all sm:p-8 duration-300 hover:-translate-y-1 ${cardHover[platform.id]}`}
              >
                <div className="flex items-center gap-3.5">
                  <span
                    className={`flex h-12 w-12 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110 ${iconChip[platform.id]}`}
                  >
                    <PlatformIcon
                      platform={platform.id}
                      className={`h-7 w-7 ${platform.colorClass}`}
                    />
                  </span>
                  <h3 className="text-xl font-semibold">{platform.name}</h3>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-muted">
                  {platform.description}
                </p>
                <ul className="mt-5 flex flex-wrap gap-2 sm:mt-6">
                  {platform.placements.map((placement) => (
                    <li
                      key={placement}
                      className="rounded-full border border-border bg-surface-raised px-3 py-1 text-xs text-muted transition-colors group-hover:border-muted/30"
                    >
                      {placement}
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
