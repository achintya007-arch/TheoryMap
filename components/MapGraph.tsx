"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  Handle,
  Position,
  type Node,
  type Edge,
  type NodeProps,
  type NodeMouseHandler,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import type { GraphNode, GraphEdge } from "@/lib/data";
import type { ScaleId } from "@/lib/music/scales";
import type { ChordDef } from "@/lib/music/voicings";
import Fretboard from "./Fretboard";
import ChordDiagramList from "./ChordDiagramList";

// Widget data resolved server-side (on the gated /map route) and passed in, so
// chord voicings never ship to anonymous clients.
export type PanelWidget =
  | { kind: "fretboard"; root: string; scale: ScaleId }
  | { kind: "chords"; chords: ChordDef[] };

// Dot color by concept type — kept within the blue/gold/neutral palette.
const TYPE_DOT: Record<string, string> = {
  scale: "bg-accent",
  mode: "bg-link",
  chord: "bg-root",
  system: "bg-ink",
  concept: "bg-muted",
  technique: "bg-muted",
  application: "bg-muted",
};

type ConceptData = {
  label: string;
  type: string;
  core: boolean;
};

// Custom node: a rounded pill with a type dot. Core concepts get an accent ring.
// Hover dim/highlight is applied via CSS on the React Flow node wrapper (see the
// injected <style> in MapGraph) so the node array stays stable and hovering does
// not trigger a re-render/flicker loop.
function ConceptNodeView({ data, selected }: NodeProps<Node<ConceptData>>) {
  return (
    <div
      className={`flex items-center gap-2 rounded-full border ${
        data.core
          ? "border-accent/80 bg-card px-3.5 py-2 font-semibold text-ink shadow-[0_0_0_4px_rgb(var(--accent)/0.12)]"
          : "border-line bg-paper px-3 py-1.5 text-muted"
      } text-sm ${selected ? "ring-2 ring-link" : ""}`}
    >
      <Handle type="target" position={Position.Top} className="!opacity-0" />
      <span className={`h-2 w-2 shrink-0 rounded-full ${TYPE_DOT[data.type] ?? "bg-muted"}`} />
      <span className="whitespace-nowrap">{data.label}</span>
      <Handle type="source" position={Position.Bottom} className="!opacity-0" />
    </div>
  );
}

const nodeTypes = { concept: ConceptNodeView };

// Deterministic force-directed layout — no dependency. O(n²) is trivial at ~22
// nodes. Seeded so positions are stable across renders.
function computeLayout(nodes: GraphNode[], edges: GraphEdge[]) {
  const n = nodes.length;
  const idx = new Map(nodes.map((nd, i) => [nd.slug, i]));
  // seeded pseudo-random for stable initial placement
  let seed = 42;
  const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  const P = nodes.map((_, i) => {
    const a = (i / n) * Math.PI * 2;
    return { x: Math.cos(a) * 260 + (rnd() - 0.5) * 40, y: Math.sin(a) * 260 + (rnd() - 0.5) * 40 };
  });
  const deg = new Array(n).fill(0);
  const E = edges
    .map((e) => [idx.get(e.source), idx.get(e.target)] as [number, number])
    .filter(([a, b]) => a !== undefined && b !== undefined);
  E.forEach(([a, b]) => {
    deg[a]++;
    deg[b]++;
  });

  const REPULSE = 90000;
  const SPRING = 0.015;
  const IDEAL = 170;
  for (let it = 0; it < 500; it++) {
    const fx = new Array(n).fill(0);
    const fy = new Array(n).fill(0);
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        let dx = P[i].x - P[j].x;
        let dy = P[i].y - P[j].y;
        let d2 = dx * dx + dy * dy || 0.01;
        const f = REPULSE / d2;
        const d = Math.sqrt(d2);
        const ux = dx / d;
        const uy = dy / d;
        fx[i] += ux * f;
        fy[i] += uy * f;
        fx[j] -= ux * f;
        fy[j] -= uy * f;
      }
    }
    for (const [a, b] of E) {
      const dx = P[b].x - P[a].x;
      const dy = P[b].y - P[a].y;
      const d = Math.sqrt(dx * dx + dy * dy) || 0.01;
      const f = (d - IDEAL) * SPRING;
      const ux = dx / d;
      const uy = dy / d;
      fx[a] += ux * f;
      fy[a] += uy * f;
      fx[b] -= ux * f;
      fy[b] -= uy * f;
    }
    const damp = 0.85;
    for (let i = 0; i < n; i++) {
      P[i].x += fx[i] * damp * 0.02 - P[i].x * 0.0015;
      P[i].y += fy[i] * damp * 0.02 - P[i].y * 0.0015;
    }
  }
  return nodes.map((nd, i) => ({ slug: nd.slug, x: P[i].x * 1.1, y: P[i].y * 1.1 }));
}

export default function MapGraph({
  data,
  widgets,
}: {
  data: { nodes: GraphNode[]; edges: GraphEdge[] };
  widgets: Record<string, PanelWidget>;
}) {
  const [hovered, setHovered] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const nodeBySlug = useMemo(
    () => new Map(data.nodes.map((n) => [n.slug, n])),
    [data.nodes]
  );
  // React Flow measures the DOM, so render it only after hydration to avoid an
  // SSR/client mismatch (server has no width/height).
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const layout = useMemo(() => computeLayout(data.nodes, data.edges), [data]);
  const posBySlug = useMemo(
    () => new Map(layout.map((l) => [l.slug, l])),
    [layout]
  );

  // Neighbor set for the hovered node (for highlight/dim).
  const neighbors = useMemo(() => {
    if (!hovered) return null;
    const set = new Set<string>([hovered]);
    for (const e of data.edges) {
      if (e.source === hovered) set.add(e.target);
      if (e.target === hovered) set.add(e.source);
    }
    return set;
  }, [hovered, data.edges]);

  // The node array is intentionally independent of `hovered`/`neighbors` so it
  // keeps a stable reference across hovers — React Flow then never re-renders the
  // node under the cursor, which is what caused the hover flicker loop. Dimming
  // and highlighting are done in CSS (injected <style> below) instead.
  const nodes: Node<ConceptData>[] = useMemo(
    () =>
      data.nodes.map((nd) => {
        const p = posBySlug.get(nd.slug)!;
        return {
          id: nd.slug,
          type: "concept",
          position: { x: p.x, y: p.y },
          data: {
            label: nd.title,
            type: nd.type,
            core: nd.core,
          },
        };
      }),
    [data.nodes, posBySlug]
  );

  // CSS that dims non-neighbors and highlights the hovered node + its neighbors,
  // without touching the node array. Slugs are kebab-case, so they're safe inside
  // an attribute selector.
  const dimCss = useMemo(() => {
    const base = ".tm-map .react-flow__node{transition:opacity .15s ease}";
    if (!neighbors) return base;
    const keep = [...neighbors]
      .map((id) => `.tm-map .react-flow__node[data-id="${id}"]`)
      .join(",");
    return `${base}.tm-map .react-flow__node{opacity:.22}${keep}{opacity:1}`;
  }, [neighbors]);

  const edges: Edge[] = useMemo(
    () =>
      data.edges.map((e) => {
        const active = neighbors ? e.source === hovered || e.target === hovered : false;
        return {
          id: e.id,
          source: e.source,
          target: e.target,
          label: active ? e.label : undefined,
          animated: active,
          style: {
            stroke: active ? "rgb(var(--accent))" : "rgb(var(--border))",
            strokeWidth: active ? 2 : 1.25,
            opacity: neighbors && !active ? 0.25 : 1,
          },
          labelStyle: { fill: "rgb(var(--link))", fontSize: 11, fontFamily: "var(--font-inter)" },
          labelBgStyle: { fill: "rgb(var(--surface))" },
        };
      }),
    [data.edges, neighbors, hovered]
  );

  const onNodeClick: NodeMouseHandler = useCallback(
    (_e, node) => setSelected(node.id),
    []
  );
  const onNodeEnter: NodeMouseHandler = useCallback((_e, node) => setHovered(node.id), []);
  const onPaneClick = useCallback(() => {
    setHovered(null);
    setSelected(null);
  }, []);

  const selNode = selected ? nodeBySlug.get(selected) : null;
  const selWidget = selected ? widgets[selected] : undefined;

  // Keyboard: Enter/Space on a focused graph node opens its panel.
  const onKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      const id = (document.activeElement as HTMLElement | null)?.getAttribute("data-id");
      if (id && nodeBySlug.has(id)) {
        e.preventDefault();
        setSelected(id);
      }
    },
    [nodeBySlug]
  );

  if (!mounted) {
    return (
      <div className="flex h-full w-full items-center justify-center text-sm text-muted">
        Loading the map…
      </div>
    );
  }

  return (
    <div className="tm-map relative h-full w-full" onKeyDown={onKeyDown}>
      <style>{dimCss}</style>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodeClick={onNodeClick}
        onNodeMouseEnter={onNodeEnter}
        onNodeMouseLeave={() => setHovered(null)}
        onPaneClick={onPaneClick}
        fitView
        minZoom={0.3}
        maxZoom={2}
        proOptions={{ hideAttribution: true }}
      >
        <Background color="rgb(var(--border))" gap={28} />
        <Controls className="!border-line !bg-card" />
        <MiniMap
          pannable
          zoomable
          maskColor="rgb(var(--bg) / 0.6)"
          style={{ background: "rgb(var(--surface))" }}
          nodeColor={() => "rgb(var(--accent))"}
        />
      </ReactFlow>

      {/* Detail panel: bottom sheet on mobile, right side panel on desktop */}
      {selNode && (
        <div className="absolute inset-x-0 bottom-0 z-10 max-h-[78%] overflow-y-auto border-t border-line bg-card p-4 shadow-xl sm:inset-y-0 sm:left-auto sm:right-0 sm:max-h-none sm:w-[400px] sm:border-l sm:border-t-0">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-wider text-muted">
                {selNode.type}
              </div>
              <h3 className="font-display text-xl font-semibold text-ink">
                {selNode.title}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setSelected(null)}
              aria-label="Close panel"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-line text-muted hover:text-link-hover"
            >
              ✕
            </button>
          </div>

          <div className="mt-4">
            {selWidget?.kind === "fretboard" ? (
              <Fretboard root={selWidget.root} scale={selWidget.scale} />
            ) : selWidget?.kind === "chords" ? (
              <ChordDiagramList chords={selWidget.chords} />
            ) : (
              <p className="text-sm text-muted">No diagram for this concept yet.</p>
            )}
          </div>

          <Link
            href={`/concept/${selNode.slug}`}
            className="mt-4 inline-block text-sm text-link no-underline hover:text-link-hover"
          >
            Open full page →
          </Link>
        </div>
      )}
    </div>
  );
}
