"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Logo from "./Logo";

const navLinks = [
  { href: "#workflow", label: "Workflow" },
  { href: "#research", label: "Research" },
  { href: "#automation", label: "Automation" },
  { href: "#pricing", label: "Pricing" },
  { href: "#faq", label: "FAQ" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-all duration-300 ${
        scrolled
          ? "border-border bg-background/90 shadow-lg shadow-black/20 backdrop-blur-xl"
          : "border-transparent bg-background/60 backdrop-blur-lg"
      }`}
    >
      {/* Hairline gradient accent along the top edge */}
      <div
        className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/60 to-transparent"
        aria-hidden="true"
      />
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" aria-label="AdOrbit home" className="flex h-11 items-center transition-opacity hover:opacity-80 lg:block lg:h-auto">
          <Logo />
        </Link>

        <ul className="hidden items-center gap-5 md:flex lg:gap-7">
          {navLinks.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className="relative text-sm text-muted transition-colors after:absolute after:inset-x-0 after:-bottom-1 after:h-px after:origin-left after:scale-x-0 after:bg-primary-light after:transition-transform hover:text-foreground hover:after:scale-x-100"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-3 md:flex">
          <Link
            href="/login"
            className="rounded-lg px-4 py-2 text-sm font-medium text-muted transition-colors hover:text-foreground"
          >
            Log in
          </Link>
          <Link
            href="/signup"
            className="rounded-lg bg-gradient-to-r from-primary to-primary-dark px-4 py-2 text-sm font-semibold text-white shadow-md shadow-primary/25 transition-all hover:shadow-lg hover:shadow-primary/35 hover:brightness-110"
          >
            Start free trial
          </Link>
        </div>

        <button
          type="button"
          className="-mr-2 rounded-lg p-2.5 text-muted transition-colors hover:bg-surface-raised hover:text-foreground md:hidden"
          aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen(!open)}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            {open ? (
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            ) : (
              <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            )}
          </svg>
        </button>
      </nav>

      {open && (
        <div className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-border bg-surface px-4 pb-5 md:hidden">
          <ul className="flex flex-col pt-2">
            {navLinks.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="block rounded-lg px-3 py-3 text-base font-medium text-foreground/90 transition-colors hover:bg-surface-raised hover:text-foreground"
                  onClick={() => setOpen(false)}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <Link
            href="/signup"
            className="mt-3 block rounded-xl bg-gradient-to-r from-primary to-primary-dark px-4 py-3.5 text-center text-base font-semibold text-white shadow-lg shadow-primary/25 hover:brightness-110"
            onClick={() => setOpen(false)}
          >
            Start free trial
          </Link>
          <Link
            href="/login"
            className="mt-2.5 block rounded-xl border border-border px-4 py-3 text-center text-base font-medium text-muted hover:text-foreground"
            onClick={() => setOpen(false)}
          >
            Log in
          </Link>
        </div>
      )}
    </header>
  );
}
