import Link from "next/link";
import type { FlatRelationship } from "@/lib/data";

// The free, gated view of a concept's relationships: a few teaser relationships
// shown in full, then a locked block listing what's hidden behind founding
// membership. See ARCHITECTURE-V2 §9. The full (paid) view uses
// <RelationshipGroups> instead.
export default function GatedRelationships({
  teaser,
  locked,
}: {
  teaser: FlatRelationship[];
  locked: FlatRelationship[];
}) {
  if (teaser.length === 0 && locked.length === 0) {
    return <p className="text-sm text-muted">No relationships yet.</p>;
  }

  return (
    <div className="space-y-6">
      {/* Teaser relationships — shown in full */}
      <ul className="space-y-3">
        {teaser.map((rel) => (
          <li key={`${rel.label}:${rel.node.slug}`} className="border-l-2 border-line pl-3">
            <div className="font-mono text-xs uppercase tracking-wider text-link">
              {rel.label}
            </div>
            <Link
              href={`/concept/${rel.node.slug}`}
              className="font-medium text-ink no-underline hover:text-link-hover"
            >
              {rel.node.title}
            </Link>
            <p className="mt-0.5 text-sm text-muted">{rel.explanation}</p>
          </li>
        ))}
      </ul>

      {/* Locked block */}
      {locked.length > 0 && (
        <div className="rounded-md border border-accent/35 bg-accent/[0.08] p-5">
          <h3 className="font-display text-lg font-medium text-ink">
            🔒 {locked.length} more {locked.length === 1 ? "relationship" : "relationships"} hidden
          </h3>
          <p className="mt-1 text-sm text-muted">
            Founding members see the full relationship map. This concept also
            connects to:
          </p>
          <ul className="mt-3 flex flex-wrap gap-2" aria-hidden="true">
            {locked.map((rel) => (
              <li
                key={`${rel.label}:${rel.node.slug}`}
                className="select-none rounded border border-line bg-card px-2 py-1 text-sm text-muted opacity-60 blur-[2px]"
              >
                {rel.node.title}
              </li>
            ))}
          </ul>
          <Link
            href="/pricing?from=concept"
            className="mt-5 inline-block rounded-md bg-accent px-5 py-3 font-medium text-white no-underline transition-colors hover:bg-accent-hover"
          >
            Unlock with Founding access
          </Link>
        </div>
      )}
    </div>
  );
}
