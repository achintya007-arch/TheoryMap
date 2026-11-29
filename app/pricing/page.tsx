import type { Metadata } from "next";
import Link from "next/link";
import FoundingCheckout from "../founding/FoundingCheckout";
import CheatSheetCard from "@/components/CheatSheetCard";

export const metadata: Metadata = {
  title: "Pricing — TheoryMap",
  description:
    "Founding membership: one payment, lifetime access to the full relationship map, the interactive graph, Connect, and chord diagrams.",
};

// International buyers (USD) — unchanged.
const GUMROAD_URL = "https://theorymap.gumroad.com/l/theorymap-founding";

// One-line context when a free user was redirected here from a paid feature.
const FROM_LABEL: Record<string, string> = {
  map: "the interactive map",
  connect: "the Connect tool",
  chords: "chord diagrams",
  concept: "the full relationship map",
};

export default async function PricingPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string }>;
}) {
  const { from } = await searchParams;
  const fromLabel = from ? FROM_LABEL[from] : undefined;

  return (
    <main className="mx-auto max-w-3xl">
      <div className="mb-1 font-mono text-xs uppercase tracking-wider text-muted">
        Pricing
      </div>
      <h1 className="font-display text-3xl font-semibold leading-tight text-ink sm:text-4xl">
        Founding membership
      </h1>
      <p className="mt-4 max-w-prose text-lg text-muted">
        One payment, lifetime access. Founding prices are the lowest TheoryMap
        will ever be.
      </p>
      {fromLabel && (
        <p
          className="mt-4 rounded-md border border-accent/35 bg-accent/[0.08] px-4 py-3 text-sm text-ink"
          role="status"
        >
          You were trying to open <strong>{fromLabel}</strong> — it&apos;s part of
          Founding access.
        </p>
      )}

      {/* What you get */}
      <section className="mt-12">
        <h2 className="font-display text-xl font-semibold text-ink">
          What you get
        </h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-md border border-line bg-card p-4">
            <div className="font-mono text-xs uppercase tracking-wider text-muted">
              Free, always
            </div>
            <ul className="mt-3 space-y-2 text-ink/90">
              <li>Every concept page — definition, formula, spelling, sound</li>
              <li>Scales on the fretboard</li>
              <li>Roadmaps and a few teaser relationships per concept</li>
            </ul>
          </div>
          <div className="rounded-md border border-accent/35 bg-accent/[0.08] p-4">
            <div className="font-mono text-xs uppercase tracking-wider text-link">
              Founding Member
            </div>
            <ul className="mt-3 space-y-2 text-ink/90">
              <li>The full relationship map on every concept</li>
              <li>The interactive graph (Map)</li>
              <li>Connect any two concepts</li>
              <li>Chord diagrams &amp; future premium features</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Tiers + checkout — the only payment UI in the app */}
      <section className="mt-12 border-t border-line pt-10">
        <h2 className="font-display text-xl font-semibold text-ink">
          Founding tiers
        </h2>
        <FoundingCheckout />
      </section>

      {/* One-off digital product — separate from membership, no gated access. */}
      <section className="mt-12 border-t border-line pt-10">
        <h2 className="font-display text-xl font-semibold text-ink">
          Just want the cheat sheet?
        </h2>
        <p className="mt-2 max-w-prose text-muted">
          A standalone download — not a membership. It doesn&apos;t unlock the map,
          Connect, or chord diagrams.
        </p>
        <div className="mt-6">
          <CheatSheetCard />
        </div>
      </section>

      {/* Payment FAQ */}
      <section className="mt-12 border-t border-line pt-10">
        <h2 className="font-display text-xl font-semibold text-ink">
          Pricing questions
        </h2>
        <div className="mt-6 space-y-3">
          <details className="rounded-md border border-line bg-card p-4">
            <summary className="cursor-pointer font-display text-base font-medium text-ink">
              What&apos;s free and what&apos;s paid?
            </summary>
            <p className="mt-3 text-ink/90">
              Every concept page is free to read — definitions, formulas, sound,
              and the fretboard. Founding membership unlocks the full relationship
              map, the interactive graph, the Connect tool, and chord diagrams.
            </p>
          </details>
          <details className="rounded-md border border-line bg-card p-4">
            <summary className="cursor-pointer font-display text-base font-medium text-ink">
              Is this a one-time payment or a subscription?
            </summary>
            <p className="mt-3 text-ink/90">
              One time. Founding membership is lifetime access — no recurring
              charges, and all future content updates are included.
            </p>
          </details>
          <details className="rounded-md border border-line bg-card p-4">
            <summary className="cursor-pointer font-display text-base font-medium text-ink">
              How do I get access after paying?
            </summary>
            <p className="mt-3 text-ink/90">
              After your payment is confirmed you&apos;ll get an email with a
              personal access link. Open it once on any device to unlock full
              access there.
            </p>
          </details>
        </div>
      </section>

      {/* International buyers */}
      <section className="mt-12 border-t border-line pt-10">
        <h2 className="font-display text-xl font-semibold text-ink">
          Paying from outside India?
        </h2>
        <p className="mt-2 max-w-prose text-muted">
          Razorpay is set up for Indian payments (₹, UPI). International buyers can
          pay in USD through Gumroad instead.
        </p>
        <a
          href={GUMROAD_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-block rounded-md border border-accent px-5 py-3 font-medium text-link no-underline transition-colors hover:bg-accent/10"
        >
          Pay in USD on Gumroad
        </a>
      </section>

      <p className="mt-12 border-t border-line pt-6 text-xs text-muted">
        Not sure yet?{" "}
        <Link href="/concepts" className="text-link no-underline hover:text-link-hover">
          Browse the concepts
        </Link>{" "}
        — every concept page is free to read.
      </p>
    </main>
  );
}
