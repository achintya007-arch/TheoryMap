import Link from "next/link";
import SearchBar, { type SearchItem } from "@/components/SearchBar";
import { getAllNodes, getCoreNodes } from "@/lib/data";

export default function HomePage() {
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
    <main>
      <h1 className="font-display text-3xl font-semibold leading-tight text-ink">
        Understand a concept — and where it sits in the whole system.
      </h1>
      <p className="mt-3 max-w-prose text-muted">
        A connected reference for guitar music theory. Open one concept and see
        what it is, what it&apos;s made of, and how it links to everything else.
      </p>

      <div className="mt-8">
        <SearchBar nodes={searchIndex} />
      </div>

      <section className="mt-12">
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
      </section>
    </main>
  );
}
