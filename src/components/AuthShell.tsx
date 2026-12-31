import Link from "next/link";
import Logo from "@/components/Logo";

export default function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: React.ReactNode;
  subtitle: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  return (
    <main className="glow relative flex min-h-dvh flex-col items-center justify-center overflow-hidden px-4 pt-8 pb-[max(2rem,env(safe-area-inset-bottom))] sm:py-12">
      <div className="bg-grid absolute inset-0" aria-hidden="true" />
      <div className="relative w-full max-w-md">
        <div className="mb-6 flex justify-center sm:mb-8">
          <Link href="/" aria-label="Back to AdOrbit home" className="flex h-11 items-center px-2 lg:block lg:h-auto lg:px-0">
            <Logo />
          </Link>
        </div>
        <div className="gradient-border rounded-2xl bg-surface p-6 shadow-2xl shadow-black/40 sm:p-10">
          <h1 className="text-center text-2xl font-bold tracking-tight max-lg:text-balance">{title}</h1>
          <p className="mt-2 mb-6 text-center text-sm text-muted max-lg:text-balance sm:mb-8">{subtitle}</p>
          {children}
        </div>
        <p className="mt-6 text-center text-sm text-muted">{footer}</p>
      </div>
    </main>
  );
}
