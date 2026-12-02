+++
lang = "en"
slug = "insar-infraestructura"
date = "2026-11-25"
category = "research"
organization = "Elsevier"
draft = true
review = true
title = "Using InSAR to prioritise pipeline and road inspections"
summary = "From EGMS to six SBAS points and five PSI points: what the filtered time series showed and what still needs a field check."
thumbnail = "hugo-drafts/content/blog/review-figures/insar-sbas.webp"
showCover = false
imageAlt = "Original and filtered SBAS time series for six points along a gas pipeline"
caption = "Chapter 22, Figure 22.11. Cropped for local review."
tags = ["earth", "data", "software"]

[[links]]
label.es = "Libro y tabla de contenidos · Elsevier"
label.en = "Book and table of contents · Elsevier"
href = "https://shop.elsevier.com/books/intelligent-monitoring-of-transport-infrastructure/solla-carracelas/978-0-443-27696-5"

[[links]]
label.es = "European Ground Motion Service · productos y geometría"
label.en = "European Ground Motion Service · products and geometry"
href = "https://land.copernicus.eu/en/faq/products/european-ground-motion-service/what-products-are-made-available-to-the-user"
+++

## Choosing which section to look at

In Chapter 22 we combined regional ground-motion screening with a local analysis. The aim was not to produce another velocity layer, but to decide which sections were worth opening up and checking for persistent motion. We worked through a buried gas pipeline and a road.

Our general screening approach clips **EGMS Ortho (L3)** to a corridor, typically 400 m wide (200 m either side), and fits a linear trend to the vertical component. We look at residual dispersion and RMSE alongside the rate: two points with the same slope can have very different histories. Both case studies started with **EGMS Calibrated (L2B)** to locate sections of interest. That product measures along the radar line of sight, not in Ortho's vertical component.

| Layer or method | What it provides | When to use it |
| --- | --- | --- |
| EGMS Ortho | Vertical and east–west components on a 100 m grid | Regional screening with comparable components. |
| EGMS Calibrated | Line-of-sight series and rates in a geodetic reference frame | Identify sections and review ascending or descending viewing geometry. |
| SBAS | A network of short-baseline interferograms | Follow a deformation field where persistent scatterers are sparse. |
| PSI | Time series for persistent scatterers | Refine the analysis around stable reflectors, without assuming coverage between points. |

For three-dimensional displacement $\mathbf u$, a radar observation in one viewing geometry is its projection onto a unit line-of-sight vector:

$$
d_{\mathrm{LOS}}=\hat{\boldsymbol{\ell}}^{\,T}\mathbf u.
$$

The sign depends on how $\hat{\boldsymbol{\ell}}$ is defined. One viewing geometry does not supply all three displacement components.

## Reading the time series

Phase includes errors from topography, orbit and atmosphere as well as motion. For the processed PSI and SBAS series, we used the Fourier spectrum to examine trends, cycles and faster variations. We retained selected frequency intervals and reconstructed the series with the inverse transform.

$$
x_{\mathrm{filtered}}=\mathcal F^{-1}\!\left[M(f)\,\mathcal F(x)\right].
$$

$M(f)$ selects the retained bands. Fast variation is not always noise; a short jump can be real. On another section I would check the sampling interval before assigning frequencies to a DFT and keep the original series alongside the filtered one.

## Two different inspections

![Six SBAS time series along a gas pipeline corridor before and after filtering](hugo-drafts/content/blog/review-figures/insar-sbas.webp "Chapter 22, Figure 22.11, p. 606. SBAS time series at left and the reconstruction without the selected high-frequency components at right. Cropped for local review.")

| Case | Local method | What the filtered series showed |
| --- | --- | --- |
| Pipeline | 6 SBAS points | About 2–4 cm of subsidence, depending on the point. This locates sections where the ground above the pipe should be checked. |
| Road | 5 PSI points | Subsidence becomes apparent around 2018 and reaches about 8 mm in the example described. |

![Five PSI time series beside a road before and after filtering](hugo-drafts/content/blog/review-figures/insar-psi.webp "Chapter 22, Figure 22.14, p. 608. Comparing the panels shows which variations persist after high-frequency filtering. Cropped for local review.")

The WebGIS brings the corridor, the screening layer and each point's series together. Its alert colours are not a structural diagnosis. At the pipeline we observe the ground surface, not strain in the buried pipe. For the road, the series points to places worth checking with inspection or instrumentation; it does not establish the cause.

*Source: Roy Yali-Samaniego, Adolfo Molada-Tebar, Alberto Morcillo-Sanz, Juan Ramon Charco-Toboso, Susana Lagüela, Josué Casado-Rabasco and Diego González-Aguilera. “Advanced InSAR techniques for the monitoring of critical infrastructure: gas pipelines and road transport”, Chapter 22, pp. 579–615. Chapter DOI: 10.1016/B978-0-443-27696-5.00016-0.*
