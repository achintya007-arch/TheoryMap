"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV: { href: string; label: string; paid?: boolean }[] = [
  { href: "/concepts", label: "Concepts" },
  { href: "/scales", label: "Scales" },
  { href: "/chords", label: "Chords", paid: true },
  { href: "/map", label: "Map", paid: true },
  { href: "/connect", label: "Connect", paid: true },
  { href: "/roadmaps", label: "Roadmaps" },
  { href: "/pricing", label: "Pricing" },
];

function Lock() {
  return (
    <svg
      aria-hidden="true"
      width="11"
      height="11"
      viewBox="0 0 24 24"
      fill="none"
      className="ml-1 inline-block shrink-0 opacity-70"
    >
      <rect x="4.5" y="10.5" width="15" height="10" rx="2.5" fill="currentColor" />
      <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" stroke="currentColor" strokeWidth="2" fill="none" />
    </svg>
  );
}

export default function SiteHeader({ isMember }: { isMember: boolean }) {
  const pathname = usePathname() || "/";
  const [open, setOpen] = useState(false);

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(href + "/");

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2 no-underline sm:gap-2.5"
          aria-label="TheoryMap home"
          onClick={() => setOpen(false)}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="" width={28} height={28} className="rounded-lg sm:h-[30px] sm:w-[30px]" />
          <span className="font-display text-base font-semibold text-ink sm:text-lg">
            TheoryMap
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-0.5 text-sm lg:flex" aria-label="Primary">
          {NAV.map((item) => {
            const active = isActive(item.href);
            const locked = item.paid && !isMember;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-11 items-center rounded-md px-3 no-underline transition-colors ${
                  active ? "font-medium text-link" : "text-muted hover:text-link-hover"
                }`}
              >
                {item.label}
                {locked && <Lock />}
                {locked && <span className="sr-only"> (Founding feature)</span>}
              </Link>
            );
          })}
        </nav>

        {/* Mobile toggle */}
        <button
          type="button"
          className="flex h-11 w-11 items-center justify-center rounded-md text-ink lg:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((v) => !v)}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            {open ? (
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            ) : (
              <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            )}
          </svg>
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <nav
          id="mobile-nav"
          className="border-t border-line bg-paper px-4 pb-3 pt-1 lg:hidden"
          aria-label="Primary"
        >
          {NAV.map((item) => {
            const active = isActive(item.href);
            const locked = item.paid && !isMember;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                onClick={() => setOpen(false)}
                className={`flex min-h-11 items-center rounded-md px-2 no-underline ${
                  active ? "font-medium text-link" : "text-muted hover:text-link-hover"
                }`}
              >
                {item.label}
                {locked && <Lock />}
                {locked && <span className="sr-only"> (Founding feature)</span>}
              </Link>
            );
          })}
        </nav>
      )}
    </header>
  );
}
