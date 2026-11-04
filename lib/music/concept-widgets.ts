// Maps concept slugs to the music widget shown for them. Scale/mode concepts get
// a (free) fretboard; chord concepts get (gated) chord diagrams. Roots are
// chosen for clean pedagogy — the modes use white-key roots from C major.

import type { ScaleId } from "./scales";

export type ConceptWidget =
  | { kind: "fretboard"; root: string; scale: ScaleId }
  | { kind: "chords"; chordIds: string[] };

export const CONCEPT_WIDGET: Record<string, ConceptWidget> = {
  "major-scale": { kind: "fretboard", root: "C", scale: "major" },
  "natural-minor": { kind: "fretboard", root: "A", scale: "natural_minor" },
  "minor-pentatonic": { kind: "fretboard", root: "A", scale: "minor_pentatonic" },
  "major-pentatonic": { kind: "fretboard", root: "C", scale: "major_pentatonic" },
  "blues-scale": { kind: "fretboard", root: "A", scale: "blues" },
  ionian: { kind: "fretboard", root: "C", scale: "ionian" },
  dorian: { kind: "fretboard", root: "D", scale: "dorian" },
  phrygian: { kind: "fretboard", root: "E", scale: "phrygian" },
  lydian: { kind: "fretboard", root: "F", scale: "lydian" },
  mixolydian: { kind: "fretboard", root: "G", scale: "mixolydian" },
  aeolian: { kind: "fretboard", root: "A", scale: "aeolian" },
  locrian: { kind: "fretboard", root: "B", scale: "locrian" },
  "major-triad": { kind: "chords", chordIds: ["c-major", "g-major"] },
  "minor-triad": { kind: "chords", chordIds: ["a-minor", "e-minor"] },
  "dominant-seventh": { kind: "chords", chordIds: ["g-dom7", "e-dom7"] },
  "power-chord": { kind: "chords", chordIds: ["e5", "a5"] },
};
