import type { Metadata } from "next";
import fs from "node:fs";
import path from "node:path";
import Link from "next/link";
import {
  Code2,
  Download,
  ExternalLink,
  Info,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { DataSource } from "@/components/data-source";
import { IS_PILOT } from "@/lib/data-mode";
import { CURRENT_MODEL, PANEL_MODEL } from "@/lib/model";
import { pilotRelease } from "@/lib/pilot";

export const metadata: Metadata = {
  title: "Downloads & API",
  description:
    "Pilot aggregate downloads, full-panel profile release, and the CPGMoE Atlas API.",
};

const FIELDS = [
  ["dataset_id", "string", "Stable dataset identifier; demo IDs start with DEMO_.", "No"],
  ["status", "enum", "Pipeline lifecycle state.", "No"],
  ["evidence_tier", "A | B | C | unverified", "Curator-assigned evidence quality tier.", "Yes"],
  ["n_cells", "integer", "Audited cell count; null until audit completion.", "Yes"],
  ["predicted_beta", "number [0,1]", "Predicted methylation beta, never a measured scDNAm value.", "No"],
  ["n_cells_aggregated", "integer", "Number of cells behind a group-level prediction.", "Yes"],
  ["provenance_id", "string", "Links a value to model, checkpoint, input, and audit records.", "No"],
  ["data_mode", "enum", "synthetic_demo | pilot_predicted.", "No"],
];

const PILOT_FILES = [
  {
    name: "groups.csv",
    label: "Tissue × cell-type groups",
    detail: "2,093 rows · tissue, cell type, organ, cells, donors, studies, high-confidence flag",
  },
  {
    name: "cpgs.csv",
    label: "512-CpG heatmap panel",
    detail: "hg38 chr/pos, island relation, gene, promoter, panel variance (Atlas columns)",
  },
  {
    name: "cpg_stats.csv",
    label: "Per-CpG distribution",
    detail: "mean, sd, min, p10, median, p90, max across 2,093 groups",
  },
  {
    name: "heatmap_organ_systems.csv",
    label: "Organ-system matrix",
    detail: "16 organ systems × 512 heatmap CpGs, cell-weighted mean predicted β",
  },
  {
    name: "release.json",
    label: "Release manifest",
    detail: "release id, counts, aggregation, checkpoint sha256, caveat",
  },
  {
    name: "model.json",
    label: "Model card",
    detail: "CPGMoE-SC-V4 and Full-S3 pilot checkpoints, steps, and what each powers",
  },
];

function sizeOf(name: string): string {
  try {
    const bytes = fs.statSync(path.join(process.cwd(), "public", "pilot", name)).size;
    return bytes > 1024 * 1024
      ? `${(bytes / 1024 / 1024).toFixed(1)} MB`
      : `${Math.round(bytes / 1024)} KB`;
  } catch {
    return "—";
  }
}

export default function DownloadsPage() {
  return (
    <div className="shell py-8">
      <div className="flex flex-col gap-3 border-b border-line pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-[28px] font-semibold leading-tight text-ink">
            Downloads &amp; API
          </h1>
          <p className="mt-2 max-w-3xl text-[14px] leading-relaxed text-ink-soft">
            {IS_PILOT
              ? "Aggregated pilot tables are available now. Per-cell and donor-level data stay closed."
              : "Products unlock once audited data and predictions exist. The API contract is available now."}
          </p>
        </div>
        <Badge tone={IS_PILOT ? "primary" : "warm"} dot>
          {IS_PILOT ? "Pilot aggregates downloadable" : "No production predictions available yet"}
        </Badge>
      </div>

      <DataSource scope="panel" className="mt-3" />

      {IS_PILOT ? (
        <section className="mt-5">
          <div className="flex flex-wrap items-end justify-between gap-2 border-b border-line pb-2">
            <p className="micro-label">Available now · {pilotRelease.release_id}</p>
          </div>
          <div className="divide-y divide-line">
            {PILOT_FILES.map((file) => (
              <a
                key={file.name}
                href={`/pilot/${file.name}`}
                download
                className="group grid gap-1 py-3 transition-colors hover:bg-paper-tint sm:grid-cols-[1.1fr_1.7fr_auto_auto] sm:items-center sm:gap-4"
              >
                <span className="text-[13px] font-medium text-ink group-hover:text-primary">
                  {file.label}
                </span>
                <span className="text-[11px] text-ink-soft">{file.detail}</span>
                <span className="mono text-[10px] text-ink-faint">{file.name}</span>
                <span className="flex items-center gap-2 text-[10px] text-ink-faint sm:justify-end">
                  <span className="tabular">{sizeOf(file.name)}</span>
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </a>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border border-line bg-white px-4 py-3">
            <div>
              <p className="text-[12px] font-medium text-ink">
                Full panel · 485,403 CpGs
              </p>
              <p className="mt-0.5 text-[11px] text-ink-soft">
                569 cell types (276 MB) · 207 tissues (96 MB) · 16 organs
                (7.4 MB) · 2,093 tissue × cell types (1.0 GB). uint8, CpG-major;
                offset = panel_index × n_groups.
              </p>
            </div>
            <a
              href="https://github.com/2586892915/cpgmoe-atlas-web/releases/tag/v4-full450k-v1"
              target="_blank"
              rel="noreferrer"
              className="btn btn-secondary shrink-0"
            >
              GitHub release
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </section>
      ) : null}

      <section className="mt-8" aria-labelledby="planned-heading">
        <div className="flex flex-wrap items-end justify-between gap-2 border-b border-line pb-2">
          <div>
            <h2 id="planned-heading" className="text-[18px] font-semibold text-ink">
              Planned products
            </h2>
            <p className="mt-1 text-[11px] text-ink-faint">
              Shipped with the final model release. File names and schemas are fixed here so the
              interface can be reviewed; the files themselves are not downloadable yet.
            </p>
          </div>
          <Badge tone="warm" dot>
            Simulated / planned
          </Badge>
        </div>
        <div className="mt-3 divide-y divide-line border-y border-line">
          {[
            ["cCRE panel matrix", "2.0M ENCODE4 cCREs × 2,093 groups", "uint8, CpG-major, same Range layout as the 450K bins"],
            ["UMR reference dictionary", "14 lineages × 1,680 UMR markers", "For bulk WGBS / array deconvolution"],
            ["Variant effect table", "GWAS Catalog + GTEx / GoDMC / BLUEPRINT meQTL", "Δβ per cell type, ±250 bp profile, motif disruption"],
            ["Spatial sections", "18 sections · normal / tumour / ischaemic", "Per-spot module scores and labels"],
            ["Python client", "pip install cpgmoe-atlas", "Range reader, profile lookup, compare helper"],
          ].map(([name, scale, detail]) => (
            <div key={name} className="grid gap-1 py-3 sm:grid-cols-[1.1fr_1.1fr_1.6fr] sm:items-center sm:gap-4">
              <span className="text-[13px] font-medium text-ink">{name}</span>
              <span className="text-[11px] text-ink-soft">{scale}</span>
              <span className="text-[11px] text-ink-faint">{detail}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-8" aria-labelledby="models-heading">
        <div className="flex flex-wrap items-end justify-between gap-2 border-b border-line pb-2">
          <div>
            <h2 id="models-heading" className="text-[18px] font-semibold text-ink">
              Models behind these releases
            </h2>
            <p className="mt-1 text-[12px] text-ink-faint">
              Two checkpoints are in use; every page states which one produced its numbers.
            </p>
          </div>
          <Link href="/methods#model" className="text-[12px] text-primary hover:underline">
            Model card →
          </Link>
        </div>
        <div className="mt-4 grid gap-px border border-line bg-line sm:grid-cols-2">
          {[CURRENT_MODEL, PANEL_MODEL].map((model) => (
            <div key={model.model_id} className="bg-white px-4 py-4">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-[14px] font-semibold text-ink">{model.display_name}</p>
                <Badge tone={model.model_id === CURRENT_MODEL.model_id ? "primary" : "neutral"} dot>
                  {model.checkpoint_step ? `step ${model.checkpoint_step.toLocaleString("en-US")}` : "pilot"}
                </Badge>
              </div>
              <dl className="mt-3 grid gap-1 text-[11px]">
                <div className="flex justify-between gap-3">
                  <dt className="text-ink-faint">Powers</dt>
                  <dd className="text-right text-ink-soft">{model.powers.join(" · ")}</dd>
                </div>
                {model.rna_panel_genes ? (
                  <div className="flex justify-between gap-3">
                    <dt className="text-ink-faint">RNA panel</dt>
                    <dd className="tabular text-right text-ink-soft">
                      {model.rna_panel_genes.toLocaleString("en-US")} genes
                    </dd>
                  </div>
                ) : null}
                {"experts" in model ? (
                  <div className="flex justify-between gap-3">
                    <dt className="text-ink-faint">Experts / states</dt>
                    <dd className="tabular text-right text-ink-soft">
                      {model.experts} / {model.donor_states.toLocaleString("en-US")}
                    </dd>
                  </div>
                ) : null}
                <div className="flex justify-between gap-3">
                  <dt className="text-ink-faint">Checkpoint</dt>
                  <dd className="mono text-right text-ink-soft">
                    {model.checkpoint_sha256.slice(0, 12)}…
                  </dd>
                </div>
              </dl>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-8" aria-labelledby="api-heading">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="eyebrow">Integration</p>
            <h2 id="api-heading" className="mt-1 text-[22px] font-semibold text-ink">
              {IS_PILOT ? "Pilot API" : "Demo API"}
            </h2>
            <p className="mt-1 max-w-2xl text-[13px] leading-relaxed text-ink-soft">
              {IS_PILOT ? (
                <>
                  Every response includes{" "}
                  <span className="mono">data_mode: &quot;pilot_predicted&quot;</span> and a
                  release id. The API serves aggregates only; it never runs inference.
                </>
              ) : (
                <>
                  Every response includes{" "}
                  <span className="mono">data_mode: &quot;synthetic_demo&quot;</span>. These
                  endpoints validate the contract and do not load a model.
                </>
              )}
            </p>
          </div>
          <a
            href={IS_PILOT ? "/api/v1/pilot/release" : "/api/v1/status"}
            target="_blank"
            rel="noreferrer"
            className="btn btn-secondary"
          >
            {IS_PILOT ? "Open release JSON" : "Open status JSON"}
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <div className="panel overflow-hidden">
            <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
              <p className="flex items-center gap-1.5 text-[12px] font-semibold text-ink">
                <Code2 className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                Read endpoints
              </p>
              <Badge tone="primary" dot>
                {IS_PILOT ? "Pilot release" : "Demo only"}
              </Badge>
            </div>
            <pre className="overflow-x-auto bg-ink px-4 py-3 font-mono text-[11px] leading-relaxed text-paper">
{IS_PILOT
  ? `GET /api/v1/pilot/release
GET /api/v1/pilot/search?q=
GET /api/v1/pilot/cpgs/{cpg_id}
GET /api/v1/pilot/cpgs/{cpg_id}/profiles?level=celltype|tissue_celltype|tissue|organ
GET /api/v1/pilot/groups?q=&tissue=&cell_type=&high_confidence=
GET /api/v1/pilot/groups/{id}
GET /api/v1/pilot/heatmap
POST /api/v1/pilot/compare`
  : `GET /api/v1/status
GET /api/v1/datasets?search=&tissue=&cursor=&limit=
GET /api/v1/datasets/{id}
GET /api/v1/cpgs?query=&assembly=GRCh38
GET /api/v1/groups?dataset_id=&tissue=&cell_type=
GET /api/v1/models
GET /api/v1/schema`}
            </pre>
          </div>
          <div className="panel overflow-hidden">
            <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
              <p className="flex items-center gap-1.5 text-[12px] font-semibold text-ink">
                <Code2 className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                {IS_PILOT ? "Compare endpoint" : "Preview endpoints"}
              </p>
              <Badge tone="warm" dot>
                {IS_PILOT ? "Δβ only" : "Synthetic response"}
              </Badge>
            </div>
            <pre className="overflow-x-auto bg-ink px-4 py-3 font-mono text-[11px] leading-relaxed text-paper">
{IS_PILOT
  ? `POST /api/v1/pilot/compare
{ "group_a": 0, "group_b": 141,
  "cpg_ids": ["cg26173773", "cg16698286"] }

# Response always contains
"data_mode": "pilot_predicted"
"release_id": "v4_full450k_20261210"
"statistical_tests": "unavailable"`
  : `POST /api/v1/preview/predictions
{ "dataset_id": "DEMO_LUNG_ADENO_01",
  "cpg_ids": ["cgDEMO0001"] }

POST /api/v1/preview/compare
{ "group_a": { "dimension": "tissue", "value": "Lung" },
  "group_b": { "dimension": "cell_type", "value": "T cell" },
  "cpg_ids": ["cgDEMO0001"] }

# Response always contains
"data_mode": "synthetic_demo"
"statistical_tests": "unavailable_in_demo"`}
            </pre>
          </div>
        </div>
      </section>

      <section className="mt-8" aria-labelledby="fields-heading">
        <div className="flex items-end justify-between gap-2">
          <div>
            <h2 id="fields-heading" className="text-[18px] font-semibold text-ink">
              Field dictionary
            </h2>
            <p className="mt-1 text-[12px] text-ink-faint">
              Also available at <span className="mono">GET /api/v1/schema</span>.
            </p>
          </div>
          <Badge tone="neutral">Contract v1</Badge>
        </div>
        <div className="mt-3 panel overflow-x-auto">
          <table className="data-table min-w-[800px]">
            <caption className="sr-only">Field dictionary for the atlas API</caption>
            <thead>
              <tr>
                <th scope="col">Field</th>
                <th scope="col">Type</th>
                <th scope="col">Description</th>
                <th scope="col">Nullable</th>
              </tr>
            </thead>
            <tbody>
              {FIELDS.map(([field, type, description, nullable]) => (
                <tr key={field}>
                  <td className="mono text-[11px] font-medium text-ink">{field}</td>
                  <td className="mono text-[10px]">{type}</td>
                  <td className="text-[12px]">{description}</td>
                  <td className="text-[11px]">{nullable}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="mt-4 flex items-start gap-2 border border-line bg-paper-tint px-3 py-2 text-[11px] text-ink-faint">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <p>
          Do not treat a 200 response as evidence that a prediction exists.
          Response bodies carry <span className="mono">checkpoint_loaded: false</span>{" "}
          and <span className="mono">is_synthetic_demo: true</span> for preview calls.
        </p>
      </div>
    </div>
  );
}
