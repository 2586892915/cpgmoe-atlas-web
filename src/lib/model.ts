import card from "@/data/model.json";

export type ModelCard = typeof card.current;
export type PanelModelCard = typeof card.panel;

export const CURRENT_MODEL: ModelCard = card.current;
export const PANEL_MODEL: PanelModelCard = card.panel;

/** "CPGMoE-SC-V4 · step 35,000" */
export function modelLabel(model: ModelCard | PanelModelCard) {
  return model.checkpoint_step
    ? `${model.display_name} · step ${model.checkpoint_step.toLocaleString("en-US")}`
    : model.display_name;
}

/** Which model produced the numbers on a given page. */
export const PAGE_SOURCE = {
  spatial: {
    model: "current" as const,
    note: "spot-level predicted methylation programs",
  },
  panel: {
    model: "panel" as const,
    note: "tissue and cell-type mean predicted β",
  },
};
