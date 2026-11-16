"use client";

import { useState } from "react";
import { getChordTones } from "@/lib/music/chords";
import { rootStringSet, type ChordDef } from "@/lib/music/voicings";

const COLS = 6; // strings, low→high
const ROWS = 4; // fret spaces shown
const PAD_X = 20;
const PAD_TOP = 26;
const GRID_W = 128;
const GRID_H = 152;
const DOT_R = 9;

const x = (i: number) => PAD_X + (i / (COLS - 1)) * GRID_W;
const yLine = (r: number) => PAD_TOP + (r / ROWS) * GRID_H;
const yDot = (row: number) => PAD_TOP + ((row + 0.5) / ROWS) * GRID_H;

export default function ChordDiagram({ chord }: { chord: ChordDef }) {
  const [vi, setVi] = useState(0);
  const voicing = chord.voicings[Math.min(vi, chord.voicings.length - 1)];
  const { frets, fingers, baseFret, barres = [] } = voicing;
  const roots = rootStringSet(chord.root, frets);
  const tones = getChordTones(chord.root, chord.quality);

  const svgW = PAD_X * 2 + GRID_W;
  const svgH = PAD_TOP + GRID_H + 14;

  // Accessible text summary of the shape.
  const fretText = frets
    .map((f, i) => `string ${i + 1} ${f < 0 ? "muted" : f === 0 ? "open" : "fret " + f}`)
    .join(", ");
  const desc = `${chord.display} chord, ${voicing.label}. ${fretText}. Tones: ${tones
    .map((t) => `${t.name} (${t.degree === "1" ? "root" : t.degree})`)
    .join(", ")}.`;

  return (
    <figure className="inline-block rounded-lg border border-line bg-card p-4">
      <figcaption className="mb-1 flex items-baseline justify-between gap-4">
        <span className="font-display text-lg font-semibold text-ink">
          {chord.display}
        </span>
        <span className="font-mono text-[10px] uppercase tracking-wide text-muted">
          {voicing.label}
        </span>
      </figcaption>

      <svg
        viewBox={`0 0 ${svgW} ${svgH}`}
        width={svgW}
        height={svgH}
        role="img"
        aria-label={desc}
        className="block"
      >
        {/* starting-fret label for higher positions */}
        {baseFret > 1 && (
          <text
            x={PAD_X - 10}
            y={yDot(0)}
            textAnchor="end"
            dominantBaseline="middle"
            className="fill-muted"
            style={{ fontSize: 11, fontFamily: "var(--font-mono, monospace)" }}
          >
            {baseFret}fr
          </text>
        )}

        {/* nut (only in open position) */}
        {baseFret === 1 && (
          <line
            x1={x(0)}
            y1={yLine(0)}
            x2={x(COLS - 1)}
            y2={yLine(0)}
            stroke="rgb(var(--ink))"
            strokeWidth={4}
            strokeLinecap="round"
          />
        )}

        {/* fret lines */}
        {Array.from({ length: ROWS + 1 }).map((_, r) => (
          <line
            key={`f${r}`}
            x1={x(0)}
            y1={yLine(r)}
            x2={x(COLS - 1)}
            y2={yLine(r)}
            stroke="rgb(var(--border))"
            strokeWidth={r === 0 && baseFret === 1 ? 0 : 1.5}
          />
        ))}

        {/* strings */}
        {Array.from({ length: COLS }).map((_, i) => (
          <line
            key={`s${i}`}
            x1={x(i)}
            y1={yLine(0)}
            x2={x(i)}
            y2={yLine(ROWS)}
            stroke="rgb(var(--border))"
            strokeWidth={1.5}
          />
        ))}

        {/* open / muted markers */}
        {frets.map((f, i) =>
          f <= 0 ? (
            <text
              key={`m${i}`}
              x={x(i)}
              y={PAD_TOP - 12}
              textAnchor="middle"
              dominantBaseline="middle"
              style={{ fontSize: 13, fontFamily: "var(--font-mono, monospace)" }}
              className={f === 0 && roots.has(i) ? "fill-root" : f === 0 ? "fill-muted" : "fill-muted"}
            >
              {f === 0 ? "○" : "✕"}
            </text>
          ) : null
        )}

        {/* barres */}
        {barres.map((b, k) => {
          const row = b.fret - baseFret;
          return (
            <rect
              key={`b${k}`}
              x={x(b.fromString) - DOT_R}
              y={yDot(row) - DOT_R}
              width={x(b.toString) - x(b.fromString) + DOT_R * 2}
              height={DOT_R * 2}
              rx={DOT_R}
              fill="rgb(var(--accent))"
            />
          );
        })}

        {/* finger dots */}
        {frets.map((f, i) => {
          if (f < 1) return null;
          const row = f - baseFret;
          const isRoot = roots.has(i);
          return (
            <g key={`d${i}`}>
              <circle
                cx={x(i)}
                cy={yDot(row)}
                r={DOT_R}
                fill={isRoot ? "rgb(var(--root))" : "rgb(var(--accent))"}
              />
              {fingers[i] > 0 && (
                <text
                  x={x(i)}
                  y={yDot(row)}
                  textAnchor="middle"
                  dominantBaseline="central"
                  style={{ fontSize: 11, fontWeight: 600, fontFamily: "var(--font-inter, sans-serif)" }}
                  fill={isRoot ? "rgb(var(--bg))" : "#fff"}
                >
                  {fingers[i]}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {/* voicing switcher */}
      {chord.voicings.length > 1 && (
        <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Voicings">
          {chord.voicings.map((v, i) => (
            <button
              key={v.label}
              type="button"
              onClick={() => setVi(i)}
              aria-pressed={i === vi}
              className={`min-h-11 rounded-md px-2.5 text-xs transition-colors ${
                i === vi
                  ? "bg-accent text-white"
                  : "border border-line text-muted hover:text-link-hover"
              }`}
            >
              {v.label}
            </button>
          ))}
        </div>
      )}

      {/* computed chord tones */}
      <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
        {tones.map((t, i) => (
          <span key={t.name} className="flex items-baseline gap-1">
            {i > 0 && <span className="text-muted">·</span>}
            <span className={t.degree === "1" ? "font-medium text-root" : "text-ink"}>
              {t.name}
            </span>
            <span className="font-mono text-[10px] text-muted">
              {t.degree === "1" ? "R" : t.degree}
            </span>
          </span>
        ))}
      </div>
    </figure>
  );
}
