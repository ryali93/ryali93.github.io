+++
lang = "en"
slug = "revisar-etiquetas-satelitales"
date = "2026-11-17"
category = "tutorial"
featured = true
title = "Checking satellite labels with CloudSEN12"
summary = "Raster alignment, valid pixels and class-level IoU for reviewing cloud masks."
thumbnail = "assets/blog/cloudsen12-coverage.webp"
imageAlt = "Map of the spatial coverage of the CloudSEN12 dataset"
caption = "CloudSEN12 spatial coverage. Figure 1 from the original paper; converted to WebP without cropping."
credit = "Aybar et al. · Scientific Data, 2022"
creditUrl = "https://doi.org/10.1038/s41597-022-01878-2"
license = "CC BY 4.0"
tags = ["Earth observation", "Python", "Datasets"]

[[links]]
label.es = "Artículo y figuras originales"
label.en = "Original article and figures"
href = "https://pmc.ncbi.nlm.nih.gov/articles/PMC9789947/"

[[links]]
label.es = "CloudSEN12: datos y ejemplos"
label.en = "CloudSEN12: data and examples"
href = "https://cloudsen12.github.io/"
+++

## What to check in the data

To reproduce a CloudSEN12 cloud-mask review, open the image and its label together. First check that the pixels line up, then inspect thin clouds, edges and shadows. The figure from the paper shows where and how densely scenes were labelled. This note describes the check; it does not report a new audit of the dataset.

| Field | Check |
| --- | --- |
| Scene | Identifier, date and file version |
| Grid | CRS, affine transform and dimensions |
| Label | Valid classes, sparse annotations and nodata value |
| Split | Every derived tile inherits its parent scene’s split |

![CloudSEN12 images and annotation examples](assets/blog/cloudsen12-labels.webp "Aybar et al. (2022), figure 3. CC BY 4.0. Converted to WebP without cropping.")

## Check alignment

```python
import rasterio

with rasterio.open("scene.tif") as image, rasterio.open("mask.tif") as label:
    assert image.crs is not None and image.crs == label.crs
    assert image.transform.almost_equals(label.transform)
    assert image.shape == label.shape
    reference = label.read(1, masked=True)
```

If a categorical mask needs reprojection, use nearest-neighbour resampling. Bilinear interpolation would create values that do not belong to any class.

## Measure error by class

Let $V$ be the set of labelled pixels that can be evaluated. For class $c$, $G_c$ and $P_c$ are the reference and predicted sets restricted to $V$. Intersection over union is:

$$
\operatorname{IoU}_c=\frac{|G_c\cap P_c|}{|G_c\cup P_c|}.
$$

An empty union makes the class undefined for that scene. Report thin cloud, opaque cloud and shadow separately: getting most clear-sky pixels right can hide errors in smaller classes. The review output records the scene ID, the issue and the decision to keep, correct or exclude it.
