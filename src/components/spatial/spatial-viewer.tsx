"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Loader2, Maximize2, RotateCcw } from "lucide-react";
import { DISEASE_LABEL, MOCK_SECTIONS, SCORE_LABELS, mockSpatialPayload } from "@/lib/mock-atlas";

type ScoreMeta = {
  key: string;
  label: string;
  min: number;
  max: number;
  mean: number;
};

export type SpatialDataset = {
  id: string;
  title: string;
  short: string;
  dataset: string;
  species: string;
  assay: string;
  section: string;
  description: string;
  n_spots: number;
  defaultScore: string;
  scores: ScoreMeta[];
  topLabels: [string, number][];
  simulated?: boolean;
  organ?: string;
  disease?: string;
  platform?: string;
};

type Spot = {
  x: number;
  y: number;
  label: string;
  scores: Record<string, number>;
  genes: number | null;
};

type SpatialPayload = SpatialDataset & { spots: Spot[] };

function formatValue(value: number) {
  if (Math.abs(value) >= 100) return value.toFixed(0);
  if (Math.abs(value) >= 10) return value.toFixed(1);
  if (Math.abs(value) >= 1) return value.toFixed(2);
  return value.toFixed(3);
}

function colorFor(value: number, min: number, max: number, diverging: boolean) {
  const span = max - min || 1;
  const t = Math.max(0, Math.min(1, (value - min) / span));
  if (diverging) {
    const center = min < 0 && max > 0 ? 0 : (min + max) / 2;
    const left = center - min || 1;
    const right = max - center || 1;
    const normalized = value < center ? 0.5 - (center - value) / left / 2 : 0.5 + (value - center) / right / 2;
    const stops: [number, number, number, number][] = [
      [0, 0x21, 0x66, 0xac],
      [0.5, 0xf7, 0xf9, 0xfc],
      [1, 0xb2, 0x18, 0x2b],
    ];
    const clamped = Math.max(0, Math.min(1, normalized));
    const low = clamped <= 0.5 ? stops[0] : stops[1];
    const high = clamped <= 0.5 ? stops[1] : stops[2];
    const local = (clamped - low[0]) / (high[0] - low[0] || 1);
    const mix = (a: number, b: number) => Math.round(a + (b - a) * local);
    return `rgb(${mix(low[1], high[1])}, ${mix(low[2], high[2])}, ${mix(low[3], high[3])})`;
  }
  const stops: [number, number, number, number][] = [
    [0, 0xf7, 0xfb, 0xff],
    [0.55, 0x9e, 0xc9, 0xe1],
    [1, 0x08, 0x30, 0x6b],
  ];
  const low = t <= 0.55 ? stops[0] : stops[1];
  const high = t <= 0.55 ? stops[1] : stops[2];
  const local = (t - low[0]) / (high[0] - low[0] || 1);
  const mix = (a: number, b: number) => Math.round(a + (b - a) * local);
  return `rgb(${mix(low[1], high[1])}, ${mix(low[2], high[2])}, ${mix(low[3], high[3])})`;
}

export function SpatialViewer({ catalog }: { catalog: SpatialDataset[] }) {
  const allSections = useMemo<SpatialDataset[]>(() => {
    const realMeta: Record<string, Partial<SpatialDataset>> = {
      dlpfc_151673: { organ: "Brain", disease: "normal", platform: "Visium" },
      breast_GSM7782699: { organ: "Breast", disease: "tumour", platform: "Visium FFPE" },
      gbm_GBM1: { organ: "Brain", disease: "tumour", platform: "Visium" },
      heart_control_P1: { organ: "Heart", disease: "normal", platform: "Visium" },
      heart_ischemic_P3: { organ: "Heart", disease: "ischaemic", platform: "Visium" },
    };
    return [
      ...catalog.map((entry) => ({ ...entry, ...realMeta[entry.id] })),
      ...MOCK_SECTIONS.map((section) => mockSpatialPayload(section)),
    ];
  }, [catalog]);
  const [organ, setOrgan] = useState("all");
  const [disease, setDisease] = useState("all");
  const [platform, setPlatform] = useState("all");

  const visible = useMemo(
    () =>
      allSections.filter(
        (entry) =>
          (organ === "all" || entry.organ === organ) &&
          (disease === "all" || entry.disease === disease) &&
          (platform === "all" || entry.platform === platform),
      ),
    [allSections, organ, disease, platform],
  );

  const [selectedId, setSelectedId] = useState(allSections[0]?.id ?? "");
  const [payload, setPayload] = useState<SpatialPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [scoreKey, setScoreKey] = useState(allSections[0]?.defaultScore ?? "");
  const [hover, setHover] = useState<{
    x: number;
    y: number;
    spot: Spot;
  } | null>(null);
  const [picked, setPicked] = useState<Spot | null>(null);
  const [view, setView] = useState({ scale: 1, tx: 0, ty: 0 });
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ x: number; y: number; tx: number; ty: number } | null>(null);

  useEffect(() => {
    if (visible.length && !visible.some((entry) => entry.id === selectedId)) {
      setSelectedId(visible[0].id);
    }
  }, [visible, selectedId]);

  useEffect(() => {
    let cancelled = false;
    const found = allSections.find((entry) => entry.id === selectedId);
    if (!found) return;
    setLoading(true);
    setError(null);
    setPicked(null);
    setHover(null);
    setView({ scale: 1, tx: 0, ty: 0 });

    if (found.simulated) {
      const data = found as SpatialPayload;
      setPayload(data);
      setScoreKey(data.defaultScore);
      setLoading(false);
      return;
    }

    fetch(`/spatial/${selectedId}.json`, { cache: "force-cache" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Spatial section unavailable");
        return (await response.json()) as SpatialPayload;
      })
      .then((data) => {
        if (cancelled) return;
        setPayload({
          ...data,
          scores: data.scores.map((entry) => ({
            ...entry,
            label: SCORE_LABELS[entry.key] ?? entry.label,
          })),
        });
        setScoreKey(data.defaultScore);
      })
      .catch((cause: Error) => {
        if (!cancelled) setError(cause.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedId, allSections]);

  const score = payload?.scores.find((entry) => entry.key === scoreKey) ?? payload?.scores[0];
  const domain = useMemo(() => {
    if (!payload || !score) return null;
    const values = payload.spots
      .map((spot) => spot.scores[score.key])
      .filter((value): value is number => value !== undefined)
      .sort((left, right) => left - right);
    if (!values.length) return { min: score.min, max: score.max };
    const quantile = (fraction: number) =>
      values[Math.floor(fraction * (values.length - 1))];
    const min = quantile(0.02);
    const max = quantile(0.98);
    return max > min ? { min, max } : { min: score.min, max: score.max };
  }, [payload, score]);
  const bounds = useMemo(() => {
    if (!payload?.spots.length) return null;
    const xs = payload.spots.map((spot) => spot.x);
    const ys = payload.spots.map((spot) => spot.y);
    return {
      minX: Math.min(...xs),
      maxX: Math.max(...xs),
      minY: Math.min(...ys),
      maxY: Math.max(...ys),
    };
  }, [payload]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap || !payload || !bounds || !score) return;
    const draw = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const width = wrap.clientWidth;
      const height = Math.max(420, Math.min(620, Math.round(width * 0.72)));
      canvas.width = Math.floor(width * ratio);
      canvas.height = Math.floor(height * ratio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      const context = canvas.getContext("2d");
      if (!context) return;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.clearRect(0, 0, width, height);
      context.fillStyle = "#F7FAFE";
      context.fillRect(0, 0, width, height);

      const dx = Math.max(1, bounds.maxX - bounds.minX);
      const dy = Math.max(1, bounds.maxY - bounds.minY);
      const baseScale = Math.min((width - 48) / dx, (height - 48) / dy);
      const scale = baseScale * view.scale;
      const centerX = width / 2 + view.tx;
      const centerY = height / 2 + view.ty;
      const radius = Math.max(1.2, Math.min(4.2, 2.4 * Math.sqrt(view.scale)));
      const colorMin = domain?.min ?? score.min;
      const colorMax = domain?.max ?? score.max;
      const diverging = colorMin < 0 && colorMax > 0;
      const sorted = [...payload.spots].sort(
        (left, right) =>
          (left.scores[score.key] ?? score.min) - (right.scores[score.key] ?? score.min),
      );

      for (const spot of sorted) {
        const value = spot.scores[score.key];
        if (value === undefined) continue;
        const x =
          centerX + (spot.x - (bounds.minX + bounds.maxX) / 2) * scale;
        const y =
          centerY + (spot.y - (bounds.minY + bounds.maxY) / 2) * scale;
        if (x < -10 || x > width + 10 || y < -10 || y > height + 10) continue;
        context.fillStyle = colorFor(value, colorMin, colorMax, diverging);
        context.globalAlpha = 0.9;
        context.beginPath();
        context.arc(x, y, radius, 0, Math.PI * 2);
        context.fill();
      }
      context.globalAlpha = 1;

      if (picked) {
        const value = picked.scores[score.key];
        if (value !== undefined) {
          const x =
            centerX + (picked.x - (bounds.minX + bounds.maxX) / 2) * scale;
          const y =
            centerY + (picked.y - (bounds.minY + bounds.maxY) / 2) * scale;
          context.strokeStyle = "#0B2A6F";
          context.lineWidth = 1.5;
          context.beginPath();
          context.arc(x, y, radius + 4, 0, Math.PI * 2);
          context.stroke();
        }
      }
    };
    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(wrap);
    return () => observer.disconnect();
  }, [payload, bounds, score, domain, view, picked]);

  function pointFromEvent(event: React.MouseEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas || !payload || !bounds || !score) return null;
    const rect = canvas.getBoundingClientRect();
    const px = event.clientX - rect.left;
    const py = event.clientY - rect.top;
    const width = rect.width;
    const height = rect.height;
    const dx = Math.max(1, bounds.maxX - bounds.minX);
    const dy = Math.max(1, bounds.maxY - bounds.minY);
    const baseScale = Math.min((width - 48) / dx, (height - 48) / dy);
    const scale = baseScale * view.scale;
    let nearest: Spot | null = null;
    let nearestDistance = 10;
    for (const spot of payload.spots) {
      const x = width / 2 + view.tx + (spot.x - (bounds.minX + bounds.maxX) / 2) * scale;
      const y = height / 2 + view.ty + (spot.y - (bounds.minY + bounds.maxY) / 2) * scale;
      const distance = Math.hypot(px - x, py - y);
      if (distance < nearestDistance) {
        nearest = spot;
        nearestDistance = distance;
      }
    }
    return nearest ? { x: px, y: py, spot: nearest } : null;
  }

  function handleWheel(event: React.WheelEvent<HTMLCanvasElement>) {
    event.preventDefault();
    const factor = event.deltaY < 0 ? 1.12 : 0.89;
    setView((current) => ({
      ...current,
      scale: Math.max(1, Math.min(8, current.scale * factor)),
    }));
  }

  if (!catalog.length) return null;

  return (
    <div className="mt-5 grid gap-5 lg:grid-cols-[270px_minmax(0,1fr)]">
      <aside className="panel h-fit p-4">
        <p className="micro-label">Filter</p>
        <div className="mt-2 grid gap-1.5">
          <select
            value={organ}
            onChange={(event) => setOrgan(event.target.value)}
            aria-label="Organ"
            className="h-8 w-full border border-line bg-white px-1.5 text-[10px] text-ink-soft"
          >
            <option value="all">All organs</option>
            {[...new Set(allSections.map((entry) => entry.organ).filter(Boolean))].map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
          <select
            value={disease}
            onChange={(event) => setDisease(event.target.value)}
            aria-label="Condition"
            className="h-8 w-full border border-line bg-white px-1.5 text-[10px] text-ink-soft"
          >
            <option value="all">Normal + disease</option>
            {(["normal", "tumour", "ischaemic", "inflammatory"] as const).map((value) => (
              <option key={value} value={value}>
                {DISEASE_LABEL[value]}
              </option>
            ))}
          </select>
          <select
            value={platform}
            onChange={(event) => setPlatform(event.target.value)}
            aria-label="Platform"
            className="h-8 w-full border border-line bg-white px-1.5 text-[10px] text-ink-soft"
          >
            <option value="all">All platforms</option>
            {[...new Set(allSections.map((entry) => entry.platform).filter(Boolean))].map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </div>

        <p className="micro-label mt-4">
          Sections <span className="text-ink-faint">({visible.length})</span>
        </p>
        <div className="mt-2 grid max-h-[420px] gap-1.5 overflow-y-auto pr-1">
          {visible.map((entry) => (
            <button
              key={entry.id}
              type="button"
              onClick={() => setSelectedId(entry.id)}
              className={`border px-2.5 py-2 text-left transition-colors ${
                selectedId === entry.id
                  ? "border-primary bg-primary-wash"
                  : "border-line bg-white hover:border-primary/40"
              }`}
            >
              <span className="flex items-baseline justify-between gap-2">
                <span className="text-[12px] font-medium text-ink">{entry.short}</span>
                <span className="text-[9px] text-ink-faint">{entry.n_spots.toLocaleString("en-US")} spots</span>
              </span>
              <span className="mt-0.5 block truncate text-[9px] text-ink-faint">
                {entry.simulated ? "simulated · " : ""}
                {entry.platform ?? entry.assay}
              </span>
            </button>
          ))}
        </div>

        {payload && score ? (
          <>
            <p className="micro-label mt-5">Score</p>
            <div className="mt-2 grid gap-1">
              {payload.scores.map((entry) => (
                <button
                  key={entry.key}
                  type="button"
                  onClick={() => setScoreKey(entry.key)}
                  className={`flex items-center justify-between gap-2 border px-2 py-1.5 text-left text-[10px] ${
                    scoreKey === entry.key
                      ? "border-primary bg-primary-wash text-primary"
                      : "border-line bg-white text-ink-soft hover:border-primary/40"
                  }`}
                >
                  <span className="truncate">{entry.label}</span>
                </button>
              ))}
            </div>
            <div className="mt-4 border-t border-line pt-3">
              <p className="micro-label">Top labels</p>
              <div className="mt-2 grid gap-1">
                {payload.topLabels.slice(0, 6).map(([label, count]) => (
                  <div key={label} className="flex items-center justify-between gap-2 text-[10px]">
                    <span className="truncate text-ink-soft">{label}</span>
                    <span className="tabular shrink-0 text-ink-faint">{count}</span>
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : null}
      </aside>

      <section className="panel min-w-0 p-4 sm:p-5">
        {error ? (
          <div className="min-h-[460px] p-4 text-[12px] text-warm">{error}</div>
        ) : loading || !payload || !score ? (
          <div className="flex min-h-[460px] items-center justify-center gap-2 text-[12px] text-ink-soft">
            <Loader2 className="h-4 w-4 animate-spin text-primary" aria-hidden="true" />
            Loading spatial section
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-medium tracking-[0.04em] text-ink-faint">
                  Predicted spatial methylation · {payload.species}
                </p>
                <h2 className="mt-1 text-[22px] font-semibold text-ink">{payload.title}</h2>
                <p className="mt-1 text-[11px] text-ink-soft">
                  {payload.dataset} · {payload.assay} · {payload.n_spots.toLocaleString("en-US")} spots
                  {payload.simulated ? " · simulated section" : ""}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setView({ scale: 1, tx: 0, ty: 0 })}
                  className="btn btn-secondary h-8 px-2.5 text-[10px]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Reset
                </button>
                <button
                  type="button"
                  onClick={() => setView((current) => ({ ...current, scale: 1, tx: 0, ty: 0 }))}
                  className="btn btn-secondary h-8 px-2.5 text-[10px]"
                  title="Fit section"
                >
                  <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Fit
                </button>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2 text-[10px] text-ink-faint">
              <span className="border border-line bg-white px-2 py-1 text-ink-soft">{score.label}</span>
              <span>{payload.description}</span>
            </div>

            <div
              ref={wrapRef}
              className="relative mt-3 overflow-hidden border border-line bg-[#F7FAFE]"
            >
              <canvas
                ref={canvasRef}
                onMouseMove={(event) => setHover(pointFromEvent(event))}
                onMouseLeave={() => setHover(null)}
                onClick={(event) => {
                  const hit = pointFromEvent(event);
                  if (hit) setPicked(hit.spot);
                }}
                onWheel={handleWheel}
                onPointerDown={(event) => {
                  dragRef.current = { x: event.clientX, y: event.clientY, tx: view.tx, ty: view.ty };
                  event.currentTarget.setPointerCapture(event.pointerId);
                }}
                onPointerMove={(event) => {
                  if (!dragRef.current) return;
                  setView((current) => ({
                    ...current,
                    tx: dragRef.current!.tx + event.clientX - dragRef.current!.x,
                    ty: dragRef.current!.ty + event.clientY - dragRef.current!.y,
                  }));
                }}
                onPointerUp={(event) => {
                  dragRef.current = null;
                  event.currentTarget.releasePointerCapture(event.pointerId);
                }}
                className="block w-full cursor-crosshair touch-none"
                role="img"
                aria-label={`${payload.title} spatial predicted methylation map`}
              />
              {hover ? (
                <div
                  className="pointer-events-none absolute z-10 max-w-[220px] border border-line bg-white px-2 py-1 text-[10px] shadow-panel"
                  style={{
                    left: Math.min(hover.x + 12, 700),
                    top: Math.max(0, hover.y - 48),
                  }}
                >
                  <p className="font-medium text-ink">{hover.spot.label || "Unannotated spot"}</p>
                  <p className="mono text-ink-faint">
                    {score.label}: {formatValue(hover.spot.scores[score.key] ?? 0)}
                  </p>
                  {hover.spot.genes ? (
                    <p className="text-ink-faint">{hover.spot.genes} panel genes detected</p>
                  ) : null}
                </div>
              ) : null}
            </div>

            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[10px] text-ink-faint">
              <span>scroll to zoom · drag to pan · click a spot</span>
              <span className="inline-flex items-center gap-2">
                <span>{formatValue(domain?.min ?? score.min)}</span>
                <span
                  className="h-2 w-28"
                  style={{
                    background: (domain?.min ?? score.min) < 0 && (domain?.max ?? score.max) > 0
                      ? "linear-gradient(90deg, rgb(33,102,172), rgb(247,249,252), rgb(178,24,43))"
                      : "linear-gradient(90deg, rgb(247,251,255), rgb(158,201,225), rgb(8,48,107))",
                  }}
                />
                <span>{formatValue(domain?.max ?? score.max)}</span>
              </span>
            </div>

            {picked ? (
              <div className="mt-3 grid gap-px border border-line bg-line sm:grid-cols-3">
                <div className="bg-white px-3 py-2">
                  <p className="uppercase text-ink-faint">Selected spot</p>
                  <p className="mt-1 text-[12px] font-medium text-ink">{picked.label || "Unannotated"}</p>
                </div>
                <div className="bg-white px-3 py-2">
                  <p className="uppercase text-ink-faint">{score.label}</p>
                  <p className="tabular mt-1 text-[12px] font-medium text-ink">
                    {formatValue(picked.scores[score.key] ?? 0)}
                  </p>
                </div>
                <div className="bg-white px-3 py-2">
                  <p className="uppercase text-ink-faint">Panel genes</p>
                  <p className="tabular mt-1 text-[12px] font-medium text-ink">
                    {picked.genes ?? "—"}
                  </p>
                </div>
              </div>
            ) : null}

            <p className="mt-3 text-[9px] leading-relaxed text-ink-faint">
              Predicted methylation program scores from CPGMoE-SC-V4; not measured methylation.
              Each spot is a spatial barcode from the source section.
            </p>
          </>
        )}
      </section>
    </div>
  );
}
