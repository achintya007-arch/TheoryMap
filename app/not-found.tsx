import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Not found — TheoryMap",
};

export default function NotFound() {
  return (
    <main className="mx-auto max-w-3xl py-10 text-center">
      <div className="mb-1 font-mono text-xs uppercase tracking-wider text-muted">
        404
      </div>
      <h1 className="font-display text-3xl font-semibold text-ink sm:text-4xl">
        That page doesn&apos;t exist.
      </h1>
      <p className="mx-auto mt-3 max-w-prose text-muted">
        The link may be old or mistyped. Head back and pick up where you left off.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="rounded-lg bg-accent px-6 py-3.5 font-medium text-white no-underline transition-colors hover:bg-accent-hover"
        >
          Go home
        </Link>
        <Link
          href="/concepts"
          className="rounded-lg border border-line px-6 py-3.5 font-medium text-ink no-underline transition-colors hover:border-accent"
        >
          Browse concepts
        </Link>
      </div>
    </main>
  );
}
