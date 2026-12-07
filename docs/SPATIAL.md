# Spatial methylation page

`/spatial` shows per-spot predicted methylation programs from
`CPGMoE-SC-V4` on five human spatial transcriptomics sections.

## Sections

| Page id | Source | Section | Spots |
| --- | --- | --- | ---: |
| `dlpfc_151673` | spatialLIBD | DLPFC 151673 | 3,639 |
| `breast_GSM7782699` | GSE243275 | Breast FFPE | 4,992 |
| `gbm_GBM1` | GSE194329 | GBM1 | 4,764 |
| `heart_control_P1` | Kuppe et al. 2022 | Heart control P1 | 4,992 |
| `heart_ischemic_P3` | Kuppe et al. 2022 | Heart ischemic P3 | 4,992 |

## Data contract

- Source files are the V4 per-spot TSVs in
  `CPGMoE_V4_ATLAS_20261204/pillar2_spatial/outputs`.
- Only valid-position spots are exported.
- Coordinates are the source section coordinates; the viewer fits them to the
  canvas and supports wheel zoom, drag pan, hover and click.
- Scores are predicted methylation module scores from `CPGMoE-SC-V4`, not
  measured methylation.
- The displayed color domain is the 2nd–98th percentile of the selected score,
  so the legend is a visualization range rather than a hard biological cutoff.

## Files

```text
public/spatial/catalog.json
public/spatial/dlpfc_151673.json
public/spatial/breast_GSM7782699.json
public/spatial/gbm_GBM1.json
public/spatial/heart_control_P1.json
public/spatial/heart_ischemic_P3.json
```

The full source TSVs remain on the server; the website only receives compact
per-spot JSON.

## Not yet included

`GSE270498` is a mouse Spatial-DMT dataset with processed Seurat RDS objects
containing RNA, methylation levels and residuals. The five objects are
downloaded and verified on the server, but object-level extraction is pending
the R/Seurat environment fix. It should be added as a separate **measured**
spatial section, not mixed with the human predicted maps.
