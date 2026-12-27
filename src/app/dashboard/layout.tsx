import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import Logo from "@/components/Logo";
import SidebarNav from "@/components/dashboard/SidebarNav";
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
      <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-xl">
        <div className="flex h-15 items-center gap-4 px-4 py-3 sm:px-6">
          <Link href="/dashboard" aria-label="AdOrbit dashboard home">
            <Logo />
          </Link>
          <span className="hidden text-border sm:inline" aria-hidden="true">/</span>
          <span className="hidden truncate text-sm font-medium sm:inline">{user.workspaceName}</span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-star/40 bg-star/10 px-2.5 py-0.5 text-[11px] font-semibold text-star">
            Demo data
          </span>

          <div className="ml-auto flex items-center gap-3">
            <span className="hidden text-sm text-muted md:inline">{user.email}</span>
            <form action={logout}>
              <button
                type="submit"
                className="rounded-lg border border-border px-3.5 py-1.5 text-sm font-medium text-muted transition-colors hover:border-muted/50 hover:text-foreground"
              >
                Log out
              </button>
            </form>
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 md:flex-row md:gap-8 md:py-8">
        <aside className="md:w-56 md:shrink-0">
          <SidebarNav />
          <div className="mt-6 hidden rounded-xl border border-border bg-surface p-4 md:block">
            <p className="text-xs leading-relaxed text-muted">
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
        </aside>
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
