import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import {
  getGatedRelationships,
  getLearningPosition,
  getNode,
  getRelationshipGroups,
} from "@/lib/data";
import { AUTH_COOKIE, verifyToken } from "@/lib/auth";
import RelationshipGroups from "@/components/RelationshipGroups";
import GatedRelationships from "@/components/GatedRelationships";
import LearningPosition from "@/components/LearningPosition";
import Fretboard from "@/components/Fretboard";
import ChordDiagramList from "@/components/ChordDiagramList";
import ChordPaywall from "@/components/ChordPaywall";
import { CONCEPT_WIDGET } from "@/lib/music/concept-widgets";
import { CHORD_BY_ID } from "@/content/chords";
import type { ChordDef } from "@/lib/music/voicings";

// Rendered per-request: the page reads the auth cookie to gate relationship
// depth, so it must not be statically cached (otherwise the free/locked version
// would be frozen at build time for everyone, including members). We
// intentionally omit generateStaticParams — it would force the listed slugs to
// prerender as static, defeating the cookie gating. Invalid slugs 404 below.
export const dynamic = "force-dynamic";

// params is a Promise in Next 15.
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const node = getNode(slug);
  if (!node) return { title: "Not found — TheoryMap" };
  return { title: `${node.title} — TheoryMap`, description: node.tldr };
}

export default async function ConceptPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const node = getNode(slug);
  if (!node) notFound();

  // Gating: members see the full relationship map; everyone else sees a teaser
  // plus a locked block (see ARCHITECTURE-V2 §9).
  const cookieStore = await cookies();
  const isMember = (await verifyToken(cookieStore.get(AUTH_COOKIE)?.value)) !== null;

  const groups = getRelationshipGroups(slug);
  const gated = getGatedRelationships(slug);
  const learningPosition = getLearningPosition(slug);
  const hasFacts = node.formula || node.spelling || node.soundCharacter;
  const hasGuitar =
    node.guitarApplication || (node.songExamples && node.songExamples.length > 0);

  // Music widget: scale/mode → free fretboard; chord → gated chord diagrams.
  // Chord voicing data is resolved only for members so it stays out of
  // anonymous bundles.
  const widget = CONCEPT_WIDGET[slug];
  const chordDefs: ChordDef[] =
    widget?.kind === "chords" && isMember
      ? widget.chordIds
          .map((id) => CHORD_BY_ID.get(id))
          .filter((c): c is ChordDef => Boolean(c))
      : [];

  return (
    <main className="mx-auto max-w-3xl">
      <div className="mb-1 font-mono text-xs uppercase tracking-wider text-muted">
        {node.type} · {node.domain}
      </div>
      <h1 className="font-display text-3xl font-semibold text-ink">
        {node.title}
      </h1>
      <p className="mt-3 text-lg text-ink">{node.tldr}</p>

      {/* Above the fold: formula / spelling / sound */}
      {hasFacts && (
        <dl className="mt-6 grid gap-3 rounded-md border border-line bg-card p-4 sm:grid-cols-3">
          {node.formula && (
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-wide text-muted">
                Formula
              </dt>
              <dd className="font-mono text-ink">{node.formula}</dd>
            </div>
          )}
          {node.spelling && (
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-wide text-muted">
                Spelling
              </dt>
              <dd className="font-mono text-ink">{node.spelling}</dd>
            </div>
          )}
          {node.soundCharacter && (
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-wide text-muted">
                Sound
              </dt>
              <dd className="text-ink">{node.soundCharacter}</dd>
            </div>
          )}
        </dl>
      )}

      <section className="mt-8 space-y-6">
        <div>
          <h2 className="mb-1 font-display text-lg font-medium text-ink">
            Definition
          </h2>
          <p className="text-ink/90">{node.definition}</p>
        </div>
        <div>
          <h2 className="mb-1 font-display text-lg font-medium text-ink">
            Why it matters
          </h2>
          <p className="text-ink/90">{node.whyItMatters}</p>
        </div>
        <div className="rounded-md border border-accent/35 bg-accent/[0.08] p-4">
          <h2 className="mb-1 font-display text-lg font-medium text-link">
            Common misconception
          </h2>
          <p className="text-ink/90">{node.misconception}</p>
        </div>
      </section>

      {/* Progressive disclosure for the rest */}
      {hasGuitar && (
        <details className="mt-6 rounded-md border border-line bg-card p-4">
          <summary className="cursor-pointer font-display text-lg font-medium text-ink">
            On the guitar
          </summary>
          {node.guitarApplication && (
            <p className="mt-3 text-ink/90">{node.guitarApplication}</p>
          )}
          {node.songExamples && node.songExamples.length > 0 && (
            <>
              <h3 className="mt-4 font-mono text-xs uppercase tracking-wider text-muted">
                Heard in
              </h3>
              <ul className="mt-1 list-disc pl-5 text-ink/90">
                {node.songExamples.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </>
          )}
        </details>
      )}

      {/* Music widget — fretboard (free) or chord diagrams (gated) */}
      {widget && (
        <section className="mt-10 border-t border-line pt-8">
          <h2 className="mb-4 font-display text-xl font-semibold text-ink">
            {widget.kind === "fretboard" ? "On the fretboard" : "Chord shapes"}
          </h2>
          {widget.kind === "fretboard" ? (
            <Fretboard root={widget.root} scale={widget.scale} />
          ) : isMember ? (
            <ChordDiagramList chords={chordDefs} />
          ) : (
            <ChordPaywall />
          )}
        </section>
      )}

      {/* Learning position — derived from existing edges, a guide not a strict order */}
      <LearningPosition before={learningPosition.before} after={learningPosition.after} />

      {/* Relationships — generated from edges, never hand-authored per page */}
      <section className="mt-10 border-t border-line pt-8">
        <h2 className="mb-4 font-display text-xl font-semibold text-ink">
          How it connects
        </h2>
        {isMember ? (
          <RelationshipGroups groups={groups} />
        ) : (
          <GatedRelationships teaser={gated.teaser} locked={gated.locked} />
        )}
      </section>

      {node.aliases && node.aliases.length > 0 && (
        <p className="mt-8 text-xs text-muted">
          Also known as: {node.aliases.join(", ")}
        </p>
      )}
    </main>
  );
}
