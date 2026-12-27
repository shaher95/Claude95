import Link from "next/link";
import Logo from "@/components/Logo";

export default function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  return (
    <main className="glow relative flex min-h-dvh flex-col items-center justify-center overflow-hidden px-4 py-12">
      <div className="bg-grid absolute inset-0" aria-hidden="true" />
      <div className="relative w-full max-w-md">
        <div className="mb-8 flex justify-center">
          <Link href="/" aria-label="Back to AdOrbit home">
            <Logo />
          </Link>
        </div>
        <div className="gradient-border rounded-2xl bg-surface p-8 shadow-2xl shadow-black/40 sm:p-10">
          <h1 className="text-center text-2xl font-bold tracking-tight">{title}</h1>
          <p className="mt-2 mb-8 text-center text-sm text-muted">{subtitle}</p>
          {children}
        </div>
        <p className="mt-6 text-center text-sm text-muted">{footer}</p>
      </div>
    </main>
  );
}
