import type { Metadata } from "next";
import ScalesPicker from "@/components/ScalesPicker";

export const metadata: Metadata = {
  title: "Scales on the fretboard — TheoryMap",
  description:
    "Pick any root and scale or mode and see it on the fretboard, with the root in gold. Free to explore.",
};

export default function ScalesPage() {
  return (
    <main className="mx-auto max-w-3xl">
      <div className="mb-1 font-mono text-xs uppercase tracking-wider text-muted">
        Scales
      </div>
      <h1 className="font-display text-3xl font-semibold text-ink">
        Scales on the fretboard
      </h1>
      <p className="mt-2 max-w-prose text-muted">
        Pick a root and a scale or mode to see it across the neck — the root is
        gold. Toggle note names and degrees, or flip for left-handed.
      </p>

      <div className="mt-8">
        <ScalesPicker />
      </div>
    </main>
  );
}
