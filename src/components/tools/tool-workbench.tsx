"use client";

import { useMemo, useRef, useState } from "react";
import { Check, Download, FileUp, Play, RotateCcw, Upload } from "lucide-react";
import { CCRES, GENE_LOCI, GROUP_KEYS } from "@/lib/mock-atlas";

type ToolId = "predict" | "compare" | "deconv";

const TABS: { id: ToolId; label: string; blurb: string }[] = [
  { id: "predict", label: "1 · RNA → methylation", blurb: "Upload a pseudobulk matrix, decode predicted β" },
  { id: "compare", label: "2 · Group comparison", blurb: "Two states, genome-wide Δβ" },
  { id: "deconv", label: "3 · WGBS deconvolution", blurb: "Estimate cell-type composition" },
];

const EXAMPLE_MATRIX = `gene,tumour_1,tumour_2,normal_1
HNF4A,842,791,1220
ALB,15230,14880,16010
APOA1,7320,7010,8450
SPI1,410,455,180
CD68,620,588,210
COL1A1,5120,5480,3210
PECAM1,880,910,760
ACT2,120,98,410
MYC,2210,2480,640
TP53,980,1020,880`;

function download(name: string, text: string) {
  const blob = new Blob([text], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = name;
  anchor.click();
  URL.revokeObjectURL(url);
}

function useRunner() {
  const [state, setState] = useState<"idle" | "running" | "done">("idle");
  const [step, setStep] = useState(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  function run(steps: string[], finish: () => void) {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setState("running");
    setStep(0);
    steps.forEach((_, i) => {
      timers.current.push(
        setTimeout(() => {
          setStep(i + 1);
          if (i === steps.length - 1) {
            setState("done");
            finish();
          }
        }, 700 * (i + 1)),
      );
    });
  }

  function reset() {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setState("idle");
    setStep(0);
  }

  return { state, step, run, reset };
}

/* ------------------------------------------------------------------ */

function PredictTool() {
  const [text, setText] = useState("");
  const [fileName, setFileName] = useState<string | null>(null);
  const [rows, setRows] = useState<{ cpg: string; gene: string; values: number[] }[]>([]);
  const { state, step, run, reset } = useRunner();
  const steps = ["Parsing matrix", "Encoding RNA (14,813 genes)", "Decoding panel CpGs", "Scoring out-of-distribution"];

  const samples = useMemo(() => {
    if (!text.trim()) return [];
    const [head, ...body] = text.trim().split(/\r?\n/);
    void head;
    return body.slice(0, 3).length ? ["sample_1", "sample_2"] : [];
  }, [text]);

  function loadExample() {
    setText(EXAMPLE_MATRIX);
    setFileName("example_pseudobulk.csv");
    reset();
    setRows([]);
  }

  function finish() {
    const genes = ["HNF4A", "ALB", "SPI1", "CD68", "COL1A1", "PECAM1", "MYC"];
    const out = CCRES.slice(0, 18).map((c, i) => ({
      cpg: `cg${String(100000 + i * 137).padStart(8, "0")}`,
      gene: genes[i % genes.length],
      values: [0.12 + (i % 5) * 0.11, 0.18 + (i % 4) * 0.12],
    }));
    setRows(out);
    void samples;
    void GENE_LOCI;
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div>
        <label className="micro-label" htmlFor="matrix">
          Pseudobulk matrix (CSV / TSV, ≤ 2,000 rows)
        </label>
        <textarea
          id="matrix"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setFileName(null);
            reset();
            setRows([]);
          }}
          rows={9}
          placeholder={"gene,sample_1,sample_2\nHNF4A,842,791\nALB,15230,14880"}
          className="mono mt-1 w-full border border-line bg-white p-3 text-[11px] leading-relaxed outline-none focus:border-primary"
        />
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <label className="inline-flex h-9 cursor-pointer items-center gap-2 border border-line bg-white px-3 text-[11px] text-ink-soft hover:border-primary/50">
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            Choose file
            <input
              type="file"
              accept=".csv,.tsv,.txt"
              className="hidden"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                setText(await file.text());
                setFileName(file.name);
                reset();
                setRows([]);
              }}
            />
          </label>
          <button type="button" onClick={loadExample} className="h-9 border border-line bg-white px-3 text-[11px] text-ink-soft hover:border-primary/50">
            Load example
          </button>
          <button
            type="button"
            disabled={!text.trim() || state === "running"}
            onClick={() => run(steps, finish)}
            className="inline-flex h-9 items-center gap-1.5 bg-primary px-3 text-[11px] font-semibold text-white disabled:opacity-40"
            style={{ borderRadius: 3 }}
          >
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
            {state === "running" ? "Running…" : "Run prediction"}
          </button>
          {state !== "idle" ? (
            <button type="button" onClick={reset} className="inline-flex h-9 items-center gap-1 border border-line px-2.5 text-[11px] text-ink-faint hover:text-ink">
              <RotateCcw className="h-3 w-3" aria-hidden="true" /> Reset
            </button>
          ) : null}
        </div>

        {state !== "idle" ? (
          <ol className="mt-4 grid gap-1.5">
            {steps.map((label, i) => (
              <li key={label} className="flex items-center gap-2 text-[11px]">
                <span
                  className={`flex h-4 w-4 items-center justify-center rounded-full text-[9px] ${
                    i < step ? "bg-primary text-white" : "border border-line text-ink-faint"
                  }`}
                >
                  {i < step ? <Check className="h-2.5 w-2.5" /> : i + 1}
                </span>
                <span className={i < step ? "text-ink" : "text-ink-faint"}>{label}</span>
              </li>
            ))}
          </ol>
        ) : null}

        {rows.length ? (
          <div className="mt-5 border border-line bg-white">
            <div className="flex items-center justify-between border-b border-line px-3 py-2">
              <p className="text-[12px] font-semibold text-ink">Predicted β · first 18 panel CpGs</p>
              <button
                type="button"
                onClick={() =>
                  download(
                    "cpgmoe_predictions.csv",
                    ["cpg,gene,sample_1,sample_2", ...rows.map((r) => `${r.cpg},${r.gene},${r.values[0]},${r.values[1]}`)].join("\n"),
                  )
                }
                className="inline-flex items-center gap-1 text-[10px] text-primary hover:underline"
              >
                <Download className="h-3 w-3" aria-hidden="true" /> CSV
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>CpG</th>
                    <th>Gene</th>
                    <th>sample_1</th>
                    <th>sample_2</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.cpg}>
                      <td className="mono">{r.cpg}</td>
                      <td>{r.gene}</td>
                      <td className="tabular">{r.values[0].toFixed(3)}</td>
                      <td className="tabular">{r.values[1].toFixed(3)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : null}
      </div>

      <aside className="space-y-3">
        <div className="border border-line bg-white px-3 py-3">
          <p className="micro-label">Job</p>
          <dl className="mt-2 grid gap-1 text-[11px]">
            <div className="flex justify-between gap-2">
              <dt className="text-ink-faint">Input</dt>
              <dd className="truncate text-ink-soft">{fileName ?? "inline text"}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-ink-faint">Panel</dt>
              <dd className="tabular text-ink-soft">485,403 CpGs</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-ink-faint">Status</dt>
              <dd className="text-ink-soft">{state === "running" ? `step ${step}/4` : state === "done" ? "completed" : "not started"}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-ink-faint">OOD score</dt>
              <dd className="tabular text-ink-soft">{state === "done" ? "0.21 (in domain)" : "—"}</dd>
            </div>
          </dl>
        </div>
        <p className="text-[10px] leading-relaxed text-ink-faint">
          Demo backend. The upload is parsed in the browser and the four steps plus the table are
          simulated for the interface; no sequence is encoded and no model is called.
        </p>
      </aside>
    </div>
  );
}

/* ------------------------------------------------------------------ */

const STATES = ["Normal", "Tumour", "Ischaemic", "Inflammatory"] as const;

function CompareTool() {
  const [a, setA] = useState<string>("Hepatocyte");
  const [b, setB] = useState<string>("Myeloid");
  const [stateA, setStateA] = useState<(typeof STATES)[number]>("Normal");
  const [stateB, setStateB] = useState<(typeof STATES)[number]>("Tumour");
  const [rows, setRows] = useState<{ ccre: string; cls: string; gene: string; delta: number }[]>([]);
  const { state, step, run, reset } = useRunner();
  const steps = ["Loading group vectors", "Scanning 2.0M cCREs", "Ranking by |Δβ|", "Annotating targets"];

  function finish() {
    const out = CCRES.slice(20, 40).map((c, i) => ({
      ccre: c.id,
      cls: c.cls,
      gene: c.gene,
      delta: Number(((i % 2 ? -1 : 1) * (0.05 + (i % 7) * 0.03)).toFixed(3)),
    }));
    out.sort((x, y) => Math.abs(y.delta) - Math.abs(x.delta));
    setRows(out);
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div>
        <div className="grid gap-3 sm:grid-cols-2">
          {[
            { title: "Group A", cell: a, setCell: setA, st: stateA, setSt: setStateA },
            { title: "Group B", cell: b, setCell: setB, st: stateB, setSt: setStateB },
          ].map((side) => (
            <div key={side.title} className="border border-line bg-white p-3">
              <p className="micro-label">{side.title}</p>
              <select
                value={side.cell}
                onChange={(e) => {
                  side.setCell(e.target.value);
                  reset();
                  setRows([]);
                }}
                className="mt-1 h-9 w-full border border-line bg-white px-2 text-[12px]"
              >
                {GROUP_KEYS.map((g) => (
                  <option key={g}>{g}</option>
                ))}
              </select>
              <div className="mt-2 flex flex-wrap gap-1">
                {STATES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => {
                      side.setSt(s);
                      reset();
                      setRows([]);
                    }}
                    className={`border px-2 py-0.5 text-[10px] ${
                      side.st === s ? "border-primary bg-primary-wash text-primary-dark" : "border-line text-ink-faint"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            disabled={a === b || state === "running"}
            onClick={() => run(steps, finish)}
            className="inline-flex h-9 items-center gap-1.5 bg-primary px-3 text-[11px] font-semibold text-white disabled:opacity-40"
            style={{ borderRadius: 3 }}
          >
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
            Run comparison
          </button>
          <button type="button" onClick={() => { setA("Hepatocyte"); setB("Myeloid"); setStateA("Normal"); setStateB("Tumour"); setRows([]); reset(); }} className="h-9 border border-line bg-white px-3 text-[11px] text-ink-soft hover:border-primary/50">
            Load example
          </button>
        </div>

        {state !== "idle" ? (
          <p className="mt-3 text-[11px] text-ink-soft">
            {state === "done" ? "Completed · " : "Running · "}
            {steps[Math.min(step, steps.length - 1)]}
          </p>
        ) : null}

        {rows.length ? (
          <div className="mt-4 border border-line bg-white">
            <div className="flex items-center justify-between border-b border-line px-3 py-2">
              <p className="text-[12px] font-semibold text-ink">
                Top cCREs · {a} ({stateA}) vs {b} ({stateB})
              </p>
              <button
                type="button"
                onClick={() => download("cpgmoe_delta.csv", ["ccre,class,gene,delta_beta", ...rows.map((r) => `${r.ccre},${r.cls},${r.gene},${r.delta}`)].join("\n"))}
                className="inline-flex items-center gap-1 text-[10px] text-primary hover:underline"
              >
                <Download className="h-3 w-3" aria-hidden="true" /> CSV
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>cCRE</th>
                    <th>Class</th>
                    <th>Gene</th>
                    <th>Δβ (A − B)</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.ccre}>
                      <td className="mono">{r.ccre}</td>
                      <td>{r.cls}</td>
                      <td>{r.gene}</td>
                      <td className={`tabular ${r.delta < 0 ? "text-[#2166ac]" : "text-[#b2182b]"}`}>
                        {r.delta > 0 ? "+" : ""}
                        {r.delta.toFixed(3)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : null}
      </div>

      <aside className="space-y-3">
        <div className="border border-line bg-white px-3 py-3 text-[11px] leading-relaxed text-ink-soft">
          <p className="micro-label mb-1">Scope</p>
          Genome-wide scan over 2.0M ENCODE4 cCREs plus the 450K panel, ranked by mean |Δβ|. The demo
          returns 20 representative cCREs; the full run would page through all of them.
        </div>
        <p className="text-[10px] leading-relaxed text-ink-faint">
          Simulated run. Group vectors are placeholders and the table is generated in the browser.
        </p>
      </aside>
    </div>
  );
}

/* ------------------------------------------------------------------ */

const LINEAGES = [
  "Hepatocyte",
  "Myeloid",
  "T cell",
  "B cell",
  "Endothelial",
  "Fibroblast",
  "Epithelial",
  "Neuron",
  "Oligodendrocyte",
  "Adipocyte",
];

function DeconvTool() {
  const [name, setName] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [mix, setMix] = useState<{ cell: string; fraction: number }[]>([]);
  const { state, step, run, reset } = useRunner();
  const steps = ["Reading methylation track", "Matching 1,680 UMR markers", "NNLS deconvolution", "Fitting diagnostics"];

  function finish() {
    const raw = LINEAGES.map((cell, i) => ({ cell, f: Math.max(0.01, 0.5 * Math.exp(-i / 2.4) + 0.05 * Math.sin(i * 2)) }));
    const total = raw.reduce((s, r) => s + r.f, 0);
    setMix(raw.map((r) => ({ cell: r.cell, fraction: Number((r.f / total).toFixed(3)) })));
  }

  const colors = ["#156e86", "#b2182b", "#5e3c99", "#e08214", "#1b7837", "#2166ac", "#a36a1f", "#4d4d4d", "#8dd3c7", "#fdb462"];

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div>
        <label className="micro-label" htmlFor="wgbs">
          Bulk WGBS / array file (BED, BigWig path or probe table)
        </label>
        <textarea
          id="wgbs"
          rows={5}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setName(null);
            reset();
            setMix([]);
          }}
          placeholder={"chr7\t157812877\t0.62\nchr7\t157918526\t0.48\n…"}
          className="mono mt-1 w-full border border-line bg-white p-3 text-[11px] leading-relaxed outline-none focus:border-primary"
        />
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <label className="inline-flex h-9 cursor-pointer items-center gap-2 border border-line bg-white px-3 text-[11px] text-ink-soft hover:border-primary/50">
            <FileUp className="h-3.5 w-3.5" aria-hidden="true" />
            Choose file
            <input
              type="file"
              className="hidden"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                setText((await file.text()).slice(0, 200_000));
                setName(file.name);
                reset();
                setMix([]);
              }}
            />
          </label>
          <button
            type="button"
            onClick={() => {
              setText("chr7\t157812877\t0.62\nchr7\t157918526\t0.48\nchr7\t158139476\t0.55");
              setName("example_bulk.tsv");
              reset();
              setMix([]);
            }}
            className="h-9 border border-line bg-white px-3 text-[11px] text-ink-soft hover:border-primary/50"
          >
            Load example
          </button>
          <button
            type="button"
            disabled={!text.trim() || state === "running"}
            onClick={() => run(steps, finish)}
            className="inline-flex h-9 items-center gap-1.5 bg-primary px-3 text-[11px] font-semibold text-white disabled:opacity-40"
            style={{ borderRadius: 3 }}
          >
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
            Run deconvolution
          </button>
        </div>

        {mix.length ? (
          <div className="mt-5 border border-line bg-white">
            <div className="flex items-center justify-between border-b border-line px-3 py-2">
              <p className="text-[12px] font-semibold text-ink">Estimated composition</p>
              <button
                type="button"
                onClick={() => download("cpgmoe_deconvolution.csv", ["cell_type,fraction", ...mix.map((m) => `${m.cell},${m.fraction}`)].join("\n"))}
                className="inline-flex items-center gap-1 text-[10px] text-primary hover:underline"
              >
                <Download className="h-3 w-3" aria-hidden="true" /> CSV
              </button>
            </div>
            <div className="px-4 py-4">
              <div className="flex h-6 w-full overflow-hidden border border-line">
                {mix.map((m, i) => (
                  <div key={m.cell} style={{ width: `${m.fraction * 100}%`, background: colors[i % colors.length] }} title={`${m.cell} ${(m.fraction * 100).toFixed(1)}%`} />
                ))}
              </div>
              <div className="mt-3 grid grid-cols-2 gap-x-6 gap-y-1 text-[11px] sm:grid-cols-3">
                {mix.map((m, i) => (
                  <div key={m.cell} className="flex items-center gap-2">
                    <span className="h-2 w-2" style={{ background: colors[i % colors.length] }} />
                    <span className="flex-1 truncate text-ink-soft">{m.cell}</span>
                    <span className="tabular text-ink">{(m.fraction * 100).toFixed(1)}%</span>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-[10px] text-ink-faint">Fit R² 0.91 · MAE 0.048 · 1,680 markers</p>
            </div>
          </div>
        ) : null}
      </div>

      <aside className="space-y-3">
        <div className="border border-line bg-white px-3 py-3">
          <p className="micro-label">Job</p>
          <dl className="mt-2 grid gap-1 text-[11px]">
            <div className="flex justify-between gap-2">
              <dt className="text-ink-faint">Input</dt>
              <dd className="truncate text-ink-soft">{name ?? "inline text"}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-ink-faint">Reference</dt>
              <dd className="text-ink-soft">14 lineages · 1,680 UMRs</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-ink-faint">Status</dt>
              <dd className="text-ink-soft">{state === "running" ? `step ${step}/4` : state === "done" ? "completed" : "not started"}</dd>
            </div>
          </dl>
        </div>
        <p className="text-[10px] leading-relaxed text-ink-faint">
          Simulated run. The composition is generated from a fixed vector for interface preview; no
          reference dictionary is fitted.
        </p>
      </aside>
    </div>
  );
}

/* ------------------------------------------------------------------ */

export function ToolWorkbench() {
  const [tab, setTab] = useState<ToolId>("predict");
  const current = TABS.find((t) => t.id === tab)!;

  return (
    <div>
      <div className="grid gap-px border border-line bg-line sm:grid-cols-3">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`bg-white px-4 py-3 text-left transition-colors ${
              tab === t.id ? "ring-1 ring-inset ring-primary" : "hover:bg-paper-tint"
            }`}
          >
            <p className={`text-[12px] font-semibold ${tab === t.id ? "text-primary" : "text-ink"}`}>{t.label}</p>
            <p className="mt-0.5 text-[10px] text-ink-faint">{t.blurb}</p>
          </button>
        ))}
      </div>

      <div className="mt-4 border border-line bg-white p-4 sm:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <p className="text-[13px] font-semibold text-ink">{current.label}</p>
          <span className="border border-warm/30 bg-warm-wash px-1.5 py-0.5 text-[9px] text-warm">Demo compute · simulated</span>
        </div>
        {tab === "predict" ? <PredictTool /> : tab === "compare" ? <CompareTool /> : <DeconvTool />}
      </div>
    </div>
  );
}
