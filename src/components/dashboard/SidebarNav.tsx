"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type NavItem = { href: string; label: string; short: string; icon: string };

const adsItems: NavItem[] = [
  {
    href: "/dashboard",
    label: "Overview",
    short: "Overview",
    icon: "M4 13h6V4H4v9Zm0 7h6v-5H4v5Zm10 0h6V11h-6v9Zm0-16v5h6V4h-6Z",
  },
  {
    href: "/dashboard/campaigns",
    label: "Campaigns",
    short: "Campaigns",
    icon: "M4 19V10m5.5 9V5M15 19v-6m5 6V8",
  },
  {
    href: "/dashboard/rules",
    label: "Automation rules",
    short: "Rules",
    icon: "M6 7h12M6 12h12M6 17h7m4-1.5 1.5 1.5 3-3",
  },
  {
    href: "/dashboard/connections",
    label: "Connections",
    short: "Connections",
    icon: "M9 12h6m-8.5 3.5a4.95 4.95 0 0 1 0-7L8 7a5 5 0 0 1 7 0m2.5 1.5a4.95 4.95 0 0 1 0 7L16 17a5 5 0 0 1-7 0",
  },
  {
    href: "/dashboard/billing",
    label: "Billing",
    short: "Billing",
    icon: "M3 9h18M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Zm3 8h4",
  },
];

const RESEARCH_ROOT = "/dashboard/research";

const researchItems: NavItem[] = [
  {
    href: RESEARCH_ROOT,
    label: "Summary",
    short: "Summary",
    icon: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Zm9 2-4.1-4.1M8.5 12.5v-2m2.5 2V8.5m2.5 4v-3",
  },
  {
    href: `${RESEARCH_ROOT}/competitors`,
    label: "Competitors",
    short: "Competitors",
    icon: "M15.5 19v-1a4 4 0 0 0-4-4h-4a4 4 0 0 0-4 4v1M9.5 10.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm11 8.5v-1a4 4 0 0 0-3-3.85M15 3.65a3.5 3.5 0 0 1 0 6.7",
  },
  {
    href: `${RESEARCH_ROOT}/prices`,
    label: "Price intelligence",
    short: "Prices",
    icon: "M20.4 13.6 13.6 20.4a2 2 0 0 1-2.8 0L3.5 13.1V4.5a1 1 0 0 1 1-1h8.6l7.3 7.3a2 2 0 0 1 0 2.8ZM8 8h.01",
  },
  {
    href: `${RESEARCH_ROOT}/creative`,
    label: "Creative hub",
    short: "Creative",
    icon: "M9.5 18h5M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.5 1.1 1.3 1.1 2.2h5c0-.9.4-1.7 1.1-2.2A6 6 0 0 0 12 3Z",
  },
  {
    href: `${RESEARCH_ROOT}/reports`,
    label: "Reports",
    short: "Reports",
    icon: "M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Zm0 0v5h5M9 13h6m-6 4h6",
  },
];

function isActive(pathname: string, href: string): boolean {
  // The two section roots only match themselves; everything else matches its subtree.
  if (href === "/dashboard" || href === RESEARCH_ROOT) return pathname === href;
  return pathname.startsWith(href);
}

function NavList({ items, pathname, showOnPhones }: { items: NavItem[]; pathname: string; showOnPhones: boolean }) {
  return (
    <ul
      className={`mx-auto max-w-lg grid-cols-5 md:mx-0 md:flex md:max-w-none md:flex-col md:gap-1 ${
        showOnPhones ? "grid" : "hidden"
      }`}
    >
      {items.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <li key={item.href} className="min-w-0">
            <Link
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`flex h-16 flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors min-[360px]:text-[11px] md:h-auto md:flex-row md:justify-start md:gap-3 md:rounded-xl md:px-3.5 md:py-2.5 md:text-sm ${
                active
                  ? "text-foreground md:bg-primary/15 md:ring-1 md:ring-primary/30"
                  : "text-muted hover:text-foreground md:hover:bg-surface-raised"
              }`}
            >
              <span
                className={`flex h-8 w-14 items-center justify-center rounded-full transition-colors md:h-auto md:w-auto md:rounded-none md:bg-transparent ${
                  active ? "bg-primary/20 text-primary-light" : ""
                }`}
              >
                <svg viewBox="0 0 24 24" className="h-5.5 w-5.5 shrink-0 md:h-4.5 md:w-4.5" fill="none" aria-hidden="true">
                  <path d={item.icon} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <span className="max-w-full truncate px-0.5 leading-none md:hidden">{item.short}</span>
              <span className="hidden md:inline">{item.label}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/**
 * One nav, two shapes. From md up it is the sidebar: both products listed, each
 * under its own heading. On phones it is a fixed bottom tab bar (clear of the
 * iOS home indicator) that shows the five destinations of the product you are
 * in — five is the most a tab bar can hold with readable labels — and
 * <ProductSwitch> above the page moves between the two products.
 */
export default function SidebarNav() {
  const pathname = usePathname();
  const inResearch = pathname.startsWith(RESEARCH_ROOT);

  return (
    <nav
      aria-label="Dashboard"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] backdrop-blur-xl md:static md:z-auto md:border-0 md:bg-transparent md:p-0 md:backdrop-blur-none"
    >
      <NavList items={adsItems} pathname={pathname} showOnPhones={!inResearch} />
      <p className="mt-6 mb-2 hidden px-3.5 text-[11px] font-semibold tracking-widest text-muted/75 uppercase md:block">
        Market research
      </p>
      <NavList items={researchItems} pathname={pathname} showOnPhones={inResearch} />
    </nav>
  );
}

/** Phones only: move between the two products. The sidebar does this job from md up. */
export function ProductSwitch() {
  const pathname = usePathname();
  const inResearch = pathname.startsWith(RESEARCH_ROOT);
  const options = [
    { href: "/dashboard", label: "Ads automation", current: !inResearch },
    { href: RESEARCH_ROOT, label: "Market research", current: inResearch },
  ];

  return (
    <nav aria-label="Product" className="mb-5 md:hidden">
      <ul className="grid grid-cols-2 gap-1 rounded-2xl border border-border bg-surface p-1">
        {options.map((option) => (
          <li key={option.href} className="min-w-0">
            <Link
              href={option.href}
              aria-current={option.current ? "true" : undefined}
              className={`flex h-11 items-center justify-center rounded-xl px-2 text-center text-sm leading-tight font-semibold transition-colors ${
                option.current
                  ? "bg-primary/20 text-foreground ring-1 ring-primary/40"
                  : "text-muted hover:text-foreground"
              }`}
            >
              {option.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
