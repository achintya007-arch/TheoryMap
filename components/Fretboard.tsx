"use client";

import { useMemo, useState } from "react";
import { formatNote, notePc, parseNote, pcAtFret, STANDARD_TUNING } from "@/lib/music/notes";
import {
  getScaleNotes,
  scaleHasSpellingCaveat,
  SCALES,
  type ScaleId,
} from "@/lib/music/scales";

const FRETS = 12;
const FRET_W = 52;
const STRING_GAP = 30;
const PAD_L = 42; // open-note column + nut
const PAD_R = 16;
const PAD_TOP = 26;
const PAD_BOTTOM = 20;
const DOT_R = 11;
const MARKERS = [3, 5, 7, 9]; // single inlays
const DOUBLE_MARKER = 12;

const WINDOWS: { label: string; range: [number, number] | null }[] = [
  { label: "All", range: null },
  { label: "0–4", range: [0, 4] },
  { label: "2–5", range: [2, 5] },
  { label: "4–7", range: [4, 7] },
  { label: "5–8", range: [5, 8] },
  { label: "7–10", range: [7, 10] },
  { label: "9–12", range: [9, 12] },
];

export default function Fretboard({
  root,
  scale,
}: {
  root: string;
  scale: ScaleId;
}) {
  const [showDegrees, setShowDegrees] = useState(false);
  const [lefty, setLefty] = useState(false);
  const [win, setWin] = useState(0);

  const scaleNotes = useMemo(() => getScaleNotes(root, scale), [root, scale]);
  const rootPc = notePc(parseNote(root));
  const byPc = useMemo(() => {
    const m = new Map<number, { name: string; degree: string }>();
    for (const n of scaleNotes) m.set(notePc(n.note), { name: n.name, degree: n.degreeLabel });
    return m;
  }, [scaleNotes]);

  // display order top→bottom: high E ... low E
  const strings = useMemo(() => [...STANDARD_TUNING].reverse(), []);
  const width = PAD_L + FRETS * FRET_W + PAD_R;
  const height = PAD_TOP + 5 * STRING_GAP + PAD_BOTTOM;
  const range = WINDOWS[win].range;

  // horizontal mirror for left-handed
  const mx = (x: number) => (lefty ? width - x : x);
  const xFretLine = (f: number) => PAD_L + f * FRET_W;
  const xDot = (f: number) => (f === 0 ? PAD_L - FRET_W * 0.5 : PAD_L + (f - 0.5) * FRET_W);
  const yString = (row: number) => PAD_TOP + row * STRING_GAP;

  const caveat = scaleHasSpellingCaveat(scale);

  const dots: React.ReactNode[] = [];
  strings.forEach((open, row) => {
    for (let f = 0; f <= FRETS; f++) {
      const pc = pcAtFret(open, f);
      const info = byPc.get(pc);
      if (!info) continue;
      if (range && (f < range[0] || f > range[1])) continue;
      const isRoot = pc === rootPc;
      const cx = mx(xDot(f));
      const cy = yString(row);
      dots.push(
        <g key={`${row}-${f}`}>
          <circle cx={cx} cy={cy} r={DOT_R} fill={isRoot ? "rgb(var(--root))" : "rgb(var(--accent))"} />
          <text
            x={cx}
            y={cy}
            textAnchor="middle"
            dominantBaseline="central"
            style={{ fontSize: 10, fontWeight: 600, fontFamily: "var(--font-inter, sans-serif)" }}
            fill={isRoot ? "rgb(var(--bg))" : "#fff"}
          >
            {showDegrees ? info.degree : info.name}
          </text>
        </g>
      );
    }
  });

  return (
    <figure className="rounded-lg border border-line bg-card p-4">
      <figcaption className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <span className="font-display text-lg font-semibold text-ink">
          {formatNote(parseNote(root))} {SCALES[scale].name}
        </span>
        <div className="flex flex-wrap items-center gap-1.5">
          <Toggle a="Notes" b="Degrees" value={showDegrees} onChange={setShowDegrees} />
          <Toggle a="Right" b="Left" value={lefty} onChange={setLefty} ariaLabel="Handedness" />
        </div>
      </figcaption>

      {/* position / box window */}
      <div className="mb-3 flex flex-wrap gap-1.5" role="group" aria-label="Position">
        {WINDOWS.map((w, i) => (
          <button
            key={w.label}
            type="button"
            onClick={() => setWin(i)}
            aria-pressed={i === win}
            className={`min-h-11 rounded-md px-2.5 text-xs transition-colors ${
              i === win ? "bg-accent text-white" : "border border-line text-muted hover:text-link-hover"
            }`}
          >
            {w.label}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          width={width}
          height={height}
          role="img"
          aria-label={`${root} ${SCALES[scale].name} on the fretboard, standard tuning. Notes: ${scaleNotes
            .map((n) => n.name)
            .join(", ")}.`}
          className="block"
        >
          {/* inlay markers */}
          {MARKERS.map((f) => (
            <circle key={`mk${f}`} cx={mx(xDot(f))} cy={PAD_TOP + 2.5 * STRING_GAP} r={4} fill="rgb(var(--border))" />
          ))}
          <circle cx={mx(xDot(DOUBLE_MARKER))} cy={PAD_TOP + 1.5 * STRING_GAP} r={4} fill="rgb(var(--border))" />
          <circle cx={mx(xDot(DOUBLE_MARKER))} cy={PAD_TOP + 3.5 * STRING_GAP} r={4} fill="rgb(var(--border))" />

          {/* fret lines */}
          {Array.from({ length: FRETS + 1 }).map((_, f) => (
            <line
              key={`fl${f}`}
              x1={mx(xFretLine(f))}
              y1={yString(0)}
              x2={mx(xFretLine(f))}
              y2={yString(5)}
              stroke={f === 0 ? "rgb(var(--ink))" : "rgb(var(--border))"}
              strokeWidth={f === 0 ? 4 : 1.5}
              strokeLinecap="round"
            />
          ))}

          {/* strings (thicker toward low E / bottom) */}
          {strings.map((_, row) => (
            <line
              key={`st${row}`}
              x1={mx(PAD_L)}
              y1={yString(row)}
              x2={mx(xFretLine(FRETS))}
              y2={yString(row)}
              stroke="rgb(var(--border))"
              strokeWidth={1 + row * 0.35}
            />
          ))}

          {/* fret numbers */}
          {[...MARKERS, DOUBLE_MARKER].map((f) => (
            <text
              key={`fn${f}`}
              x={mx(xDot(f))}
              y={height - 4}
              textAnchor="middle"
              style={{ fontSize: 10, fontFamily: "var(--font-mono, monospace)" }}
              fill="rgb(var(--muted))"
            >
              {f}
            </text>
          ))}

          {dots}
        </svg>
      </div>

      <div className="mt-3 flex items-center gap-3 text-xs text-muted">
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-root" /> root
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-accent" /> scale tone
        </span>
      </div>
      {caveat && <p className="mt-2 text-xs text-muted">Note: {caveat}</p>}
    </figure>
  );
}

function Toggle({
  a,
  b,
  value,
  onChange,
  ariaLabel,
}: {
  a: string;
  b: string;
  value: boolean;
  onChange: (v: boolean) => void;
  ariaLabel?: string;
}) {
  return (
    <div
      className="inline-flex overflow-hidden rounded-md border border-line"
      role="group"
      aria-label={ariaLabel ?? `${a} / ${b}`}
    >
      {[a, b].map((label, i) => {
        const active = (i === 1) === value;
        return (
          <button
            key={label}
            type="button"
            onClick={() => onChange(i === 1)}
            aria-pressed={active}
            className={`min-h-11 px-2.5 text-xs transition-colors ${
              active ? "bg-accent text-white" : "text-muted hover:text-link-hover"
            }`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
