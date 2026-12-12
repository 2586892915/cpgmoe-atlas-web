import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DataSource } from "@/components/data-source";
import { Badge } from "@/components/ui/badge";
import { fullGroups, fullMeta } from "@/lib/full-profiles";
import { organDiff } from "@/lib/organ-diff";
import { humanize } from "@/lib/format";

export const metadata: Metadata = {
  title: "Tools",
  description:
    "Compare two organ systems across the full 485,403-CpG panel using CPGMoE-SC-V4 predictions.",
};

const COMING = [
  ["Transcriptome → methylation", "Upload a pseudobulk matrix and decode panel CpGs", "V5"],
  ["Bulk WGBS deconvolution", "Estimate cell-type composition from a methylation track", "V5"],
  ["Non-coding variant effects", "GWAS and meQTL Δβ with motif disruption", "V5"],
] as const;

export default async function ToolsPage({
  searchParams,
}: {
  searchParams: Promise<{ a?: string; b?: string }>;
}) {
  const params = await searchParams;
  const organs = fullGroups("organ");
  const nCpgs = fullMeta("organ").n_cpgs;
  const a = Number(params.a ?? 0);
  const b = Number(params.b ?? 3);
  const valid =
    Number.isInteger(a) && Number.isInteger(b) && a >= 0 && b >= 0 && a < organs.length && b < organs.length && a !== b;
  const result = valid ? await organDiff(a, b, 40) : null;

  return (
    <div className="shell py-8">
      <div className="flex flex-col gap-3 border-b border-line pb-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-[28px] font-semibold leading-tight text-ink">Tools</h1>
          <p className="mt-2 max-w-3xl text-[14px] leading-relaxed text-ink-soft">
            Full-panel differential methylation between two organ systems. This runs on the
            stored predictions instead of a sampled CpG subset.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <Badge tone="primary" dot>
            {nCpgs.toLocaleString("en-US")} CpGs scanned
          </Badge>
        </div>
      </div>

      <DataSource scope="panel" className="mt-3" />

      <section className="mt-5 border border-line bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-2.5">
          <p className="text-[13px] font-semibold text-ink">Differential methylation</p>
          <span className="text-[10px] text-ink-faint">two organ systems · full panel</span>
        </div>
        <form action="/tools" method="get" className="flex flex-wrap items-end gap-3 px-4 py-4">
          <label className="grid gap-1 text-[10px] text-ink-faint">
            Group A
            <select
              name="a"
              defaultValue={String(a)}
              className="h-9 min-w-[220px] border border-line bg-white px-2 text-[12px] text-ink"
            >
              {organs.map((organ) => (
                <option key={organ.group_index} value={organ.group_index}>
                  {humanize(organ.group_label)}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1 text-[10px] text-ink-faint">
            Group B
            <select
              name="b"
              defaultValue={String(b)}
              className="h-9 min-w-[220px] border border-line bg-white px-2 text-[12px] text-ink"
            >
              {organs.map((organ) => (
                <option key={organ.group_index} value={organ.group_index}>
                  {humanize(organ.group_label)}
                </option>
              ))}
            </select>
          </label>
          <button
            type="submit"
            className="h-9 bg-primary px-4 text-[12px] font-semibold text-white hover:bg-primary-dark"
            style={{ borderRadius: 3 }}
          >
            Compare
          </button>
        </form>

        {result ? (
          <div className="border-t border-line">
            <div className="grid gap-px border-b border-line bg-line sm:grid-cols-4">
              {[
                ["Mean |Δβ|", result.mean_abs_delta.toFixed(4)],
                ["|Δβ| ≥ 0.2", result.n_above_0_2.toLocaleString("en-US")],
                ["|Δβ| ≥ 0.3", result.n_above_0_3.toLocaleString("en-US")],
                ["Pearson r", result.pearson_r.toFixed(3)],
              ].map(([label, value]) => (
                <div key={label} className="bg-white px-4 py-3">
                  <p className="text-[9px] uppercase text-ink-faint">{label}</p>
                  <p className="tabular mt-1 text-[17px] font-medium leading-none text-ink">
                    {value}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-baseline justify-between gap-2 px-4 py-3">
              <p className="text-[12px] text-ink">
                <span className="font-semibold">{result.a.label}</span> vs{" "}
                <span className="font-semibold">{result.b.label}</span>
              </p>
              <p className="text-[10px] text-ink-faint">Δβ = A − B · predicted values</p>
            </div>

            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>CpG</th>
                    <th>Locus / gene</th>
                    <th>A</th>
                    <th>B</th>
                    <th>Δβ</th>
                  </tr>
                </thead>
                <tbody>
                  {result.top.map((row) => (
                    <tr key={row.cpg_id}>
                      <td className="mono">
                        <Link
                          href={`/explore?tab=gene&q=${row.cpg_id}&cpg=${row.cpg_id}`}
                          className="hover:text-primary"
                        >
                          {row.cpg_id}
                        </Link>
                      </td>
                      <td className="text-ink-soft">
                        {row.chr}:{row.pos?.toLocaleString("en-US")}
                        {row.genes ? ` · ${row.genes.split(";")[0]}` : ""}
                      </td>
                      <td className="tabular">{row.a.toFixed(3)}</td>
                      <td className="tabular">{row.b.toFixed(3)}</td>
                      <td className={`tabular ${row.delta >= 0 ? "text-[#b2182b]" : "text-[#2166ac]"}`}>
                        {row.delta > 0 ? "+" : ""}
                        {row.delta.toFixed(3)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <p className="border-t border-line px-4 py-4 text-[12px] text-warm">
            Choose two different organ systems.
          </p>
        )}
      </section>

      <section className="mt-8">
        <div className="flex items-baseline justify-between border-b border-line pb-2">
          <p className="micro-label">Ships with the final model</p>
          <span className="text-[10px] text-ink-faint">not available in this release</span>
        </div>
        <div className="divide-y divide-line border-b border-line">
          {COMING.map(([title, detail, when]) => (
            <div key={title} className="grid gap-1 py-3 sm:grid-cols-[1.1fr_1.6fr_auto] sm:items-center sm:gap-4">
              <span className="text-[13px] font-medium text-ink">{title}</span>
              <span className="text-[11px] text-ink-soft">{detail}</span>
              <span className="text-[10px] text-ink-faint">{when}</span>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[11px] leading-relaxed text-ink-faint">
          These need the V5 checkpoint, a served encoder and a reference dictionary. They are listed
          so the scope is explicit; no simulated output is shown.
        </p>
      </section>

      <p className="mt-6 text-[11px] leading-relaxed text-ink-faint">
        Need per-group values instead?{" "}
        <Link href="/explore?tab=tissues" className="text-primary hover:underline">
          Browse the catalogue
        </Link>{" "}
        or{" "}
        <Link href="/explore?tab=gene" className="text-primary hover:underline">
          query a CpG
        </Link>
        <ArrowRight className="ml-1 inline h-3 w-3" aria-hidden="true" />
      </p>
    </div>
  );
}
