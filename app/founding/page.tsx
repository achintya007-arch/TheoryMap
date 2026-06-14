import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Become a Founding Member — TheoryMap",
  description:
    "Unlock the full relationship map, the connect tool, and every roadmap. Lifetime founding-member access.",
};

// Razorpay payment links (live). The /founding page is the source of truth for
// pricing — keep Gumroad copy in sync (see ARCHITECTURE-V2 §13.5).
const TIERS = [
  {
    price: "₹299",
    name: "Founding Member",
    href: "https://rzp.io/rzp/oPdWlu3o",
    highlight: false,
    benefits: ["Full access, lifetime", "Your name on the site", "Locked-in lowest price"],
  },
  {
    price: "₹499",
    name: "Founding Member",
    href: "https://rzp.io/rzp/BpklYnyf",
    highlight: true,
    benefits: [
      "Everything in ₹299",
      "3 concept requests",
      "1 theory clarity call with the founder",
    ],
  },
  {
    price: "₹999",
    name: "Founding Member",
    href: "https://rzp.io/rzp/XzYiAK8d",
    highlight: false,
    benefits: [
      "Everything in ₹499",
      "Unlimited concept requests",
      "3 clarity calls + direct WhatsApp access",
      "Only 5 slots",
    ],
  },
];

// International buyers (USD) — see homepage / ARCHITECTURE-V2 §4.
const GUMROAD_URL = "https://theorymap.gumroad.com/l/theorymap-founding";

export default function FoundingPage() {
  return (
    <main>
      {/* Hero */}
      <section>
        <div className="mb-1 font-mono text-xs uppercase tracking-wider text-muted">
          Founding Membership
        </div>
        <h1 className="font-display text-3xl font-semibold leading-tight text-ink sm:text-4xl">
          The map of guitar theory nobody ever drew.
        </h1>
        <p className="mt-4 max-w-prose text-lg text-muted">
          Every concept you already know, finally connected — see how each scale,
          mode, and chord actually relates to the rest of the system. Founding
          members unlock the full relationship map, the connect tool, and every
          roadmap, for life.
        </p>
        <div className="mt-6">
          <a
            href="#pricing"
            className="inline-block rounded-md bg-accent px-5 py-3 font-medium text-paper no-underline transition-colors hover:bg-accent-hover"
          >
            See founding tiers
          </a>
        </div>
      </section>

      {/* Product preview — free vs paid */}
      <section className="mt-16 border-t border-line pt-10">
        <h2 className="font-display text-xl font-semibold text-ink">
          What you get
        </h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-md border border-line bg-card p-4">
            <div className="font-mono text-xs uppercase tracking-wider text-muted">
              Free, always
            </div>
            <ul className="mt-3 space-y-2 text-ink/90">
              <li>Every concept page — definition, formula, spelling</li>
              <li>Sound character &amp; why it matters</li>
              <li>Common misconceptions &amp; guitar application</li>
              <li>A few teaser relationships per concept</li>
            </ul>
          </div>
          <div className="rounded-md border border-accent/35 bg-accent/[0.08] p-4">
            <div className="font-mono text-xs uppercase tracking-wider text-accent">
              Founding Member
            </div>
            <ul className="mt-3 space-y-2 text-ink/90">
              <li>The full relationship map on every concept</li>
              <li>Connect any two concepts — the shortest explained chain</li>
              <li>Every suggested learning path</li>
              <li>Founding-member recognition &amp; future premium features</li>
            </ul>
          </div>
        </div>
      </section>

      {/* The problem */}
      <section className="mt-16 border-t border-line pt-10">
        <h2 className="font-display text-xl font-semibold text-ink">
          Why this exists
        </h2>
        <p className="mt-2 max-w-prose text-muted">
          Guitar theory isn&apos;t hard because the facts are scarce — they&apos;re
          everywhere. It&apos;s hard because nothing shows you how the pieces fit.
          You learn Dorian on one video, the major scale on another, relative minor
          somewhere else, and the connections live only in your head, half-formed.
          TheoryMap is the one place those connections are written down, verified,
          and linked — so your understanding accumulates instead of resetting every
          time you get confused.
        </p>
      </section>

      {/* Pricing */}
      <section id="pricing" className="mt-16 border-t border-line pt-10">
        <h2 className="font-display text-xl font-semibold text-ink">
          Founding tiers
        </h2>
        <p className="mt-2 max-w-prose text-muted">
          One payment, lifetime access. Founding prices are the lowest TheoryMap
          will ever be.
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {TIERS.map((tier) => (
            <div
              key={tier.price}
              className={`flex flex-col rounded-md border p-5 ${
                tier.highlight
                  ? "border-accent bg-accent/[0.08]"
                  : "border-line bg-card"
              }`}
            >
              {tier.highlight && (
                <div className="mb-2 font-mono text-[10px] uppercase tracking-wider text-accent">
                  ★ Best value
                </div>
              )}
              <div className="font-display text-3xl font-semibold text-ink">
                {tier.price}
              </div>
              <div className="mt-1 font-mono text-xs uppercase tracking-wide text-muted">
                {tier.name}
              </div>
              <ul className="mt-4 flex-1 space-y-2 text-sm text-ink/90">
                {tier.benefits.map((b) => (
                  <li key={b}>· {b}</li>
                ))}
              </ul>
              <a
                href={tier.href}
                className={`mt-5 inline-block rounded-md px-4 py-3 text-center font-medium no-underline transition-colors ${
                  tier.highlight
                    ? "bg-accent text-paper hover:bg-accent-hover"
                    : "border border-accent text-accent hover:bg-accent/10"
                }`}
              >
                Pay {tier.price}
              </a>
            </div>
          ))}
        </div>
        <p className="mt-4 text-xs text-muted">
          Payments are processed securely by Razorpay — UPI, cards, and net
          banking supported.
        </p>
      </section>

      {/* FAQ */}
      <section className="mt-16 border-t border-line pt-10">
        <h2 className="font-display text-xl font-semibold text-ink">FAQ</h2>
        <div className="mt-6 space-y-3">
          <details className="rounded-md border border-line bg-card p-4">
            <summary className="cursor-pointer font-display text-base font-medium text-ink">
              Why pay if the basic version is free?
            </summary>
            <p className="mt-3 text-ink/90">
              The free version is genuinely useful — every concept page is fully
              readable. What you pay for is depth: the complete web of explained
              relationships, the tool to connect any two concepts, and the
              roadmaps. The free tier answers &ldquo;what is this?&rdquo; The paid
              tier answers &ldquo;how does all of it fit together?&rdquo;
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
              After your payment is confirmed, you&apos;ll receive an email with a
              personal access link. Open it once on any device to unlock full
              access on that device.
            </p>
          </details>
          <details className="rounded-md border border-line bg-card p-4">
            <summary className="cursor-pointer font-display text-base font-medium text-ink">
              Will more content be added?
            </summary>
            <p className="mt-3 text-ink/90">
              Yes. TheoryMap is in active development — more concepts,
              relationships, and roadmaps are being added and verified. Founding
              members get all of it.
            </p>
          </details>
        </div>
      </section>

      {/* International buyers */}
      <section className="mt-16 border-t border-line pt-10">
        <h2 className="font-display text-xl font-semibold text-ink">
          Paying from outside India?
        </h2>
        <p className="mt-2 max-w-prose text-muted">
          Razorpay is set up for Indian payments (₹, UPI). International buyers
          can pay in USD through Gumroad instead.
        </p>
        <a
          href={GUMROAD_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-block rounded-md border border-accent px-5 py-3 font-medium text-accent no-underline transition-colors hover:bg-accent/10"
        >
          Pay in USD on Gumroad
        </a>
      </section>

      <p className="mt-16 border-t border-line pt-6 text-xs text-muted">
        Questions before you buy?{" "}
        <Link href="/" className="text-accent no-underline hover:text-accent-hover">
          Explore TheoryMap
        </Link>{" "}
        first — every concept page is free to read.
      </p>
    </main>
  );
}
