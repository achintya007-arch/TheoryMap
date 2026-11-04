"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/map", label: "Map" },
  { href: "/roadmaps", label: "Roadmaps" },
  { href: "/connect", label: "Connect" },
];

// Sticky site header: logo + wordmark, nav with active state. Touch targets are
// ≥44px (min-h-11) for one-handed mobile use.
export default function SiteHeader() {
  const pathname = usePathname() || "/";

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-3xl items-center justify-between px-5 py-3">
        <Link
          href="/"
          className="flex items-center gap-2.5 no-underline"
          aria-label="TheoryMap home"
        >
          {/* Logo artwork already sits on the brand navy, so it blends into --bg */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo.png"
            alt=""
            width={30}
            height={30}
            className="rounded-lg"
          />
          <span className="font-display text-lg font-semibold text-ink">
            TheoryMap
          </span>
        </Link>

        <nav className="flex items-center gap-1 text-sm" aria-label="Primary">
          {NAV.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-11 items-center rounded-md px-3 no-underline transition-colors ${
                  active
                    ? "font-medium text-link"
                    : "text-muted hover:text-link-hover"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
