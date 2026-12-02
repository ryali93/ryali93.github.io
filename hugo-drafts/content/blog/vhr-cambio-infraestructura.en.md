+++
lang = "en"
slug = "vhr-cambio-infraestructura"
date = "2026-11-25"
category = "research"
organization = "Elsevier"
draft = true
review = true
title = "Tracking changes to roads and buildings with Sentinel"
summary = "From a 10 m pixel to a 2.5 m mask: super-resolution as an auxiliary input, two decoders, and candidate dates from KLIEP and CVA."
thumbnail = "hugo-drafts/content/blog/review-figures/vhr-segmentation.webp"
showCover = false
imageAlt = "RGB images and probability maps for roads and buildings"
caption = "Chapter 8, Figure 8.12. Cropped for local review."
tags = ["earth", "vision", "data"]

[[links]]
label.es = "Libro y tabla de contenidos · Elsevier"
label.en = "Book and table of contents · Elsevier"
href = "https://shop.elsevier.com/books/intelligent-monitoring-of-transport-infrastructure/solla-carracelas/978-0-443-27696-5"
+++

## The road was already there

In case V01 the track was already visible. What changed was the surface: in mid-August 2021 the paved section became distinguishable and looked more continuous. To follow that change we needed two outputs: a mask that isolated the section and a time series that narrowed down the date. The example comes from Chapter 8 of *Intelligent Monitoring of Transport Infrastructure*.

## Building the masks

We worked with **30,963 tiles** across urban and peri-urban areas in Spain. Sentinel-1/2 inputs were 64 × 64 pixels on a 10 m grid. The labels were rasterised at **2.5 m**, giving 256 × 256 masks. The footprint of a tile stays the same, but the network predicts on a finer grid than the sensor observes.

| Input | What we used | Limitation |
| --- | --- | --- |
| Sentinel-2 | RGB, NIR, SWIR1 and SWIR2, with Cloud Score+ for cloud filtering | A common grid does not change native SWIR resolution. |
| Sentinel-1 | Descending-orbit VV and VH, aligned to the optical tiles | The acquisition dates do not always match. |
| Overture Maps | Building footprints and road centrelines; buildings below 100 m² were excluded | No capture date per object. |
| Road labels | Centrelines buffered by 3.5, 2.5 or 1.5 m depending on class | An approximation to width, not a field measurement. |

Real-ESRGAN enlarged the RGB input fourfold. We used it as an extra source of texture, not as a photogrammetric product. A sharper roof in the image is not a roof measured at 2.5 m. We kept the multispectral and SAR observations alongside the enlarged RGB. A shared encoder fed separate building and road decoders, which exchanged features at different scales so narrow roads did not have to rely on the building branch alone.

## What changed in the segmentation

![Three urban tiles showing RGB input, combined prediction, road probability and building probability](hugo-drafts/content/blog/review-figures/vhr-segmentation.webp "Chapter 8, Figure 8.12, p. 246. The last two columns separate the probabilities combined in the joint mask. Cropped for local review.")

| Class | Model | Precision | Recall | F1 | IoU |
| --- | --- | ---: | ---: | ---: | ---: |
| Building | Collaborative | 0.645 | 0.677 | 0.665 | 0.501 |
| Building | U-Net++ | 0.621 | 0.700 | 0.657 | 0.494 |
| Road | Collaborative | 0.452 | 0.499 | 0.474 | 0.311 |
| Road | D-LinkNet34 | 0.417 | 0.454 | 0.434 | 0.279 |

For buildings, F1 increased but U-Net++ recovered more reference pixels. For roads, all four metrics increased. An IoU of 0.311 still does not establish that the lane geometry is correct. Breaks in continuity and width errors are worth checking separately. Table 8.2 reports this study's 80/20 validation, not an independent test on another road network.

## Narrowing down the date

KLIEP ranks shifts in the distribution of probabilities; CVA measures how large a change is between observations. We combined the indicators into a score and checked consistency across a time window. The workflow rejected images with more than 30% cloud cover over the area of interest.

![Sentinel-2, enlarged RGB, masks and road-probability time series for V01](hugo-drafts/content/blog/review-figures/vhr-change-date.webp "Chapter 8, Figure 8.13, p. 248. August 14 is the highest-ranked candidate, not a verified construction date. Cropped for local review.")

| V01 candidate date | KLIEP | CVA | Score |
| --- | ---: | ---: | ---: |
| 2021-08-14 | 0.9018 | 0.4062 | 0.654 |
| 2021-08-16 | 0.8921 | 0.3078 | 0.599 |
| 2021-08-21 | 0.8505 | 0.2106 | 0.531 |

For the first row, $(K_t+C_t)/2$ gives 0.654. August 14 ranks first because the increase starts to persist, not because we know the exact paving date. The Top-3 breakdown reports **16 hits for 19 buildings** and **10 for 12 road cases**. I have left out the aggregate in Table 8.5 because it does not reconcile with its rows.

A useful next test would hold out entire cities. I would also separate cases the imagery can date from those that require higher-resolution imagery or construction records.

*Source: Roy Yali-Samaniego, Jair Flores-Farfan, Diego González-Aguilera, Diego Guerrero-Sevilla, Susana Lagüela and Adolfo Molada-Tebar. “Very high resolution satellite and artificial intelligence developments for change detection in infrastructure”, Chapter 8, pp. 223–258. Chapter DOI: 10.1016/B978-0-443-27696-5.00020-2.*
