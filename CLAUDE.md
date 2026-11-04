# CLAUDE.md — TheoryMap

> Loaded every session by Claude Code. Read this first. It defines what we are
> building, the decisions that are already settled, and the guardrails that must
> not be violated. When in doubt, optimize for **trust and clarity over feature
> count.**

---

## 1. Product vision

A connected reference for guitar music theory. Open **one** concept and
understand what it is, where it comes from, what it's made of, and how it links
to every other concept — without opening ten tabs. The long-term aim is to be
the single trustworthy place a guitarist's understanding *accumulates* over
months and years, instead of being re-derived from scratch every time.

## 2. Core user problem

Self-taught rock/blues/songwriting guitarists don't lack information — it's
everywhere (YouTube, books, ChatGPT). They lack **connection**. Every resource
teaches concepts in isolation: pentatonics here, modes there, the Circle of
Fifths somewhere else. Learners collect facts but never build a mental model of
how the system fits together, so they can't answer questions like *"how does
Dorian relate to the major scale?"* or *"why does the minor pentatonic connect
to the blues scale?"*

## 3. Product mission

> **TheoryMap is the connected, trustworthy reference where a guitarist can
> understand any concept — and its place in the whole system — and build a
> mental model that compounds over time.**

The unit of value is the **explained relationship between two concepts**, not
the concept definition (definitions are commodity; the *why-they-connect* is
not).

## 4. Target audience

Intermediate, self-taught rock and blues guitarists and singer-songwriters who
can play but say *"I don't understand how it all fits together."* Skews toward
**systems-minded** learners — people who want to see the structure, not just be
told what to practice. This is a real but **specific** segment; do not broaden
copy or scope toward "all guitarists" or "absolute beginners."

## 5. MVP scope (Phase 1 — what exists now)

Three surfaces, no backend:

- **`/`** — search (title + domain + aliases) and the core concept suggestions.
- **`/concept/[slug]`** — a concept page; statically generated per node. Authored
  fields + a relationship rail **generated from edges**.
- **`/connect`** — pick two concepts; shows the direct relationship, or the
  shortest **explained** chain between them (BFS over the edge graph).

Content: ~20 nodes / ~40 edges in `content/`. No AI or analytics. A monetization
layer (Razorpay payments, Supabase member store, token-in-cookie access gating)
was added in v2 — see `docs/ARCHITECTURE-V2.md` and §12.

## 6. Node architecture

Concepts are nodes. Shape is defined in `lib/types.ts` (`ConceptNode`). Stored
in `content/nodes.json`.

**Mandatory fields:** `slug`, `title`, `type`, `domain`, `tldr`, `definition`,
`whyItMatters`, `misconception`.
**Conditional fields:** `formula`, `spelling`, `soundCharacter`,
`guitarApplication`, `songExamples`, `aliases`, `core`.

Rules:
- `slug` is kebab-case and permanent (it's the URL and the edge key). Never
  rename a slug without updating every edge that references it.
- `misconception` is **high-value content**, not filler — it's a primary reason
  to trust us over an LLM. Make it specific.
- `type` ∈ scale · mode · chord · concept · system · technique · application.
- `core: true` surfaces the node on the homepage. Keep this to the flagship
  ~10–12 concepts.

## 7. Relationship architecture

Edges are the product. Stored in `content/edges.json`; each edge is
`{ from, to, type, explanation }`. Types and their display labels live in
`lib/relationships.ts` (`REL_CONFIG`).

The eleven types: `BUILT_FROM`, `PARENT_OF`, `INSTANCE_OF`, `APPEARS_IN`,
`ORGANIZED_BY`, `RELATIVE_TO`, `SOUNDS_LIKE`, `CONTRASTS_WITH`,
`SUBSTITUTES_FOR`, `APPLIED_IN`, `PREREQUISITE_OF`.

**Non-negotiable rules:**
- **There is no `RELATED_TO` edge, and there never will be.** A generic "related"
  edge makes everything connect to everything and destroys the graph. If you
  can't name the *specific* relationship in the `explanation`, there is no edge.
- **Store one direction; the inverse is derived.** `BUILT_FROM` renders as
  "Built from" on the source and "Building block of" on the target. Do not add a
  reverse edge by hand — `getRelationshipGroups` in `lib/data.ts` handles it.
- **Every edge carries a one-sentence `explanation`** that answers *"how exactly
  do these connect?"* This string is shown on both endpoint pages. It is the
  most important content in the repo.
- Relationship sections on a concept page are **generated, never hand-authored
  per page.** Add an edge once → it appears, correctly worded, on both pages.

## 8. Content philosophy

- **Correctness is the entire value proposition.** A confused beginner cannot
  tell when theory is wrong, so wrong theory is worse than no theory. Verify
  every formula, spelling, and interval before committing. Treat factual errors
  as P0 bugs.
- **LLM-drafted, human-verified.** You may draft node/edge content with a model,
  but a human who knows theory must check it. Never ship unverified generated
  content — that produces exactly the plausible-but-wrong material we exist to
  replace.
- **Depth over breadth.** ~30–50 concepts done impeccably (accurate, with sound
  and a playable fretboard) beats 200 text stubs. Do not chase comprehensiveness.
- **No copyrighted material.** Name real songs as examples (factual). Never
  reproduce tab, lyrics, or sheet music. Link out for tabs.
- **Explanations are plain-language and concrete.** Guitar-first ("the b3 is the
  bluesy note you bend toward"), not academic.

## 9. UI philosophy

- **The graph is infrastructure, not the hero.** The primary experience is
  still: search → read a concept page → follow explained links. An interactive
  force-directed graph now exists at **`/map`** (gated, React Flow) as a
  deliberate override of the original "no graph view" stop — but it is a
  *dedicated, secondary* surface, not the homepage/reading experience. Do not
  promote it to the hero.
- **Progressive disclosure.** Answer the 80% above the fold (tl;dr → formula/
  spelling → sound → application). Collapse the rest. A 15-section wall is the
  exact overwhelm we're curing.
- **Mobile-first and deep-linkable.** Confusion happens on a second screen mid-
  video; every concept must be a clean standalone URL.
- **Restrained, editorial, fast.** Design tokens are **CSS variables in
  `app/globals.css`** (channel form) consumed by Tailwind — a blue system
  sampled from the brand logo (`paper`/`--bg`, `ink`, `accent` brand blue,
  `link` for accent text, `root` gold for note roots, `muted`, `line`). Tune the
  whole look from that one file. Relationship-type labels render as small mono
  tags. Keep it legible — this is a reading tool.

## 10. Technical stack

- **Next.js 15.5.19** (App Router) · **React 19** · **TypeScript** · **Tailwind 3.4**
- No database. Content is JSON in `content/`, imported directly and traversed
  in-memory (`lib/data.ts`). This is correct at this scale — do **not** introduce
  a graph DB (Neo4j etc.); it's premature.
- Fonts via `next/font/google` (Fraunces display, Inter body).
- **Interactive graph:** `@xyflow/react` (React Flow), gated to `/map`.
- **Music engine:** `lib/music/` (notes/scales/chords/voicings) — chord tones and
  scale notes are **computed from theory, never typed**, and unit-tested.
- **Tooling:** `vitest` (`npm test`) for the music engine; `playwright` (dev-only)
  for screenshots.

**Conventions Claude Code must follow:**
- **Dynamic route `params` are Promises in Next 15** — always
  `const { slug } = await params;`. Same for `generateMetadata`.
- **Server components by default.** Add `"use client"` only for genuinely
  interactive pieces (search, the connect form). Concept pages are server
  components but rendered per-request (force-dynamic) so they can gate on the
  `tm_access` cookie.
- Pure helpers in `lib/` stay framework-agnostic (no `server-only`). But the
  edge/chord datasets must not reach anonymous bundles: pathfinding and the map
  are served through gated routes (`/api/connect`, `/map`), and chord voicings
  are resolved server-side for members only.
- Use the Tailwind color tokens, not raw hex, in components.

**File map:**
```
content/nodes.json        all concepts (edit to add content)
content/edges.json        all relationships (edit to add content)
content/roadmaps.json     curated learning-path sequences
lib/types.ts              ConceptNode, Edge, RelType, Roadmap
lib/relationships.ts      REL_CONFIG labels + edgePhrase()
lib/data.ts               getNode / getRelationshipGroups / findPath / getGatedRelationships
lib/auth.ts               JWT generate/verify + tm_access cookie helpers
lib/supabase.ts           lazy Supabase admin/anon clients
app/page.tsx              homepage / sales landing (server) + SearchBar (client)
app/concept/[slug]/page.tsx   concept page (server, force-dynamic, gated)
app/connect/page.tsx      auth gate (server) -> ConnectClient.tsx (client)
app/roadmaps/page.tsx     roadmaps (server, free)
app/map/page.tsx          interactive graph (server, gated) -> MapGraph.tsx
app/founding/page.tsx     sales page + Razorpay tiers
app/success/page.tsx      post-payment confirmation
app/api/verify-payment/   Razorpay webhook (records member, mints token)
app/api/activate/         token activation link -> sets cookie -> /success
app/api/connect/          gated server-side pathfinding (findPath)
lib/music/                notes/scales/chords/voicings engine (computed, tested)
lib/music/concept-widgets.ts  slug -> fretboard (free) / chord diagrams (gated)
content/chords.ts         curated chord voicings (tones computed, not stored)
components/               SearchBar, SiteHeader, MapGraph, Fretboard, ChordDiagram, ...
.env.example              required env vars (Razorpay / Supabase / JWT)
```

**Commands:** `npm run dev` · `npm run build` · `npm start` · `npm run lint` · `npm test`

**Adding a concept (the common task):**
1. Add a `ConceptNode` to `content/nodes.json` (match `lib/types.ts`).
2. Add edges to `content/edges.json` — pick specific types, write a one-sentence
   `explanation` for each, reference existing slugs only (no dangling edges).
3. Verify the theory is correct. Run `npm run build` (it surfaces broken
   references / type errors). Note: concept pages are now rendered per-request
   (`dynamic = "force-dynamic"`) so they can read the `tm_access` cookie for
   gating — they are no longer statically generated.

## 11. Current roadmap

- **Now (Phase 1):** the reference scaffold above. ✅ shipped.
- **Next (Phase 1.5) — the make-or-break additions:**
  - **Audio** on every scale/chord/interval. A theory reference with no sound
    loses to YouTube and to "just ask an LLM." This is the highest priority.
  - **Interactive, playable fretboard** (not a static image) rendered from
    `formula`/`spelling`.
  - These two are what make a concept page beat opening ten tabs. Build them
    before adding more nodes.
- **Then (Phase 2):** grow to 30–50 verified core nodes; curated single best
  external video per node; "common confusions" callouts; light view-history so
  the map becomes *the user's* map.
- **Validation gate:** before building further, put the Dorian page (with audio +
  fretboard) in front of ~20 guitarists and measure **return without prompting.**
  Success metric is *"first place you look when confused,"* not DAU — do not
  optimize for daily-habit engagement.

## 12. What NOT to build yet

**Built in v2 (see `docs/ARCHITECTURE-V2.md`)** — payments (Razorpay), a member
store (Supabase `members` table), and access gating via a signed token in an
HttpOnly cookie (`tm_access`). This is a deliberate exception to the original
"no auth/payments/DB" stop; it is **feature-depth gating** (concept pages stay
free to read; the full relationship map, `/connect`, and `/roadmaps` are paid).
No full login/accounts system — token-in-cookie only until 50+ members.

Hard stops that still hold. Do not add these without an explicit decision:
- A full login/logout/account system, member dashboard, or recurring billing.
- A graph DB (Neo4j etc.) — Supabase + JSON-in-repo is correct at this scale.
- An AI chatbot / tutor. (We are *not* a generic AI tutor; a chat box is instantly
  commoditized.)
- Analytics SDKs, gamification, streaks, XP — these push toward an engagement
  product that betrays the reference mission.
- A full force-directed graph as the **main UI / hero**. (An interactive graph
  was built as a deliberate, gated *secondary* view at `/map` — that override
  does not extend to making it the primary experience.)
- Practice drills, lessons, courses, or original video production (we organize
  and connect; we are not a lesson platform or a YouTube competitor).
- Comprehensiveness for its own sake. Depth on the rock/blues core wins.

> The recurring failure mode to avoid: a beautiful, comprehensive map that
> nobody returns to because the content is shallow, the relationships are vague,
> or there's no sound. Guard correctness, guard the explained edges, and ship the
> sensory features. Everything else is secondary.
