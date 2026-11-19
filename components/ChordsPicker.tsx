"use client";

import { useState } from "react";
import Link from "next/link";
import ChordDiagram from "./ChordDiagram";
import ChordPaywall from "./ChordPaywall";
import type { ChordDef } from "@/lib/music/voicings";

export interface ChordOption {
  id: string;
  display: string;
  quality: string;
}

// Chord quality → its concept page slug (for "Learn about this chord").
const QUALITY_TO_SLUG: Record<string, string> = {
  maj: "major-triad",
  min: "minor-triad",
  dom7: "dominant-seventh",
  power: "power-chord",
};

const selectClass =
  "min-h-11 w-full rounded-md border border-line bg-card px-3 py-2 text-ink outline-none focus:border-accent";

// Thin selector around the existing ChordDiagram. Gated like concept-page chord
// diagrams: free users see the picker + ChordPaywall (no redirect). The full
// voicing data (chordsById) is passed only when the server verified membership,
// so it never ships to anonymous bundles.
export default function ChordsPicker({
  options,
  chordsById,
  isMember,
}: {
  options: ChordOption[];
  chordsById?: Record<string, ChordDef>;
  isMember: boolean;
}) {
  const [id, setId] = useState(options[0]?.id ?? "");
  const selected = options.find((o) => o.id === id) ?? options[0];
  const slug = selected ? QUALITY_TO_SLUG[selected.quality] : undefined;
  const chord = chordsById?.[id];

  return (
    <div>
      <label className="block sm:max-w-xs">
        <span className="mb-1 block font-mono text-xs uppercase tracking-wide text-muted">
          Chord
        </span>
        <select
          value={id}
          onChange={(e) => setId(e.target.value)}
          className={selectClass}
          aria-label="Chord"
        >
          {options.map((o) => (
            <option key={o.id} value={o.id}>
              {o.display}
            </option>
          ))}
        </select>
      </label>

      <div className="mt-6">
        {isMember && chord ? <ChordDiagram chord={chord} /> : <ChordPaywall />}
      </div>

      {slug && (
        <Link
          href={`/concept/${slug}`}
          className="mt-4 inline-block text-sm text-link no-underline hover:text-link-hover"
        >
          Learn about this chord →
        </Link>
      )}
    </div>
  );
}
