import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Help & tutorial",
  description:
    "Step-by-step tutorial, three case studies, model card and confidence interpretation for the CPGMoE Atlas.",
};

const CASES = [
  {
    title: "Case 1 · Is the enhancer near my gene blind to 450K?",
    steps: [
      "Search the gene in Atlas & browser, e.g. PTPRN2.",
      "Read the cCRE track: dELS blocks are distal enhancers; the 450K tick bar is grey where the array has no probe.",
      "Click a dELS to see its distance to the gene and whether it is on the 450K panel.",
      "Switch predicted groups to compare the trough depth across cell types.",
    ],
    href: "/genome?q=PTPRN2",
  },
  {
    title: "Case 2 · Which cell type carries a risk variant's effect?",
    steps: [
      "Open Variants and filter by trait, e.g. multiple sclerosis.",
      "Open a variant to see Δβ across cell types; the largest bar is the candidate mediator.",
      "Check the ±250 bp profile to see how local the effect is.",
      "Read the motif drop to see which TF binding site is disrupted.",
    ],
    href: "/variants?q=multiple",
  },
  {
    title: "Case 3 · Run a prediction on my own pseudobulk",
    steps: [
      "Open Online tools → RNA → methylation.",
      "Press Load example to see the expected CSV layout.",
      "Replace it with your matrix (genes in the first column).",
      "Run prediction, inspect the 18-row preview and download the CSV.",
    ],
    href: "/tools",
  },
];

export default function HelpPage() {
  return (
    <div className="shell py-8">
      <div className="flex flex-col gap-3 border-b border-line pb-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-[28px] font-semibold leading-tight text-ink">Help &amp; tutorial</h1>
          <p className="mt-2 max-w-3xl text-[14px] leading-relaxed text-ink-soft">
            How to read the atlas, what each confidence badge means, and which parts of this build are
            real predictions versus interface previews.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <Badge tone="primary" dot>3 case studies</Badge>
          <Badge tone="warm" dot>Read before citing</Badge>
        </div>
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[220px_minmax(0,1fr)]">
        <nav aria-label="On this page" className="hidden lg:block">
          <div className="sticky top-24 border-l border-line pl-4">
            <p className="micro-label mb-2">On this page</p>
            <ul className="grid gap-1.5 text-[12px] text-ink-soft">
              {[
                ["start", "Getting started"],
                ["cases", "Case studies"],
                ["confidence", "Confidence"],
                ["real", "Real vs simulated"],
                ["boundaries", "Boundaries"],
              ].map(([id, label]) => (
                <li key={id}>
                  <a className="hover:text-primary" href={`#${id}`}>{label}</a>
                </li>
              ))}
            </ul>
          </div>
        </nav>

        <div className="max-w-3xl space-y-8">
          <section id="start" className="scroll-mt-24">
            <h2 className="text-[18px] font-semibold text-ink">Getting started</h2>
            <ol className="mt-2 grid gap-2 text-[13px] leading-relaxed text-ink-soft">
              <li>
                <strong className="text-ink">1. Search anything.</strong> The box accepts a gene
                (PTPRN2), a CpG probe (cg26173773), a cCRE (EH38E…), a variant (rs…) or a region
                (chr7:157,539,037-158,587,788).
              </li>
              <li>
                <strong className="text-ink">2. Pick a resolution.</strong> Atlas gives the
                genome-wide view; the locus browser gives gene + cCRE + probe + predicted tracks; the
                CpG panel gives per-probe values for 2,093 groups.
              </li>
              <li>
                <strong className="text-ink">3. Read the badge.</strong> Every group carries support
                counts and a confidence level. High means many cells, many donors, several studies and
                a vector close to the training distribution.
              </li>
            </ol>
            <div className="mt-3 flex flex-wrap gap-2 text-[12px]">
              <Link href="/genome" className="text-primary hover:underline">Open the locus browser →</Link>
              <Link href="/tools" className="text-primary hover:underline">Open online tools →</Link>
            </div>
          </section>

          <section id="cases" className="scroll-mt-24 border-t border-line pt-6">
            <h2 className="text-[18px] font-semibold text-ink">Case studies</h2>
            <div className="mt-3 grid gap-4">
              {CASES.map((c) => (
                <div key={c.title} className="border border-line bg-white">
                  <div className="border-b border-line px-4 py-2.5">
                    <p className="text-[13px] font-semibold text-ink">{c.title}</p>
                  </div>
                  <ol className="grid gap-1.5 px-4 py-3 text-[12px] leading-relaxed text-ink-soft">
                    {c.steps.map((s, i) => (
                      <li key={s} className="flex gap-2">
                        <span className="tabular text-ink-faint">{i + 1}.</span>
                        <span>{s}</span>
                      </li>
                    ))}
                  </ol>
                  <div className="border-t border-line px-4 py-2">
                    <Link href={c.href} className="text-[11px] text-primary hover:underline">Try it →</Link>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section id="confidence" className="scroll-mt-24 border-t border-line pt-6">
            <h2 className="text-[18px] font-semibold text-ink">Confidence</h2>
            <p className="mt-2 text-[13px] leading-relaxed text-ink-soft">
              Each group reports three things: cell support (cells / donors / studies), gene coverage
              (fraction of the 14,813-gene panel detected in that group) and a distance to the training
              distribution. The badge aggregates them.
            </p>
            <div className="mt-3 grid gap-px border border-line bg-line sm:grid-cols-3">
              {[
                ["High", "≥ 500 cells · ≥ 3 donors · ≥ 2 studies", "safe to quote as a group-level prediction"],
                ["Medium", "≥ 100 cells · ≥ 2 donors", "usable, state the support counts"],
                ["Exploratory", "below the Medium gate", "hypothesis generation only"],
              ].map(([name, rule, use]) => (
                <div key={name} className="bg-white px-4 py-3">
                  <p className="text-[12px] font-semibold text-ink">{name}</p>
                  <p className="mt-1 text-[10px] text-ink-faint">{rule}</p>
                  <p className="mt-1 text-[11px] text-ink-soft">{use}</p>
                </div>
              ))}
            </div>
          </section>

          <section id="real" className="scroll-mt-24 border-t border-line pt-6">
            <h2 className="text-[18px] font-semibold text-ink">Real vs simulated</h2>
            <div className="mt-2 overflow-x-auto border border-line">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Surface</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ["485,403-CpG panel values, 2,093 / 569 / 207 / 16 aggregation levels", "Real CPGMoE-SC-V4 output"],
                    ["Confidence distance for real groups", "Derived from group support (the distance term ships with the final model)"],
                    ["Locus browser cCRE positions and gene models", "Schematic preview"],
                    ["Locus browser per-CpG curves and WGBS track", "Deterministic simulated values"],
                    ["Variant catalogue and Δβ waterfall", "Simulated catalogue"],
                    ["Online tools output", "Simulated runs in the browser"],
                    ["Spatial sections 6–18 (mock)", "Simulated spot layouts"],
                  ].map(([a, b]) => (
                    <tr key={a}>
                      <td className="text-[12px] text-ink-soft">{a}</td>
                      <td className="text-[11px] text-ink">{b}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-ink-faint">
              This build keeps the honest boundary of the paper: the CpG atlas is predicted
              methylation, never measured single-cell methylation. Anything labelled simulated is there
              to preview the interface, not to be read as a result.
            </p>
          </section>

          <section id="boundaries" className="scroll-mt-24 border-t border-line pt-6">
            <h2 className="text-[18px] font-semibold text-ink">Boundaries</h2>
            <ul className="mt-2 grid gap-1.5 text-[12px] leading-relaxed text-ink-soft">
              <li>Group means use <span className="mono">mean_v_cell_per_group_then_v4_decode</span>, not the mean of per-cell predictions.</li>
              <li>quantised to uint8, β resolution ≈ 0.004.</li>
              <li>4,357 panel CpGs fall outside the 29.4M vocabulary and carry the panel mean.</li>
              <li>Only 2,093 of 4,525 observed tissue × cell type combinations are published.</li>
              <li>No per-cell predictions, raw RNA or donor-level rows are exposed.</li>
              <li>Compare and the tools return Δβ only; no p-values, FDR or DMR calls.</li>
            </ul>
            <p className="mt-3 text-[12px]">
              <Link href="/methods" className="text-primary hover:underline">Full methods and limitations →</Link>
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
