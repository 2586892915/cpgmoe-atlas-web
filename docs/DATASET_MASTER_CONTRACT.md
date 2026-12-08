# Dataset master contract

This document defines the first integration slice from
[`INTEGRATION_PLAN.md`](INTEGRATION_PLAN.md): audit artifacts become one
versioned, provenance-bearing dataset master before any production provider or
public coverage count is enabled.

The runtime contract lives in `src/lib/dataset-master.ts`.

## Required invariants

1. `schema_version` is `1`.
2. Every dataset is human, has a stable identifier, and carries a status,
   evidence tier, license status, and audit provenance.
3. Every audit provenance record names the audit run, the script that produced
   it, the output artifact, the artifact SHA-256, and the audit timestamp.
4. Every dataset provenance `audit_id` must appear in the master-level
   `source_audit_ids`.
5. `dataset_id` values are unique.
6. `synthetic_demo` is not an audited status.
7. File counts and source-record counts remain separate from deduplicated cell
   counts.
8. A numeric `n_cells` must declare an audited counting basis. A null count must
   explicitly use `cell_count_basis: "unavailable"`.
9. Aggregate cell totals are withheld (`null`) if any dataset count is unknown.

## Record fields

| Field | Meaning |
| --- | --- |
| `dataset_id` | Stable public dataset identifier |
| `n_cells` | Deduplicated audited cells, or `null` when not established |
| `n_donors` | Audited donor count, or `null` when not established |
| `n_files` | Number of source files represented by the record |
| `n_source_records` | Pre-dedup file-level record count; never used as cell count |
| `cell_count_basis` | Exact audited counting basis, or `unavailable` |
| `status` | Lifecycle state after audit |
| `evidence_tier` | Curator-assigned evidence tier |
| `license_status` | Whether reuse is approved, pending, or restricted |
| `provenance` | Reproducible link to audit script, artifact, hash, and timestamp |

## Non-goals

- This contract does not publish datasets, coverage numbers, or predictions.
- It does not convert synthetic records into audited records.
- It does not replace license review or QC evidence.
- It does not permit frontend code to infer status, license state, or counts.
