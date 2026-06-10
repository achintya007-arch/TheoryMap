"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

// Lightweight search index passed from the server page, so the client bundle
// doesn't pull in the full node objects. Search covers title + domain + aliases
// (see CLAUDE.md §5).
export interface SearchItem {
  slug: string;
  title: string;
  domain: string;
  type: string;
  tldr: string;
  aliases: string[];
}

export default function SearchBar({ nodes }: { nodes: SearchItem[] }) {
  const [query, setQuery] = useState("");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return nodes
      .filter((n) => {
        const haystack = [n.title, n.domain, ...n.aliases].join(" ").toLowerCase();
        return haystack.includes(q);
      })
      .slice(0, 8);
  }, [query, nodes]);

  return (
    <div className="relative">
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search a concept — e.g. Dorian, blues scale, intervals"
        className="w-full rounded-md border border-line bg-card px-4 py-3 text-base text-ink placeholder-muted outline-none focus:border-accent"
        autoComplete="off"
      />
      {results.length > 0 && (
        <ul className="mt-2 divide-y divide-line rounded-md border border-line bg-card">
          {results.map((n) => (
            <li key={n.slug}>
              <Link
                href={`/concept/${n.slug}`}
                className="block px-4 py-3 no-underline transition-colors hover:bg-card-hover"
              >
                <span className="font-medium text-ink">{n.title}</span>
                <span className="ml-2 font-mono text-xs uppercase tracking-wide text-muted">
                  {n.type}
                </span>
                <span className="mt-0.5 block text-sm text-muted">{n.tldr}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
