// Decorative hero graph in the mockup-2 style: curved edges, dot + label nodes,
// a highlighted center node. Static SVG (no JS) — the real interactive graph is
// at /map. Uses design tokens only; labelled for assistive tech.

const NODES: {
  x: number;
  y: number;
  label: string;
  token: string; // CSS variable name, e.g. "--accent"
  r?: number;
  center?: boolean;
}[] = [
  { x: 92, y: 88, label: "Major Scale", token: "--accent", r: 7 },
  { x: 348, y: 80, label: "Mixolydian", token: "--link", r: 6 },
  { x: 110, y: 250, label: "Interval", token: "--muted", r: 6 },
  { x: 338, y: 248, label: "Major Triad", token: "--root", r: 7 },
  { x: 220, y: 160, label: "Dorian", token: "--accent", r: 10, center: true },
];

const EDGES: { d: string; hot?: boolean }[] = [
  { d: "M220,160 C170,120 120,110 92,88", hot: true },
  { d: "M220,160 C250,110 300,96 348,80", hot: true },
  { d: "M220,160 C180,210 150,236 110,250" },
  { d: "M220,160 C270,210 300,236 338,248", hot: true },
  { d: "M92,88 C150,70 260,60 348,80" },
  { d: "M110,250 C190,280 280,280 338,248" },
  { d: "M348,80 C390,150 380,210 338,248" },
];

export default function HeroGraph() {
  return (
    <svg
      viewBox="0 0 440 320"
      className="h-auto w-full"
      role="img"
      aria-label="A graph of guitar-theory concepts — Dorian at the centre, connected to the major scale, Mixolydian, the major triad, and intervals."
    >
      {EDGES.map((e, i) => (
        <path
          key={i}
          d={e.d}
          fill="none"
          stroke={e.hot ? "rgb(var(--accent))" : "rgb(var(--border))"}
          strokeWidth={e.hot ? 2.2 : 1.4}
        />
      ))}
      {NODES.map((n) => (
        <g key={n.label}>
          <circle
            cx={n.x}
            cy={n.y}
            r={n.r ?? 6}
            fill={`rgb(var(${n.token}))`}
            stroke={n.center ? "rgb(var(--link))" : "none"}
            strokeWidth={n.center ? 2 : 0}
          />
          <text
            x={n.x}
            y={n.y - (n.r ?? 6) - 7}
            textAnchor="middle"
            fill="rgb(var(--ink))"
            style={{
              fontSize: n.center ? 12 : 11,
              fontWeight: 600,
              fontFamily: "var(--font-inter, sans-serif)",
            }}
          >
            {n.label}
          </text>
        </g>
      ))}
    </svg>
  );
}
