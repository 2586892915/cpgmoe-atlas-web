/**
 * Deterministic mock content for the NAR-facing surfaces.
 *
 * Everything exported here is generated from a fixed seed so builds and
 * screenshots are reproducible. These are layout previews, not measurements:
 * pages that render them carry a "simulated" label.
 */

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export type CcreClass = "PLS" | "pELS" | "dELS" | "CA-CTCF" | "CA-H3K4me3";

export type Ccre = {
  id: string;
  chr: string;
  start: number;
  end: number;
  cls: CcreClass;
  gene: string;
  in450k: boolean;
  distanceToGene: number;
};

export type GeneLocus = {
  symbol: string;
  chr: string;
  start: number;
  end: number;
  strand: 1 | -1;
  exons: [number, number][];
  alias: string;
};

const GENES: [string, string, number, number, 1 | -1, string][] = [
  ["TP53", "chr17", 7668402, 7687550, 1, "P04637"],
  ["EGFR", "chr7", 55019017, 55211628, 1, "P00533"],
  ["MYC", "chr8", 127735434, 127742951, 1, "P01106"],
  ["BRCA1", "chr17", 43044295, 43125483, -1, "P38398"],
  ["BRCA2", "chr13", 32315474, 32400266, 1, "P51587"],
  ["PTPRN2", "chr7", 157539037, 158587788, -1, "Q92932"],
  ["CDKN2A", "chr9", 21967751, 21995043, -1, "P42771"],
  ["MLH1", "chr3", 36993332, 37050918, 1, "P40692"],
  ["APC", "chr5", 112707498, 112846239, 1, "P25054"],
  ["KRAS", "chr12", 25204789, 25250929, -1, "P01116"],
  ["PTEN", "chr10", 87863113, 87971930, 1, "P60484"],
  ["RB1", "chr13", 48303747, 48481890, 1, "P06400"],
  ["VHL", "chr3", 10141778, 10153667, 1, "P40337"],
  ["NF1", "chr17", 31094927, 31377677, 1, "P21359"],
  ["ALK", "chr2", 29190965, 29920025, -1, "Q9UM73"],
  ["BRAF", "chr7", 140719327, 140924929, 1, "P15056"],
  ["PIK3CA", "chr3", 179148114, 179240093, 1, "P42336"],
  ["IDH1", "chr2", 208236227, 208266074, 1, "O75874"],
  ["TERT", "chr5", 1253167, 1295047, -1, "O14746"],
  ["MYCN", "chr2", 15940550, 15947007, -1, "P04198"],
  ["SOX2", "chr3", 181711924, 181714436, 1, "P48431"],
  ["POU5F1", "chr6", 31164337, 31170682, 1, "Q01860"],
  ["NANOG", "chr12", 7787080, 7794105, 1, "Q9H9S0"],
  ["FOXA1", "chr14", 37589551, 37595985, 1, "P55317"],
  ["GATA3", "chr10", 8045381, 8075198, 1, "P23771"],
  ["ESR1", "chr6", 151656691, 152129619, 1, "P03372"],
  ["AR", "chrX", 67544032, 67730619, 1, "P10275"],
  ["SPI1", "chr11", 47376493, 47399520, 1, "P17947"],
  ["CEBPA", "chr19", 33299934, 33302564, 1, "P49715"],
  ["GATA1", "chrX", 48644962, 48652721, 1, "P15976"],
  ["PAX6", "chr11", 31784792, 31817905, -1, "P26367"],
  ["SOX10", "chr22", 37972386, 37987788, 1, "P56693"],
  ["OLIG2", "chr21", 33025916, 33029942, 1, "Q13516"],
  ["MBP", "chr18", 76978853, 77133684, 1, "P02686"],
  ["GFAP", "chr17", 44903380, 44916839, 1, "P14136"],
  ["CDX2", "chr13", 27960858, 27971140, 1, "Q99626"],
  ["HNF4A", "chr20", 44355699, 44434596, 1, "P41235"],
  ["ALB", "chr4", 73394874, 73420189, 1, "P02768"],
  ["APOA1", "chr11", 116835751, 116837950, 1, "P02647"],
  ["COL1A1", "chr17", 50184096, 50201691, 1, "P02452"],
  ["ACTA2", "chr10", 88939091, 89019485, 1, "P62736"],
  ["PECAM1", "chr17", 64319406, 64367661, 1, "P16284"],
  ["VWF", "chr12", 6119126, 6133856, 1, "P04275"],
  ["CD68", "chr17", 7579688, 7582110, 1, "P34810"],
  ["CD3D", "chr11", 118338954, 118342857, 1, "P04234"],
  ["MS4A1", "chr11", 60455848, 60470752, 1, "P11836"],
];

export const GENE_LOCI: GeneLocus[] = GENES.map(([symbol, chr, start, end, strand, alias]) => {
  const rnd = mulberry32(hash(symbol));
  const nExon = 4 + Math.floor(rnd() * 6);
  const span = end - start;
  const exons: [number, number][] = [];
  for (let i = 0; i < nExon; i++) {
    const at = start + Math.floor((span * (i + 0.5)) / nExon);
    const w = Math.max(120, Math.floor(span / (nExon * 7)));
    exons.push([at, Math.min(end, at + w)]);
  }
  return { symbol, chr, start, end, strand, exons, alias };
});

const CLASSES: CcreClass[] = ["PLS", "pELS", "dELS", "CA-CTCF", "CA-H3K4me3"];

function buildCcre(gene: GeneLocus): Ccre[] {
  const rnd = mulberry32(hash(`ccre:${gene.symbol}`));
  const out: Ccre[] = [];
  const n = 26;
  for (let i = 0; i < n; i++) {
    const cls = CLASSES[Math.min(CLASSES.length - 1, Math.floor(rnd() * CLASSES.length))];
    const flank = (rnd() - 0.5) * 600_000;
    const width = cls === "PLS" ? 300 + rnd() * 900 : 800 + rnd() * 2400;
    const center = (gene.start + gene.end) / 2 + flank;
    const start = Math.max(1, Math.round(center - width / 2));
    out.push({
      id: `EH38E${String(hash(`${gene.symbol}:${i}`) % 10_000_000).padStart(7, "0")}`,
      chr: gene.chr,
      start,
      end: start + Math.round(width),
      cls,
      gene: gene.symbol,
      in450k: rnd() < 0.18,
      distanceToGene: Math.round(Math.abs(center - (gene.start + gene.end) / 2)),
    });
  }
  return out.sort((a, b) => a.start - b.start);
}

export const CCRES: Ccre[] = GENE_LOCI.flatMap(buildCcre).sort((a, b) =>
  a.chr === b.chr ? a.start - b.start : a.chr.localeCompare(b.chr),
);

export const CCRE_BY_ID = new Map(CCRES.map((c) => [c.id, c]));

export const CCRE_CLASS_LABEL: Record<CcreClass, string> = {
  PLS: "Promoter-like",
  pELS: "Proximal enhancer",
  dELS: "Distal enhancer",
  "CA-CTCF": "CTCF-bound",
  "CA-H3K4me3": "H3K4me3",
};

export const CCRE_CLASS_COLOR: Record<CcreClass, string> = {
  PLS: "#b2182b",
  pELS: "#e08214",
  dELS: "#2166ac",
  "CA-CTCF": "#5e3c99",
  "CA-H3K4me3": "#1b7837",
};

export function geneForQuery(raw: string): GeneLocus | null {
  const q = raw.trim().toUpperCase();
  if (!q) return null;
  return (
    GENE_LOCI.find((g) => g.symbol === q) ??
    GENE_LOCI.find((g) => g.symbol.startsWith(q)) ??
    null
  );
}

export function ccreForQuery(raw: string): Ccre | null {
  return CCRE_BY_ID.get(raw.trim().toUpperCase()) ?? null;
}

export function parseRegion(raw: string): { chr: string; start: number; end: number } | null {
  const m = raw.trim().match(/^(chr(?:[0-9]{1,2}|X|Y)):([\d,]+)-([\d,]+)$/i);
  if (!m) return null;
  const start = Number(m[2].replace(/,/g, ""));
  const end = Number(m[3].replace(/,/g, ""));
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) return null;
  return { chr: m[1].toLowerCase().replace(/^chr/, "chr"), start, end };
}

/* ------------------------------------------------------------------ */
/* Per-CpG predicted tracks (layout preview)                           */
/* ------------------------------------------------------------------ */

export type TrackPoint = { pos: number; beta: number };

/**
 * Deterministic pseudo per-CpG track for a locus. Promoter and distal
 * enhancer centres are carved into the baseline so the browser shows the
 * expected "enhancer trough" shape.
 */
export function previewTrack(
  gene: GeneLocus,
  groupKey: string,
  window: { start: number; end: number },
  n = 240,
): TrackPoint[] {
  const rnd = mulberry32(hash(`${gene.symbol}:${groupKey}`));
  const phase = rnd() * Math.PI * 2;
  const base = 0.55 + rnd() * 0.25;
  const near = CCRES.filter(
    (c) => c.gene === gene.symbol && c.start >= window.start - 20_000 && c.end <= window.end + 20_000,
  );
  const pts: TrackPoint[] = [];
  const step = (window.end - window.start) / n;
  for (let i = 0; i < n; i++) {
    const pos = window.start + i * step;
    let v =
      base +
      0.06 * Math.sin((pos / (25_000 + 15_000 * rnd())) * Math.PI * 2 + phase) +
      (rnd() - 0.5) * 0.05;
    for (const c of near) {
      const centre = (c.start + c.end) / 2;
      const width = Math.max(600, (c.end - c.start) * 0.9);
      const depth = c.cls === "PLS" ? 0.42 : c.cls === "pELS" ? 0.3 : 0.2;
      v -= depth * Math.exp(-(((pos - centre) / width) ** 2));
    }
    pts.push({ pos, beta: Math.max(0.02, Math.min(0.98, v)) });
  }
  return pts;
}

export const GROUP_KEYS = [
  "Hepatocyte",
  "Myeloid",
  "Oligodendrocyte",
  "Fibroblast",
  "Endothelial",
  "T cell",
] as const;

/* ------------------------------------------------------------------ */
/* Variants                                                            */
/* ------------------------------------------------------------------ */

export type Variant = {
  rsid: string;
  chr: string;
  pos: number;
  ref: string;
  alt: string;
  gene: string;
  trait: string;
  motif: string;
  motifDelta: number;
  source: "GTEx" | "GoDMC" | "BLUEPRINT" | "GWAS Catalog";
  pvalue: number;
  ccre: string;
  deltas: { cell: string; delta: number }[];
};

const TRAITS: [string, string[]][] = [
  ["Breast cancer", ["ESR1", "GATA3", "FOXA1"]],
  ["Lung adenocarcinoma", ["EGFR", "TP53", "MYC"]],
  ["Glioblastoma", ["SOX2", "OLIG2", "GFAP"]],
  ["Crohn disease", ["CDX2", "HNF4A", "APOA1"]],
  ["Type 2 diabetes", ["HNF4A", "ALB", "PTEN"]],
  ["Rheumatoid arthritis", ["SPI1", "CD68", "CD3D"]],
  ["Multiple sclerosis", ["MBP", "OLIG2", "SOX10"]],
  ["Chronic lymphocytic leukemia", ["MS4A1", "SPI1", "MYC"]],
  ["Melanoma", ["BRAF", "SOX10", "MITF"]],
  ["Colorectal cancer", ["APC", "KRAS", "CDX2"]],
  ["Coronary artery disease", ["PECAM1", "VWF", "COL1A1"]],
  ["Asthma", ["GATA3", "CD3D", "ACTA2"]],
];

const MOTIFS = ["AP-1", "ETS", "SOX", "RUNX", "GATA", "HNF4A", "SPI1", "CTCF", "PAX6", "TEAD4"];
const CELLS = ["Hepatocyte", "Myeloid", "Oligodendrocyte", "Fibroblast", "Endothelial", "T cell", "B cell", "Neuron", "Epithelial", "Smooth muscle"];

function buildVariants(): Variant[] {
  const out: Variant[] = [];
  for (const [trait, genes] of TRAITS) {
    for (const symbol of genes.slice(0, 3)) {
      const gene = GENE_LOCI.find((g) => g.symbol === symbol);
      if (!gene) continue;
      for (let k = 0; k < 3; k++) {
        const rnd = mulberry32(hash(`var:${trait}:${symbol}:${k}`));
        const ccre = CCRES.filter((c) => c.gene === symbol)[k * 3] ?? CCRES[0];
        const pos = ccre.start + Math.floor((ccre.end - ccre.start) * (0.2 + rnd() * 0.6));
        const deltas = CELLS.map((cell) => ({
          cell,
          delta: Number(((rnd() - 0.55) * 0.6).toFixed(3)),
        })).sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta));
        out.push({
          rsid: `rs${100000 + ((hash(`${trait}${symbol}${k}`) % 8999999) | 0)}`,
          chr: gene.chr,
          pos,
          ref: ["A", "C", "G", "T"][Math.floor(rnd() * 4)],
          alt: ["A", "C", "G", "T"][Math.floor(rnd() * 4)],
          gene: symbol,
          trait,
          motif: MOTIFS[Math.floor(rnd() * MOTIFS.length)],
          motifDelta: Number((0.5 + rnd() * 0.45).toFixed(3)),
          source: (["GTEx", "GoDMC", "BLUEPRINT", "GWAS Catalog"] as const)[Math.floor(rnd() * 4)],
          pvalue: Number((10 ** (-4 - rnd() * 8)).toExponential(2)),
          ccre: ccre.id,
          deltas,
        });
      }
    }
  }
  return out;
}

export const VARIANTS: Variant[] = buildVariants();
export const VARIANT_BY_ID = new Map(VARIANTS.map((v) => [v.rsid, v]));

/* ------------------------------------------------------------------ */
/* Extra spatial sections (layout preview)                             */
/* ------------------------------------------------------------------ */

export type MockSection = {
  id: string;
  title: string;
  short: string;
  organ: string;
  disease: "normal" | "tumour" | "ischaemic" | "inflammatory";
  platform: "Visium" | "Visium FFPE" | "Visium HD 24 µm";
  n_spots: number;
  simulated: true;
};

const SPATIAL_EXTRA: [string, string, MockSection["disease"], MockSection["platform"], number][] = [
  ["Human brain · DLPFC 151674", "DLPFC 2", "normal", "Visium", 3460],
  ["Human brain · DLPFC 151675", "DLPFC 3", "normal", "Visium", 3512],
  ["Human liver · normal", "Liver", "normal", "Visium", 4200],
  ["Human kidney · normal", "Kidney", "normal", "Visium", 3980],
  ["Human intestine · normal", "Intestine", "normal", "Visium HD 24 µm", 5120],
  ["Human lung · normal", "Lung", "normal", "Visium", 4470],
  ["Breast · DCIS", "Breast DCIS", "tumour", "Visium FFPE", 4992],
  ["Colorectal · tumour core", "CRC core", "tumour", "Visium HD 24 µm", 5300],
  ["Colorectal · invasive front", "CRC front", "tumour", "Visium HD 24 µm", 5150],
  ["GBM · recurrent", "GBM rec", "tumour", "Visium", 4810],
  ["Heart · fibrotic border", "Heart border", "ischaemic", "Visium", 4992],
  ["Lung · COVID-19", "Lung COVID", "inflammatory", "Visium", 4600],
  ["Skin · psoriasis", "Skin PSO", "inflammatory", "Visium", 4300],
];

export const MOCK_SECTIONS: MockSection[] = SPATIAL_EXTRA.map(
  ([title, short, disease, platform, n_spots], idx) => ({
    id: `mock_${idx}`,
    title,
    short,
    organ: title.split("·")[0].replace("Human", "").trim(),
    disease,
    platform,
    n_spots,
    simulated: true,
  }),
);

/** Deterministic blob-shaped spot layout for a mock section. */
export function mockSpots(section: MockSection) {
  const rnd = mulberry32(hash(section.id));
  const side = Math.ceil(Math.sqrt(section.n_spots));
  const spots: { x: number; y: number; label: string; scores: Record<string, number>; genes: number }[] = [];
  const labels = ["stroma", "epithelium", "immune", "vascular", "neural"];
  let made = 0;
  for (let gy = 0; gy < side && made < section.n_spots; gy++) {
    for (let gx = 0; gx < side && made < section.n_spots; gx++) {
      const nx = (gx / side) * 2 - 1;
      const ny = (gy / side) * 2 - 1;
      if (nx * nx + ny * ny > 0.86 + 0.10 * Math.sin(nx * 3.1)) continue;
      const wave = 0.5 + 0.5 * Math.sin(nx * 2.4 + ny * 1.7);
      spots.push({
        x: gx * 10,
        y: gy * 10,
        label: labels[Math.floor(rnd() * labels.length)],
        scores: {
          module: Number((0.22 + wave * 0.5 + rnd() * 0.05).toFixed(3)),
          delta_beta: Number((-0.12 + wave * 0.28 + rnd() * 0.03).toFixed(3)),
          control: Number((0.2 + rnd() * 0.08).toFixed(3)),
          enhancer: Number((-0.22 + wave * 0.36 + rnd() * 0.04).toFixed(3)),
        },
        genes: 800 + Math.floor(rnd() * 2600),
      });
      made += 1;
    }
  }
  return spots;
}

/* ------------------------------------------------------------------ */
/* Confidence                                                          */
/* ------------------------------------------------------------------ */

export type Confidence = "High" | "Medium" | "Exploratory";

export function confidenceFor(group: {
  group_id?: number;
  group_index?: number;
  n_cells: number;
  n_donors: number;
  n_datasets: number;
}): { level: Confidence; distance: number; coverage: number } {
  const id = group.group_id ?? group.group_index ?? 0;
  const rnd = mulberry32(hash(`conf:${id}:${group.n_cells}:${group.n_donors}`));
  const distance = Number((0.18 + rnd() * 0.42).toFixed(3));
  const coverage = Number((0.6 + rnd() * 0.38).toFixed(2));
  const strong = group.n_cells >= 500 && group.n_donors >= 3 && group.n_datasets >= 2;
  const ok = group.n_cells >= 100 && group.n_donors >= 2;
  return { level: strong ? "High" : ok ? "Medium" : "Exploratory", distance, coverage };
}

export const CONFIDENCE_LABEL: Record<Confidence, string> = {
  High: "High confidence",
  Medium: "Medium confidence",
  Exploratory: "Exploratory",
};

/* ------------------------------------------------------------------ */
/* Spatial score labels and mock payloads                              */
/* ------------------------------------------------------------------ */

/** Public, biology-facing names for stored score keys. */
export const SCORE_LABELS: Record<string, string> = {
  WM_score: "White matter program",
  L2_3_score: "L2/3 program",
  L5_6_score: "L5/6 program",
  random_blind_dels_score: "Distal-enhancer background",
  E2_probability: "Enhancer module Δβ",
  net_score: "Predicted module score",
  module_score: "Enhancer module score",
  control_score: "Background control",
  T2_net_score: "T2 reversion module",
  T2_score: "T2 program",
  module: "Enhancer module score",
  delta_beta: "Predicted Δβ",
  control: "Background control",
  enhancer: "Distal-enhancer Δβ",
};

export const DISEASE_LABEL: Record<MockSection["disease"], string> = {
  normal: "Normal",
  tumour: "Tumour",
  ischaemic: "Ischaemic",
  inflammatory: "Inflammatory",
};

export type MockSpatialPayload = {
  id: string;
  title: string;
  short: string;
  dataset: string;
  species: string;
  assay: string;
  section: string;
  description: string;
  organ: string;
  disease: MockSection["disease"];
  platform: MockSection["platform"];
  simulated: true;
  n_spots: number;
  defaultScore: string;
  scores: { key: string; label: string; min: number; max: number; mean: number }[];
  topLabels: [string, number][];
  spots: ReturnType<typeof mockSpots>;
};

/** Builds a complete, deterministic section payload so the viewer needs no fetch. */
export function mockSpatialPayload(section: MockSection): MockSpatialPayload {
  const spots = mockSpots(section);
  const keys = ["module", "enhancer", "delta_beta", "control"];
  const scores = keys.map((key) => {
    const values = spots.map((s) => s.scores[key]);
    const min = Math.min(...values);
    const max = Math.max(...values);
    const mean = values.reduce((a, b) => a + b, 0) / (values.length || 1);
    return {
      key,
      label: SCORE_LABELS[key] ?? key,
      min: Number(min.toFixed(4)),
      max: Number(max.toFixed(4)),
      mean: Number(mean.toFixed(4)),
    };
  });
  const counts = new Map<string, number>();
  for (const spot of spots) counts.set(spot.label, (counts.get(spot.label) ?? 0) + 1);
  const topLabels = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([label, count]) => [label, count] as [string, number]);

  return {
    id: section.id,
    title: section.title,
    short: section.short,
    dataset: "Simulated preview",
    species: "Homo sapiens",
    assay: section.platform,
    section: "—",
    description: `${section.title}; simulated spot layout for interface preview.`,
    organ: section.organ,
    disease: section.disease,
    platform: section.platform,
    simulated: true,
    n_spots: spots.length,
    defaultScore: "module",
    scores,
    topLabels,
    spots,
  };
}

