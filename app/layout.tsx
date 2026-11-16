import type { Metadata } from "next";
import { Fraunces, Inter } from "next/font/google";
import SiteHeader from "@/components/SiteHeader";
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

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${fraunces.variable} ${inter.variable}`}>
      <body className="min-h-dvh">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-accent focus:px-4 focus:py-2 focus:font-medium focus:text-white"
        >
          Skip to content
        </a>
        <SiteHeader />
        <div id="main" className="mx-auto max-w-5xl px-5 py-10 sm:px-6">
          {children}
        </div>
        <footer className="mx-auto max-w-5xl px-5 pb-12 sm:px-6">
          <div className="flex items-center gap-2 border-t border-line pt-6 text-xs text-muted">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.png" alt="" width={16} height={16} className="rounded" />
            A connected reference for guitar music theory.
          </div>
        </footer>
      </body>
    </html>
  );
}
