// Core domain types for TheoryMap. See CLAUDE.md §6 (nodes) and §7 (edges).

export type ConceptType =
  | "scale"
  | "mode"
  | "chord"
  | "concept"
  | "system"
  | "technique"
  | "application";

// The eleven relationship types. There is no RELATED_TO — and there never will be.
export type RelType =
  | "BUILT_FROM"
  | "PARENT_OF"
  | "INSTANCE_OF"
  | "APPEARS_IN"
  | "ORGANIZED_BY"
  | "RELATIVE_TO"
  | "SOUNDS_LIKE"
  | "CONTRASTS_WITH"
  | "SUBSTITUTES_FOR"
  | "APPLIED_IN"
  | "PREREQUISITE_OF";

export interface ConceptNode {
  // Mandatory fields
  slug: string;
  title: string;
  type: ConceptType;
  domain: string;
  tldr: string;
  definition: string;
  whyItMatters: string;
  misconception: string;

  // Conditional fields
  formula?: string;
  spelling?: string;
  soundCharacter?: string;
  guitarApplication?: string;
  songExamples?: string[];
  aliases?: string[];
  core?: boolean;
}

// Edges are stored one direction only; the inverse is derived (see lib/data.ts).
export interface Edge {
  from: string;
  to: string;
  type: RelType;
  explanation: string;
}

// A curated, ordered sequence of existing concept slugs. Guidance for "what to
// learn next", not a course — see lib/data.ts getRoadmaps and CLAUDE.md.
export interface Roadmap {
  slug: string;
  title: string;
  description: string;
  steps: string[];
}
