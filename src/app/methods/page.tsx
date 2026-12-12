import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { IS_PILOT } from "@/lib/data-mode";
import { CURRENT_MODEL, PANEL_MODEL } from "@/lib/model";
import { pilotRelease } from "@/lib/pilot";

export const metadata: Metadata = {
  title: "Methods & limitations",
  description:
    "Methods, inference semantics, coordinate conventions, and evaluation boundaries for the CPGMoE Atlas prototype.",
};

function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-24 border-t border-line py-6 first:border-t-0 first:pt-0">
      <h2 className="text-[18px] font-semibold text-ink">{title}</h2>
      <div className="mt-2 grid gap-3 text-[13px] leading-relaxed text-ink-soft">
        {children}
      </div>
    </section>
  );
}

export default function MethodsPage() {
  return (
    <div className="shell py-8">
      <div className="max-w-4xl">
        <h1 className="text-[28px] font-semibold leading-tight text-ink">
          Methods &amp; limitations
        </h1>
        <p className="mt-2 text-[14px] leading-relaxed text-ink-soft">
          What this prototype does, what it does not do, and what changes when
          audited data arrives.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Badge tone="primary" dot>{IS_PILOT ? "Pilot release" : "Phase 0"}</Badge>
          <Badge tone="warm" dot>Research use only</Badge>
          <Badge tone="neutral">GRCh38 / hg38</Badge>
        </div>
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[220px_minmax(0,1fr)]">
        <nav aria-label="On this page" className="hidden lg:block">
          <div className="sticky top-24 border-l border-line pl-4">
            <p className="micro-label mb-2">On this page</p>
            <ul className="grid gap-1.5 text-[12px] text-ink-soft">
              {[
                ["data-status", "Data status"],
                ["model", "Model"],
                ["semantics", "Prediction semantics"],
                ["boundaries", "Evaluation boundaries"],
                ["coordinates", "Coordinate convention"],
                ["lifecycle", "Data lifecycle"],
                ["privacy", "Privacy & governance"],
                ["versioning", "Versioning"],
              ].map(([id, label]) => (
                <li key={id}>
                  <a className="hover:text-primary" href={`#${id}`}>
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </nav>

        <div className="max-w-3xl">
          <Section id="data-status" title="Data status">
            {IS_PILOT ? (
              <>
                <p>
                  This deployment serves the CPGMoE-SC-V4 rebuild of the 3M-cell
                  pilot: {pilotRelease.n_cells_in_groups.toLocaleString("en-US")}{" "}
                  cells across {pilotRelease.n_groups.toLocaleString("en-US")}{" "}
                  tissue × cell-type groups, with full-panel predicted β across{" "}
                  {pilotRelease.n_full_profile_cpgs.toLocaleString("en-US")} CpGs.
                </p>
                <dl className="panel divide-y divide-line text-[12px]">
                  {[
                    ["Release", pilotRelease.release_id],
                    ["Aggregation", pilotRelease.aggregation],
                    ["Checkpoint", pilotRelease.checkpoint.sha256],
                    ["Panel", `${pilotRelease.n_full_profile_cpgs.toLocaleString("en-US")} / ${pilotRelease.n_panel_probes.toLocaleString("en-US")} CpGs`],
                    ["Candidate slice", `${pilotRelease.n_profiled_cpgs} high-variance CpGs`],
                    ["Groups", `${pilotRelease.n_groups} (${pilotRelease.n_groups_high_confidence} high-confidence)`],
                  ].map(([label, value]) => (
                    <div key={label} className="grid grid-cols-[130px_1fr] gap-3 px-3 py-2">
                      <dt className="text-ink-faint">{label}</dt>
                      <dd className="mono break-all text-ink-soft">{value}</dd>
                    </div>
                  ))}
                </dl>
                <div className="border border-warm/25 bg-warm-wash px-3 py-2 text-[12px] text-warm">
                  {pilotRelease.caveat}
                </div>
                <p>
                  Per-cell predictions, raw RNA and donor-level rows are not
                  served by this website. Groups with fewer than three donors or
                  two studies are marked exploratory.
                </p>
                <p>
                  Spatial sections use the same CPGMoE-SC-V4 checkpoint: spot-level
                  module scores on five public Visium sections. They are decoded
                  from spatial RNA rather than from the panel above, so they are
                  reported separately.
                </p>
              </>
            ) : (
              <>
            <p>
              The human scRNA audit is in progress. Production cell counts and
              eligibility rates are withheld until the audit produces
              file-level, dataset-level, and deduplicated evidence. A dash on
              the portal means “not established”, not zero.
            </p>
            <div className="border border-warm/25 bg-warm-wash px-3 py-2 text-[12px] text-warm">
              Phase 0 serves only synthetic demonstration records. No human
              scRNA file is read by this website, and no count of 100M+ cells is
              claimed as an atlas achievement.
            </div>
            <p>
              The number of demo datasets on the site is a UI fixture, not a
              report of audited collection size.
            </p>
              </>
            )}
          </Section>

          <Section id="model" title="Model">
            <p>
              Two checkpoints are behind this deployment. Every data page states
              which one produced the numbers you are looking at; the site never
              mixes them inside a single figure.
            </p>

            <div className="grid gap-px border border-line bg-line sm:grid-cols-2">
              {[CURRENT_MODEL, PANEL_MODEL].map((model) => (
                <div key={model.model_id} className="bg-white px-3 py-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-[13px] font-semibold text-ink">{model.display_name}</p>
                    <Badge tone={model.model_id === CURRENT_MODEL.model_id ? "primary" : "neutral"} dot>
                      {model.checkpoint_step ? `step ${model.checkpoint_step.toLocaleString("en-US")}` : "pilot"}
                    </Badge>
                  </div>
                  <p className="mt-1 text-[11px] text-ink-faint">
                    Powers {model.powers.join(", ")}.
                  </p>
                  <dl className="mt-2 grid gap-1 text-[11px]">
                    {"architecture" in model ? (
                      <div>
                        <dt className="text-ink-faint">Architecture</dt>
                        <dd className="text-ink-soft">{model.architecture}</dd>
                      </div>
                    ) : null}
                    {model.rna_panel_genes ? (
                      <div className="flex justify-between gap-3">
                        <dt className="text-ink-faint">RNA panel</dt>
                        <dd className="tabular">{model.rna_panel_genes.toLocaleString("en-US")} genes</dd>
                      </div>
                    ) : null}
                    {"experts" in model ? (
                      <>
                        <div className="flex justify-between gap-3">
                          <dt className="text-ink-faint">Experts</dt>
                          <dd className="tabular">{model.experts}</dd>
                        </div>
                        <div className="flex justify-between gap-3">
                          <dt className="text-ink-faint">Donor states</dt>
                          <dd className="tabular">{model.donor_states.toLocaleString("en-US")}</dd>
                        </div>
                        <div className="flex justify-between gap-3">
                          <dt className="text-ink-faint">CpG background</dt>
                          <dd className="tabular">{model.cpg_background.toLocaleString("en-US")}</dd>
                        </div>
                      </>
                    ) : (
                      <div className="flex justify-between gap-3">
                        <dt className="text-ink-faint">Release</dt>
                        <dd className="mono">{model.release_id}</dd>
                      </div>
                    )}
                    <div className="min-w-0">
                      <dt className="text-ink-faint">Checkpoint sha256</dt>
                      <dd className="mono break-all text-[10px] leading-snug">{model.checkpoint_sha256}</dd>
                    </div>
                  </dl>
                </div>
              ))}
            </div>

            <p>
              <strong className="font-medium text-ink">The CpG atlas is built
              on CPGMoE-SC-V4.</strong> For each of the 2,093 tissue × cell-type
              groups, the 3M pilot cells are averaged in the model&apos;s 512-d
              cell-state space and that group vector is decoded once for all
              485,403 panel CpGs. The aggregation is therefore{" "}
              <span className="mono">mean_v_cell_per_group_then_v4_decode</span>,
              which is not identical to averaging per-cell predictions; the
              release notes say so explicitly. 4,357 panel CpGs lie outside the
              29.4M CpG vocabulary and carry the panel mean.
            </p>
            <p>
              <strong className="font-medium text-ink">Every value is
              predicted.</strong> The site serves pre-computed aggregates; it never
              runs a model, never sees per-cell predictions, and never returns a
              value that was not written by the release pipeline.
            </p>
          </Section>

          <Section id="semantics" title="Prediction semantics">
            <p>
              A value returned by the intended prediction service is a beta-like
              model estimate for a named CpG in a named cell or group. It is not
              a bisulfite-sequencing readout, not a measured single-cell DNA
              methylation value, and not a clinical biomarker.
            </p>
            <p>
              Group values are produced by averaging the 512-d cell embedding
              within a group and then decoding once
              (<span className="mono">mean_v_cell_per_group_then_v4_decode</span>).
              They are not the mean of per-cell predictions. Every group keeps
              its cell, donor and study counts.
            </p>
          </Section>

          <Section id="confidence" title="Confidence and preview surfaces">
            <p>
              Each group carries a support-driven badge. High requires at least 500 cells, 3 donors and 2 studies; Medium requires 100 cells and 2 donors; everything below is Exploratory. The final
              release adds a distance-to-training-distribution term to the same
              badge.
            </p>
            <p>
              Four surfaces in this build are interface previews rather than
              model output: locus-browser cCRE positions and per-CpG curves,
              the WGBS reference track, the variant catalogue, the online tool
              runs, and spatial sections 6–18. They are marked{" "}
              <span className="mono">simulated</span> on the page that shows
              them.
            </p>
          </Section>

          <Section id="boundaries" title="Evaluation boundaries">
            <ul className="grid gap-2">
              <li>
                The prototype does not claim genome-wide superiority or
                validated performance on unseen CpGs.
              </li>
              <li>
                Bulk-to-single-cell domain transfer is a known limitation, not a
                solved property.
              </li>
              <li>
                The panel target space is narrower than the genome; predictions
                outside the panel are out of scope.
              </li>
              <li>
                No p-values, FDR, differential methylation regions, or causal
                claims are generated in demo mode.
              </li>
              <li>
                Production performance must be reported with an explicit
                evaluation protocol and held-out evidence.
              </li>
            </ul>
          </Section>

          <Section id="coordinates" title="Coordinate convention">
            <p>
              Genomic intervals are stored internally as 0-based half-open
              ranges <span className="mono">[start, end)</span> and rendered in
              the interface as 1-based inclusive ranges. All conversions go
              through one utility module to prevent off-by-one drift.
            </p>
            <div className="panel overflow-x-auto">
              <table className="data-table min-w-[520px]">
                <thead>
                  <tr>
                    <th scope="col">Layer</th>
                    <th scope="col">Convention</th>
                    <th scope="col">Example</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Storage / API internals</td>
                    <td>0-based half-open</td>
                    <td className="mono text-[11px]">[7668400, 7668402)</td>
                  </tr>
                  <tr>
                    <td>UI labels</td>
                    <td>1-based inclusive</td>
                    <td className="mono text-[11px]">chr17:7,668,401-7,668,402</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </Section>

          <Section id="lifecycle" title="Data lifecycle">
            <p>
              The portal exposes five explicit stages. A stage is a claim about
              pipeline state, not a quality score.
            </p>
            <ol className="grid gap-2">
              <li><span className="font-medium text-ink">Indexed</span> — file inventory and metadata registered.</li>
              <li><span className="font-medium text-ink">RNA-QC passed</span> — predefined QC thresholds met.</li>
              <li><span className="font-medium text-ink">Encoded</span> — a latent representation exists for eligible cells.</li>
              <li><span className="font-medium text-ink">Predicted</span> — CPGMoE output exists with provenance.</li>
              <li><span className="font-medium text-ink">Excluded</span> — blocked by licence, consent, or eligibility.</li>
            </ol>
          </Section>

          <Section id="privacy" title="Privacy & governance">
            <p>
              No donor identifier, raw expression profile, or restricted source
              file is served by this prototype. Public release of any real data
              requires audit-reviewed licence, provenance, and consent handling.
              The Contact entry in the footer is a placeholder, not a monitored
              address.
            </p>
          </Section>

          <Section id="versioning" title="Versioning">
            <p>
              The API contract is versioned at <span className="mono">/api/v1</span>.
              A real data provider must be introduced explicitly and validated
              against <span className="mono">lib/schemas.ts</span>; flipping a
              synthetic flag is not an acceptable migration path.
            </p>
            <p>
              See the repository documents{" "}
              <span className="mono">docs/API_CONTRACT.md</span>,{" "}
              <span className="mono">docs/DATA_STATE_MODEL.md</span>, and{" "}
              <span className="mono">docs/INTEGRATION_PLAN.md</span> for the full
              contract.
            </p>
          </Section>

          <div className="mt-6 border-t border-line pt-4 text-[12px] text-ink-faint">
            <Link className="link-quiet" href="/about">
              About the atlas and data policies
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
