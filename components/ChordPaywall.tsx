import Link from "next/link";

// Locked teaser shown to non-members where chord diagrams would appear.
export default function ChordPaywall() {
  return (
    <div className="rounded-md border border-accent/35 bg-accent/[0.08] p-5">
      <h3 className="font-display text-lg font-medium text-ink">
        🔒 Chord diagrams are a founding-member feature
      </h3>
      <p className="mt-1 text-sm text-muted">
        See playable voicings — finger positions, barres, and the chord tones —
        for this chord and the rest of the map.
      </p>
      <Link
        href="/pricing?from=chords"
        className="mt-4 inline-block rounded-md bg-accent px-5 py-3 font-medium text-white no-underline transition-colors hover:bg-accent-hover"
      >
        Unlock with Founding access
      </Link>
    </div>
  );
}
