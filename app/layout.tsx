import type { Metadata } from "next";
import Link from "next/link";
import { Fraunces, Inter } from "next/font/google";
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
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${fraunces.variable} ${inter.variable}`}>
      <body>
        <div className="mx-auto max-w-3xl px-5 py-8">
          <header className="mb-10 flex items-baseline justify-between">
            <Link
              href="/"
              className="font-display text-xl font-semibold text-ink no-underline"
            >
              TheoryMap
            </Link>
            <nav className="flex gap-4 text-sm">
              <Link href="/roadmaps" className="text-muted hover:text-accent-hover">
                Roadmaps
              </Link>
              <Link href="/connect" className="text-muted hover:text-accent-hover">
                Connect
              </Link>
            </nav>
          </header>
          {children}
          <footer className="mt-16 border-t border-line pt-6 text-xs text-muted">
            A connected reference for guitar music theory.
          </footer>
        </div>
      </body>
    </html>
  );
}
