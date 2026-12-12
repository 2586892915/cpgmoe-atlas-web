import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { DataSource } from "@/components/data-source";
import { VARIANTS } from "@/lib/mock-atlas";

export const metadata: Metadata = {
  title: "Non-coding variants",
  description:
    "Predicted methylation effects of GWAS and meQTL variants across human cell types, with motif disruption and ±250 bp profiles.",
};

const SOURCES = ["all", "GTEx", "GoDMC", "BLUEPRINT", "GWAS Catalog"] as const;

export default async function VariantsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; source?: string }>;
}) {
  const { q, source } = await searchParams;
  const query = (q ?? "").trim().toLowerCase();
  const src = (source ?? "all") as (typeof SOURCES)[number];

  const rows = VARIANTS.filter((v) => {
    if (src !== "all" && v.source !== src) return false;
    if (!query) return true;
    return (
      v.rsid.toLowerCase().includes(query) ||
      v.gene.toLowerCase().includes(query) ||
      v.trait.toLowerCase().includes(query) ||
      v.motif.toLowerCase().includes(query)
    );
  }).slice(0, 60);

  return (
    <div className="shell py-8">
      <div className="flex flex-col gap-3 border-b border-line pb-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-[28px] font-semibold leading-tight text-ink">Non-coding variants</h1>
          <p className="mt-2 max-w-3xl text-[14px] leading-relaxed text-ink-soft">
            Predicted methylation change for GWAS and meQTL variants in ten cell types, with the
            disrupted motif and the ±250 bp effect profile.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <Badge tone="warm" dot>Simulated catalogue</Badge>
          <Badge tone="neutral">GWAS · GTEx · GoDMC · BLUEPRINT</Badge>
        </div>
      </div>

      <DataSource scope="panel" className="mt-3" />

      <form action="/variants" className="mt-5 flex flex-wrap gap-2">
        <div className="relative min-w-[220px] flex-1">
          <input
            name="q"
            defaultValue={q ?? ""}
            placeholder="rsID, gene, trait or motif"
            className="h-10 w-full border border-line bg-white px-3 text-[13px] outline-none focus:border-primary"
            aria-label="Search variants"
          />
        </div>
        <select
          name="source"
          defaultValue={src}
          className="h-10 border border-line bg-white px-2 text-[12px] text-ink-soft"
          aria-label="Source"
        >
          {SOURCES.map((s) => (
            <option key={s} value={s}>
              {s === "all" ? "All sources" : s}
            </option>
          ))}
        </select>
        <button type="submit" className="h-10 bg-primary px-4 text-[12px] font-semibold text-white hover:bg-primary-dark" style={{ borderRadius: 3 }}>
          Search
        </button>
      </form>

      <div className="mt-5 flex items-center justify-between border-b border-line pb-2">
        <p className="micro-label">{rows.length} variants shown</p>
        <p className="text-[10px] text-ink-faint">Δβ is predicted, not measured</p>
      </div>

      <div className="divide-y divide-line">
        {rows.map((v) => {
          const top = v.deltas[0];
          return (
            <Link
              key={v.rsid}
              href={`/variants/${v.rsid}`}
              className="group grid gap-1 py-3 transition-colors hover:bg-paper-tint sm:grid-cols-[130px_1fr_1fr_120px_90px] sm:items-center sm:gap-4"
            >
              <span className="mono text-[12px] font-medium text-ink group-hover:text-primary">{v.rsid}</span>
              <span className="min-w-0">
                <span className="block truncate text-[12px] text-ink">{v.trait}</span>
                <span className="text-[10px] text-ink-faint">
                  {v.gene} · {v.motif} motif
                </span>
              </span>
              <span className="text-[11px] text-ink-soft">
                largest effect in <span className="font-medium">{top.cell}</span>{" "}
                <span className={top.delta < 0 ? "text-[#2166ac]" : "text-[#b2182b]"}>
                  {top.delta > 0 ? "+" : ""}
                  {top.delta.toFixed(3)}
                </span>
              </span>
              <span className="text-[10px] text-ink-faint">{v.source}</span>
              <span className="mono text-[10px] text-ink-faint">p {v.pvalue}</span>
            </Link>
          );
        })}
        {rows.length === 0 ? (
          <p className="py-8 text-center text-[13px] text-ink-soft">No variant matches this query.</p>
        ) : null}
      </div>

      <p className="mt-4 text-[11px] leading-relaxed text-ink-faint">
        This catalogue is a simulated layout preview assembled for the NAR submission. Variant
        identifiers, p-values and effect sizes are generated deterministically and are not a
        published association set.
      </p>
    </div>
  );
}
