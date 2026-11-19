import type { Metadata } from "next";
import { cookies } from "next/headers";
import { AUTH_COOKIE, verifyToken } from "@/lib/auth";
import { CHORDS } from "@/content/chords";
import type { ChordDef } from "@/lib/music/voicings";
import ChordsPicker, { type ChordOption } from "@/components/ChordsPicker";

export const metadata: Metadata = {
  title: "Chord diagrams — TheoryMap",
  description:
    "Pick a chord and see a playable voicing — finger positions, barres, and the chord tones. A Founding feature.",
};

// Chord diagrams are gated. Free users see the picker + the ChordPaywall lock
// (no redirect). Voicing data is resolved server-side only for members.
export default async function ChordsPage() {
  const cookieStore = await cookies();
  const isMember = (await verifyToken(cookieStore.get(AUTH_COOKIE)?.value)) !== null;

  // Names are safe to list for everyone (dropdown); full voicing data members-only.
  const options: ChordOption[] = CHORDS.map((c) => ({
    id: c.id,
    display: c.display,
    quality: c.quality,
  }));
  const chordsById: Record<string, ChordDef> | undefined = isMember
    ? Object.fromEntries(CHORDS.map((c) => [c.id, c]))
    : undefined;

  return (
    <main className="mx-auto max-w-3xl">
      <div className="mb-1 font-mono text-xs uppercase tracking-wider text-muted">
        Chords
      </div>
      <h1 className="font-display text-3xl font-semibold text-ink">
        Chord diagrams
      </h1>
      <p className="mt-2 max-w-prose text-muted">
        Pick a chord to see a playable voicing — finger positions, barres, open
        and muted strings, and the chord tones underneath.
      </p>

      <div className="mt-8">
        <ChordsPicker options={options} chordsById={chordsById} isMember={isMember} />
      </div>
    </main>
  );
}
