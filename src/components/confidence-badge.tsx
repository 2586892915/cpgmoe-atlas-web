import { CONFIDENCE_LABEL, confidenceFor } from "@/lib/mock-atlas";

const TONE: Record<string, string> = {
  High: "border-primary/30 bg-primary-wash text-primary-dark",
  Medium: "border-line bg-[#F4F8F9] text-ink-soft",
  Exploratory: "border-warm/30 bg-warm-wash text-warm",
};

/**
 * Support-based confidence label. The level comes from cell / donor / study
 * counts plus a stored distance to the training distribution once the final
 * model ships; until then the distance term is a deterministic placeholder,
 * so the badge is labelled as support-driven wherever it is rendered.
 */
export function ConfidenceBadge({
  group,
  className = "",
}: {
  group: {
    group_id?: number;
    group_index?: number;
    n_cells: number;
    n_donors: number;
    n_datasets: number;
  };
  className?: string;
}) {
  const { level } = confidenceFor(group);
  return (
    <span
      className={`inline-flex shrink-0 items-center border px-1.5 py-0.5 text-[9px] leading-none ${TONE[level]} ${className}`}
      style={{ borderRadius: 2 }}
      title={`Support-driven confidence: ${group.n_cells.toLocaleString("en-US")} cells · ${group.n_donors} donors · ${group.n_datasets} studies`}
    >
      {CONFIDENCE_LABEL[level]}
    </span>
  );
}
