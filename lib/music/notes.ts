// Core note model. A note is a letter + accidental (in semitones), which lets us
// spell enharmonics correctly by context (e.g. D major uses F#, not Gb).

export const LETTERS = ["C", "D", "E", "F", "G", "A", "B"] as const;
export type Letter = (typeof LETTERS)[number];

const NATURAL_PC: Record<Letter, number> = {
  C: 0,
  D: 2,
  E: 4,
  F: 5,
  G: 7,
  A: 9,
  B: 11,
};

export interface Note {
  letter: Letter;
  acc: number; // -2 (bb) .. +2 (x); negative = flats, positive = sharps
}

export function mod(n: number, m: number): number {
  return ((n % m) + m) % m;
}

// Pitch class 0..11 (C=0).
export function notePc(n: Note): number {
  return mod(NATURAL_PC[n.letter] + n.acc, 12);
}

export function formatNote(n: Note): string {
  const a =
    n.acc === 0
      ? ""
      : n.acc > 0
        ? n.acc === 2
          ? "x"
          : "#".repeat(n.acc)
        : "b".repeat(-n.acc);
  return n.letter + a;
}

export function parseNote(s: string): Note {
  const m = /^([A-Ga-g])(#{1,2}|b{1,2}|x)?$/.exec(s.trim());
  if (!m) throw new Error(`Invalid note: "${s}"`);
  const letter = m[1].toUpperCase() as Letter;
  const a = m[2];
  let acc = 0;
  if (a === "x") acc = 2;
  else if (a) acc = (a[0] === "#" ? 1 : -1) * a.length;
  return { letter, acc };
}

// Spell the note that is `semitones` above `root`, written on the letter that is
// `letterSteps` above the root's letter. The accidental is chosen to hit the
// target pitch class, preferring the nearest spelling (…bb, b, natural, #, x).
export function spellFrom(root: Note, semitones: number, letterSteps: number): Note {
  const rootLetterIndex = LETTERS.indexOf(root.letter);
  const letter = LETTERS[mod(rootLetterIndex + letterSteps, 7)];
  const targetPc = mod(notePc(root) + semitones, 12);
  let acc = mod(targetPc - NATURAL_PC[letter], 12);
  if (acc > 6) acc -= 12; // nearest: map 7..11 to -5..-1
  return { letter, acc };
}

// ---- Fretboard ----

// Standard tuning, low (6th) string to high (1st) string: E A D G B E.
export const STANDARD_TUNING: Note[] = ["E", "A", "D", "G", "B", "E"].map(parseNote);

const SHARP_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];

// Pitch class sounding at a given fret on an open-string note.
export function pcAtFret(openNote: Note, fret: number): number {
  return mod(notePc(openNote) + fret, 12);
}

// Default chromatic name (sharp spelling) for a pitch class — used only when
// there is no key context. In a scale context, match by pitch class to the
// scale's spelled notes instead.
export function pcName(pc: number): string {
  return SHARP_NAMES[mod(pc, 12)];
}
