"use client";

import ChordDiagram from "./ChordDiagram";
import type { ChordDef } from "@/lib/music/voicings";

// Renders a set of chord diagrams. Takes resolved ChordDefs as a prop so the
// (gated) voicing data is passed in by a server caller that has checked
// membership — it never ships in an anonymous bundle.
export default function ChordDiagramList({ chords }: { chords: ChordDef[] }) {
  return (
    <div className="flex flex-wrap gap-4">
      {chords.map((c) => (
        <ChordDiagram key={c.id} chord={c} />
      ))}
    </div>
  );
}
