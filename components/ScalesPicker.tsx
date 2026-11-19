"use client";

import { useState } from "react";
import Link from "next/link";
import Fretboard from "./Fretboard";
import { SCALES, type ScaleId } from "@/lib/music/scales";

// Thin selector around the existing Fretboard. No new music logic or data —
// only roots and scales that already exist in the engine / node data.
const ROOTS = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "G#", "A", "Bb", "B"];

const SCALE_OPTIONS: ScaleId[] = [
  "major",
  "natural_minor",
  "major_pentatonic",
  "minor_pentatonic",
  "blues",
  "dorian",
  "phrygian",
  "lydian",
  "mixolydian",
  "aeolian",
  "locrian",
];

// Scale → its concept page slug (for "Learn about this scale").
const SCALE_TO_SLUG: Record<ScaleId, string> = {
  major: "major-scale",
  ionian: "ionian",
  natural_minor: "natural-minor",
  aeolian: "aeolian",
  major_pentatonic: "major-pentatonic",
  minor_pentatonic: "minor-pentatonic",
  blues: "blues-scale",
  dorian: "dorian",
  phrygian: "phrygian",
  lydian: "lydian",
  mixolydian: "mixolydian",
  locrian: "locrian",
};

const selectClass =
  "min-h-11 w-full rounded-md border border-line bg-card px-3 py-2 text-ink outline-none focus:border-accent";

export default function ScalesPicker() {
  const [root, setRoot] = useState("A");
  const [scale, setScale] = useState<ScaleId>("minor_pentatonic");
  const slug = SCALE_TO_SLUG[scale];

  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-2 sm:max-w-md">
        <label className="block">
          <span className="mb-1 block font-mono text-xs uppercase tracking-wide text-muted">
            Root
          </span>
          <select
            value={root}
            onChange={(e) => setRoot(e.target.value)}
            className={selectClass}
            aria-label="Root note"
          >
            {ROOTS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block font-mono text-xs uppercase tracking-wide text-muted">
            Scale
          </span>
          <select
            value={scale}
            onChange={(e) => setScale(e.target.value as ScaleId)}
            className={selectClass}
            aria-label="Scale or mode"
          >
            {SCALE_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {SCALES[s].name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-6">
        <Fretboard root={root} scale={scale} />
      </div>

      <Link
        href={`/concept/${slug}`}
        className="mt-4 inline-block text-sm text-link no-underline hover:text-link-hover"
      >
        Learn about this scale →
      </Link>
    </div>
  );
}
