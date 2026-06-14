import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "You're in — TheoryMap",
  description: "Welcome to TheoryMap founding membership.",
};

export default function SuccessPage() {
  return (
    <main>
      <div className="mb-1 font-mono text-xs uppercase tracking-wider text-accent">
        Founding Member
      </div>
      <h1 className="font-display text-3xl font-semibold leading-tight text-ink sm:text-4xl">
        You&apos;re in. Welcome to TheoryMap.
      </h1>
      <p className="mt-4 max-w-prose text-lg text-muted">
        Your founding membership is active. Thank you for backing TheoryMap
        early.
      </p>

      <section className="mt-10 rounded-md border border-line bg-card p-5">
        <h2 className="font-display text-lg font-medium text-ink">What next</h2>
        <ul className="mt-3 space-y-2 text-ink/90">
          <li>
            Check your email for your personal access link — open it on any device
            to unlock full access there.
          </li>
          <li>
            Then head to{" "}
            <span className="font-mono text-sm text-ink">theorymap.vercel.app</span>{" "}
            and every concept&apos;s full relationship map, the connect tool, and
            all roadmaps will be unlocked.
          </li>
          <li>
            Lost your link or switched devices? Just reply to your receipt email
            and we&apos;ll re-send it.
          </li>
        </ul>
      </section>

      <div className="mt-8">
        <Link
          href="/"
          className="inline-block rounded-md bg-accent px-5 py-3 font-medium text-paper no-underline transition-colors hover:bg-accent-hover"
        >
          Back to TheoryMap
        </Link>
      </div>
    </main>
  );
}
