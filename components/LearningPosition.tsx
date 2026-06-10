import Link from "next/link";
import type { RelItem } from "@/lib/data";

// Renders the "Before this" / "After this" framing derived from existing
// edges (see lib/data.ts getLearningPosition). A guide, not a strict order.
export default function LearningPosition({
  before,
  after,
}: {
  before: RelItem[];
  after: RelItem[];
}) {
  if (before.length === 0 && after.length === 0) return null;

  return (
    <section className="mt-10 border-t border-line pt-8">
      <h2 className="mb-1 font-display text-xl font-semibold text-ink">
        Learning Position
      </h2>
      <p className="mb-4 text-sm text-muted">
        Where this fits in a learning journey — a guide, not a strict order.
      </p>
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <h3 className="mb-2 font-mono text-xs uppercase tracking-wider text-muted">
            Before this
          </h3>
          {before.length === 0 ? (
            <p className="text-sm text-muted">Nothing required first.</p>
          ) : (
            <ul className="space-y-2">
              {before.map((item) => (
                <li key={item.node.slug}>
                  <Link
                    href={`/concept/${item.node.slug}`}
                    className="text-ink no-underline hover:text-accent-hover"
                  >
                    {item.node.title}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div>
          <h3 className="mb-2 font-mono text-xs uppercase tracking-wider text-muted">
            After this
          </h3>
          {after.length === 0 ? (
            <p className="text-sm text-muted">No direct next steps yet.</p>
          ) : (
            <ul className="space-y-2">
              {after.map((item) => (
                <li key={item.node.slug}>
                  <Link
                    href={`/concept/${item.node.slug}`}
                    className="text-ink no-underline hover:text-accent-hover"
                  >
                    {item.node.title}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
