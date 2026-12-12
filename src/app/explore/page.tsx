import type { Metadata } from "next";
import Link from "next/link";
import { DataSource } from "@/components/data-source";
import { PanTissueAtlas } from "@/components/pilot/pan-tissue-atlas";
import { PilotBrowser } from "@/components/pilot/browser-explorer";
import { Badge } from "@/components/ui/badge";
import { humanize } from "@/lib/format";
import { fullTopCpgsForGroup } from "@/lib/group-top-cpgs";
import {
  getGroup,
  getTissue,
  listTissues,
  pilotRelease,
  searchPilot,
  tissueGroups,
} from "@/lib/pilot";
import {
  PROFILED_COUNT,
  PROBE_COUNT,
  getProbe,
  getProbeByIndex,
  searchProbes,
  toSearchCpg,
} from "@/lib/probes";
import { getTissueSignature } from "@/lib/signatures";

export const metadata: Metadata = {
  title: "Explore",
  description:
    "Pan-tissue methylation atlas, gene and CpG lookup, and tissue / cell-type catalogue in one place.",
};

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "gene", label: "Gene & Locus" },
  { id: "tissues", label: "Tissues & Cells" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export default async function ExplorePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const rawTab = Array.isArray(params.tab) ? params.tab[0] : params.tab;
  const tab: TabId = rawTab === "gene" || rawTab === "tissues" ? rawTab : "overview";

  return (
    <div className="shell py-8">
      <div className="flex flex-col gap-3 border-b border-line pb-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-[28px] font-semibold leading-tight text-ink">Explore</h1>
          <p className="mt-2 max-w-3xl text-[14px] leading-relaxed text-ink-soft">
            One atlas, three views: the pan-tissue overview, a gene or CpG lookup, and the
            tissue / cell-type catalogue. Every value is a prediction from{" "}
            {pilotRelease.model?.display_name ?? "CPGMoE-SC-V4"}.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <Badge tone="primary" dot>
            {pilotRelease.n_full_profile_cpgs.toLocaleString("en-US")} CpGs
          </Badge>
          <Badge tone="neutral">
            {pilotRelease.n_groups.toLocaleString("en-US")} groups
          </Badge>
        </div>
      </div>

      <DataSource scope="panel" className="mt-3" />

      <nav aria-label="Explore views" className="mt-4 flex gap-1 border-b border-line">
        {TABS.map((entry) => (
          <Link
            key={entry.id}
            href={`/explore?tab=${entry.id}`}
            aria-current={tab === entry.id ? "page" : undefined}
            className={`-mb-px border-b-2 px-3 py-2 text-[12px] font-medium transition-colors ${
              tab === entry.id
                ? "border-primary text-primary"
                : "border-transparent text-ink-soft hover:text-ink"
            }`}
          >
            {entry.label}
          </Link>
        ))}
      </nav>

      {tab === "overview" ? <Overview /> : null}
      {tab === "gene" ? <GeneTab params={params} /> : null}
      {tab === "tissues" ? <TissuesTab params={params} /> : null}
    </div>
  );
}

function Overview() {
  return (
    <section className="mt-5">
      <p className="text-[13px] leading-relaxed text-ink-soft">
        All {pilotRelease.n_full_profile_cpgs.toLocaleString("en-US")} panel CpGs across{" "}
        {pilotRelease.n_organ_systems} organ systems, in genome order. Choose a chromosome,
        then click a block to zoom to individual CpGs.
      </p>
      <PanTissueAtlas />
    </section>
  );
}

function GeneTab({
  params,
}: {
  params: Record<string, string | string[] | undefined>;
}) {
  const pick = (key: string) => {
    const value = params[key];
    return Array.isArray(value) ? value[0] : value;
  };
  const query = pick("q") ?? "";
  const selectedCpg = pick("cpg") ?? null;
  const probes = searchProbes(query);
  const results = {
    query,
    query_type: probes.query_type,
    cpgs: probes.items.map(toSearchCpg),
    groups: query.trim() ? searchPilot(query).groups : [],
    gene: null,
    region: null,
    truncated: probes.total > 40,
    total: probes.total,
    coverage: {
      indexed_probes: PROBE_COUNT,
      profiled_cpgs: PROFILED_COUNT,
    },
  };

  return (
    <section className="mt-5">
      <PilotBrowser
        initialQuery={query}
        initialResults={results}
        suggestedCpg={selectedCpg ?? results.cpgs[0]?.cpg_id ?? null}
      />
    </section>
  );
}

function TissuesTab({
  params,
}: {
  params: Record<string, string | string[] | undefined>;
}) {
  const pick = (key: string) => {
    const value = params[key];
    return Array.isArray(value) ? value[0] : value;
  };
  const tissues = listTissues();
  const organs = [...new Set(tissues.map((entry) => entry.organ_system))].sort();
  const organ = pick("organ") ?? "all";
  const visible = organ === "all" ? tissues : tissues.filter((t) => t.organ_system === organ);
  const groupId = Number(pick("group"));
  const groupCandidate = Number.isInteger(groupId) ? getGroup(groupId) : null;
  const requested = pick("tissue") ?? groupCandidate?.tissue;
  const selected =
    (requested ? getTissue(decodeURIComponent(requested)) : null) ?? visible[0] ?? tissues[0];

  if (!selected) return null;

  const groups = tissueGroups(selected.tissue);
  const group = groupCandidate && groupCandidate.tissue === selected.tissue ? groupCandidate : null;
  const signature = getTissueSignature(selected.tissue);
  const cpgs = (signature?.top ?? []).slice(0, 12);

  const hasSelection = Boolean(pick("tissue") || pick("group"));

  return (
    <section className="mt-5 grid gap-5 lg:grid-cols-[300px_minmax(0,1fr)]">
      <aside className={`min-w-0 ${hasSelection ? "hidden lg:block" : ""}`}>
        <form action="/explore" method="get" className="flex gap-2">
          <input type="hidden" name="tab" value="tissues" />
          <select
            name="organ"
            defaultValue={organ}
            aria-label="Organ system"
            className="h-8 w-full border border-line bg-white px-2 text-[11px] text-ink-soft"
          >
            <option value="all">All organ systems</option>
            {organs.map((value) => (
              <option key={value} value={value}>
                {humanize(value)}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="h-8 shrink-0 bg-primary px-3 text-[11px] font-semibold text-white"
            style={{ borderRadius: 3 }}
          >
            Filter
          </button>
        </form>

        <p className="micro-label mt-3">
          {visible.length} tissues
        </p>
        <div className="mt-1 max-h-[62vh] overflow-y-auto border-y border-line">
          {visible.map((entry) => {
            const active = entry.tissue === selected.tissue;
            return (
              <Link
                key={entry.tissue}
                href={`/explore?tab=tissues&tissue=${encodeURIComponent(entry.tissue)}${
                  organ === "all" ? "" : `&organ=${encodeURIComponent(organ)}`
                }`}
                className={`flex items-baseline justify-between gap-2 border-b border-line px-2 py-2 text-[11px] transition-colors ${
                  active ? "bg-primary-wash text-primary-dark" : "text-ink-soft hover:bg-paper-tint"
                }`}
              >
                <span className="min-w-0 truncate">{humanize(entry.tissue)}</span>
                <span className="tabular shrink-0 text-[10px] text-ink-faint">
                  {entry.n_groups} · {entry.n_cells.toLocaleString("en-US")}
                </span>
              </Link>
            );
          })}
        </div>
      </aside>

      <div className={`min-w-0 ${hasSelection ? "" : "hidden lg:block"}`}>
        <Link
          href={`/explore?tab=tissues${organ === "all" ? "" : `&organ=${encodeURIComponent(organ)}`}`}
          className="mb-3 inline-flex text-[11px] text-primary hover:underline lg:hidden"
        >
          ← All tissues
        </Link>
        <div className="flex flex-wrap items-end justify-between gap-2 border-b border-line pb-2">
          <div>
            <h2 className="text-[22px] font-semibold leading-tight text-ink">
              {humanize(selected.tissue)}
            </h2>
            <p className="mt-0.5 text-[12px] text-ink-soft">
              {humanize(selected.organ_system)} · {selected.n_groups} cell-type groups
            </p>
          </div>
          <Link
            href={`/explore?tab=gene&q=${encodeURIComponent(selected.tissue)}`}
            className="text-[11px] text-primary hover:underline"
          >
            Search CpGs in this tissue →
          </Link>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-4">
          {[
            ["Cells", selected.n_cells.toLocaleString("en-US")],
            ["Cell types", `${selected.cell_types.length}`],
            ["Donors (max)", selected.n_donors.toLocaleString("en-US")],
            ["Studies (max)", `${selected.n_datasets}`],
          ].map(([label, value]) => (
            <div key={label} className="bg-white px-4 py-3">
              <p className="text-[9px] uppercase text-ink-faint">{label}</p>
              <p className="tabular mt-1 text-[18px] font-medium leading-none text-ink">{value}</p>
            </div>
          ))}
        </div>

        {group ? <GroupPanel group={group} tissue={selected.tissue} /> : null}

        <div className="mt-6 flex items-end justify-between border-b border-line pb-2">
          <p className="micro-label">Cell-type groups</p>
          <p className="text-[10px] text-ink-faint">cells · donors · studies</p>
        </div>
        <div className="border-y border-line">
          {groups.map((entry) => (
            <Link
              key={entry.group_id}
              href={`/explore?tab=tissues&tissue=${encodeURIComponent(
                selected.tissue,
              )}&group=${entry.group_id}`}
              className={`grid gap-1 border-b border-line px-2 py-2 transition-colors sm:grid-cols-[1.8fr_0.5fr_0.4fr_1fr] sm:items-center sm:gap-3 ${
                group?.group_id === entry.group_id
                  ? "bg-primary-wash"
                  : "hover:bg-paper-tint"
              }`}
            >
              <span className="truncate text-[12px] font-medium text-ink">{entry.cell_type}</span>
              <span className="tabular text-[10px] text-ink-faint sm:text-right">
                {entry.n_cells.toLocaleString("en-US")}
              </span>
              <span className="tabular text-[10px] text-ink-faint sm:text-right">
                {entry.n_donors.toLocaleString("en-US")}
              </span>
              <span className="text-[10px] text-ink-faint sm:text-right">
                {entry.n_datasets} {entry.n_datasets === 1 ? "study" : "studies"}
              </span>
            </Link>
          ))}
        </div>

        <div className="mt-6 flex items-end justify-between border-b border-line pb-2">
          <div>
            <p className="micro-label">Tissue-level CpG shifts</p>
            <p className="mt-1 text-[11px] text-ink-faint">
              Ranked by |Δβ| against the mean across groups, from the tissue signature.
            </p>
          </div>
        </div>
        <div className="border-y border-line">
          {cpgs.map((cpg) => {
            const probe = getProbe(cpg.cpg_id);
            return (
              <Link
                key={cpg.cpg_id}
                href={`/explore?tab=gene&q=${cpg.cpg_id}&cpg=${cpg.cpg_id}`}
                className="grid gap-1 border-b border-line px-2 py-2 transition-colors hover:bg-paper-tint sm:grid-cols-[1fr_1.6fr_0.6fr_0.6fr] sm:items-center sm:gap-3"
              >
                <span className="mono text-[11px] text-ink">{cpg.cpg_id}</span>
                <span className="truncate text-[11px] text-ink-soft">
                  {probe
                    ? `${probe.chr}:${probe.pos.toLocaleString("en-US")}${
                        probe.genes ? ` · ${probe.genes.split(";")[0]}` : ""
                      }`
                    : "locus unavailable"}
                </span>
                <span className="tabular text-[11px] text-ink sm:text-right">
                  {cpg.beta.toFixed(3)}
                </span>
                <span
                  className={`tabular text-[11px] sm:text-right ${
                    cpg.delta >= 0 ? "text-primary" : "text-warm"
                  }`}
                >
                  {cpg.delta >= 0 ? "+" : ""}
                  {cpg.delta.toFixed(3)}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function GroupPanel({
  group,
  tissue,
}: {
  group: NonNullable<ReturnType<typeof getGroup>>;
  tissue: string;
}) {
  const top = fullTopCpgsForGroup(group.group_id, 20).flatMap((item) => {
    const probe = getProbeByIndex(item.panel_index);
    if (!probe) return [];
    return [
      {
        cpg_id: probe.probe_id,
        genes: probe.genes,
        chr: probe.chr,
        pos: probe.pos,
        beta: item.beta,
        delta: item.delta,
      },
    ];
  });

  return (
    <div className="mt-5 border border-line bg-white">
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-line px-4 py-3">
        <div>
          <p className="micro-label">Selected group</p>
          <p className="mt-1 text-[15px] font-semibold text-ink">{group.cell_type}</p>
          <p className="text-[11px] text-ink-soft">
            {humanize(group.tissue)} · {group.n_cells.toLocaleString("en-US")} cells ·{" "}
            {group.n_donors} donors · {group.n_datasets}{" "}
            {group.n_datasets === 1 ? "study" : "studies"}
          </p>
        </div>
        <Link
          href={`/explore?tab=tissues&tissue=${encodeURIComponent(tissue)}`}
          className="text-[11px] text-ink-faint hover:text-primary"
        >
          Close
        </Link>
      </div>
      <div className="grid gap-1 px-4 py-3">
        <p className="micro-label mb-1">Top 20 CpG shifts in this group</p>
        {top.map((cpg) => (
          <Link
            key={cpg.cpg_id}
            href={`/explore?tab=gene&q=${cpg.cpg_id}&cpg=${cpg.cpg_id}`}
            className="grid gap-1 border-b border-line py-1.5 text-[11px] transition-colors hover:bg-paper-tint sm:grid-cols-[1fr_1.5fr_0.5fr_0.5fr] sm:items-center sm:gap-2"
          >
            <span className="mono text-ink">{cpg.cpg_id}</span>
            <span className="truncate text-ink-soft">
              {cpg.chr}:{cpg.pos?.toLocaleString("en-US")}
              {cpg.genes ? ` · ${cpg.genes.split(";")[0]}` : ""}
            </span>
            <span className="tabular text-right text-ink">{cpg.beta.toFixed(3)}</span>
            <span
              className={`tabular text-right ${cpg.delta >= 0 ? "text-primary" : "text-warm"}`}
            >
              {cpg.delta >= 0 ? "+" : ""}
              {cpg.delta.toFixed(3)}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
