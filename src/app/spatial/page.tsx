import type { Metadata } from "next";
import { DataSource } from "@/components/data-source";
import { SpatialViewer, type SpatialDataset } from "@/components/spatial/spatial-viewer";
import { Badge } from "@/components/ui/badge";
import catalog from "@/data/spatial/catalog.json";

export const metadata: Metadata = {
  title: "Spatial methylation",
  description:
    "CPGMoE-SC-V4 predicted methylation programs across human spatial transcriptomics sections.",
};

export default function SpatialPage() {
  const sections = catalog as unknown as SpatialDataset[];
  return (
    <div className="shell py-8">
      <div className="flex flex-col gap-3 border-b border-line pb-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-[28px] font-semibold leading-tight text-ink">
            Spatial methylation
          </h1>
          <p className="mt-2 max-w-3xl text-[14px] leading-relaxed text-ink-soft">
            Predicted methylation programs across tissue sections, from
            CPGMoE-SC-V4. Each point is a spatial barcode; color is a predicted
            methylation module score, not measured methylation.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <Badge tone="primary" dot>
            {sections.length} sections
          </Badge>
          <Badge tone="neutral">V4 predicted</Badge>
        </div>
      </div>

      <DataSource scope="spatial" className="mt-3" />

      <SpatialViewer catalog={sections} />
    </div>
  );
}
