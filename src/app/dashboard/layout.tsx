import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import Logo from "@/components/Logo";
import SidebarNav, { ProductSwitch } from "@/components/dashboard/SidebarNav";
import { getSessionUser } from "@/lib/auth";
import { logout } from "@/lib/actions/auth";

export const metadata: Metadata = {
  title: "Dashboard | AdOrbit",
};

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-xl print:hidden">
        <div className="flex h-15 items-center gap-3 px-4 sm:gap-4 sm:px-6">
          <Link href="/dashboard" aria-label="AdOrbit dashboard home" className="flex h-11 items-center lg:block lg:h-auto">
            <Logo />
          </Link>
          <span className="hidden text-border sm:inline" aria-hidden="true">/</span>
          <span className="hidden min-w-0 items-center gap-2 sm:flex">
            <span
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-accent text-[11px] font-bold text-white"
              aria-hidden="true"
            >
              {user.workspaceName.charAt(0).toUpperCase()}
            </span>
            <span className="truncate text-sm font-medium">{user.workspaceName}</span>
          </span>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-star/40 bg-star/10 px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap text-star">
            Demo data
          </span>

          <div className="ml-auto flex min-w-0 items-center gap-3">
            <span className="hidden max-w-[20rem] overflow-hidden text-sm text-ellipsis whitespace-nowrap text-muted lg:block xl:max-w-none">{user.email}</span>
            <form action={logout}>
              <button
                type="submit"
                className="flex h-10 shrink-0 items-center rounded-lg border border-border px-3.5 text-sm font-medium whitespace-nowrap text-muted transition-colors hover:border-muted/50 hover:text-foreground md:h-auto md:py-1.5 lg:inline-block"
              >
                Log out
              </button>
            </form>
          </div>
        </div>
      </header>

      {/* Phones: the nav is a fixed bottom tab bar, so the page reserves room for it (plus the home-indicator inset) */}
      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 pt-5 pb-[calc(5.5rem+env(safe-area-inset-bottom))] sm:px-6 md:flex-row md:gap-8 md:py-8 print:max-w-none print:p-0">
        <aside className="md:w-56 md:shrink-0 print:hidden">
          <ProductSwitch />
          <p className="mb-2 hidden px-3.5 text-[11px] font-semibold tracking-widest text-muted/75 uppercase md:block">
            Ads automation
          </p>
          <SidebarNav />
          <div className="gradient-border mt-6 hidden rounded-xl bg-surface p-4 md:block">
            <p className="text-xs font-semibold">Demo workspace</p>
            <p className="mt-1.5 text-xs leading-relaxed text-muted">
              You&apos;re viewing simulated data. Connect your ad accounts to
              see live campaigns.
            </p>
            <Link
              href="/dashboard/connections"
              className="mt-3 inline-block text-xs font-semibold text-primary-light hover:underline"
            >
              Go to connections →
            </Link>
          </div>
          <p className="mt-4 hidden items-center gap-2 px-3.5 text-[11px] text-muted md:flex">
            <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60 motion-reduce:animate-none" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-accent" />
            </span>
            All systems operational
          </p>
        </aside>
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
