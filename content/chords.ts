// Curated chord voicings (standard, well-known shapes). Frets/fingers are
// low→high (low E first). Chord tones and root positions are COMPUTED elsewhere
// from root + quality — only the physical shapes live here.

import type { ChordDef } from "@/lib/music/voicings";

export const CHORDS: ChordDef[] = [
  {
    id: "c-major",
    display: "C",
    root: "C",
    quality: "maj",
    voicings: [
      {
        label: "Open",
        baseFret: 1,
        frets: [-1, 3, 2, 0, 1, 0],
        fingers: [0, 3, 2, 0, 1, 0],
      },
      {
        label: "Barre (A-shape)",
        baseFret: 3,
        frets: [-1, 3, 5, 5, 5, 3],
        fingers: [0, 1, 3, 3, 3, 1],
        barres: [{ fret: 3, fromString: 1, toString: 5 }],
      },
    ],
  },
  {
    id: "g-major",
    display: "G",
    root: "G",
    quality: "maj",
    voicings: [
      {
        label: "Open",
        baseFret: 1,
        frets: [3, 2, 0, 0, 0, 3],
        fingers: [2, 1, 0, 0, 0, 3],
      },
      {
        label: "Barre (E-shape)",
        baseFret: 3,
        frets: [3, 5, 5, 4, 3, 3],
        fingers: [1, 3, 4, 2, 1, 1],
        barres: [{ fret: 3, fromString: 0, toString: 5 }],
      },
    ],
  },
  {
    id: "d-major",
    display: "D",
    root: "D",
    quality: "maj",
    voicings: [
      {
        label: "Open",
        baseFret: 1,
        frets: [-1, -1, 0, 2, 3, 2],
        fingers: [0, 0, 0, 1, 3, 2],
      },
    ],
  },
  {
    id: "a-major",
    display: "A",
    root: "A",
    quality: "maj",
    voicings: [
      {
        label: "Open",
        baseFret: 1,
        frets: [-1, 0, 2, 2, 2, 0],
        fingers: [0, 0, 1, 2, 3, 0],
      },
    ],
  },
  {
    id: "e-major",
    display: "E",
    root: "E",
    quality: "maj",
    voicings: [
      {
        label: "Open",
        baseFret: 1,
        frets: [0, 2, 2, 1, 0, 0],
        fingers: [0, 2, 3, 1, 0, 0],
      },
    ],
  },
  {
    id: "f-major",
    display: "F",
    root: "F",
    quality: "maj",
    voicings: [
      {
        label: "Barre (E-shape)",
        baseFret: 1,
        frets: [1, 3, 3, 2, 1, 1],
        fingers: [1, 3, 4, 2, 1, 1],
        barres: [{ fret: 1, fromString: 0, toString: 5 }],
      },
    ],
  },
  {
    id: "a-minor",
    display: "Am",
    root: "A",
    quality: "min",
    voicings: [
      {
        label: "Open",
        baseFret: 1,
        frets: [-1, 0, 2, 2, 1, 0],
        fingers: [0, 0, 2, 3, 1, 0],
      },
    ],
  },
  {
    id: "e-minor",
    display: "Em",
    root: "E",
    quality: "min",
    voicings: [
      {
        label: "Open",
        baseFret: 1,
        frets: [0, 2, 2, 0, 0, 0],
        fingers: [0, 2, 3, 0, 0, 0],
      },
    ],
  },
  {
    id: "d-minor",
    display: "Dm",
    root: "D",
    quality: "min",
    voicings: [
      {
        label: "Open",
        baseFret: 1,
        frets: [-1, -1, 0, 2, 3, 1],
        fingers: [0, 0, 0, 2, 3, 1],
      },
    ],
  },
  {
    id: "g-dom7",
    display: "G7",
    root: "G",
    quality: "dom7",
    voicings: [
      { label: "Open", baseFret: 1, frets: [3, 2, 0, 0, 0, 1], fingers: [3, 2, 0, 0, 0, 1] },
    ],
  },
  {
    id: "e-dom7",
    display: "E7",
    root: "E",
    quality: "dom7",
    voicings: [
      { label: "Open", baseFret: 1, frets: [0, 2, 0, 1, 0, 0], fingers: [0, 2, 0, 1, 0, 0] },
    ],
  },
  {
    id: "a-dom7",
    display: "A7",
    root: "A",
    quality: "dom7",
    voicings: [
      { label: "Open", baseFret: 1, frets: [-1, 0, 2, 0, 2, 0], fingers: [0, 0, 2, 0, 3, 0] },
    ],
  },
  {
    id: "e5",
    display: "E5",
    root: "E",
    quality: "power",
    voicings: [
      { label: "Power", baseFret: 1, frets: [0, 2, 2, -1, -1, -1], fingers: [0, 1, 2, 0, 0, 0] },
    ],
  },
  {
    id: "a5",
    display: "A5",
    root: "A",
    quality: "power",
    voicings: [
      { label: "Power", baseFret: 1, frets: [-1, 0, 2, 2, -1, -1], fingers: [0, 0, 1, 3, 0, 0] },
    ],
  },
];

export const CHORD_BY_ID = new Map(CHORDS.map((c) => [c.id, c]));
