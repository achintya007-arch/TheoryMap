import Link from "next/link";
import HeroGraph from "@/components/HeroGraph";
import Fretboard from "@/components/Fretboard";

// What you can do — each card links to its own page (payment-free; gating and
// any locks live on the feature pages / nav, not here).
const CARDS = [
  { href: "/concepts", title: "Browse concepts", body: "Search every concept and read how it works." },
  { href: "/scales", title: "Scales", body: "See any scale or mode on the fretboard." },
  { href: "/chords", title: "Chords", body: "Playable chord voicings with the tones." },
  { href: "/map", title: "Map", body: "The whole graph — every concept, connected." },
  { href: "/connect", title: "Connect", body: "The shortest explained path between two ideas." },
  { href: "/roadmaps", title: "Roadmaps", body: "Suggested paths through the concepts." },
];

export default function HomePage() {
  return (
    <main>
      {/* Hero */}
      <section className="pt-4 text-center">
        <h1 className="mx-auto max-w-[16ch] font-display text-4xl font-semibold leading-[1.03] tracking-tight text-ink sm:text-5xl">
          The music theory that finally fits together.
        </h1>
        <p className="mx-auto mt-4 max-w-[52ch] text-lg text-muted">
          A connected reference for guitarists — learn a concept, see every
          explained connection, and play it on a real fretboard. For rock, blues
          and songwriting players who want the whole picture.
        </p>
        <div className="mt-7 flex justify-center">
          <Link
            href="/concepts"
            className="rounded-lg bg-accent px-6 py-3.5 font-medium text-white no-underline transition-colors hover:bg-accent-hover"
          >
            Explore concepts
          </Link>
        </div>

        <div className="mx-auto mt-10 max-w-xl rounded-2xl border border-line bg-card p-4 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.7)] sm:p-6">
          <HeroGraph />
        </div>
      </section>

      {/* What you can do — cards */}
      <section className="mt-16 border-t border-line pt-10">
        <h2 className="font-display text-2xl font-semibold text-ink">
          What you can do
        </h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CARDS.map((c) => (
            <Link
              key={c.href}
              href={c.href}
              className="block rounded-xl border border-line bg-card p-5 no-underline transition-colors hover:border-accent hover:bg-card-hover"
            >
              <h3 className="font-display text-lg font-semibold text-ink">
                {c.title}
              </h3>
              <p className="mt-1.5 text-sm text-muted">{c.body}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Live demo — the free fretboard */}
      <section className="mt-16 border-t border-line pt-10">
        <h2 className="font-display text-2xl font-semibold text-ink">
          See it on the fretboard
        </h2>
        <p className="mt-2 max-w-prose text-muted">
          Every scale and mode, computed from the interval formula — the root is
          gold. Here&apos;s the A minor pentatonic, free to explore.
        </p>
        <div className="mt-6">
          <Fretboard root="A" scale="minor_pentatonic" />
        </div>
      </section>

      {/* FAQ (non-payment) */}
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
