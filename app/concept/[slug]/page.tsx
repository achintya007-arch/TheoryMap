import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getAllNodes,
  getLearningPosition,
  getNode,
  getRelationshipGroups,
} from "@/lib/data";
import RelationshipGroups from "@/components/RelationshipGroups";
import LearningPosition from "@/components/LearningPosition";

// Statically generate one page per node (SSG). A broken edge reference or type
// error surfaces here at build time (see CLAUDE.md §10).
export function generateStaticParams() {
  return getAllNodes().map((n) => ({ slug: n.slug }));
}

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

  const groups = getRelationshipGroups(slug);
  const learningPosition = getLearningPosition(slug);
  const hasFacts = node.formula || node.spelling || node.soundCharacter;
  const hasGuitar =
    node.guitarApplication || (node.songExamples && node.songExamples.length > 0);

  return (
    <main>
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
          <h2 className="mb-1 font-display text-lg font-medium text-accent">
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

      {/* Learning position — derived from existing edges, a guide not a strict order */}
      <LearningPosition before={learningPosition.before} after={learningPosition.after} />

      {/* Relationships — generated from edges, never hand-authored per page */}
      <section className="mt-10 border-t border-line pt-8">
        <h2 className="mb-4 font-display text-xl font-semibold text-ink">
          How it connects
        </h2>
        <RelationshipGroups groups={groups} />
      </section>

      {node.aliases && node.aliases.length > 0 && (
        <p className="mt-8 text-xs text-muted">
          Also known as: {node.aliases.join(", ")}
        </p>
      )}
    </main>
  );
}
