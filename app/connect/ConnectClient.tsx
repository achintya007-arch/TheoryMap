"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

// Minimal node list (slug + title) passed from the server page. The client
// imports NO content data and NO findPath — pathfinding happens in /api/connect
// so edge explanations never reach a public bundle.
interface NodeOption {
  slug: string;
  title: string;
}

interface Hop {
  label: string;
  explanation: string;
  toSlug: string;
  toTitle: string;
}

type Result =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "error" }
  | { kind: "none" }
  | { kind: "same" }
  | { kind: "path"; start: string; hops: Hop[] };

export default function ConnectClient({ nodes }: { nodes: NodeOption[] }) {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [result, setResult] = useState<Result>({ kind: "idle" });

  useEffect(() => {
    if (!from || !to) {
      setResult({ kind: "idle" });
      return;
    }
    let cancelled = false;
    setResult({ kind: "loading" });
    (async () => {
      try {
        const res = await fetch("/api/connect", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ fromSlug: from, toSlug: to }),
        });
        if (cancelled) return;
        if (!res.ok) {
          setResult({ kind: "error" });
          return;
        }
        const data = (await res.json()) as Result;
        if (!cancelled) setResult(data);
      } catch {
        if (!cancelled) setResult({ kind: "error" });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [from, to]);

  return (
    <main className="mx-auto max-w-3xl">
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
        {result.kind === "idle" && (
          <p className="text-muted">Choose both concepts to see how they connect.</p>
        )}
        {result.kind === "loading" && <p className="text-muted">Finding the path…</p>}
        {result.kind === "error" && (
          <p className="text-muted">Something went wrong. Try again.</p>
        )}
        {result.kind === "none" && (
          <p className="text-muted">No explained path connects these two yet.</p>
        )}
        {result.kind === "same" && (
          <p className="text-muted">
            That&apos;s the same concept — pick two different ones.
          </p>
        )}
        {result.kind === "path" && (
          <ol className="space-y-4">
            <li className="font-display text-lg font-medium text-ink">{result.start}</li>
            {result.hops.map((hop, i) => (
              <li key={i} className="border-l-2 border-accent/40 pl-4">
                <div className="font-mono text-xs uppercase tracking-wider text-link">
                  {hop.label} ↓
                </div>
                <p className="mt-1 text-sm text-muted">{hop.explanation}</p>
                <Link
                  href={`/concept/${hop.toSlug}`}
                  className="mt-1 inline-block font-display text-lg font-medium text-ink no-underline hover:text-link-hover"
                >
                  {hop.toTitle}
                </Link>
              </li>
            ))}
          </ol>
        )}
      </section>
    </main>
  );
}
