---
title: "BIMScript: Material-Aware Structured Scene Programs for BIM Ingestion"
authors:
- admin
- Thomas B. Moeslund
- Andreas Møgelmose
date: "2026-08-19T00:00:00Z"
doi: "10.48550/arXiv.2608.21447"

# Publication type (CSL): article-journal, conference-paper, preprint, thesis, ...
publication_types: ["conference-paper"]

# Publication name and optional abbreviated publication name.
publication: "*TwinWorld: Visual Intelligence for Built Environment Digital Twins, ECCV 2026 Workshop*"
publication_short: "ECCV 2026 TwinWorld Workshop"

abstract: 'Structured-language models such as SceneScript reconstruct a scene as a short program of parametric commands, an editable and semantically explicit representation. We ask three questions that stand between such models and automated ingestion of existing buildings into BIM tools, studied here on synthetic scans: what is the scene made of, how fast can it be produced, and exactly where is each element. BIMScript answers all three within one grammar. First, we extend the layout language with per-element material and condition attributes, supervised by a vision-language-model material-passport corpus we build over 100k synthetic scenes (1.9M pseudo-labeled elements), and route image appearance to the material tokens through a lifted-feature encoder. Second, we show that autoregressive decoding of these programs is dominated not by compute but by kernel-launch and host-synchronization overhead, and remove it with an output-exact CUDA-graph decoder (3.4×) plus a grammar-parallel, tolerance-verified draft-and-verify scheme that exploits the deterministic entity schema. Third, we address the model''s 5 cm token-grid granularity with training-free geometric snapping and a hybrid discrete–continuous decoder head that regresses a sub-bin offset. Because each command maps one-to-one onto a native Revit object, we validate direct ingestion end to end with a working add-in and its IFC4 export, and the program''s language form supports LLM-driven, sustainability-aware reasoning over the built asset.'

# Summary shown on publication cards.
summary: 'BIMScript turns a point cloud and egocentric keyframes into a structured scene program in which every wall, door and window carries a material and a condition, decodes it 3.4× faster with an output-exact CUDA-graph decoder, and places elements beyond the 5 cm token grid. Each command maps one-to-one onto a native Revit object.'

tags:
- XRAI4AEC
- BIM
- Scan-to-BIM
- AEC
- ComputerVision
- DigitalTwins
- LLM
- Sustainability

# Show on the homepage with a highlighted card (see layouts/partials/views/article-cite-grid.html).
featured: true
highlight: true

# Looping teaser shown instead of the featured image on cards and at the top of this page.
# `featured.jpg` is the poster frame (also used for link previews and search results).
video: teaser.mp4
video_caption: 'Scan to BIM: the input point cloud and the program BIMScript decodes from it, with walls colored by predicted material and openings by role.'

url_pdf: 'https://arxiv.org/pdf/2608.21447'
url_code: 'https://github.com/BIMScriptWorld/BIMScript'
url_dataset: ''
url_poster: ''
url_project: 'https://bimscriptworld.github.io/BIMScript/'
url_slides: ''
url_source: ''
url_video: 'https://youtu.be/EnbtevDCsKw'

links:

# Featured image: the teaser video replaces it on the page itself.
image:
  caption: ''
  focal_point: ''
  preview_only: true

projects: []
slides: ''
---

## Video

{{< youtube id="EnbtevDCsKw" title="BIMScript: Material-Aware Structured Scene Programs for BIM Ingestion" >}}

## Highlights

- **What** — every wall, door and window carries a material and a condition token, supervised by a VLM-distilled material passport over 1.9M elements.
- **Fast** — decoding is bound by overhead, not compute. An output-exact CUDA-graph decoder cuts 6.40 → 1.91 ms/step (3.4×), plus grammar-parallel draft-and-verify.
- **Exactly where** — a bounded sub-bin offset head escapes the 5 cm token grid, doubling F1@2 cm.

More results, the decoded programs and the Revit add-in are on the [project page](https://bimscriptworld.github.io/BIMScript/).

## BibTeX

```bibtex
@misc{naikade2026bimscript,
  title         = {BIMScript: Material-Aware Structured Scene Programs for BIM Ingestion},
  author        = {Naikade, Prakash Kondibhau and Moeslund, Thomas B. and M{\o}gelmose, Andreas},
  year          = {2026},
  eprint        = {2608.21447},
  archivePrefix = {arXiv},
  primaryClass  = {cs.CV},
  url           = {https://arxiv.org/abs/2608.21447},
}
```
