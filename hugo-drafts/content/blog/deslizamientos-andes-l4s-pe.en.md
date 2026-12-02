+++
lang = "en"
slug = "deslizamientos-andes-l4s-pe"
date = "2026-11-25"
category = "research"
organization = "NeurIPS 2023 · Latinx in AI"
draft = true
review = true
title = "Segmenting landslides in the Peruvian Andes"
summary = "838 L4S-PE tiles, two validation sets, and a pipeline that stitches predictions into a COG."
thumbnail = "hugo-drafts/content/blog/review-figures/landslide-predictions.webp"
showCover = false
imageAlt = "RGB tiles, predicted masks and landslide reference masks"
caption = "Poster manuscript, Figure 3. Cropped for local review."
tags = ["earth", "vision", "data"]

[[links]]
label.es = "Póster · NeurIPS 2023, Latinx in AI"
label.en = "Poster · NeurIPS 2023, Latinx in AI"
href = "https://neurips.cc/virtual/2023/80091"

[[links]]
label.es = "Código de preparación, entrenamiento y evaluación"
label.en = "Data preparation, training and evaluation code"
href = "https://github.com/ryali93/lanslide4sat_pl"

[[links]]
label.es = "Registro de experimentos"
label.en = "Experiment runs"
href = "https://wandb.ai/ryali/lanslide4sat_pl"
+++

## Why we added Peruvian tiles

Landslide4Sense gave us a starting point, but its samples came from Japan, India, Nepal and Taiwan. For the Andes we added **838 tiles from Junín, Pasco and Huánuco**. We reviewed the scenes, removed those we could not label reliably, and used IRIS to delineate scars. The masks distinguish two classes: landslide and background.

| Dataset | 128 × 128 tiles | Pixels labelled as landslides |
| --- | ---: | ---: |
| L4S | 3,799 | 2.21% |
| L4S-PE | 838 | 1.80% |
| Combined | 4,637 | 2.14% |

At those proportions, overall accuracy is not particularly informative. Getting the background right does not tell us how much of a scar the model recovered. We used a 10 m working grid and combined Sentinel-2 bands with elevation and slope derived from ALOS PALSAR. Moving data onto one grid does not equalise native resolution.

## What we compared

We tested a plain U-Net, versions with ResNet34 and MobileNetV2 encoders, and SegFormer. We compared inputs with 6 and 14 layers, using PyTorch Lightning, min–max normalisation and an 80/20 split. To reduce the influence of the background class we combined weighted cross-entropy with Dice loss:

$$
\mathcal L=(1-\alpha)\mathcal L_{\mathrm{WCE}}+\alpha\mathcal L_{\mathrm{Dice}}.
$$

One term can give more weight to landslide pixels; the other responds to the overlap between prediction and reference. The table shows the four plain U-Net configurations in Tables 2 and 3.

| Validation set | Layers | F1 | IoU |
| --- | ---: | ---: | ---: |
| L4S | 6 | 0.747 | 0.600 |
| L4S | 14 | 0.755 | 0.611 |
| L4S + L4S-PE | 6 | 0.714 | 0.559 |
| L4S + L4S-PE | 14 | 0.719 | 0.566 |

The **0.755** is for L4S, not the combined set. The **0.719** comes from a different split that includes L4S-PE. The gap cannot be attributed solely to adding Peruvian tiles, since the validation set changes as well. To test transfer to a new catchment I would hold out all of its events and scenes, rather than randomly splitting tiles.

![RGB input, U-Net prediction and reference for several tiles](hugo-drafts/content/blog/review-figures/landslide-predictions.webp "Manuscript Figure 3. Comparing the second and third rows shows missed patches and differences in the delineated extent. Cropped for local review.")

## A mask per scene and a raster per area

The workflow uses Earth Engine to find Sentinel-2 scenes by date, cloud cover and region. Areas larger than a tile are processed in blocks, then stitched into a binary raster over the whole area. The **Cloud Optimized GeoTIFF (COG)** can be read by a viewer without running inference again.

![Sentinel-2 in 2016 and 2019, with outlines on a 2023 PlanetScope image](hugo-drafts/content/blog/review-figures/landslide-time.webp "Manuscript Figure 4. The 2016 and 2019 outlines are compared on the 2023 image. They are not a forecast or an event date precise to the day. Cropped for local review.")

That comparison used the six-layer U-Net trained on the combined set. The second date shows how the mask changes; time between acquisitions and cloud cover limit what we can say about when it happened. We presented this work as a poster at **Latinx in AI, NeurIPS 2023**. The code is linked below. The paper describes a cloud workflow, not a national early warning service.

*Source: Roy Yali, Pablo Fonseca and César A. Beltrán Castañón. “Assessment of Semantic Segmentation Models for Landslide Monitoring Using Satellite Imagery in Peruvian Andes”.*
