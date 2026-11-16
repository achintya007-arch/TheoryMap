import Link from "next/link";
import SearchBar, { type SearchItem } from "@/components/SearchBar";
import FoundingCheckout from "./founding/FoundingCheckout";
import HeroGraph from "@/components/HeroGraph";
import Fretboard from "@/components/Fretboard";
import { getAllNodes, getCoreNodes } from "@/lib/data";

const FEATURES = [
  {
    title: "Explained edges",
    body: "Not “related” — the exact reason two concepts connect, shown on both pages.",
  },
  {
    title: "Playable fretboard",
    body: "Any scale or mode, root in gold, note names or degrees — computed, not guessed.",
  },
  {
    title: "Chord shapes",
    body: "Real voicings with finger positions, barres, and the chord tones underneath.",
  },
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
      {/* Hero — centered (mockup 3) + graph visual (mockup 2) */}
      <section className="pt-4 text-center">
        <Link
          href="#founding"
          className="inline-flex items-center gap-2 rounded-full border border-line bg-card px-3.5 py-1.5 text-xs text-muted no-underline hover:border-accent"
        >
          <span aria-hidden="true">🎸</span> For rock &amp; blues guitarists ·{" "}
          <span className="font-semibold text-root">Founding ₹299</span>
        </Link>

        <h1 className="mx-auto mt-5 max-w-[16ch] font-display text-4xl font-semibold leading-[1.03] tracking-tight text-ink sm:text-5xl">
          The music theory that finally fits together.
        </h1>
        <p className="mx-auto mt-4 max-w-[52ch] text-lg text-muted">
          Learn a concept, see every explained connection, and play it on a real
          fretboard — no more ten tabs and a headache.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <a
            href="#explore"
            className="rounded-lg bg-accent px-6 py-3.5 font-medium text-white no-underline transition-colors hover:bg-accent-hover"
          >
            Start exploring — free
          </a>
          <Link
            href="/map"
            className="rounded-lg border border-line px-6 py-3.5 font-medium text-ink no-underline transition-colors hover:border-accent"
          >
            See the map
          </Link>
        </div>

        <div className="mx-auto mt-10 max-w-xl rounded-2xl border border-line bg-card p-4 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.7)] sm:p-6">
          <HeroGraph />
        </div>
      </section>

      {/* Feature grid */}
      <section className="mt-16 border-t border-line pt-10">
        <div className="grid gap-4 sm:grid-cols-3">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="rounded-xl border border-line bg-card p-5"
            >
              <h3 className="font-display text-lg font-semibold text-ink">
                {f.title}
              </h3>
              <p className="mt-1.5 text-sm text-muted">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Live showcase — real free fretboard */}
      <section className="mt-16 border-t border-line pt-10">
        <h2 className="font-display text-2xl font-semibold text-ink">
          See it on the fretboard
        </h2>
        <p className="mt-2 max-w-prose text-muted">
          Any scale or mode, any root — the root is gold, toggle note names and
          degrees, flip for left-handed. Every position computed from the interval
          formula. Here&apos;s the A minor pentatonic, free to explore.
        </p>
        <div className="mt-6">
          <Fretboard root="A" scale="minor_pentatonic" />
        </div>
      </section>

      {/* Explore — search + core concepts */}
      <section id="explore" className="mt-16 border-t border-line pt-10">
        <h2 className="font-display text-2xl font-semibold text-ink">
          Explore TheoryMap
        </h2>
        <div className="mt-6">
          <SearchBar nodes={searchIndex} />
        </div>
        <div className="mt-10">
          <h3 className="mb-4 font-mono text-xs uppercase tracking-wider text-muted">
            Core concepts
          </h3>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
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

      {/* Founding membership — checkout (gating unchanged) */}
      <section id="founding" className="mt-16 border-t border-line pt-10">
        <h2 className="font-display text-2xl font-semibold text-ink">
          Become a Founding Member
        </h2>
        <p className="mt-2 max-w-prose text-muted">
          One payment, lifetime access — the full relationship map, the connect
          tool, the interactive graph, and every chord diagram. Founding prices
          are the lowest TheoryMap will ever be.
        </p>
        <FoundingCheckout />
      </section>

      {/* FAQ */}
      <section className="mt-16 border-t border-line pt-10">
        <h2 className="font-display text-2xl font-semibold text-ink">FAQ</h2>
        <div className="mt-6 space-y-3">
          <details className="rounded-md border border-line bg-card p-4">
            <summary className="cursor-pointer font-display text-base font-medium text-ink">
              Is this a course?
            </summary>
            <p className="mt-3 text-ink/90">
              No. TheoryMap is a reference you return to whenever you need to
              understand a concept or see how it connects to others — not a series
              of lessons to complete in order.
            </p>
          </details>
          <details className="rounded-md border border-line bg-card p-4">
            <summary className="cursor-pointer font-display text-base font-medium text-ink">
              What&apos;s free and what&apos;s paid?
            </summary>
            <p className="mt-3 text-ink/90">
              Every concept page is free to read — definitions, formulas, sound,
              and the fretboard. Founding membership unlocks the full relationship
              map, the connect tool, the interactive graph, and chord diagrams.
            </p>
          </details>
          <details className="rounded-md border border-line bg-card p-4">
            <summary className="cursor-pointer font-display text-base font-medium text-ink">
              Why not just use ChatGPT?
            </summary>
            <p className="mt-3 text-ink/90">
              ChatGPT is great for a one-off answer. TheoryMap is a fixed, verified
              map you return to — every concept links to the others around it, so
              you build a consistent picture over time.
            </p>
          </details>
          <details className="rounded-md border border-line bg-card p-4">
            <summary className="cursor-pointer font-display text-base font-medium text-ink">
              Will more content be added?
            </summary>
            <p className="mt-3 text-ink/90">
              Yes. TheoryMap is in active development — more concepts,
              relationships, and shapes are being added and verified before they
              ship.
            </p>
          </details>
        </div>
      </section>
    </main>
  );
}
