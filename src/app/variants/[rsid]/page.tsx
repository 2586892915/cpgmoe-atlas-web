import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { DataSource } from "@/components/data-source";
import { VARIANT_BY_ID, VARIANTS } from "@/lib/mock-atlas";

export const metadata: Metadata = { title: "Variant detail" };

export function generateStaticParams() {
  return VARIANTS.slice(0, 40).map((v) => ({ rsid: v.rsid }));
}

function profile(pos: number, delta: number) {
  const pts: { d: number; ref: number; alt: number }[] = [];
  for (let d = -250; d <= 250; d += 5) {
    const base = 0.52 + 0.05 * Math.sin((d / 70) * Math.PI * 2) + 0.02 * Math.sin(d / 13);
    const effect = delta * Math.exp(-((d / 55) ** 2));
    pts.push({ d, ref: Math.max(0.02, Math.min(0.98, base)), alt: Math.max(0.02, Math.min(0.98, base + effect)) });
  }
  return pts;
}

const MOTIF_SEQ: Record<string, string> = {
  "AP-1": "TGACTCA",
  ETS: "ACCGGAAGT",
  SOX: "AACAATGA",
  RUNX: "TGTGGTTT",
  GATA: "AGATAA",
  HNF4A: "AGGTCAAAGGTCA",
  SPI1: "AGAGGAAGT",
  CTCF: "CCGCGNGGNGGCAG",
  PAX6: "TAATCG",
  TEAD4: "GGAATG",
};

export default async function VariantDetail({ params }: { params: Promise<{ rsid: string }> }) {
  const { rsid } = await params;
  const v = VARIANT_BY_ID.get(rsid);
  if (!v) notFound();

  const maxAbs = Math.max(...v.deltas.map((d) => Math.abs(d.delta))) || 1;
  const pts = profile(v.pos, v.deltas[0].delta);
  const W = 520;
  const H = 120;
  const seq = MOTIF_SEQ[v.motif] ?? "ACGTACGT";

  return (
    <div className="shell py-8">
      <div className="flex flex-col gap-3 border-b border-line pb-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <Link href="/variants" className="text-[11px] text-ink-faint hover:text-primary">
            ← Variants
          </Link>
          <h1 className="mt-1 font-serif text-[30px] leading-tight text-[#0B2A6F]">
            {v.rsid} <span className="font-sans text-[16px] text-ink-soft">· {v.trait}</span>
          </h1>
          <p className="mt-1 text-[13px] text-ink-soft">
            {v.chr}:{v.pos.toLocaleString("en-US")} {v.ref}&gt;{v.alt} · {v.gene} · {v.ccre}
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <Badge tone="warm" dot>Simulated</Badge>
          <Badge tone="neutral">{v.source}</Badge>
          <Badge tone="neutral">p {v.pvalue}</Badge>
        </div>
      </div>

      <DataSource scope="panel" className="mt-3" />

      <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 space-y-5">
          <section className="border border-line bg-white">
            <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
              <p className="text-[12px] font-semibold text-ink">Predicted Δβ across cell types</p>
              <span className="text-[10px] text-ink-faint">mean v_cell decode · simulated</span>
            </div>
            <div className="px-4 py-4">
              {v.deltas.map((d) => {
                const width = (Math.abs(d.delta) / maxAbs) * 100;
                return (
                  <div key={d.cell} className="flex items-center gap-3 py-1">
                    <span className="w-[120px] shrink-0 truncate text-[11px] text-ink-soft">{d.cell}</span>
                    <div className="relative h-4 flex-1 bg-[#F4F8F9]">
                      <div
                        className="absolute inset-y-0"
                        style={{
                          width: `${width / 2}%`,
                          left: d.delta >= 0 ? "50%" : `${50 - width / 2}%`,
                          background: d.delta >= 0 ? "#b2182b" : "#2166ac",
                          opacity: 0.85,
                        }}
                      />
                      <div className="absolute inset-y-0 left-1/2 w-px bg-line-strong" />
                    </div>
                    <span className="tabular w-[64px] text-right text-[11px] text-ink">
                      {d.delta > 0 ? "+" : ""}
                      {d.delta.toFixed(3)}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="border border-line bg-white">
            <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
              <p className="text-[12px] font-semibold text-ink">±250 bp effect profile</p>
              <div className="flex items-center gap-3 text-[10px] text-ink-faint">
                <span className="inline-flex items-center gap-1">
                  <span className="h-0.5 w-4 bg-[#8a9aa3]" /> Ref
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-0.5 w-4 bg-[#b2182b]" /> Alt
                </span>
              </div>
            </div>
            <div className="px-2 py-3">
              <svg viewBox={`0 0 ${W} ${H}`} className="block w-full" role="img" aria-label="Ref vs Alt predicted methylation">
                {[0, 0.25, 0.5, 0.75, 1].map((f) => (
                  <g key={f}>
                    <line x1="34" x2={W - 8} y1={8 + (1 - f) * (H - 30)} y2={8 + (1 - f) * (H - 30)} stroke="#eef2f5" />
                    <text x="4" y={12 + (1 - f) * (H - 30)} fontSize="9" fill="#8a9aa3">
                      {f.toFixed(2)}
                    </text>
                  </g>
                ))}
                <path
                  d={pts
                    .map((p, i) => {
                      const x = 34 + ((p.d + 250) / 500) * (W - 42);
                      const y = 8 + (1 - p.ref) * (H - 30);
                      return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
                    })
                    .join(" ")}
                  fill="none"
                  stroke="#8a9aa3"
                  strokeWidth="1.4"
                />
                <path
                  d={pts
                    .map((p, i) => {
                      const x = 34 + ((p.d + 250) / 500) * (W - 42);
                      const y = 8 + (1 - p.alt) * (H - 30);
                      return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
                    })
                    .join(" ")}
                  fill="none"
                  stroke="#b2182b"
                  strokeWidth="1.6"
                />
                <line x1={34 + 0.5 * (W - 42)} x2={34 + 0.5 * (W - 42)} y1="8" y2={H - 22} stroke="#5e3c99" strokeDasharray="3 2" />
                <text x={34 + 0.5 * (W - 42) + 4} y={H - 10} fontSize="9" fill="#5e3c99">
                  variant
                </text>
              </svg>
            </div>
          </section>
        </div>

        <aside className="min-w-0 space-y-4">
          <div className="border border-line bg-white">
            <div className="border-b border-line px-4 py-2.5">
              <p className="text-[12px] font-semibold text-ink">Disrupted motif</p>
            </div>
            <div className="px-4 py-4">
              <div className="flex items-end justify-center gap-[2px]">
                {seq.split("").map((ch, i) => {
                  const h = 26 + 14 * Math.abs(Math.sin((i + 1) * 1.7));
                  return (
                    <span
                      key={i}
                      className="mono flex items-end justify-center text-[13px] font-semibold text-[#5e3c99]"
                      style={{ height: 44, fontSize: 13 }}
                    >
                      <span style={{ transform: `scaleY(${h / 30})`, transformOrigin: "bottom" }}>{ch}</span>
                    </span>
                  );
                })}
              </div>
              <p className="mt-3 text-center text-[12px] text-ink">
                {v.motif} · score drop <span className="tabular">{v.motifDelta.toFixed(2)}</span>
              </p>
              <p className="mt-1 text-center text-[10px] text-ink-faint">JASPAR PWM · simulated logo</p>
            </div>
          </div>

          <div className="border border-line bg-white">
            <div className="border-b border-line px-4 py-2.5">
              <p className="text-[12px] font-semibold text-ink">Annotation</p>
            </div>
            <dl className="divide-y divide-line text-[11px]">
              {[
                ["cCRE", v.ccre],
                ["Source", v.source],
                ["Trait", v.trait],
                ["Top cell type", v.deltas[0].cell],
                ["Max |Δβ|", Math.abs(v.deltas[0].delta).toFixed(3)],
              ].map(([k, val]) => (
                <div key={k} className="grid grid-cols-[96px_1fr] gap-2 px-4 py-2">
                  <dt className="text-ink-faint">{k}</dt>
                  <dd className="break-words text-ink-soft">{val}</dd>
                </div>
              ))}
            </dl>
            <div className="border-t border-line px-4 py-2">
              <Link href={`/genome?q=${encodeURIComponent(v.gene)}`} className="text-[11px] text-primary hover:underline">
                Open locus in the browser →
              </Link>
            </div>
          </div>

          <p className="text-[10px] leading-relaxed text-ink-faint">
            Simulated layout preview. Variant ids, effect sizes and motif logos are generated for the
            interface and do not represent a published association.
          </p>
        </aside>
      </div>
    </div>
  );
}
