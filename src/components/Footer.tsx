import Logo from "./Logo";

const columns = [
  {
    heading: "Product",
    links: ["Research", "Creative hub", "Launch", "Automation", "Reporting", "Pricing", "FAQ"],
    hrefs: ["#research", "#creative", "#launch", "#automation", "#reporting", "#pricing", "#faq"],
  },
  {
    heading: "Company",
    links: ["About", "Careers", "Blog", "Press"],
    hrefs: ["#", "#", "#", "#"],
  },
  {
    heading: "Resources",
    links: ["Help center", "API docs", "Automation templates", "Status"],
    hrefs: ["#", "#", "#", "#"],
  },
  {
    heading: "Legal",
    links: ["Privacy policy", "Terms of service", "Security", "DPA"],
    hrefs: ["#", "#", "#", "#"],
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-6 lg:gap-x-10">
          <div className="col-span-2">
            <Logo />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">
              The full-stack marketing platform for agencies and marketers:
              research, creative, launch, automation and reporting in one
              workspace.
            </p>
            <ul className="mt-5 flex gap-3">
              {[
                {
                  label: "AdOrbit on X",
                  path: "M13.8 10.6 20.7 3h-1.6l-6 6.6L8.3 3H3l7.2 10.1L3 21h1.6l6.3-7 5 7H21l-7.2-10.4Zm-2.2 2.5-.7-1L5.2 4.2h2.5l4.7 6.5.7 1 6.1 8.5h-2.5l-5.1-7.1Z",
                },
                {
                  label: "AdOrbit on LinkedIn",
                  path: "M6.5 8.8v11H3V8.8h3.5ZM6.7 5.3a2 2 0 1 1-4 0 2 2 0 0 1 4 0ZM21 13.4v6.4h-3.5v-6c0-1.5-.6-2.5-2-2.5-1 0-1.7.7-2 1.4-.1.2-.1.6-.1.9v6.2H9.9v-11h3.5v1.5c.5-.7 1.3-1.8 3.2-1.8 2.3 0 4.4 1.5 4.4 4.9Z",
                },
                {
                  label: "AdOrbit on YouTube",
                  path: "M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.3 5 12 5 12 5s-6.3 0-7.8.4a2.5 2.5 0 0 0-1.8 1.8C2 8.7 2 12 2 12s0 3.3.4 4.8c.2.9.9 1.6 1.8 1.8 1.5.4 7.8.4 7.8.4s6.3 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.5.4-4.8.4-4.8s0-3.3-.4-4.8ZM10 15V9l5.2 3L10 15Z",
                },
              ].map((social) => (
                <li key={social.label}>
                  <a
                    href="#"
                    aria-label={social.label}
                    className="flex h-11 w-11 items-center justify-center rounded-lg border border-border text-muted transition-colors hover:border-primary/50 hover:bg-surface-raised hover:text-foreground sm:h-9 sm:w-9"
                  >
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
                      <path d={social.path} />
                    </svg>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {columns.map((column) => (
            <nav key={column.heading} aria-label={column.heading}>
              <h3 className="text-sm font-semibold">{column.heading}</h3>
              <ul className="mt-1.5 flex flex-col sm:mt-4 sm:gap-1 lg:gap-2.5">
                {column.links.map((link, i) => (
                  <li key={link}>
                    <a
                      href={column.hrefs[i]}
                      className="block py-2.5 text-sm text-muted transition-colors hover:text-foreground sm:inline-block sm:py-1 lg:inline lg:py-0"
                    >
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-border pt-8 text-center sm:mt-12 sm:flex-row sm:gap-4 sm:text-left">
          <p className="text-xs text-muted">
            © {new Date().getFullYear()} AdOrbit, Inc. All rights reserved.
          </p>
          <p className="text-xs text-muted max-lg:text-balance">
            Meta, TikTok, and Snapchat are trademarks of their respective owners.
          </p>
        </div>
      </div>
    </footer>
  );
}
