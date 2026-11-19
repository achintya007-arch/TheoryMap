import type { Metadata } from "next";
import Link from "next/link";
import SearchBar, { type SearchItem } from "@/components/SearchBar";
import { getAllNodes, getCoreNodes } from "@/lib/data";

export const metadata: Metadata = {
  title: "Browse concepts — TheoryMap",
  description:
    "Search every guitar-theory concept, or start from the core ones. Each concept page is free to read.",
};

export default function ConceptsPage() {
  const searchIndex: SearchItem[] = getAllNodes().map((n) => ({
    slug: n.slug,
    title: n.title,
    domain: n.domain,
    type: n.type,
    tldr: n.tldr,
    aliases: n.aliases ?? [],
  }));
  const core = getCoreNodes();

  return (
    <main className="mx-auto max-w-3xl">
      <div className="mb-1 font-mono text-xs uppercase tracking-wider text-muted">
        Concepts
      </div>
      <h1 className="font-display text-3xl font-semibold text-ink">
        Browse concepts
      </h1>
      <p className="mt-2 max-w-prose text-muted">
        Search for any concept, or start from the core ones below. Every concept
        page is free to read.
      </p>

      <div className="mt-6">
        <SearchBar nodes={searchIndex} />
      </div>

      <div className="mt-10">
        <h2 className="mb-4 font-mono text-xs uppercase tracking-wider text-muted">
          Core concepts
        </h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {core.map((n) => (
            <li key={n.slug}>
              <Link
                href={`/concept/${n.slug}`}
                className="block rounded-md border border-line bg-card p-4 no-underline transition-colors hover:border-accent hover:bg-card-hover"
              >
                <span className="font-display text-lg font-medium text-ink">
                  {n.title}
                </span>
                <span className="ml-2 font-mono text-[10px] uppercase tracking-wide text-muted">
                  {n.type}
                </span>
                <span className="mt-1 block text-sm text-muted">{n.tldr}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
