import { z } from "zod";

import {
  EvidenceTierSchema,
  LicenseStatusSchema,
  type AtlasDataset,
} from "@/lib/schemas";

const IdentifierSchema = z
  .string()
  .min(3)
  .max(160)
  .regex(/^[A-Za-z0-9][A-Za-z0-9._:-]*$/);

const Sha256Schema = z.string().regex(/^[a-f0-9]{64}$/);

export const AuditedDataStatusSchema = z.enum([
  "metadata_only",
  "rna_qc_passed",
  "encoded",
  "predicted",
  "restricted",
  "excluded",
]);

export const CellCountBasisSchema = z.enum([
  "audited_unique_cells",
  "audited_primary_cells",
  "unavailable",
]);

export const DatasetAuditProvenanceSchema = z
  .object({
    audit_id: IdentifierSchema,
    audit_script: z.string().min(1),
    audit_artifact: z.string().min(1),
    artifact_sha256: Sha256Schema,
    audited_at: z.string().datetime({ offset: true }),
    upstream_accession: z.string().min(1).optional(),
    notes: z.string().min(1).optional(),
  })
  .strict();

export const DatasetMasterRecordSchema = z
  .object({
    dataset_id: IdentifierSchema,
    collection_id: z.string().min(1).optional(),
    title: z.string().min(1),
    species: z.literal("Homo sapiens"),
    tissue: z.string().min(1).optional(),
    disease: z.string().min(1).optional(),
    assay: z.string().min(1).optional(),
    n_cells: z.number().int().nonnegative().nullable(),
    n_donors: z.number().int().nonnegative().nullable(),
    n_files: z.number().int().nonnegative(),
    n_source_records: z.number().int().nonnegative(),
    cell_count_basis: CellCountBasisSchema,
    source_url: z.string().url().optional(),
    status: AuditedDataStatusSchema,
    evidence_tier: EvidenceTierSchema,
    license_status: LicenseStatusSchema,
    provenance: DatasetAuditProvenanceSchema,
  })
  .strict()
  .superRefine((record, context) => {
    if (record.n_cells === null && record.cell_count_basis !== "unavailable") {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["cell_count_basis"],
        message: "A null cell count must use cell_count_basis=unavailable.",
      });
    }
    if (record.n_cells !== null && record.cell_count_basis === "unavailable") {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["cell_count_basis"],
        message: "A numeric cell count must declare its audited counting basis.",
      });
    }
  });

export const DatasetMasterSchema = z
  .object({
    schema_version: z.literal(1),
    master_id: IdentifierSchema,
    generated_at: z.string().datetime({ offset: true }),
    source_audit_ids: z.array(IdentifierSchema).min(1),
    datasets: z.array(DatasetMasterRecordSchema).min(1),
    notes: z.string().min(1).optional(),
  })
  .strict()
  .superRefine((master, context) => {
    const seen = new Set<string>();
    master.datasets.forEach((dataset, index) => {
      if (seen.has(dataset.dataset_id)) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["datasets", index, "dataset_id"],
          message: `Duplicate dataset_id: ${dataset.dataset_id}`,
        });
      }
      seen.add(dataset.dataset_id);

      if (!master.source_audit_ids.includes(dataset.provenance.audit_id)) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["datasets", index, "provenance", "audit_id"],
          message: "Dataset provenance must reference a declared source audit.",
        });
      }
    });
  });

export type AuditedDataStatus = z.infer<typeof AuditedDataStatusSchema>;
export type CellCountBasis = z.infer<typeof CellCountBasisSchema>;
export type DatasetAuditProvenance = z.infer<
  typeof DatasetAuditProvenanceSchema
>;
export type DatasetMasterRecord = z.infer<typeof DatasetMasterRecordSchema>;
export type DatasetMaster = z.infer<typeof DatasetMasterSchema>;

export type DatasetMasterSummary = {
  dataset_count: number;
  total_cells: number | null;
  by_status: Record<AuditedDataStatus, number>;
  license_pending_count: number;
  license_restricted_count: number;
};

export function parseDatasetMaster(input: unknown): DatasetMaster {
  return DatasetMasterSchema.parse(input);
}

export function buildDatasetMaster(
  input: Omit<DatasetMaster, "schema_version">,
): DatasetMaster {
  return DatasetMasterSchema.parse({
    schema_version: 1,
    ...input,
    source_audit_ids: Array.from(new Set(input.source_audit_ids)).sort(),
    datasets: [...input.datasets].sort((a, b) =>
      a.dataset_id.localeCompare(b.dataset_id),
    ),
  });
}

export function summarizeDatasetMaster(
  master: DatasetMaster,
): DatasetMasterSummary {
  const parsed = DatasetMasterSchema.parse(master);
  const byStatus = Object.fromEntries(
    AuditedDataStatusSchema.options.map((status) => [status, 0]),
  ) as Record<AuditedDataStatus, number>;
  let totalCells = 0;
  let allCountsKnown = true;

  for (const dataset of parsed.datasets) {
    byStatus[dataset.status] += 1;
    if (dataset.n_cells === null) {
      allCountsKnown = false;
    } else {
      totalCells += dataset.n_cells;
    }
  }

  return {
    dataset_count: parsed.datasets.length,
    total_cells: allCountsKnown ? totalCells : null,
    by_status: byStatus,
    license_pending_count: parsed.datasets.filter(
      (dataset) => dataset.license_status === "pending",
    ).length,
    license_restricted_count: parsed.datasets.filter(
      (dataset) => dataset.license_status === "restricted",
    ).length,
  };
}

export function toAtlasDatasets(master: DatasetMaster): AtlasDataset[] {
  return DatasetMasterSchema.parse(master).datasets.map((dataset) => ({
    dataset_id: dataset.dataset_id,
    collection_id: dataset.collection_id,
    title: dataset.title,
    species: dataset.species,
    tissue: dataset.tissue,
    disease: dataset.disease,
    assay: dataset.assay,
    n_cells: dataset.n_cells,
    n_donors: dataset.n_donors,
    source_url: dataset.source_url,
    status: dataset.status,
    evidence_tier: dataset.evidence_tier,
    license_status: dataset.license_status,
  }));
}
