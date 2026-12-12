import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { DataSource } from "@/components/data-source";
import { ToolWorkbench } from "@/components/tools/tool-workbench";

export const metadata: Metadata = {
  title: "Online tools",
  description:
    "Run CPGMoE workflows in the browser: RNA to methylation prediction, genome-wide group comparison, and WGBS cell-type deconvolution.",
};

export default function ToolsPage() {
  return (
    <div className="shell py-8">
      <div className="flex flex-col gap-3 border-b border-line pb-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-[28px] font-semibold leading-tight text-ink">Online tools</h1>
          <p className="mt-2 max-w-3xl text-[14px] leading-relaxed text-ink-soft">
            Three workflows you can drive yourself. Every tool has a one-click example, runs a
            simulated job in the browser for this preview, and returns a table you can download.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <Badge tone="primary" dot>3 tools</Badge>
          <Badge tone="warm" dot>Simulated compute</Badge>
        </div>
      </div>

      <DataSource scope="panel" className="mt-3" />

      <ToolWorkbench />

      <section className="mt-8 grid gap-px border border-line bg-line sm:grid-cols-3">
        {[
          ["Predict", "1–3 s", "RNA encode + panel decode", "Single CPU, memory-mapped v_dna"],
          ["Compare", "< 1 s", "2.0M cCRE scan", "Precomputed group vectors"],
          ["Deconvolve", "1–2 s", "1,680 UMR NNLS", "Static reference dictionary"],
        ].map(([k, t, d, h]) => (
          <div key={k} className="bg-white px-4 py-4">
            <p className="text-[12px] font-semibold text-ink">{k}</p>
            <p className="mt-1 font-serif text-[22px] text-[#156E86]">{t}</p>
            <p className="mt-1 text-[11px] text-ink-soft">{d}</p>
            <p className="mt-0.5 text-[10px] text-ink-faint">{h}</p>
          </div>
        ))}
      </section>

      <p className="mt-4 text-[11px] leading-relaxed text-ink-faint">
        The production deployment is planned as a small CPU backend (FastAPI + memory-mapped vectors).
        This build only ships the interface and deterministic mock responses; see{" "}
        <Link href="/help" className="text-primary hover:underline">Help</Link> for what is real and what
        is not.
      </p>
    </div>
  );
}
