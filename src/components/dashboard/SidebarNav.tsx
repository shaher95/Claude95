"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  {
    href: "/dashboard",
    label: "Overview",
    icon: "M4 13h6V4H4v9Zm0 7h6v-5H4v5Zm10 0h6V11h-6v9Zm0-16v5h6V4h-6Z",
  },
  {
    href: "/dashboard/campaigns",
    label: "Campaigns",
    icon: "M4 19V10m5.5 9V5M15 19v-6m5 6V8",
  },
  {
    href: "/dashboard/rules",
    label: "Automation rules",
    icon: "M6 7h12M6 12h12M6 17h7m4-1.5 1.5 1.5 3-3",
  },
  {
    href: "/dashboard/connections",
    label: "Connections",
    icon: "M9 12h6m-8.5 3.5a4.95 4.95 0 0 1 0-7L8 7a5 5 0 0 1 7 0m2.5 1.5a4.95 4.95 0 0 1 0 7L16 17a5 5 0 0 1-7 0",
  },
  {
    href: "/dashboard/billing",
    label: "Billing",
    icon: "M3 9h18M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Zm3 8h4",
  },
];

export default function SidebarNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Dashboard" className="flex gap-1 overflow-x-auto md:flex-col md:overflow-visible">
      {items.map((item) => {
        const active =
          item.href === "/dashboard"
            ? pathname === "/dashboard"
            : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`flex shrink-0 items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
              active
                ? "bg-primary/15 text-foreground ring-1 ring-primary/30"
                : "text-muted hover:bg-surface-raised hover:text-foreground"
            }`}
          >
            <svg viewBox="0 0 24 24" className={`h-4.5 w-4.5 shrink-0 ${active ? "text-primary-light" : ""}`} fill="none" aria-hidden="true">
              <path d={item.icon} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
