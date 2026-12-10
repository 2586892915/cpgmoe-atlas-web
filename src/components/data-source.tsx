import Link from "next/link";
import { CURRENT_MODEL, PANEL_MODEL, modelLabel } from "@/lib/model";
import { IS_PILOT } from "@/lib/data-mode";

/**
 * One-line provenance for a data page: which checkpoint produced the numbers a
 * visitor is looking at, plus the "predicted, not measured" qualifier.
 */
export function DataSource({
  scope,
  className = "",
}: {
  scope: "spatial" | "panel";
  className?: string;
}) {
  if (!IS_PILOT) return null;

  const model = scope === "spatial" ? CURRENT_MODEL : PANEL_MODEL;
  const detail =
    scope === "spatial"
      ? "spot-level programs"
      : `release ${PANEL_MODEL.release_id}`;

  return (
    <div
      className={`flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-line pt-2 text-[11px] text-ink-faint ${className}`}
    >
      <span
        className={`h-1.5 w-1.5 ${scope === "spatial" ? "bg-primary" : "bg-dna"}`}
        aria-hidden="true"
      />
      <span className="font-medium text-ink-soft">{modelLabel(model)}</span>
      <span aria-hidden="true">·</span>
      <span>{detail}</span>
      <span aria-hidden="true">·</span>
      <span>predicted β, not measured methylation</span>
      <Link
        href="/methods#model"
        className="ml-auto text-primary hover:underline"
      >
        Source →
      </Link>
    </div>
  );
}
