+++
lang = "en"
slug = "serfor-ai"
date = "2026-11-24"
category = "consulting"
organization = "SERFOR"
draft = true
review = true
title = "Segmenting forest loss and burn scars"
summary = "How I prepared the labels and 11 inputs for the SERFOR prototype, and why a change mask is not evidence of forest recovery."
thumbnail = "hugo-drafts/content/blog/review-figures/serfor-validation.svg"
showCover = false
imageAlt = "Validation F1 and mean IoU: 0.774 and 0.643 for forest loss; 0.786 and 0.681 for burn scars"
caption = "Prototype validation. Blue: forest loss; teal: burn scars. Redrawn from Table 3 in deliverable 4."
tags = ["earth", "vision", "environment", "software"]

[[links]]
label.es = "Cloud Score+ en el catálogo de Earth Engine"
label.en = "Cloud Score+ in the Earth Engine catalogue"
href = "https://developers.google.com/earth-engine/datasets/catalog/GOOGLE_CLOUD_SCORE_PLUS_V1_S2_HARMONIZED"

[[links]]
label.es = "GeoBosques: datos y servicios publicados"
label.en = "GeoBosques: published data and services"
href = "https://geobosques.minam.gob.pe/geobosque/view/servicios.php"
+++

## What the model needed to return

For SERFOR I followed an alert through to the map an analyst actually consults. A hotspot, for instance, does not come with the boundary of the burn scar. One model had to propose that boundary; another had to separate recent and historical forest loss. I left dating until later: a tile can show the shape of a change but not when it started.

The methods review in deliverable 2 looked at nine projects, including GeoBosques, MapBiomas and ADETOP. Deliverable 4 documents what I trained and served: two Sentinel-1/2 segmenters on a 10 m grid. Vegetation gain stayed in a pilot, with different reference data and a separate validation problem.

## Building the tiles

~~~case-view
serfor-workflow
~~~

| Block | Channels or labels | Preparation |
| --- | --- | --- |
| Sentinel-2 | Blue, green, red, NIR, SWIR1 and SWIR2 | Surface reflectance. I built monthly mosaics in Earth Engine and used Cloud Score+ to filter clouds and shadows. |
| Optical indices | NDVI and NBR | Contrasts calculated from the bands. Figure 1 in the report shows both indices and all six optical bands. |
| Sentinel-1 GRD | VV, VH and RVI | Two polarisations and a radar index on the same grid as the optical bands. Radar still has acquisition gaps and terrain shadows. |
| Reference data | 2023–2024 loss and 2024 burn scars | I rasterised reference polygons on the tile grid, using sources including GeoBosques for loss. |

Aligning everything at 10 m does not improve the native detail of SWIR or the 30 m loss labels. The edges of a rasterised mask can look stepped. Before correcting a prediction to match one of those edges, I would go back to the imagery and to the polygon behind the label.

I trained a U-Net with a ResNet encoder and early fusion: all **11 channels** enter together. In PyTorch I used weighted cross-entropy and Dice loss, and selected the model on validation F1. The processing grid and network diagram in the report show different sizes. I would check the ONNX input signature before treating either one as the final input shape. I did not run an ablation to isolate the contribution of radar.

## What the masks show

~~~case-view
serfor-results
~~~

The first row of Figure 8 shows a discrepancy a global metric hides: several small patches in the forest-loss reference join up in the prediction. Red and yellow distinguish recent and historical loss, not its causes. For fire I compared the estimated perimeter with the burn-scar mask. There is no severity map.

## Validation of the two segmenters

| Task | Precision | Recall | F1 | mIoU | Loss |
| --- | ---: | ---: | ---: | ---: | ---: |
| Forest loss | 0.764 | 0.789 | 0.774 | 0.643 | 0.38 |
| Burn scars | 0.788 | 0.790 | 0.786 | 0.681 | 0.34 |

The numbers come from Table 3 of deliverable 4. When $TP$, $FP$ and $FN$ are counted on the same validation pixels for one class:

$$
F_1=\frac{2TP}{2TP+FP+FN}.
$$

I kept the table values. The training curves end at slightly different numbers for loss, and the report does not establish whether they correspond to the same checkpoint. These are validation samples for the prototype, not a national test. For a regional comparison I would break results down by ecoregion, year and available observations, and also count errors per polygon. One large scar can outweigh many small ones in pixel-level scores.

## What gain means in the pilot

For Loreto I used gain references from the regional forest zoning work and compared composites from two periods. The report also shows an experiment where loss, burn scars and gain were pooled into **one change class**. A detection in that class does not say which direction cover changed. The colour composites alone cannot delineate gain either: the figure does not include a mask or reference outline.

The **Vegetation gain** tab separates those composites from a worked example. The test is for a persistent increase in the vegetation signal at the same pixel, relative to a comparable baseline. The difference is ordered explicitly:

$$
\Delta I(p)=I_{\mathrm{post}}(p)-I_{\mathrm{pre}}(p),\qquad I\in\{\mathrm{NDVI},\mathrm{NBR},\mathrm{NDMI}\}.
$$

In the synthetic grid I mark a candidate when $\Delta\mathrm{NDVI}\ge0.15$ and $\Delta\mathrm{NDMI}\ge0.10$. I check both thresholds again at follow-up, against the same baseline. Pixel **A** retains the signal; **B** does not; **C** lacks a follow-up observation and stays unclassified. These are demonstration thresholds, not values calibrated for Loreto. The report also mentions an NBR rule; before implementing it I would check the sign convention in code and against a known case.

That mask is a way to choose what to inspect. It cannot on its own measure recovered forest area, biomass or carbon. Growing crops or seasonal vegetation might pass the first test. Estimating forest gain would need a same-season series, independent before-and-after cover references and negative samples such as crops, seasonal vegetation and unchanged land. I do not report a gain F1 without that evidence.

## Dating a change after mapping it

I tested KLIEP on monthly NDVI series to look for breaks within mapped patches. It needs observations on either side of the event. Missing months can widen the interval without giving us a way to recover the day. In the viewer I would keep the last date with no visible change and the first one with evidence, rather than showing a single date as if it had been checked on the ground.

## Joining the components

| Component | Role |
| --- | --- |
| Earth Engine and Node/Express | Imagery, map tiles, time series and zonal summaries |
| FastAPI and ONNX Runtime | Inference without loading PyTorch in the service; post-processing and GeoJSON export |
| React and OpenLayers | Inspect layers, polygons and their attributes |
| Docker Compose | Run the three services together |

## What it would take to deploy

I would start with one or two regions where analysts already review alerts. I would run ONNX alongside the existing process, without allowing the model to issue confirmations. That lets us check whether it saves time or simply changes which edits the analyst has to make.

| Proposed stage | What it needs | What to decide before moving on |
| --- | --- | --- |
| Prepare a pilot | Versioned reference labels and imagery, areas and periods held out for evaluation, a Docker host for ONNX and access to preprocessing. | Does the sample distinguish recent loss, historical loss, scars and no change? Where and when do we lack observations? |
| Test with analysts | Assisted review with a record of acceptance, rejection and edits, plus a way to rerun inference. A GPU for retraining if needed, not for serving the prototype. | Compare review time, misses and false alarms by ecoregion against the usual procedure. Measure latency and availability rather than assuming them. |
| Add gain and expand | More verified recovery and lookalike samples, follow-up imagery and a budget for maintaining the data and models. | Keep gain separate until it has its own evaluation. Publish outputs only when there is a defined review and audit trail. |

I would keep the model version, composite dates, fraction of valid observations and review decision with each GeoJSON. The check I would start with is simple: if imagery is missing, the viewer must separate “no data” from “no change”. Integration with institutional systems was a recommendation, not a national deployment of the prototype.

*Sources: SERFOR deliverable 1 (assessment), deliverable 2 (methods review), and deliverable 4 (prototype and validation).*
