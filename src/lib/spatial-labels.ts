/** Public, biology-facing names for stored spatial score keys. */
export const SCORE_LABELS: Record<string, string> = {
  WM_score: "White matter program",
  L2_3_score: "L2/3 program",
  L5_6_score: "L5/6 program",
  net_score: "Predicted module score",
  module_score: "Enhancer module score",
  T2_net_score: "T2 reversion module",
  T2_score: "T2 program",
  random_blind_dels_score: "Distal-enhancer background",
  E2_probability: "Enhancer module Δβ",
};

/** Internal control tracks are hidden from the public score selector. */
export const HIDDEN_SCORES = new Set([
  "random_blind_dels_score",
  "E2_probability",
  "control_score",
]);

/** Pathology annotations are numbered; drop the internal "Expert" prefix. */
export function prettyTopLabel(label: string): string {
  return label.replace(/^Expert\s+/i, "Region ").trim();
}
