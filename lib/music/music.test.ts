import { describe, it, expect } from "vitest";
import { formatNote, notePc, parseNote, pcAtFret, pcName, STANDARD_TUNING } from "./notes";
import { getChordTones, chordName } from "./chords";
import { getScaleNotes } from "./scales";
import { CHORDS } from "@/content/chords";

const names = (arr: { name: string }[]) => arr.map((x) => x.name);

describe("notes: parse / format / pitch class", () => {
  it("round-trips accidentals", () => {
    for (const s of ["C", "F#", "Bb", "G#", "Dbb", "Fx"]) {
      expect(formatNote(parseNote(s))).toBe(s);
    }
  });
  it("computes pitch classes", () => {
    expect(notePc(parseNote("C"))).toBe(0);
    expect(notePc(parseNote("E"))).toBe(4);
    expect(notePc(parseNote("F#"))).toBe(6);
    expect(notePc(parseNote("Gb"))).toBe(6); // enharmonic equal
    expect(notePc(parseNote("Bb"))).toBe(10);
    expect(notePc(parseNote("B"))).toBe(11);
  });
  it("rejects nonsense", () => {
    expect(() => parseNote("H")).toThrow();
    expect(() => parseNote("C###")).toThrow();
  });
});

describe("fretboard: note at fret in standard tuning", () => {
  // STANDARD_TUNING is low→high: [E, A, D, G, B, E]
  const [lowE, A, D, G, B, highE] = STANDARD_TUNING;
  it("open strings sound E A D G B E", () => {
    expect(STANDARD_TUNING.map(formatNote)).toEqual(["E", "A", "D", "G", "B", "E"]);
  });
  it("computes frets correctly", () => {
    expect(pcName(pcAtFret(lowE, 0))).toBe("E");
    expect(pcName(pcAtFret(lowE, 5))).toBe("A"); // low E, 5th fret = A
    expect(pcName(pcAtFret(A, 2))).toBe("B");
    expect(pcName(pcAtFret(D, 3))).toBe("F");
    expect(pcName(pcAtFret(G, 0))).toBe("G");
    expect(pcName(pcAtFret(B, 1))).toBe("C");
    expect(pcName(pcAtFret(highE, 3))).toBe("G");
    expect(pcName(pcAtFret(lowE, 12))).toBe("E"); // octave
  });
});

describe("chords: tones computed from root + quality", () => {
  it("triads", () => {
    expect(names(getChordTones("C", "maj"))).toEqual(["C", "E", "G"]);
    expect(names(getChordTones("A", "min"))).toEqual(["A", "C", "E"]);
    expect(names(getChordTones("E", "maj"))).toEqual(["E", "G#", "B"]);
    expect(names(getChordTones("F", "maj"))).toEqual(["F", "A", "C"]);
    expect(names(getChordTones("B", "maj"))).toEqual(["B", "D#", "F#"]);
    expect(names(getChordTones("D", "min"))).toEqual(["D", "F", "A"]);
    expect(names(getChordTones("C", "min"))).toEqual(["C", "Eb", "G"]);
    expect(names(getChordTones("Bb", "maj"))).toEqual(["Bb", "D", "F"]);
    expect(names(getChordTones("C", "dim"))).toEqual(["C", "Eb", "Gb"]);
    expect(names(getChordTones("C", "aug"))).toEqual(["C", "E", "G#"]);
  });
  it("sevenths and power chords", () => {
    expect(names(getChordTones("G", "dom7"))).toEqual(["G", "B", "D", "F"]);
    expect(names(getChordTones("C", "maj7"))).toEqual(["C", "E", "G", "B"]);
    expect(names(getChordTones("A", "min7"))).toEqual(["A", "C", "E", "G"]);
    expect(names(getChordTones("E", "power"))).toEqual(["E", "B"]);
  });
  it("labels interval degrees", () => {
    expect(getChordTones("G", "dom7").map((t) => t.degree)).toEqual(["1", "3", "5", "b7"]);
    expect(chordName("A", "min7")).toBe("Am7");
    expect(chordName("C", "maj")).toBe("C");
  });
});

describe("scales: note lists computed + correctly spelled", () => {
  it("major keys use sharps/flats correctly", () => {
    expect(names(getScaleNotes("C", "major"))).toEqual(["C", "D", "E", "F", "G", "A", "B"]);
    expect(names(getScaleNotes("G", "major"))).toEqual(["G", "A", "B", "C", "D", "E", "F#"]);
    expect(names(getScaleNotes("D", "major"))).toEqual(["D", "E", "F#", "G", "A", "B", "C#"]);
    expect(names(getScaleNotes("F", "major"))).toEqual(["F", "G", "A", "Bb", "C", "D", "E"]);
    expect(names(getScaleNotes("B", "major"))).toEqual(["B", "C#", "D#", "E", "F#", "G#", "A#"]);
  });
  it("minor and modes", () => {
    expect(names(getScaleNotes("A", "natural_minor"))).toEqual(["A", "B", "C", "D", "E", "F", "G"]);
    expect(names(getScaleNotes("E", "natural_minor"))).toEqual(["E", "F#", "G", "A", "B", "C", "D"]);
    expect(names(getScaleNotes("C", "dorian"))).toEqual(["C", "D", "Eb", "F", "G", "A", "Bb"]);
    expect(names(getScaleNotes("G", "mixolydian"))).toEqual(["G", "A", "B", "C", "D", "E", "F"]);
  });
  it("pentatonics and blues", () => {
    expect(names(getScaleNotes("A", "minor_pentatonic"))).toEqual(["A", "C", "D", "E", "G"]);
    expect(names(getScaleNotes("E", "minor_pentatonic"))).toEqual(["E", "G", "A", "B", "D"]);
    expect(names(getScaleNotes("C", "major_pentatonic"))).toEqual(["C", "D", "E", "G", "A"]);
    expect(names(getScaleNotes("A", "blues"))).toEqual(["A", "C", "D", "Eb", "E", "G"]);
  });
  it("labels interval degrees for any scale", () => {
    expect(getScaleNotes("C", "major").map((n) => n.degreeLabel)).toEqual(["1", "2", "3", "4", "5", "6", "7"]);
    expect(getScaleNotes("A", "minor_pentatonic").map((n) => n.degreeLabel)).toEqual(["1", "b3", "4", "5", "b7"]);
    expect(getScaleNotes("A", "blues").map((n) => n.degreeLabel)).toEqual(["1", "b3", "4", "b5", "5", "b7"]);
  });
});

describe("voicings: every fretted note is a chord tone (and all tones present)", () => {
  for (const chord of CHORDS) {
    const expected = new Set(getChordTones(chord.root, chord.quality).map((t) => notePc(t.note)));
    for (const v of chord.voicings) {
      it(`${chord.display} — ${v.label}`, () => {
        const sounding = new Set<number>();
        v.frets.forEach((f, i) => {
          if (f >= 0) sounding.add(pcAtFret(STANDARD_TUNING[i], f));
        });
        // every sounding pitch class must be a chord tone
        for (const pc of sounding) expect(expected.has(pc)).toBe(true);
        // and every chord tone must actually sound somewhere in the shape
        for (const pc of expected) expect(sounding.has(pc)).toBe(true);
      });
    }
  }
});
