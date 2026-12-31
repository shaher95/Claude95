"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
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

/**
 * One nav, two shapes: a fixed bottom tab bar on phones (all five destinations
 * reachable with a thumb, clear of the iOS home indicator) and the sidebar list
 * from md up.
 */
export default function SidebarNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Dashboard"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] backdrop-blur-xl md:static md:z-auto md:border-0 md:bg-transparent md:p-0 md:backdrop-blur-none"
    >
      <ul className="mx-auto grid max-w-lg grid-cols-5 md:mx-0 md:flex md:max-w-none md:flex-col md:gap-1">
        {items.map((item) => {
          const active =
            item.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname.startsWith(item.href);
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
    </nav>
  );
}
