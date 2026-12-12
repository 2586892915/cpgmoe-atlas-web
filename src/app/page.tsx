import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { GlobalSearch } from "@/components/global-search";
import { DataSource } from "@/components/data-source";
import { pilotRelease } from "@/lib/pilot";
import { FULL_LEVELS } from "@/lib/full-profiles";

const N_CELLTYPE = FULL_LEVELS.find((level) => level.id === "celltype")?.n_groups ?? 569;

export const metadata: Metadata = {
  title: "A predicted single-cell methylation atlas",
  description:
    "CPGMoE-SC-V4 predictions for 485,403 CpGs across 2,093 tissue and cell-type groups, with spatial methylation and online analysis tools.",
};

const EXAMPLES = [
  { label: "PTPRN2", href: "/explore?tab=gene&q=PTPRN2" },
  {
    label: "cg26173773",
    href: "/explore?tab=gene&q=cg26173773&cpg=cg26173773",
  },
  {
    label: "chr7:157,539,037-158,587,788",
    href: "/explore?tab=gene&q=chr7:157539037-158587788",
  },
];

const CARDS = [
  {
    href: "/explore?tab=overview",
    kicker: "Atlas",
    title: "Pan-tissue overview",
    detail: `${pilotRelease.n_full_profile_cpgs.toLocaleString("en-US")} CpGs in genome order, ${pilotRelease.n_organ_systems} organ systems.`,
  },
  {
    href: "/explore?tab=tissues",
    kicker: "Catalogue",
    title: "Tissues & cells",
    detail: `${pilotRelease.n_tissues} tissues and ${N_CELLTYPE} cell-type profiles with group-level predictions.`,
  },
  {
    href: "/spatial",
    kicker: "Spatial",
    title: "Spatial methylation",
    detail: "Five sections with predicted module scores at spot resolution.",
  },
  {
    href: "/tools",
    kicker: "Analysis",
    title: "Differential methylation",
    detail: "Compare two organ systems across the full 485,403-CpG panel.",
  },
];

export default function HomePage() {
  return (
    <>
      <section className="border-b border-line bg-[#F4F8FC]">
        <div className="shell py-20 sm:py-24">
          <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-primary">
            CPGMoE Atlas
          </p>
          <h1 className="mt-3 max-w-3xl font-serif text-[40px] leading-[1.06] text-[#0B2A6F] sm:text-[56px]">
            A predicted single-cell methylation atlas
          </h1>
          <p className="mt-4 max-w-2xl text-[14px] leading-relaxed text-ink-soft sm:text-[15px]">
            Methylation predicted from transcriptome for {pilotRelease.n_groups.toLocaleString("en-US")}{" "}
            tissue and cell-type groups, {pilotRelease.n_full_profile_cpgs.toLocaleString("en-US")}{" "}
            CpGs. Predicted values, not measured methylation.
          </p>

          <div className="mt-8 max-w-2xl">
            <GlobalSearch />
            <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-ink-faint">
              <span>Try</span>
              {EXAMPLES.map((example) => (
                <Link
                  key={example.label}
                  href={example.href}
                  className="mono border border-line bg-white px-1.5 py-0.5 text-ink-soft transition-colors hover:border-primary/50 hover:text-primary"
                >
                  {example.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-line bg-white">
        <div className="shell grid grid-cols-2 divide-line sm:grid-cols-4 sm:divide-x">
          {[
            {
              value: pilotRelease.n_full_profile_cpgs.toLocaleString("en-US"),
              label: "panel CpGs",
            },
            {
              value: pilotRelease.n_groups.toLocaleString("en-US"),
              label: "tissue × cell-type groups",
            },
            {
              value: `${(pilotRelease.n_cells_in_groups / 1_000_000).toFixed(1)}M`,
              label: "cells aggregated",
            },
            { value: `${pilotRelease.n_organ_systems}`, label: "organ systems" },
          ].map((metric) => (
            <div key={metric.label} className="py-5 sm:px-7 sm:py-7 sm:first:pl-0">
              <p className="font-serif text-[30px] leading-none text-[#156E86] sm:text-[36px]">
                {metric.value}
              </p>
              <p className="mt-2 text-[12px] text-ink-soft">{metric.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="shell py-14">
        <div className="grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {CARDS.map((card) => (
            <Link
              key={card.href}
              href={card.href}
              className="group flex flex-col bg-white px-5 py-6 transition-colors hover:bg-[#F7FAFE]"
            >
              <p className="text-[10px] uppercase tracking-[0.08em] text-ink-faint">{card.kicker}</p>
              <p className="mt-1 text-[16px] font-semibold text-ink group-hover:text-primary">
                {card.title}
              </p>
              <p className="mt-2 flex-1 text-[12px] leading-relaxed text-ink-soft">{card.detail}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-[11px] text-primary">
                Open
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </span>
            </Link>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-[11px] text-ink-faint">
          <DataSource scope="panel" />
          <div className="flex flex-wrap gap-4">
            <Link href="/downloads" className="hover:text-primary">
              Downloads →
            </Link>
            <Link href="/docs" className="hover:text-primary">
              Methods &amp; documentation →
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
