import type { Metadata } from "next";
import { DataSource } from "@/components/data-source";
import { SpatialViewer, type SpatialDataset } from "@/components/spatial/spatial-viewer";
import { Badge } from "@/components/ui/badge";
import catalog from "@/data/spatial/catalog.json";

export const metadata: Metadata = {
  title: "Spatial methylation",
  description:
    "Predicted methylation programs across human spatial transcriptomics sections, with normal, tumour and ischaemic tissue and Visium / FFPE / HD platforms.",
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
            Predicted methylation programs on tissue sections. Each point is a spatial barcode;
            colour is a predicted module score, not measured methylation. Five sections carry real
            CPGMoE output; the remaining sections are simulated layouts showing the planned
            normal / tumour / ischaemic coverage.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <Badge tone="primary" dot>
            {sections.length + 13} sections
          </Badge>
          <Badge tone="warm">13 simulated</Badge>
        </div>
      </div>

      <DataSource scope="spatial" className="mt-3" />

      <SpatialViewer catalog={sections} />

      <p className="mt-4 text-[11px] leading-relaxed text-ink-faint">
        Simulated sections are deterministic browser-side layouts: spot positions, labels and
        scores are generated for interface preview and are not model output. The five real
        sections (DLPFC 151673, breast FFPE, GBM, heart control, heart ischaemic) use the stored
        per-spot predictions.
      </p>
    </div>
  );
}
