"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { findPath, getAllNodes } from "@/lib/data";

// Interactive connect UI. Rendered only for members — the parent server
// component (page.tsx) gates access and redirects anonymous visitors.
export default function ConnectClient() {
  const nodes = useMemo(
    () =>
      getAllNodes()
        .slice()
        .sort((a, b) => a.title.localeCompare(b.title)),
    []
  );
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  // undefined = not both chosen yet; null = no path; [] = same node; hops otherwise.
  const path = useMemo(() => {
    if (!from || !to) return undefined;
    return findPath(from, to);
  }, [from, to]);

  return (
    <main>
      <h1 className="font-display text-3xl font-semibold text-ink">
        Connect two concepts
      </h1>
      <p className="mt-3 text-muted">
        Pick two ideas and see the shortest explained chain between them.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1 block font-mono text-xs uppercase tracking-wide text-muted">
            From
          </span>
          <select
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="w-full rounded-md border border-line bg-card px-3 py-2 text-ink outline-none focus:border-accent"
          >
            <option value="">Choose a concept…</option>
            {nodes.map((n) => (
              <option key={n.slug} value={n.slug}>
                {n.title}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block font-mono text-xs uppercase tracking-wide text-muted">
            To
          </span>
          <select
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="w-full rounded-md border border-line bg-card px-3 py-2 text-ink outline-none focus:border-accent"
          >
            <option value="">Choose a concept…</option>
            {nodes.map((n) => (
              <option key={n.slug} value={n.slug}>
                {n.title}
              </option>
            ))}
          </select>
        </label>
      </div>

      <section className="mt-10">
        {path === undefined && (
          <p className="text-muted">
            Choose both concepts to see how they connect.
          </p>
        )}
        {path === null && (
          <p className="text-muted">
            No explained path connects these two yet.
          </p>
        )}
        {path && path.length === 0 && (
          <p className="text-muted">
            That&apos;s the same concept — pick two different ones.
          </p>
        )}
        {path && path.length > 0 && (
          <ol className="space-y-4">
            <li className="font-display text-lg font-medium text-ink">
              {path[0].from.title}
            </li>
            {path.map((hop, i) => (
              <li key={i} className="border-l-2 border-accent/40 pl-4">
                <div className="font-mono text-xs uppercase tracking-wider text-accent">
                  {hop.label} ↓
                </div>
                <p className="mt-1 text-sm text-muted">{hop.explanation}</p>
                <Link
                  href={`/concept/${hop.to.slug}`}
                  className="mt-1 inline-block font-display text-lg font-medium text-ink no-underline hover:text-accent-hover"
                >
                  {hop.to.title}
                </Link>
              </li>
            ))}
          </ol>
        )}
      </section>
    </main>
  );
}
