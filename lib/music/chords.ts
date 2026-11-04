// Chord tones computed from a root + quality using tertian spelling (stack
// letters in thirds). This is unambiguous, so chord tones are always derived —
// never typed by hand (see CLAUDE.md §8).

import { formatNote, type Note, parseNote, spellFrom } from "./notes";

export type ChordQuality =
  | "maj"
  | "min"
  | "dim"
  | "aug"
  | "dom7"
  | "maj7"
  | "min7"
  | "power";

interface ChordFormula {
  symbol: string; // suffix after the root, e.g. "m7"
  name: string;
  semitones: number[]; // from the root
  letterSteps: number[]; // tertian: 0,2,4,6 (root, 3rd, 5th, 7th)
  degrees: string[]; // interval names aligned with the tones
}

export const CHORD_FORMULAS: Record<ChordQuality, ChordFormula> = {
  maj: { symbol: "", name: "Major", semitones: [0, 4, 7], letterSteps: [0, 2, 4], degrees: ["1", "3", "5"] },
  min: { symbol: "m", name: "Minor", semitones: [0, 3, 7], letterSteps: [0, 2, 4], degrees: ["1", "b3", "5"] },
  dim: { symbol: "dim", name: "Diminished", semitones: [0, 3, 6], letterSteps: [0, 2, 4], degrees: ["1", "b3", "b5"] },
  aug: { symbol: "aug", name: "Augmented", semitones: [0, 4, 8], letterSteps: [0, 2, 4], degrees: ["1", "3", "#5"] },
  dom7: { symbol: "7", name: "Dominant 7th", semitones: [0, 4, 7, 10], letterSteps: [0, 2, 4, 6], degrees: ["1", "3", "5", "b7"] },
  maj7: { symbol: "maj7", name: "Major 7th", semitones: [0, 4, 7, 11], letterSteps: [0, 2, 4, 6], degrees: ["1", "3", "5", "7"] },
  min7: { symbol: "m7", name: "Minor 7th", semitones: [0, 3, 7, 10], letterSteps: [0, 2, 4, 6], degrees: ["1", "b3", "5", "b7"] },
  power: { symbol: "5", name: "Power chord", semitones: [0, 7], letterSteps: [0, 4], degrees: ["1", "5"] },
};

export interface ChordTone {
  note: Note;
  name: string; // spelled note, e.g. "G#"
  degree: string; // "1" | "3" | "b7" ...
}

export function getChordTones(root: string, quality: ChordQuality): ChordTone[] {
  const r = parseNote(root);
  const f = CHORD_FORMULAS[quality];
  return f.semitones.map((semi, i) => {
    const note = spellFrom(r, semi, f.letterSteps[i]);
    return { note, name: formatNote(note), degree: f.degrees[i] };
  });
}

export function chordName(root: string, quality: ChordQuality): string {
  return `${formatNote(parseNote(root))}${CHORD_FORMULAS[quality].symbol}`;
}
