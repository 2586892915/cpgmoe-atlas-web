"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  CCRE_CLASS_COLOR,
  CCRE_CLASS_LABEL,
  CCRES,
  type Ccre,
  type CcreClass,
  type GeneLocus,
  previewTrack,
} from "@/lib/mock-atlas";

const W = 1000;
const LEFT = 96;
const RIGHT = 16;

const TRACKS = {
  gene: { y: 16, h: 34 },
  ccre: { y: 62, h: 26 },
  probes: { y: 98, h: 14 },
  wgbs: { y: 124, h: 78 },
  predBase: 214,
  predStep: 66,
};

function scale(pos: number, start: number, end: number) {
  return LEFT + ((pos - start) / (end - start)) * (W - LEFT - RIGHT);
}

const GROUPS = ["Hepatocyte", "Myeloid", "Oligodendrocyte", "Fibroblast", "Endothelial", "T cell"] as const;

export function LocusBrowser({ locus, initialQuery }: { locus: GeneLocus; initialQuery: string }) {
  const pad = 250_000;
  const window = useMemo(
    () => ({ start: Math.max(1, locus.start - pad), end: locus.end + pad }),
    [locus.start, locus.end],
  );
  const [selectedGroups, setSelectedGroups] = useState<string[]>(["Hepatocyte", "Myeloid", "Oligodendrocyte"]);
  const [classFilter, setClassFilter] = useState<CcreClass | "all">("all");
  const [active, setActive] = useState<Ccre | null>(null);

  const visible = useMemo(
    () => CCRES.filter((c) => c.gene === locus.symbol && (classFilter === "all" || c.cls === classFilter)),
    [locus.symbol, classFilter],
  );

  const tracks = useMemo(
    () =>
      selectedGroups.map((group) => ({
        group,
        points: previewTrack(locus, group, window, 420),
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [locus.symbol, selectedGroups.join(",")],
  );

  const wgbs = useMemo(() => previewTrack(locus, "__wgbs__", window, 260), [locus, window]);

  const height = TRACKS.predBase + tracks.length * TRACKS.predStep + 20;
  const ticks = 6;

  function toggleGroup(group: string) {
    setSelectedGroups((prev) =>
      prev.includes(group) ? prev.filter((g) => g !== group) : prev.length >= 4 ? prev : [...prev, group],
    );
  }

  return (
    <div className="mt-4 grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="micro-label mr-1">cCRE class</span>
          {(["all", "PLS", "pELS", "dELS", "CA-CTCF", "CA-H3K4me3"] as const).map((cls) => (
            <button
              key={cls}
              type="button"
              onClick={() => setClassFilter(cls)}
              className={`border px-2 py-0.5 text-[10px] transition-colors ${
                classFilter === cls
                  ? "border-primary bg-primary-wash text-primary-dark"
                  : "border-line bg-white text-ink-faint hover:border-primary/40 hover:text-ink-soft"
              }`}
              style={{ borderRadius: 3 }}
            >
              {cls === "all" ? "All" : cls}
            </button>
          ))}
          <span className="ml-3 micro-label">predicted groups</span>
          {GROUPS.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => toggleGroup(g)}
              className={`border px-2 py-0.5 text-[10px] transition-colors ${
                selectedGroups.includes(g)
                  ? "border-primary bg-primary-wash text-primary-dark"
                  : "border-line bg-white text-ink-faint hover:border-primary/40 hover:text-ink-soft"
              }`}
              style={{ borderRadius: 3 }}
            >
              {g}
            </button>
          ))}
        </div>

        <div className="mt-3 overflow-x-auto border border-line bg-white">
          <svg viewBox={`0 0 ${W} ${height}`} className="block w-full min-w-[720px]" role="img"
            aria-label={`Predicted methylation tracks around ${locus.symbol}`}>
            {Array.from({ length: ticks + 1 }).map((_, i) => {
              const pos = window.start + ((window.end - window.start) * i) / ticks;
              const x = scale(pos, window.start, window.end);
              return (
                <g key={i}>
                  <line x1={x} x2={x} y1={10} y2={height - 14} stroke="#eef2f5" />
                  <text x={x} y={height - 2} textAnchor="middle" fontSize="9" fill="#8a9aa3">
                    {(pos / 1e6).toFixed(2)} Mb
                  </text>
                </g>
              );
            })}

            {/* gene model */}
            <text x={8} y={TRACKS.gene.y + 14} fontSize="10" fill="#3d535d" fontWeight="600">
              {locus.symbol}
            </text>
            <line
              x1={scale(locus.start, window.start, window.end)}
              x2={scale(locus.end, window.start, window.end)}
              y1={TRACKS.gene.y + 14}
              y2={TRACKS.gene.y + 14}
              stroke="#5065a8"
              strokeWidth="2"
            />
            {locus.exons.map(([a, b], i) => (
              <rect
                key={i}
                x={scale(a, window.start, window.end)}
                y={TRACKS.gene.y + 6}
                width={Math.max(2, scale(b, window.start, window.end) - scale(a, window.start, window.end))}
                height={16}
                fill="#5065a8"
              />
            ))}

            {/* cCRE track */}
            <text x={8} y={TRACKS.ccre.y + 12} fontSize="10" fill="#3d535d">
              cCRE
            </text>
            {visible.map((c) => {
              const x = scale(c.start, window.start, window.end);
              const w = Math.max(3, scale(c.end, window.start, window.end) - x);
              return (
                <rect
                  key={c.id}
                  x={x}
                  y={TRACKS.ccre.y}
                  width={w}
                  height={TRACKS.ccre.h}
                  fill={CCRE_CLASS_COLOR[c.cls]}
                  opacity={active && active.id !== c.id ? 0.35 : 0.85}
                  className="cursor-pointer"
                  onClick={() => setActive(c)}
                >
                  <title>{`${c.id} · ${CCRE_CLASS_LABEL[c.cls]}`}</title>
                </rect>
              );
            })}

            {/* 450K probes */}
            <text x={8} y={TRACKS.probes.y + 10} fontSize="10" fill="#3d535d">
              450K probes
            </text>
            <line x1={LEFT} x2={W - RIGHT} y1={TRACKS.probes.y + 7} y2={TRACKS.probes.y + 7} stroke="#d7e2e5" />
            {Array.from({ length: 160 }).map((_, i) => {
              const pos = window.start + ((window.end - window.start) * (i + 0.5)) / 160;
              const x = scale(pos, window.start, window.end);
              const onArray = visible.some((c) => c.in450k && pos >= c.start && pos <= c.end);
              return (
                <line
                  key={i}
                  x1={x}
                  x2={x}
                  y1={TRACKS.probes.y + 1}
                  y2={TRACKS.probes.y + 13}
                  stroke={onArray ? "#b2182b" : "#c9d6db"}
                  strokeWidth={onArray ? 1.4 : 1}
                />
              );
            })}

            {/* measured WGBS anchor */}
            <text x={8} y={TRACKS.wgbs.y + 10} fontSize="10" fill="#3d535d">
              WGBS (sim.)
            </text>
            <rect
              x={LEFT}
              y={TRACKS.wgbs.y}
              width={W - LEFT - RIGHT}
              height={TRACKS.wgbs.h}
              fill="#f7fbfc"
              stroke="#e3ebee"
            />
            <path
              d={wgbs
                .map((p, i) => {
                  const x = scale(p.pos, window.start, window.end);
                  const y = TRACKS.wgbs.y + TRACKS.wgbs.h - p.beta * TRACKS.wgbs.h;
                  return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
                })
                .join(" ")}
              fill="none"
              stroke="#1b7837"
              strokeWidth="1.3"
              strokeDasharray="4 2"
            />

            {/* predicted tracks */}
            {tracks.map((track, idx) => {
              const y0 = TRACKS.predBase + idx * TRACKS.predStep;
              const color = ["#156e86", "#b2182b", "#5e3c99", "#e08214"][idx % 4];
              return (
                <g key={track.group}>
                  <text x={8} y={y0 + 12} fontSize="10" fill="#3d535d">
                    {track.group}
                  </text>
                  <rect x={LEFT} y={y0} width={W - LEFT - RIGHT} height={48} fill="#fbfdfe" stroke="#eef2f5" />
                  <path
                    d={
                      track.points
                        .map((p, i) => {
                          const x = scale(p.pos, window.start, window.end);
                          const y = y0 + 48 - p.beta * 48;
                          return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
                        })
                        .join(" ") + ` L${W - RIGHT},${y0 + 48} L${LEFT},${y0 + 48} Z`
                    }
                    fill={color}
                    opacity="0.08"
                  />
                  <path
                    d={track.points
                      .map((p, i) => {
                        const x = scale(p.pos, window.start, window.end);
                        const y = y0 + 48 - p.beta * 48;
                        return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
                      })
                      .join(" ")}
                    fill="none"
                    stroke={color}
                    strokeWidth="1.6"
                  />
                </g>
              );
            })}
          </svg>
        </div>

        <p className="mt-2 text-[11px] leading-relaxed text-ink-faint">
          Layout preview for the locus browser. The gene model and cCRE positions are schematic; the
          WGBS and per-CpG curves are deterministic simulated values, not CPGMoE output and not
          measured methylation. The 450K tick bar marks where the array has probes (red) and where it
          is blind — the point the atlas is built to address.
        </p>
      </div>

      <aside className="min-w-0">
        <div className="border border-line bg-white">
          <div className="border-b border-line px-3 py-2">
            <p className="micro-label">Selection</p>
            <p className="mt-1 text-[13px] font-semibold text-ink">
              {active ? active.id : `${locus.symbol} · ${visible.length} cCREs`}
            </p>
          </div>
          {active ? (
            <dl className="divide-y divide-line text-[11px]">
              {[
                ["Class", CCRE_CLASS_LABEL[active.cls]],
                ["Locus", `${active.chr}:${active.start.toLocaleString("en-US")}-${active.end.toLocaleString("en-US")}`],
                ["Distance to gene", `${(active.distanceToGene / 1000).toFixed(1)} kb`],
                ["On 450K", active.in450k ? "yes" : "no — array blind spot"],
                ["Gene", active.gene],
              ].map(([k, v]) => (
                <div key={k} className="grid grid-cols-[92px_1fr] gap-2 px-3 py-1.5">
                  <dt className="text-ink-faint">{k}</dt>
                  <dd className="break-words text-ink-soft">{v}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="px-3 py-3 text-[11px] leading-relaxed text-ink-faint">
              Click a cCRE block to inspect it. Distal enhancers (dELS) sit outside the 450K panel by
              construction.
            </p>
          )}
          <div className="border-t border-line px-3 py-2">
            <Link
              href={`/browser?q=${encodeURIComponent(locus.symbol)}`}
              className="text-[11px] text-primary hover:underline"
            >
              Search real panel CpGs for {locus.symbol} →
            </Link>
          </div>
        </div>

        <div className="mt-3 border border-line bg-white px-3 py-3 text-[11px] leading-relaxed text-ink-soft">
          <p className="micro-label mb-1">Window</p>
          {locus.chr}:{(window.start / 1e6).toFixed(2)}–{(window.end / 1e6).toFixed(2)} Mb
          <p className="micro-label mb-1 mt-2">Query</p>
          <span className="mono break-all text-[10px]">{initialQuery}</span>
        </div>
      </aside>
    </div>
  );
}
