import Link from "next/link";
import type { RelationshipGroup } from "@/lib/data";

// Renders the relationship rail. Server component — purely presentational; the
// groups (including derived inverse directions) come from getRelationshipGroups.
export default function RelationshipGroups({
  groups,
}: {
  groups: RelationshipGroup[];
}) {
  if (groups.length === 0) {
    return <p className="text-sm text-muted">No relationships yet.</p>;
  }

  return (
    <div className="space-y-6">
      {groups.map((group) => (
        <section key={`${group.type}:${group.direction}`}>
          <h3 className="mb-2 font-mono text-xs uppercase tracking-wider text-accent">
            {group.label}
          </h3>
          <ul className="space-y-3">
            {group.items.map((item) => (
              <li key={item.node.slug} className="border-l-2 border-line pl-3">
                <Link
                  href={`/concept/${item.node.slug}`}
                  className="font-medium text-ink no-underline hover:text-accent-hover"
                >
                  {item.node.title}
                </Link>
                <p className="mt-0.5 text-sm text-muted">{item.explanation}</p>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
