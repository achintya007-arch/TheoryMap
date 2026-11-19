import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AUTH_COOKIE, verifyToken } from "@/lib/auth";
import { getGraphData } from "@/lib/data";
import MapGraph, { type PanelWidget } from "@/components/MapGraph";
import { CONCEPT_WIDGET } from "@/lib/music/concept-widgets";
import { CHORD_BY_ID } from "@/content/chords";
import type { ChordDef } from "@/lib/music/voicings";

export const metadata: Metadata = {
  title: "The Map — TheoryMap",
  description: "The whole guitar-theory graph — every concept and how it connects.",
};

// Paid feature: the interactive graph is gated like /connect.
export default async function MapPage() {
  const cookieStore = await cookies();
  const member = await verifyToken(cookieStore.get(AUTH_COOKIE)?.value);
  if (!member) redirect("/pricing?from=map");

  const data = getGraphData();

  // Resolve each concept's widget here (members only), so chord voicing data is
  // passed to the client already-gated rather than imported into a shared bundle.
  const widgets: Record<string, PanelWidget> = {};
  for (const [slug, w] of Object.entries(CONCEPT_WIDGET)) {
    if (w.kind === "fretboard") {
      widgets[slug] = w;
    } else {
      const chords = w.chordIds
        .map((id) => CHORD_BY_ID.get(id))
        .filter((c): c is ChordDef => Boolean(c));
      widgets[slug] = { kind: "chords", chords };
    }
  }

  return (
    <main>
      <div className="mb-1 font-mono text-xs uppercase tracking-wider text-muted">
        The Map
      </div>
      <h1 className="font-display text-3xl font-semibold text-ink">
        The whole graph
      </h1>
      <p className="mt-2 max-w-prose text-muted">
        Every concept and every explained connection. Drag to explore, scroll to
        zoom, hover a concept to light up its links, and click one to open its
        page.
      </p>

      {/* Full-bleed so the graph has room beyond the reading column. */}
      <div className="relative left-1/2 mt-6 w-screen -translate-x-1/2 px-4">
        <div className="mx-auto h-[72vh] max-w-[1400px] overflow-hidden rounded-lg border border-line bg-card">
          <MapGraph data={data} widgets={widgets} />
        </div>
      </div>
    </main>
  );
}
