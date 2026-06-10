import type { RelType } from "./types";

// Display labels for each relationship type. Because edges are stored one
// direction only, every type carries both a `forward` label (shown on the
// source, edge.from) and the derived `inverse` label (shown on the target,
// edge.to). Symmetric relationships read the same both ways.
export interface RelConfig {
  forward: string;
  inverse: string;
  symmetric?: boolean;
}

export const REL_CONFIG: Record<RelType, RelConfig> = {
  BUILT_FROM: { forward: "Built from", inverse: "Building block of" },
  PARENT_OF: { forward: "Parent of", inverse: "Child of" },
  INSTANCE_OF: { forward: "Instance of", inverse: "Has instance" },
  APPEARS_IN: { forward: "Appears in", inverse: "Contains" },
  ORGANIZED_BY: { forward: "Organized by", inverse: "Organizes" },
  RELATIVE_TO: { forward: "Relative to", inverse: "Relative to", symmetric: true },
  SOUNDS_LIKE: { forward: "Sounds like", inverse: "Sounds like", symmetric: true },
  CONTRASTS_WITH: { forward: "Contrasts with", inverse: "Contrasts with", symmetric: true },
  SUBSTITUTES_FOR: { forward: "Substitutes for", inverse: "Can be replaced by" },
  APPLIED_IN: { forward: "Applied in", inverse: "Applies" },
  PREREQUISITE_OF: { forward: "Prerequisite of", inverse: "Requires" },
};

export type RelDirection = "forward" | "inverse";

export function edgePhrase(type: RelType, direction: RelDirection): string {
  return REL_CONFIG[type][direction];
}
