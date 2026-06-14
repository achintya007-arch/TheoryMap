import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AUTH_COOKIE, verifyToken } from "@/lib/auth";
import { getRoadmaps } from "@/lib/data";

export const metadata: Metadata = {
  title: "Suggested Learning Paths — TheoryMap",
  description:
    "Curated starting points for learning guitar theory — guidance, not a fixed curriculum.",
};

// Roadmaps are a paid feature — redirect anonymous visitors to /founding
// (see ARCHITECTURE-V2 §3).
export default async function RoadmapsPage() {
  const cookieStore = await cookies();
  const isMember = verifyToken(cookieStore.get(AUTH_COOKIE)?.value) !== null;
  if (!isMember) redirect("/founding");

  const roadmaps = getRoadmaps();

  return (
    <main>
      <div className="mb-1 font-mono text-xs uppercase tracking-wider text-muted">
        Roadmaps
      </div>
      <h1 className="font-display text-3xl font-semibold text-ink">
        Suggested Learning Paths
      </h1>
      <p className="mt-3 max-w-prose text-muted">
        These are starting points, not a fixed curriculum or the only correct
        order. Follow a path top to bottom, or jump straight to whatever&apos;s
        relevant and follow the connections on each concept page from there.
      </p>

      <div className="mt-10 space-y-12">
        {roadmaps.map((roadmap) => (
          <section key={roadmap.slug}>
            <h2 className="font-display text-xl font-semibold text-ink">
              {roadmap.title}
            </h2>
            <p className="mt-1 text-sm text-muted">{roadmap.description}</p>

            <ol className="mt-4">
              {roadmap.steps.map((node, i) => (
                <li key={node.slug}>
                  <Link
                    href={`/concept/${node.slug}`}
                    className="block rounded-md border border-line bg-card px-4 py-3 no-underline transition-colors hover:border-accent hover:bg-card-hover"
                  >
                    <span className="font-display text-base font-medium text-ink">
                      {node.title}
                    </span>
                    <span className="ml-2 font-mono text-[10px] uppercase tracking-wide text-muted">
                      {node.type}
                    </span>
                  </Link>
                  {i < roadmap.steps.length - 1 && (
                    <div
                      className="py-1 pl-4 font-mono text-muted"
                      aria-hidden="true"
                    >
                      ↓
                    </div>
                  )}
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
    </main>
  );
}
