// Scale note lists computed from a root + interval formula, spelled by letter so
// each scale reads correctly (G major → F#, not Gb). Used by the fretboard.

import { formatNote, type Note, parseNote, spellFrom } from "./notes";

export type ScaleId =
  | "major"
  | "natural_minor"
  | "major_pentatonic"
  | "minor_pentatonic"
  | "blues"
  | "ionian"
  | "dorian"
  | "phrygian"
  | "lydian"
  | "mixolydian"
  | "aeolian"
  | "locrian";

interface ScaleFormula {
  name: string;
  semitones: number[]; // from the root
  letterSteps: number[]; // letter index offset per note
  // Spelling is unambiguous unless noted (the blues b5 is a known convention).
  spellingNote?: string;
}

const DIATONIC_STEPS = [0, 1, 2, 3, 4, 5, 6];

export const SCALES: Record<ScaleId, ScaleFormula> = {
  major: { name: "Major", semitones: [0, 2, 4, 5, 7, 9, 11], letterSteps: DIATONIC_STEPS },
  ionian: { name: "Ionian", semitones: [0, 2, 4, 5, 7, 9, 11], letterSteps: DIATONIC_STEPS },
  natural_minor: { name: "Natural minor", semitones: [0, 2, 3, 5, 7, 8, 10], letterSteps: DIATONIC_STEPS },
  aeolian: { name: "Aeolian", semitones: [0, 2, 3, 5, 7, 8, 10], letterSteps: DIATONIC_STEPS },
  dorian: { name: "Dorian", semitones: [0, 2, 3, 5, 7, 9, 10], letterSteps: DIATONIC_STEPS },
  phrygian: { name: "Phrygian", semitones: [0, 1, 3, 5, 7, 8, 10], letterSteps: DIATONIC_STEPS },
  lydian: { name: "Lydian", semitones: [0, 2, 4, 6, 7, 9, 11], letterSteps: DIATONIC_STEPS },
  mixolydian: { name: "Mixolydian", semitones: [0, 2, 4, 5, 7, 9, 10], letterSteps: DIATONIC_STEPS },
  locrian: { name: "Locrian", semitones: [0, 1, 3, 5, 6, 8, 10], letterSteps: DIATONIC_STEPS },
  major_pentatonic: { name: "Major pentatonic", semitones: [0, 2, 4, 7, 9], letterSteps: [0, 1, 2, 4, 5] },
  minor_pentatonic: { name: "Minor pentatonic", semitones: [0, 3, 5, 7, 10], letterSteps: [0, 2, 3, 4, 6] },
  // Blues: minor pentatonic + b5. The b5 and 5 land on the same letter (e.g. A
  // blues = A C D Eb E G); that repeated letter is a known convention, not a bug.
  blues: {
    name: "Blues",
    semitones: [0, 3, 5, 6, 7, 10],
    letterSteps: [0, 2, 3, 4, 4, 6],
    spellingNote: "The b5 shares a letter with the 5th (conventional blues spelling).",
  },
};

// Interval-degree label by semitone distance from the root — correct for any
// scale (so a minor pentatonic reads 1 b3 4 5 b7, not 1 2 3 4 5).
const DEGREE_BY_SEMITONE: Record<number, string> = {
  0: "1", 1: "b2", 2: "2", 3: "b3", 4: "3", 5: "4",
  6: "b5", 7: "5", 8: "b6", 9: "6", 10: "b7", 11: "7",
};

export function semitoneDegree(semitones: number): string {
  return DEGREE_BY_SEMITONE[((semitones % 12) + 12) % 12];
}

export interface ScaleNote {
  note: Note;
  name: string;
  semitonesFromRoot: number;
  position: number; // 1-based position in the scale
  degreeLabel: string; // interval degree, e.g. "b3"
}

export function getScaleNotes(root: string, scale: ScaleId): ScaleNote[] {
  const r = parseNote(root);
  const f = SCALES[scale];
  return f.semitones.map((semi, i) => {
    const note = spellFrom(r, semi, f.letterSteps[i]);
    return {
      note,
      name: formatNote(note),
      semitonesFromRoot: semi,
      position: i + 1,
      degreeLabel: semitoneDegree(semi),
    };
  });
}

export function scaleHasSpellingCaveat(scale: ScaleId): string | undefined {
  return SCALES[scale].spellingNote;
}
