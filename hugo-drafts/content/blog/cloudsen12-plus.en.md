+++
lang = "en"
slug = "cloudsen12-plus"
date = "2024-08-19"
category = "news"
title = "CloudSEN12+: patches, labels and splits"
summary = "The Sentinel-2 patch layout and what to check before evaluating cloud and shadow models."
thumbnail = "assets/blog/cloudsen12-plus-coverage.webp"
imageAlt = "Spatial distribution of CloudSEN12+"
caption = "CloudSEN12+ coverage. Figure 1 from the 2024 publication. Converted to WebP without cropping."
credit = "Aybar et al. · Data in Brief, 2024"
creditUrl = "https://doi.org/10.1016/j.dib.2024.110852"
license = "CC BY 4.0"
tags = ["News", "Datasets", "Earth observation"]

[[links]]
label.es = "Publicación y datos"
label.en = "Publication and data"
href = "https://pmc.ncbi.nlm.nih.gov/articles/PMC11399688/"
+++

## Data layout

CloudSEN12+ extends CloudSEN12 with reviewed annotations, challenging examples and larger patches. The paper distinguishes `p509` (509 × 509 pixels) and `p2000` (2000 × 2000), both on a 10 m grid. Larger patches give the model more context when clouds and their shadows are far apart.

| Collection | Human annotation | Use |
| --- | --- | --- |
| `p509/high` | Dense | Train or evaluate per pixel on the appropriate split |
| `p509/scribble` | Sparse | Evaluate on annotated strokes only |
| `p509/nolabel` | None | Training data without human labels |
| `p2000/high` | Dense | Examine scenes covering a larger area |

Model-derived masks included with the data do not replace human labels for measuring performance. For sparse annotations, restrict the loss to the set $V$ of valid pixels:

$$
\mathcal L = -\frac{1}{|V|}\sum_{i\in V}\log p_{i,y_i}.
$$

Here $p_{i,y_i}$ is the probability assigned to the annotated class of pixel $i$. Skip a batch if $V$ is empty. Treating unmarked pixels as clear sky would bias training.

## What to record

Keep the dataset version, mask type, patch collection and official split. If you cut a patch into tiles, give all tiles the parent's split. Report cloud and shadow IoU separately for `p509` and `p2000`, with the number of annotated pixels. This is a usage protocol, not a report of a new training run.
