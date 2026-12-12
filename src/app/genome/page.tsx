import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { DataSource } from "@/components/data-source";
import { LocusBrowser } from "@/components/genome/locus-browser";
import { ccreForQuery, geneForQuery, parseRegion, type GeneLocus } from "@/lib/mock-atlas";

export const metadata: Metadata = {
  title: "Atlas & browser",
  description:
    "Pan-tissue methylation atlas with a multi-track locus browser: gene model, ENCODE cCREs, 450K probe coverage, WGBS anchor and predicted per-CpG tracks.",
};

const EXAMPLES = ["TP53", "PTPRN2", "SOX10", "HNF4A", "chr7:157,539,037-158,587,788"];

function resolve(raw: string): { locus: GeneLocus; label: string } | null {
  const gene = geneForQuery(raw);
  if (gene) return { locus: gene, label: gene.symbol };
  const ccre = ccreForQuery(raw);
  if (ccre) {
    const g = geneForQuery(ccre.gene);
    if (g) return { locus: g, label: `${ccre.id} · ${g.symbol}` };
  }
  const region = parseRegion(raw);
  if (region) {
    const g = geneForQuery("TP53");
    if (g) return { locus: { ...g, chr: region.chr, start: region.start, end: region.end }, label: raw };
  }
  return null;
}

export default async function GenomePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const raw = (q ?? "TP53").trim();
  const resolved = resolve(raw) ?? resolve("TP53")!;

  return (
    <div className="shell py-8">
      <div className="flex flex-col gap-3 border-b border-line pb-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-[28px] font-semibold leading-tight text-ink">Atlas &amp; browser</h1>
          <p className="mt-2 max-w-3xl text-[14px] leading-relaxed text-ink-soft">
            One locus, four layers: gene model, ENCODE cCREs, 450K probe coverage and predicted
            methylation — plus the pan-tissue heatmap and the per-CpG panel.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <Badge tone="primary" dot>
            29.4M CpGs indexed
          </Badge>
          <Badge tone="neutral">450K + cCRE</Badge>
        </div>
      </div>

      <DataSource scope="panel" className="mt-3" />

      <form action="/genome" className="mt-5 flex flex-col gap-2 sm:flex-row">
        <div className="relative min-w-0 flex-1">
          <input
            name="q"
            defaultValue={raw}
            placeholder="Gene, cCRE (EH38E…), variant (rs…) or chr:start-end"
            className="h-11 w-full border border-line bg-white px-3 text-[13px] text-ink outline-none focus:border-primary"
            aria-label="Locus query"
          />
        </div>
        <button
          type="submit"
          className="h-11 shrink-0 bg-primary px-5 text-[12px] font-semibold text-white transition-colors hover:bg-primary-dark"
          style={{ borderRadius: 3 }}
        >
          Open locus
        </button>
      </form>

      <div className="mt-2 flex flex-wrap items-center gap-2 text-[10px] text-ink-faint">
        <span>Try</span>
        {EXAMPLES.map((example) => (
          <Link
            key={example}
            href={`/genome?q=${encodeURIComponent(example)}`}
            className="mono border border-line px-1.5 py-0.5 text-ink-soft hover:border-primary/50 hover:text-primary"
          >
            {example}
          </Link>
        ))}
      </div>

      <LocusBrowser locus={resolved.locus} initialQuery={resolved.label} />

      <section className="mt-8 grid gap-px border border-line bg-line sm:grid-cols-4">
        {[
          ["/atlas", "Pan-tissue heatmap", "16 organ systems × 485,403 CpGs, chromosome ring"],
          ["/browser", "CpG panel", "Search all 485,403 panel CpGs, four aggregation levels"],
          ["/tissues", "Tissues", "205 tissues → cell-type composition"],
          ["/compare", "Compare", "Two groups, Δβ across high-variance CpGs"],
        ].map(([href, title, detail]) => (
          <Link key={href} href={href} className="group bg-white px-4 py-4 transition-colors hover:bg-[#F7FAFE]">
            <p className="text-[13px] font-medium text-ink group-hover:text-primary">{title}</p>
            <p className="mt-1 text-[11px] leading-relaxed text-ink-soft">{detail}</p>
          </Link>
        ))}
      </section>
    </div>
  );
}
