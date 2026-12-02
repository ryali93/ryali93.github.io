+++
lang = "en"
slug = "sernanp-baseline"
date = "2026-11-24"
category = "consulting"
organization = "SERNANP"
draft = true
review = true
title = "Monthly land cover across 13 protected areas"
summary = "A 5 m baseline for 2023: monthly classification, spatiotemporal filtering and review with protected-area managers."
thumbnail = "hugo-drafts/content/blog/review-figures/sernanp-atlas.webp"
showCover = false
imageAlt = "Four annual land-cover maps from Group 2"
caption = "Selected annual maps for 2023, SERNANP deliverable 3."
tags = ["earth", "environment", "data"]

[[links]]
label.es = "Catastro oficial de áreas protegidas · Geo ANP"
label.en = "Official protected-area cadastre · Geo ANP"
href = "https://geo.sernanp.gob.pe/"

[[links]]
label.es = "Segmentación SNIC en Earth Engine"
label.en = "SNIC segmentation in Earth Engine"
href = "https://developers.google.com/earth-engine/apidocs/ee-algorithms-image-segmentation-snic"
+++

## What I delivered

The assignment for Peru's protected-area service, SERNANP, was to produce a land-cover baseline for 13 protected areas in Group 2 and their buffer zones. The study covered January to December 2023. The delivery included monthly maps at 5 m, an annual map based on the most frequent monthly class per pixel, and area tables in hectares by class and month. The tables covered both the protected areas alone and the areas with their buffers.

## Results by protected area

The table brings all 13 sites together. Each bar shows the share of the mean tabulated area occupied by the three largest classes and everything else. Shrubland and dry forest stand out in Illescas; high-Andean wetlands and water stand out in Junín. Open a row for its annual map and monthly areas in hectares.

~~~case-view
sernanp-atlas
~~~

The extent switch applies to the whole table. Zárate and Huayhuash only have inside-area figures. Chacamarca has an annual map but its table repeats Pagaibamba's values; I left those numbers out rather than assigning them to the wrong site. The annual map does not change with the table extent. It shows the most frequent class at each pixel, not the mean area used for the bars.

The maps and area tables come from deliverable 3. The locator combines an outline from [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/) with bounding-box centres from the [SERNANP cadastre](https://geoservicios.sernanp.gob.pe/arcgis/rest/services/sernanp_visor/servicio_descarga/MapServer/layers), not the official site boundaries.

## Classification inputs

| Input | Role in the classification |
| --- | --- |
| 2023 PlanetScope mosaics | Visible and near-infrared bands, NDVI and NDWI; threshold filtering on the blue band |
| MapBiomas Peru collection 3 and ESA WorldCover 2021 | Reference maps recoded to the project legend |
| SRTM and canopy height | Elevation, slope and vegetation structure |
| Image interpretation and official boundaries | Additional samples for difficult classes and boundaries for the area summaries |

## From monthly mosaics to the annual map

I implemented the workflow in Google Earth Engine. SNIC grouped neighbouring pixels for each area and month. Sampling was stratified by class and polygon, combining fixed reference samples with month-specific samples. A Random Forest was trained and evaluated each month with a confusion matrix, overall accuracy and kappa. The monthly results were stacked into a 12-band raster.

The reference maps provided an initial legend to check against the imagery. They did not replace image interpretation. A global 10 m map and a PlanetScope mosaic can describe a narrow boundary or a small wet patch differently. Additional samples went into places where those differences mattered. The report describes the internal evaluation but does not give a comparable final accuracy table for all 13 areas.

## What was corrected after classification

| Step | What it corrects |
| --- | --- |
| P01 | Fills gaps from valid observations in other months, forward then backward. Pixels with no valid value remain masked. |
| P02A and P02B | Correct isolated one- or two-month jumps and stabilise groups of classes based on annual frequency. |
| P03 | Reassigns small patches to the neighbourhood mode while preserving specified classes. |
| P04 and P05 | Apply manual edits and rules for recoding classes within specified areas. |

Review with protected-area specialists helped resolve confusion around reed beds in Junín National Reserve and reclassify managed vegetation in the Pantanos de Villa buffer. These were corrections to the mapped product, not independent field validation.

For example, if a pixel is labelled forest, pasture and then forest over three months, P02A can treat the middle month as an isolated jump. P02B asks a different question: how many months a class or group occupies over the whole year. Both rules make the baseline more stable, but they can suppress short-lived events. To investigate change, I would return to the mosaics and observation masks before making an annual summary.

## Reading the area tables

The area of class $c$ in month $t$ is the sum of the areas of the valid pixels assigned to that class:

$$
A_{c,t}=\frac{1}{10^4}\sum_{p\in V_t} a_p\,\mathbf{1}[\hat y_{p,t}=c].
$$

Here $a_p$ is the pixel area in square metres and $V_t$ excludes pixels with no data. The annual mode can hide seasonal cover. Month-to-month differences need not be confirmed gains or losses: they can also reflect gap filling, filters and confusion between classes. The 5 m grid is the output resolution, not a measure of accuracy.

The comparison divides each class's mean monthly area by the sum of the mean areas in that row, $\bar A_c / \sum_k \bar A_k$. The denominator is the tabulated area, not necessarily the official site area. Two similar bars can therefore represent very different extents.

Junín is a good example. Mapped reed beds inside the reserve go from **9,104.1 ha** in January to **9,608.8 ha** in December, while the August map assigns **8,115.5 ha**. The annual mode cannot convey that variation. On the coast, a different question matters: which area was counted? Switch the extent for Pantanos de Villa to see why the underlying boundary belongs alongside the number.

*Source for maps, tables and methods: SERNANP deliverable 3, Group 2. The atlas transcribes the identifiable tables in the report; it does not recalculate the areas from the source rasters.*
