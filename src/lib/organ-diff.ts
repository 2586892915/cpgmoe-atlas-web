import { fullGroups, fullMeta, readFullMatrix } from "@/lib/full-profiles";
import { getProbeByIndex } from "@/lib/probes";
import { humanize } from "@/lib/format";

export type DiffRow = {
  cpg_id: string;
  chr: string | null;
  pos: number | null;
  genes: string | null;
  a: number;
  b: number;
  delta: number;
};

export type OrganDiff = {
  a: { index: number; label: string };
  b: { index: number; label: string };
  n_cpgs: number;
  mean_abs_delta: number;
  n_above_0_2: number;
  n_above_0_3: number;
  pearson_r: number;
  top: DiffRow[];
};

/**
 * Full-panel comparison of two organ-system groups. Reads the 7.8 MB organ
 * matrix once, then ranks every CpG by |Δβ|. Real model output, no sampling.
 */
export async function organDiff(aIndex: number, bIndex: number, limit = 40): Promise<OrganDiff> {
  const meta = fullMeta("organ");
  const groups = fullGroups("organ");
  const n = meta.n_groups;
  if (
    !Number.isInteger(aIndex) ||
    !Number.isInteger(bIndex) ||
    aIndex < 0 ||
    bIndex < 0 ||
    aIndex >= n ||
    bIndex >= n ||
    aIndex === bIndex
  ) {
    throw new Error("invalid organ pair");
  }

  const matrix = await readFullMatrix("organ");
  const nCpgs = meta.n_cpgs;

  const deltas = new Float32Array(nCpgs);
  let sumAbs = 0;
  let above02 = 0;
  let above03 = 0;
  let sumA = 0;
  let sumB = 0;
  let sumAA = 0;
  let sumBB = 0;
  let sumAB = 0;

  for (let index = 0; index < nCpgs; index += 1) {
    const offset = index * n;
    const a = matrix[offset + aIndex] / 255;
    const b = matrix[offset + bIndex] / 255;
    const delta = a - b;
    deltas[index] = delta;
    const abs = Math.abs(delta);
    sumAbs += abs;
    if (abs >= 0.2) above02 += 1;
    if (abs >= 0.3) above03 += 1;
    sumA += a;
    sumB += b;
    sumAA += a * a;
    sumBB += b * b;
    sumAB += a * b;
  }

  const meanA = sumA / nCpgs;
  const meanB = sumB / nCpgs;
  const cov = sumAB / nCpgs - meanA * meanB;
  const varA = sumAA / nCpgs - meanA * meanA;
  const varB = sumBB / nCpgs - meanB * meanB;
  const pearson = cov / Math.sqrt(varA * varB || 1);

  const top = [...deltas.keys()]
    .sort((x, y) => Math.abs(deltas[y]) - Math.abs(deltas[x]))
    .slice(0, limit)
    .flatMap((index) => {
      const probe = getProbeByIndex(index);
      if (!probe) return [];
      const offset = index * n;
      return [
        {
          cpg_id: probe.probe_id,
          chr: probe.chr,
          pos: probe.pos,
          genes: probe.genes,
          a: Number((matrix[offset + aIndex] / 255).toFixed(3)),
          b: Number((matrix[offset + bIndex] / 255).toFixed(3)),
          delta: Number(deltas[index].toFixed(3)),
        },
      ];
    });

  return {
    a: { index: aIndex, label: humanize(groups[aIndex]?.group_label ?? "") },
    b: { index: bIndex, label: humanize(groups[bIndex]?.group_label ?? "") },
    n_cpgs: nCpgs,
    mean_abs_delta: Number((sumAbs / nCpgs).toFixed(4)),
    n_above_0_2: above02,
    n_above_0_3: above03,
    pearson_r: Number(pearson.toFixed(3)),
    top,
  };
}
