// Types for curated chord voicings + helpers. Voicings (finger positions) are
// hand-curated standard shapes; chord TONES and which strings are the root are
// computed from theory (see chords.ts / this file), never typed in.

import { notePc, parseNote, pcAtFret, STANDARD_TUNING } from "./notes";
import type { ChordQuality } from "./chords";

export interface Barre {
  fret: number; // absolute fret
  fromString: number; // low→high index (0 = low E string)
  toString: number;
}

export interface ChordVoicing {
  label: string; // e.g. "Open", "Barre (E-shape)"
  baseFret: number; // top fret shown (1 = open/nut position)
  frets: number[]; // low→high, 6 entries: -1 mute, 0 open, >=1 absolute fret
  fingers: number[]; // low→high, 6 entries: 0 none, 1-4
  barres?: Barre[];
}

export interface ChordDef {
  id: string;
  display: string; // "C", "Am", "G"
  root: string; // "C"
  quality: ChordQuality;
  voicings: ChordVoicing[];
}

// String indices (low→high) that sound the chord root — derived from the tuning,
// so the diagram can mark the root distinctly without that being hand-entered.
export function rootStringSet(root: string, frets: number[]): Set<number> {
  const rootPc = notePc(parseNote(root));
  const set = new Set<number>();
  frets.forEach((f, i) => {
    if (f >= 0 && pcAtFret(STANDARD_TUNING[i], f) === rootPc) set.add(i);
  });
  return set;
}
