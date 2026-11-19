import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { Fraunces, Inter } from "next/font/google";
import SiteHeader from "@/components/SiteHeader";
import { AUTH_COOKIE, hasValidToken } from "@/lib/auth";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "TheoryMap — the connected guitar theory reference",
  description:
    "Understand any guitar-theory concept and how it connects to the whole system.",
  icons: { icon: "/logo.png", apple: "/logo.png" },
};

const FOOTER_LINKS = [
  { href: "/concepts", label: "Concepts" },
  { href: "/scales", label: "Scales" },
  { href: "/chords", label: "Chords" },
  { href: "/map", label: "Map" },
  { href: "/connect", label: "Connect" },
  { href: "/roadmaps", label: "Roadmaps" },
  { href: "/pricing", label: "Pricing" },
];

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Cosmetic nav-lock state only — signature check, no DB. Real gating is on the
  // feature pages via verifyToken.
  const cookieStore = await cookies();
  const isMember = hasValidToken(cookieStore.get(AUTH_COOKIE)?.value);

  return (
    <html lang="en" className={`${fraunces.variable} ${inter.variable}`}>
      <body className="min-h-dvh">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-accent focus:px-4 focus:py-2 focus:font-medium focus:text-white"
        >
          Skip to content
        </a>
        <SiteHeader isMember={isMember} />
        <div id="main" className="mx-auto max-w-5xl px-5 py-10 sm:px-6">
          {children}
        </div>
        <footer className="mx-auto max-w-5xl px-5 pb-12 sm:px-6">
          <div className="border-t border-line pt-6">
            <nav className="flex flex-wrap gap-x-5 gap-y-2 text-sm" aria-label="Footer">
              {FOOTER_LINKS.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className="text-muted no-underline hover:text-link-hover"
                >
                  {l.label}
                </Link>
              ))}
            </nav>
            <div className="mt-4 flex items-center gap-2 text-xs text-muted">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo.png" alt="" width={16} height={16} className="rounded" />
              A connected reference for guitar music theory.
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
