import Link from "next/link";
import SearchBar, { type SearchItem } from "@/components/SearchBar";
import { getAllNodes, getCoreNodes } from "@/lib/data";

// Placeholder checkout link for the founding-member offer — swap this for the
// real Gumroad (or other) product URL when ready.
const FOUNDING_MEMBER_URL = "https://theorymap.gumroad.com/l/theorymap-founding";

const PROBLEM_STEPS = [
  "Learn Dorian",
  "Need: Major Scale",
  "Need: Scale Degrees",
  "Need: Relative Minor",
  "10 tabs open, still not sure how it fits together",
];

const FEATURES = [
  "Connected theory concepts",
  "Relationship explorer",
  "Connect any two concepts",
  "Learning position",
  "Suggested learning paths",
];

export default function HomePage() {
  const searchIndex: SearchItem[] = getAllNodes().map((n) => ({
    slug: n.slug,
    title: n.title,
    domain: n.domain,
    type: n.type,
    tldr: n.tldr,
    aliases: n.aliases ?? [],
  }));
  const core = getCoreNodes();

  return (
    <main>
      {/* Hero */}
      <section>
        <h1 className="font-display text-3xl font-semibold leading-tight text-ink sm:text-4xl">
          Stop Opening 10 Tabs To Understand One Music Theory Concept
        </h1>
        <p className="mt-4 max-w-prose text-lg text-muted">
          The connected guitar theory reference that shows not only what a
          concept is, but how it fits into the rest of music theory.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a
            href="#explore"
            className="rounded-md bg-accent px-5 py-3 font-medium text-paper no-underline transition-colors hover:bg-accent-hover"
          >
            Explore TheoryMap
          </a>
          <a
            href="#founding"
            className="rounded-md border border-accent px-5 py-3 font-medium text-accent no-underline transition-colors hover:bg-accent/10"
          >
            Become a Founding Member
          </a>
        </div>
      </section>

      {/* Problem */}
      <section className="mt-16 border-t border-line pt-10">
        <h2 className="font-display text-xl font-semibold text-ink">
          Sound familiar?
        </h2>
        <p className="mt-2 max-w-prose text-muted">
          One question on YouTube turns into a chain of half-finished
          tabs, each explaining a piece of the picture but never the whole
          thing.
        </p>
        <ol className="mt-6 max-w-sm">
          {PROBLEM_STEPS.map((step, i) => (
            <li key={step}>
              <div className="rounded-md border border-line bg-card px-4 py-3 text-ink">
                {step}
              </div>
              {i < PROBLEM_STEPS.length - 1 && (
                <div className="py-1 pl-4 font-mono text-muted" aria-hidden="true">
                  ↓
                </div>
              )}
            </li>
          ))}
        </ol>
        <p className="mt-6 font-display text-xl font-semibold text-accent">
          TheoryMap keeps everything connected.
        </p>
      </section>

      {/* How it works */}
      <section className="mt-16 border-t border-line pt-10">
        <h2 className="font-display text-xl font-semibold text-ink">
          How it works
        </h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-md border border-line bg-card p-4">
            <h3 className="font-display text-lg font-medium text-ink">
              Learn any concept
            </h3>
            <p className="mt-2 text-sm text-muted">
              Every concept page leads with what it is, what it&apos;s built
              from, and how it sounds — the essentials first, details
              available when you want them.
            </p>
          </div>
          <div className="rounded-md border border-line bg-card p-4">
            <h3 className="font-display text-lg font-medium text-ink">
              See the connections
            </h3>
            <p className="mt-2 text-sm text-muted">
              Every page shows how a concept relates to others — what
              it&apos;s built from, where it&apos;s applied, what it
              contrasts with — and exactly how, in plain language.
            </p>
          </div>
          <div className="rounded-md border border-line bg-card p-4">
            <h3 className="font-display text-lg font-medium text-ink">
              Follow learning paths
            </h3>
            <p className="mt-2 text-sm text-muted">
              Each concept shows what to understand before and after it, and{" "}
              <Link
                href="/roadmaps"
                className="text-accent no-underline hover:text-accent-hover"
              >
                suggested learning paths
              </Link>{" "}
              give you a starting point — not a course to complete.
            </p>
          </div>
        </div>
      </section>

      {/* Explore */}
      <section id="explore" className="mt-16 border-t border-line pt-10">
        <h2 className="font-display text-xl font-semibold text-ink">
          Explore TheoryMap
        </h2>
        <div className="mt-6">
          <SearchBar nodes={searchIndex} />
        </div>

        <div className="mt-10">
          <h3 className="mb-4 font-mono text-xs uppercase tracking-wider text-muted">
            Core concepts
          </h3>
          <ul className="grid gap-3 sm:grid-cols-2">
            {core.map((n) => (
              <li key={n.slug}>
                <Link
                  href={`/concept/${n.slug}`}
                  className="block rounded-md border border-line bg-card p-4 no-underline transition-colors hover:border-accent hover:bg-card-hover"
                >
                  <span className="font-display text-lg font-medium text-ink">
                    {n.title}
                  </span>
                  <span className="ml-2 font-mono text-[10px] uppercase tracking-wide text-muted">
                    {n.type}
                  </span>
                  <span className="mt-1 block text-sm text-muted">{n.tldr}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Why TheoryMap exists */}
      <section className="mt-16 border-t border-line pt-10">
        <h2 className="font-display text-xl font-semibold text-ink">
          Why TheoryMap exists
        </h2>
        <p className="mt-2 max-w-prose text-muted">
          Each of these tools is good at a different thing.
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-md border border-line bg-card p-4">
            <div className="font-mono text-xs uppercase tracking-wider text-muted">
              YouTube
            </div>
            <div className="mt-1 font-display text-lg font-medium text-ink">
              Lessons
            </div>
            <p className="mt-2 text-sm text-muted">
              Great for learning a specific technique or idea, taught from
              start to finish.
            </p>
          </div>
          <div className="rounded-md border border-line bg-card p-4">
            <div className="font-mono text-xs uppercase tracking-wider text-muted">
              ChatGPT
            </div>
            <div className="mt-1 font-display text-lg font-medium text-ink">
              Answers
            </div>
            <p className="mt-2 text-sm text-muted">
              Great for getting a clear answer to the exact question you ask
              right now.
            </p>
          </div>
          <div className="rounded-md border border-line bg-card p-4">
            <div className="font-mono text-xs uppercase tracking-wider text-muted">
              TheoryMap
            </div>
            <div className="mt-1 font-display text-lg font-medium text-ink">
              Structure
            </div>
            <p className="mt-2 text-sm text-muted">
              Shows where that answer sits in the wider system, so the next
              question is easier too.
            </p>
          </div>
        </div>
      </section>

      {/* Current features */}
      <section className="mt-16 border-t border-line pt-10">
        <h2 className="font-display text-xl font-semibold text-ink">
          Current features
        </h2>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2">
          {FEATURES.map((feature) => (
            <li
              key={feature}
              className="rounded-md border border-line bg-card px-4 py-3 text-ink"
            >
              {feature}
            </li>
          ))}
        </ul>
      </section>

      {/* Founding membership */}
      <section
        id="founding"
        className="mt-16 rounded-md border border-accent/35 bg-accent/[0.08] p-6"
      >
        <h2 className="font-display text-xl font-semibold text-ink">
          Founding Membership
        </h2>
        <p className="mt-2 font-display text-3xl font-semibold text-accent">
          ₹299 — Lifetime Access
        </p>
        <ul className="mt-4 space-y-2 text-ink/90">
          <li>Lifetime access to TheoryMap</li>
          <li>All future content updates included</li>
          <li>Support the ongoing development of TheoryMap</li>
        </ul>
        <a
          href={FOUNDING_MEMBER_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 inline-block rounded-md bg-accent px-5 py-3 font-medium text-paper no-underline transition-colors hover:bg-accent-hover"
        >
          Become a Founding Member
        </a>
      </section>

      {/* FAQ */}
      <section className="mt-16 border-t border-line pt-10">
        <h2 className="font-display text-xl font-semibold text-ink">
          FAQ
        </h2>
        <div className="mt-6 space-y-3">
          <details className="rounded-md border border-line bg-card p-4">
            <summary className="cursor-pointer font-display text-base font-medium text-ink">
              Is this a course?
            </summary>
            <p className="mt-3 text-ink/90">
              No. TheoryMap is a reference you return to whenever you need to
              understand a concept or see how it connects to others — not a
              series of lessons to complete in order.
            </p>
          </details>
          <details className="rounded-md border border-line bg-card p-4">
            <summary className="cursor-pointer font-display text-base font-medium text-ink">
              Is this for beginners?
            </summary>
            <p className="mt-3 text-ink/90">
              TheoryMap works best for guitarists who already play and want
              to understand how the theory behind what they play fits
              together — less useful if you&apos;ve never picked up a guitar
              at all.
            </p>
          </details>
          <details className="rounded-md border border-line bg-card p-4">
            <summary className="cursor-pointer font-display text-base font-medium text-ink">
              Why not just use ChatGPT?
            </summary>
            <p className="mt-3 text-ink/90">
              ChatGPT is great for a one-off answer. TheoryMap is a fixed,
              verified map you can return to — every concept links to the
              others around it, so you build a consistent picture over time
              instead of a new explanation every time you ask.
            </p>
          </details>
          <details className="rounded-md border border-line bg-card p-4">
            <summary className="cursor-pointer font-display text-base font-medium text-ink">
              Will more content be added?
            </summary>
            <p className="mt-3 text-ink/90">
              Yes. TheoryMap is in active development, with more concepts,
              relationships, and learning paths being added — verified before
              they&apos;re published.
            </p>
          </details>
        </div>
      </section>
    </main>
  );
}
