import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { CURRENT_MODEL, PANEL_MODEL } from "@/lib/model";
import { pilotRelease } from "@/lib/pilot";

export const metadata: Metadata = {
  title: "Documentation",
  description:
    "Getting started, case studies, model card, aggregation semantics, API and limitations for the CPGMoE Atlas.",
};

const SECTIONS = [
  ["start", "Getting started"],
  ["cases", "Case studies"],
  ["content", "What is in the atlas"],
  ["model", "Model & aggregation"],
  ["api", "API & file format"],
  ["boundaries", "Limitations"],
  ["about", "Data policy & citation"],
] as const;

export default function DocsPage() {
  const release = pilotRelease;
  return (
    <div className="shell py-8">
      <div className="flex flex-col gap-3 border-b border-line pb-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-[28px] font-semibold leading-tight text-ink">Documentation</h1>
          <p className="mt-2 max-w-3xl text-[14px] leading-relaxed text-ink-soft">
            How to read the atlas, what the numbers mean, and what the release does not cover.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <Badge tone="primary" dot>
            {release.release_id}
          </Badge>
          <Badge tone="neutral">{CURRENT_MODEL.display_name}</Badge>
        </div>
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[200px_minmax(0,1fr)]">
        <nav aria-label="On this page" className="hidden lg:block">
          <div className="sticky top-24 border-l border-line pl-4">
            <p className="micro-label mb-2">On this page</p>
            <ul className="grid gap-1.5 text-[12px] text-ink-soft">
              {SECTIONS.map(([id, label]) => (
                <li key={id}>
                  <a className="hover:text-primary" href={`#${id}`}>
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </nav>

        <div className="min-w-0 max-w-3xl space-y-10">
          <section id="start" className="scroll-mt-24">
            <h2 className="text-[19px] font-semibold text-ink">Getting started</h2>
            <ol className="mt-3 grid gap-2 text-[13px] leading-relaxed text-ink-soft">
              <li>
                <strong className="text-ink">1. Search.</strong> Enter a gene symbol, a CpG probe
                (cg…), or a GRCh38 interval. Results come from the 485,403-probe panel.
              </li>
              <li>
                <strong className="text-ink">2. Read the profile.</strong> A CpG page shows the
                predicted β for four levels: 16 organs, 207 tissues, 569 cell types and 2,093
                tissue × cell-type groups.
              </li>
              <li>
                <strong className="text-ink">3. Compare.</strong> The{" "}
                <Link href="/tools" className="text-primary hover:underline">Tools</Link> page ranks
                every panel CpG by |Δβ| between two organ systems.
              </li>
              <li>
                <strong className="text-ink">4. Cite the release.</strong> Use the release id and
                checkpoint hash from the model card below.
              </li>
            </ol>
          </section>

          <section id="cases" className="scroll-mt-24 border-t border-line pt-7">
            <h2 className="text-[19px] font-semibold text-ink">Case studies</h2>
            <div className="mt-3 grid gap-4">
              <div className="border border-line bg-white">
                <div className="border-b border-line px-4 py-2.5">
                  <p className="text-[13px] font-semibold text-ink">
                    Case 1 · Is a gene&apos;s promoter CpG used in every cell type?
                  </p>
                </div>
                <ol className="grid gap-1.5 px-4 py-3 text-[12px] leading-relaxed text-ink-soft">
                  <li>Search <span className="mono">PTPRN2</span> in Explore → Gene &amp; Locus.</li>
                  <li>Open a probe and switch between the Cell types and Tissue × cell type tabs.</li>
                  <li>Values far from the panel mean mark cell types where the promoter is predicted to differ most.</li>
                  <li>Use the histogram to see how unusual the value is across all 2,093 groups.</li>
                </ol>
                <div className="border-t border-line px-4 py-2">
                  <Link href="/explore?tab=gene&q=PTPRN2" className="text-[11px] text-primary hover:underline">
                    Open this example →
                  </Link>
                </div>
              </div>

              <div className="border border-line bg-white">
                <div className="border-b border-line px-4 py-2.5">
                  <p className="text-[13px] font-semibold text-ink">
                    Case 2 · Which CpGs separate blood from brain?
                  </p>
                </div>
                <ol className="grid gap-1.5 px-4 py-3 text-[12px] leading-relaxed text-ink-soft">
                  <li>Open Tools → Differential methylation.</li>
                  <li>Set Group A to blood circulation and Group B to central nervous system.</li>
                  <li>The table lists the 40 CpGs with the largest |Δβ| out of all 485,403.</li>
                  <li>Follow any CpG into the atlas to see which cell type drives the difference.</li>
                </ol>
                <div className="border-t border-line px-4 py-2">
                  <Link href="/tools?a=0&b=3" className="text-[11px] text-primary hover:underline">
                    Open this comparison →
                  </Link>
                </div>
              </div>
            </div>
          </section>

          <section id="content" className="scroll-mt-24 border-t border-line pt-7">
            <h2 className="text-[19px] font-semibold text-ink">What is in the atlas</h2>
            <div className="mt-3 overflow-x-auto border border-line">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Count</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ["Panel CpGs (450K, GRCh38)", release.n_full_profile_cpgs.toLocaleString("en-US")],
                    ["Tissue × cell-type groups", release.n_groups.toLocaleString("en-US")],
                    ["Cell-type profiles", "569"],
                    ["Distinct cell-type labels", `${release.n_cell_types}`],
                    ["Tissues", `${release.n_tissues}`],
                    ["Organ systems", `${release.n_organ_systems}`],
                    ["Cells aggregated", release.n_cells_in_groups.toLocaleString("en-US")],
                    ["Spatial sections", "5 · 23,379 spots"],
                  ].map(([label, value]) => (
                    <tr key={label}>
                      <td className="text-[12px] text-ink-soft">{label}</td>
                      <td className="tabular text-[12px] text-ink">{value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-ink-faint">
              The atlas covers the 450K panel only. Genome-wide single-CpG tracks, cCRE annotation
              and variant effects are not part of this release.
            </p>
          </section>

          <section id="model" className="scroll-mt-24 border-t border-line pt-7">
            <h2 className="text-[19px] font-semibold text-ink">Model &amp; aggregation</h2>
            <div className="mt-3 grid gap-px border border-line bg-line sm:grid-cols-2">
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

            <div className="mt-4 grid gap-3 text-[12px] leading-relaxed text-ink-soft">
              <p>
                <strong className="text-ink">Aggregation.</strong> Cells are averaged in the 512-d
                embedding space within a group, then decoded once:{" "}
                <span className="mono">mean_v_cell_per_group_then_v4_decode</span>. This is not the
                mean of per-cell predictions.
              </p>
              <p>
                <strong className="text-ink">Quantisation.</strong> Stored as uint8, β × 255, so the
                resolution is about 0.004. 4,357 panel CpGs (0.9%) fall outside the 29.4M CpG
                vocabulary and carry the panel mean.
              </p>
              <p>
                <strong className="text-ink">What a value is.</strong> A beta-like model estimate
                for a named CpG and group. It is not a bisulfite readout and not a clinical
                biomarker.
              </p>
            </div>
          </section>

          <section id="api" className="scroll-mt-24 border-t border-line pt-7">
            <h2 className="text-[19px] font-semibold text-ink">API &amp; file format</h2>
            <p className="mt-2 text-[12px] leading-relaxed text-ink-soft">
              Every response carries <span className="mono">data_mode: &quot;pilot_predicted&quot;</span>{" "}
              and the release id. Endpoints under{" "}
              <span className="mono">/api/v1/pilot/*</span> serve aggregates; inference never runs on
              the server.
            </p>
            <pre className="mt-3 overflow-x-auto bg-ink px-4 py-3 font-mono text-[11px] leading-relaxed text-paper">
{`GET /api/v1/pilot/release
GET /api/v1/pilot/search?q=
GET /api/v1/pilot/cpgs/{id}
GET /api/v1/pilot/cpgs/{id}/profiles?level=organ|tissue|celltype|tissue_celltype
GET /api/v1/pilot/groups?q=&tissue=&cell_type=
GET /api/v1/pilot/groups/{id}
GET /api/v1/pilot/heatmap
GET /api/v1/pilot/atlas?mode=overview|chr=chr1|q=
POST /api/v1/pilot/compare`}
            </pre>
            <p className="mt-3 text-[12px] leading-relaxed text-ink-soft">
              Full matrices are uint8 and CpG-major: the record for CpG <span className="mono">i</span>{" "}
              starts at byte <span className="mono">i × n_groups</span>, so one HTTP Range request
              returns one CpG across all groups.
            </p>
          </section>

          <section id="boundaries" className="scroll-mt-24 border-t border-line pt-7">
            <h2 className="text-[19px] font-semibold text-ink">Limitations</h2>
            <ul className="mt-3 grid gap-1.5 text-[12px] leading-relaxed text-ink-soft">
              <li>All values are predicted, not measured single-cell methylation.</li>
              <li>Group means use the embedding-mean-then-decode scheme described above.</li>
              <li>0.9% of panel CpGs carry the panel mean because they are outside the model vocabulary.</li>
              <li>Only 2,093 of 4,525 observed tissue × cell-type combinations are published.</li>
              <li>No per-cell predictions, raw RNA or donor-level rows are exposed.</li>
              <li>No p-values, FDR or DMR calls: comparisons return Δβ only.</li>
              <li>Spatial scores are predicted module scores, not measured spatial methylation.</li>
              <li>Genome-wide single-CpG tracks, cCREs and variant effects are not released yet.</li>
            </ul>
          </section>

          <section id="about" className="scroll-mt-24 border-t border-line pt-7">
            <h2 className="text-[19px] font-semibold text-ink">Data policy &amp; citation</h2>
            <div className="mt-3 grid gap-3 text-[12px] leading-relaxed text-ink-soft">
              <p>
                Aggregated predictions are released for research use. Cell-level predictions, raw
                expression matrices and donor identifiers are not redistributed. Source studies are
                attributed in the per-group metadata.
              </p>
              <p>
                Cite the atlas as: <em>CPGMoE Atlas</em>, release{" "}
                <span className="mono">{release.release_id}</span>, model{" "}
                <span className="mono">{CURRENT_MODEL.display_name}</span>, checkpoint{" "}
                <span className="mono">{CURRENT_MODEL.checkpoint_sha256.slice(0, 12)}…</span>. A
                manuscript citation will replace this entry once the paper is accepted.
              </p>
              <p>
                Questions, corrections and data requests: open an issue on{" "}
                <a
                  href="https://github.com/2586892915/cpgmoe-atlas-web/issues"
                  className="text-primary hover:underline"
                  target="_blank"
                  rel="noreferrer"
                >
                  GitHub
                </a>
                .
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
