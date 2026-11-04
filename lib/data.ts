// In-memory graph traversal over the JSON content. Framework-agnostic on
// purpose (no "server-only") so the client /connect page can import findPath.

import nodesData from "@/content/nodes.json";
import edgesData from "@/content/edges.json";
import roadmapsData from "@/content/roadmaps.json";
import type { ConceptNode, ConceptType, Edge, RelType, Roadmap } from "./types";
import { edgePhrase, type RelDirection } from "./relationships";

const nodes = nodesData as ConceptNode[];
const edges = edgesData as Edge[];

const nodeBySlug = new Map<string, ConceptNode>(nodes.map((n) => [n.slug, n]));

export function getAllNodes(): ConceptNode[] {
  return nodes;
}

export function getCoreNodes(): ConceptNode[] {
  return nodes.filter((n) => n.core);
}

export function getNode(slug: string): ConceptNode | undefined {
  return nodeBySlug.get(slug);
}

// ---- Full graph data (for the interactive /map view) ----

export interface GraphNode {
  slug: string;
  title: string;
  type: ConceptType;
  core: boolean;
}
export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  type: RelType;
  label: string;
}

// Flattened node+edge lists for the map. Served only to members (the /map route
// is gated), so the explained edge set stays out of anonymous bundles.
export function getGraphData(): { nodes: GraphNode[]; edges: GraphEdge[] } {
  return {
    nodes: nodes.map((n) => ({
      slug: n.slug,
      title: n.title,
      type: n.type,
      core: Boolean(n.core),
    })),
    edges: edges.map((e, i) => ({
      id: `e${i}`,
      source: e.from,
      target: e.to,
      type: e.type,
      label: edgePhrase(e.type, "forward"),
    })),
  };
}

// ---- Relationship rail (generated, never hand-authored per page) ----

export interface RelItem {
  node: ConceptNode;
  explanation: string;
}

export interface RelationshipGroup {
  type: RelType;
  direction: RelDirection;
  label: string;
  items: RelItem[];
}

// Returns every relationship touching `slug`, grouped by display label. The
// inverse direction is derived here — never stored as a second edge by hand.
export function getRelationshipGroups(slug: string): RelationshipGroup[] {
  const groups = new Map<string, RelationshipGroup>();

  const add = (
    type: RelType,
    direction: RelDirection,
    otherSlug: string,
    explanation: string
  ) => {
    const node = nodeBySlug.get(otherSlug);
    if (!node) return; // skip dangling references defensively
    const key = `${type}:${direction}`;
    let group = groups.get(key);
    if (!group) {
      group = { type, direction, label: edgePhrase(type, direction), items: [] };
      groups.set(key, group);
    }
    group.items.push({ node, explanation });
  };

  for (const edge of edges) {
    if (edge.from === slug) add(edge.type, "forward", edge.to, edge.explanation);
    else if (edge.to === slug) add(edge.type, "inverse", edge.from, edge.explanation);
  }

  return Array.from(groups.values());
}

// ---- Relationship gating (teaser vs. locked) ----

// A single relationship flattened out of its group, carrying its display label.
export interface FlatRelationship {
  type: RelType;
  direction: RelDirection;
  label: string;
  node: ConceptNode;
  explanation: string;
}

// Flattens every relationship group for a concept into one ordered list.
export function getFlatRelationships(slug: string): FlatRelationship[] {
  const flat: FlatRelationship[] = [];
  for (const group of getRelationshipGroups(slug)) {
    for (const item of group.items) {
      flat.push({
        type: group.type,
        direction: group.direction,
        label: group.label,
        node: item.node,
        explanation: item.explanation,
      });
    }
  }
  return flat;
}

// Priority for which relationships show free (lower = shown first). Mirrors
// ARCHITECTURE-V2 §9: the key PARENT/BUILT_FROM edge, the CONTRASTS_WITH
// (misconception-prevention) edge, then one APPLIED_IN ("so what") edge.
function teaserPriority(rel: FlatRelationship): number {
  if (rel.type === "PARENT_OF" && rel.direction === "inverse") return 0; // its parent
  if (rel.type === "BUILT_FROM" && rel.direction === "forward") return 1; // built from
  if (rel.type === "CONTRASTS_WITH") return 2;
  if (rel.type === "APPLIED_IN" && rel.direction === "forward") return 3;
  return 99;
}

export interface GatedRelationships {
  teaser: FlatRelationship[];
  locked: FlatRelationship[];
}

// Splits a concept's relationships into the free teaser set (highest-value,
// capped at `max`) and the locked remainder shown behind the paywall.
export function getGatedRelationships(slug: string, max = 3): GatedRelationships {
  const flat = getFlatRelationships(slug);
  const order = flat
    .map((rel, index) => ({ rel, index }))
    .sort((a, b) => {
      const pa = teaserPriority(a.rel);
      const pb = teaserPriority(b.rel);
      if (pa !== pb) return pa - pb;
      return a.index - b.index; // stable: preserve original order within a tier
    });

  const teaserIndices = new Set(order.slice(0, max).map((o) => o.index));
  const teaser = flat.filter((_, i) => teaserIndices.has(i));
  const locked = flat.filter((_, i) => !teaserIndices.has(i));
  return { teaser, locked };
}

// ---- Learning Position ("Before this" / "After this") ----

export interface LearningPosition {
  before: RelItem[];
  after: RelItem[];
}

// Relationship types/directions that read as "understand this first".
const BEFORE_RULES: { type: RelType; direction: RelDirection }[] = [
  { type: "PREREQUISITE_OF", direction: "inverse" }, // this "Requires" X
  { type: "PARENT_OF", direction: "inverse" }, // this is a "Child of" X
  { type: "BUILT_FROM", direction: "forward" }, // this is "Built from" X
];

// Relationship types/directions that read as "where this leads next".
const AFTER_RULES: { type: RelType; direction: RelDirection }[] = [
  { type: "PREREQUISITE_OF", direction: "forward" }, // this is "Prerequisite of" X
  { type: "PARENT_OF", direction: "forward" }, // this is "Parent of" X
  { type: "BUILT_FROM", direction: "inverse" }, // this is a "Building block of" X
  { type: "APPLIED_IN", direction: "forward" }, // this is "Applied in" X
];

// Derives a learning position purely from existing edges — no separate
// "learning path" data model. A guide for "what's next", not a strict order.
export function getLearningPosition(slug: string): LearningPosition {
  const groups = getRelationshipGroups(slug);

  const collect = (rules: typeof BEFORE_RULES): RelItem[] => {
    const seen = new Set<string>();
    const items: RelItem[] = [];
    for (const rule of rules) {
      const group = groups.find(
        (g) => g.type === rule.type && g.direction === rule.direction
      );
      if (!group) continue;
      for (const item of group.items) {
        if (seen.has(item.node.slug)) continue;
        seen.add(item.node.slug);
        items.push(item);
      }
    }
    return items;
  };

  return { before: collect(BEFORE_RULES), after: collect(AFTER_RULES) };
}

// ---- Roadmaps (curated, lightweight sequences over existing nodes) ----

export interface RoadmapWithNodes {
  slug: string;
  title: string;
  description: string;
  steps: ConceptNode[];
}

export function getRoadmaps(): RoadmapWithNodes[] {
  return (roadmapsData as Roadmap[]).map((roadmap) => ({
    slug: roadmap.slug,
    title: roadmap.title,
    description: roadmap.description,
    steps: roadmap.steps
      .map((s) => nodeBySlug.get(s))
      .filter((n): n is ConceptNode => Boolean(n)), // skip dangling references defensively
  }));
}

// ---- Shortest explained path (BFS over the undirected edge graph) ----

export interface PathHop {
  from: ConceptNode;
  to: ConceptNode;
  type: RelType;
  label: string;
  explanation: string;
}

interface Adj {
  neighbor: string;
  type: RelType;
  direction: RelDirection;
  explanation: string;
}

function buildAdjacency(): Map<string, Adj[]> {
  const adj = new Map<string, Adj[]>();
  const push = (key: string, value: Adj) => {
    const arr = adj.get(key);
    if (arr) arr.push(value);
    else adj.set(key, [value]);
  };
  for (const edge of edges) {
    push(edge.from, {
      neighbor: edge.to,
      type: edge.type,
      direction: "forward",
      explanation: edge.explanation,
    });
    push(edge.to, {
      neighbor: edge.from,
      type: edge.type,
      direction: "inverse",
      explanation: edge.explanation,
    });
  }
  return adj;
}

// Returns the hops of the shortest explained chain, [] if from === to, or null
// if the two concepts are not connected.
export function findPath(fromSlug: string, toSlug: string): PathHop[] | null {
  if (!nodeBySlug.has(fromSlug) || !nodeBySlug.has(toSlug)) return null;
  if (fromSlug === toSlug) return [];

  const adj = buildAdjacency();
  const prev = new Map<string, { from: string; adj: Adj }>();
  const visited = new Set<string>([fromSlug]);
  const queue: string[] = [fromSlug];

  while (queue.length) {
    const current = queue.shift()!;
    if (current === toSlug) break;
    for (const a of adj.get(current) ?? []) {
      if (visited.has(a.neighbor)) continue;
      visited.add(a.neighbor);
      prev.set(a.neighbor, { from: current, adj: a });
      queue.push(a.neighbor);
    }
  }

  if (!visited.has(toSlug)) return null;

  const hops: PathHop[] = [];
  let cursor = toSlug;
  while (cursor !== fromSlug) {
    const step = prev.get(cursor)!;
    hops.unshift({
      from: nodeBySlug.get(step.from)!,
      to: nodeBySlug.get(cursor)!,
      type: step.adj.type,
      label: edgePhrase(step.adj.type, step.adj.direction),
      explanation: step.adj.explanation,
    });
    cursor = step.from;
  }
  return hops;
}
