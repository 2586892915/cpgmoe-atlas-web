import { describe, expect, it } from "vitest";

import {
  DatasetMasterSchema,
  buildDatasetMaster,
  parseDatasetMaster,
  summarizeDatasetMaster,
  toAtlasDatasets,
} from "@/lib/dataset-master";

const provenance = {
  audit_id: "audit_20261208_human_scRNA",
  audit_script: "scripts/audit_human_scrna.py",
  audit_artifact: "audit/dataset_summary.parquet",
  artifact_sha256: "a".repeat(64),
  audited_at: "2026-12-08T05:00:00Z",
};

function validMaster() {
  return {
    schema_version: 1 as const,
    master_id: "dataset_master_20261208",
    generated_at: "2026-12-08T05:10:00Z",
    source_audit_ids: [provenance.audit_id],
    datasets: [
      {
        dataset_id: "CELLXGENE_LUNG_001",
        title: "Audited human lung dataset",
        species: "Homo sapiens" as const,
        tissue: "lung",
        assay: "10x 3' v3",
        n_cells: 1250,
        n_donors: 4,
        n_files: 1,
        n_source_records: 1400,
        cell_count_basis: "audited_unique_cells" as const,
        status: "predicted" as const,
        evidence_tier: "A" as const,
        license_status: "approved" as const,
        provenance,
      },
    ],
  };
}

describe("DatasetMasterSchema", () => {
  it("accepts a provenance-complete audited dataset", () => {
    const master = parseDatasetMaster(validMaster());
    expect(master.datasets).toHaveLength(1);
    expect(master.datasets[0].provenance.audit_id).toBe(provenance.audit_id);
  });

  it("rejects synthetic records in the audited master", () => {
    const input = validMaster();
    input.datasets[0].status = "synthetic_demo" as "predicted";
    expect(() => parseDatasetMaster(input)).toThrow();
  });

  it("rejects duplicate dataset identifiers", () => {
    const input = validMaster();
    input.datasets.push({ ...input.datasets[0] });
    const result = DatasetMasterSchema.safeParse(input);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toContain("Duplicate dataset_id");
    }
  });

  it("requires dataset provenance to reference a declared audit", () => {
    const input = validMaster();
    input.source_audit_ids = ["audit_for_a_different_output"];
    const result = DatasetMasterSchema.safeParse(input);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toContain("declared source audit");
    }
  });

  it("does not allow an unexplained null cell count", () => {
    const input = validMaster();
    input.datasets[0].n_cells = null as unknown as number;
    const result = DatasetMasterSchema.safeParse(input);
    expect(result.success).toBe(false);
  });

  it("requires a counting basis when cells are reported", () => {
    const input = validMaster();
    input.datasets[0].cell_count_basis = "unavailable" as "audited_unique_cells";
    const result = DatasetMasterSchema.safeParse(input);
    expect(result.success).toBe(false);
  });
});

describe("dataset master helpers", () => {
  it("builds a deterministic master with sorted identifiers", () => {
    const input = validMaster();
    input.datasets[0].dataset_id = "CELLXGENE_LUNG_002";
    input.datasets.push({
      ...input.datasets[0],
      dataset_id: "CELLXGENE_LUNG_001",
    });
    input.source_audit_ids.push("audit_0001");
    const master = buildDatasetMaster(input);
    expect(master.datasets.map((dataset) => dataset.dataset_id)).toEqual([
      "CELLXGENE_LUNG_001",
      "CELLXGENE_LUNG_002",
    ]);
    expect(master.source_audit_ids).toEqual([
      "audit_0001",
      provenance.audit_id,
    ]);
  });

  it("withholds the total when any audited cell count is unknown", () => {
    const input = validMaster();
    const raw = {
      ...input,
      datasets: [
        input.datasets[0],
        {
          ...input.datasets[0],
          dataset_id: "CELLXGENE_LUNG_002",
          n_cells: null,
          cell_count_basis: "unavailable" as const,
          status: "metadata_only" as const,
          license_status: "pending" as const,
        },
      ],
    };
    const summary = summarizeDatasetMaster(parseDatasetMaster(raw));
    expect(summary.dataset_count).toBe(2);
    expect(summary.total_cells).toBeNull();
    expect(summary.by_status.predicted).toBe(1);
    expect(summary.by_status.metadata_only).toBe(1);
    expect(summary.license_pending_count).toBe(1);
  });

  it("returns only fields admitted by the shared AtlasDataset contract", () => {
    const datasets = toAtlasDatasets(parseDatasetMaster(validMaster()));
    expect(datasets[0]).toMatchObject({
      dataset_id: "CELLXGENE_LUNG_001",
      n_cells: 1250,
      status: "predicted",
      evidence_tier: "A",
      license_status: "approved",
    });
    expect(datasets[0]).not.toHaveProperty("provenance");
    expect(datasets[0]).not.toHaveProperty("n_source_records");
  });
});
