+++
lang = "en"
slug = "proyecto-espacial-reproducible"
date = "2026-11-15"
category = "teaching"
title = "Exercise: reproducible area from a raster mask"
summary = "A geospatial programming exercise using a binary raster, pixel area and a checkable output."
thumbnail = "assets/blog/area-mascara-raster.webp"
imageAlt = "A binary raster with four valid class-1 pixels and one nodata pixel"
caption = "Synthetic case: four marked 10 m pixels give 0.04 ha. The hatched cell is excluded."
tags = ["Teaching", "Python", "Reproducibility"]

[[links]]
label.es = "Material de programación · UNMSM"
label.en = "Programming material · UNMSM"
href = "https://github.com/ryali93/UNMSM_programacion"

[[links]]
label.es = "Documentación de rgee"
label.en = "rgee documentation"
href = "https://r-spatial.github.io/rgee/"
+++

## Input and expected output

This exercise accompanies the geospatial programming material. Use the notebook to inspect the input, and keep the calculation in a script that can run from scratch. The input is a single-band mask in EPSG:6933: `1` is the class of interest, `0` is background, and nodata is excluded. The script reports hectares. You can use a different mask without changing the calculation.

## Pixel area

The linear part of the affine transform is $\begin{pmatrix}a&b\\d&e\end{pmatrix}$. Since the grid uses an equal-area projection with metre units, the area of $N_1$ valid class-1 pixels is:

$$
A_{\mathrm{ha}} = \frac{N_1\,|ae-bd|}{10^4}.
$$

Do not apply this directly to a grid in degrees. If the mask needs reprojection, use nearest-neighbour resampling to preserve its categories.

## Minimal script

```python
import sys
import rasterio

with rasterio.open(sys.argv[1]) as src:
    if src.crs is None or src.crs.to_epsg() != 6933:
        raise ValueError("Expected a mask in EPSG:6933")
    pixels = src.read(1, masked=True).compressed()
    if pixels.size == 0 or ((pixels != 0) & (pixels != 1)).any():
        raise ValueError("A binary mask with data is required")
    t = src.transform
    area = (pixels == 1).sum() * abs(t.a * t.e - t.b * t.d)
    print(f"{area / 10_000:.4f} ha")
```

## Check the result

A 10 m raster with four marked pixels should return `0.0400 ha`. With one of those pixels set to nodata, it should return `0.0300 ha`. Record the mask source, dependency versions and command alongside the script. Produce the notebook’s table or map from the same input.
