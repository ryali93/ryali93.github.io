+++
lang = "en"
slug = "ia-monitoreo-forestal-peru"
date = "2026-11-24"
category = "analysis"
draft = true
review = true
title = "Forest-monitoring AI in Peru: what to measure before scaling"
summary = "A timeline of GeoBosques, SAMI and ADETOP, the 2025 SERFOR assessment and what a pilot should demonstrate before scaling."
thumbnail = "hugo-drafts/content/blog/review-figures/peru-monitoring.svg"
imageAlt = "Three steps: satellite observations, an alert boundary and analyst review"
caption = "Original diagram: 01, observation; 02, delineation; 03, review. A prediction is not yet a confirmed event."
tags = ["earth", "vision", "environment"]

[[links]]
label.es = "Estrategia Nacional de Inteligencia Artificial 2026–2030 (PCM)"
label.en = "National AI Strategy 2026–2030 (PCM)"
href = "https://www.gob.pe/institucion/pcm/informes-publicaciones/8408055-estrategia-nacional-de-inteligencia-artificial-2026-2030"

[[links]]
label.es = "Catálogo de aplicaciones con IA en el Estado peruano (PCM)"
label.en = "Catalogue of AI applications in the Peruvian state (PCM)"
href = "https://www.gob.pe/institucion/pcm/informes-publicaciones/6879780-catalogo-de-aplicaciones-con-inteligencia-artificial-en-el-estado-peruano"
+++

## What the 2025 assessment looked at

For the SERFOR assessment, I followed an alert through the workflow: where it came from, who verified it and which product the institution ultimately used. That made it easier to see where a model could help. The fire workflow, for instance, distinguishes between detecting a heat hotspot, confirming a fire and delineating the burned area. Each task uses different data and has different failure modes.

## Monitoring and AI policy milestones

~~~case-view
forest-timeline
~~~

The timeline links to public documents. It does not describe a rollout of the consulting prototype. The year on the SAMI annual report refers to the statistics, not the platform's launch.

## Three products worth distinguishing

| Public reference | Role in the workflow |
| --- | --- |
| [GeoBosques, MINAM](https://www.gob.pe/institucion/minam/pages/966-plataforma-de-monitoreo-de-bosques-geobosques) | Forest-loss alerts and annual maps. These are separate products and should be evaluated separately. |
| [SAMI, SERFOR](https://repositorio.serfor.gob.pe/bitstream/SERFOR/969/1/SERFOR%202024%20-%20Anuario%202023.pdf) | Heat hotspot and fire-alert monitoring. A hotspot does not define a burn perimeter. |
| [ADETOP, OSINFOR](https://www.gob.pe/institucion/osinfor/informes-publicaciones/7345686-aplicacion-de-inteligencia-artificial-y-nuevas-herramientas-tecnologicas-por-el-osinfor-para-el-seguimiento-y-monitoreo-de-los-recursos-forestales-del-peru) | A documented tool for identifying signs of selective logging. |

A GeoBosques alert can tell an analyst where to look first. An annual map answers a different question, such as how the mapped area compares across fixed years. A thermal hotspot may flag activity before a useful optical observation is available to draw the scar. And forest supervision uses different reporting units and evidence from a national inventory. I would compare tools by the task they address, not by whose model is newer.

The [SERFOR 2024 annual report](https://www.serfor.gob.pe/archivos/transparencia/Memoria%20anual%202024%20VF.pdf) makes the problem of reporting units clear. Its national fire monitoring table distinguishes:

| 2024 record | Total | Unit |
| --- | ---: | --- |
| Heat hotspots | 555,589 | Recorded hotspots |
| Forest fire alerts | 6,852 | Alerts |
| Forest fire occurrences | 24,867 | Reported occurrences |
| Forest burn scars | 777,373.05 | Reported hectares |

I would not divide these numbers to estimate a detection rate. They are not the stages of one funnel with a one-to-one correspondence. To estimate detection, events and alerts must be matched by location and time window, with a sample of areas without alerts reviewed as well.

## What to measure in a pilot

I would start with one clearly bounded task, such as tracing burn scars after an alert. I would compare the usual procedure with the same procedure assisted by a model. Holding out entire regions and time periods would help test transfer. Analysts would get the proposed polygons and a log of the cases they rejected.

| Proposed indicator | How to measure it |
| --- | --- |
| Misses and false alarms | Review a stratified sample of alerts and areas without alerts, by region and season. |
| Time to review | Measure from the first usable observation to the analyst's decision. |
| Usable coverage | Record the share of the target area with sufficient observations each cycle and where gaps remain. |
| Traceability | Record the scene, model version and analyst decision for each result. |

These are proposed indicators, not deployment results. I would report a preliminary detection and a reviewed confirmation separately. That is particularly useful when dating the change requires observations after the event.

The next question is whether using the model changes an analyst's working day. If it delivers polygons faster but each one needs editing, service latency tells us very little. I would time review per event and record boundary disagreements, duplicate notices and gaps in the observations. I would report results separately for ecosystems and periods with different imagery availability.

Two cases in this portfolio illustrate the distinction. [The SERFOR prototype](#/blog/serfor-ai) mapped candidate changes and explored when they happened. [The SERNANP baseline](#/blog/sernanp-baseline) describes land cover over one year. A baseline can help interpret a future alert, but is not itself an alert.

## What the 2026 public record tells us

Peru's Presidency of the Council of Ministers (PCM) published the National AI Strategy 2026–2030 and a catalogue of AI applications in government. They are starting points for studying adoption. A catalogue entry does not show that a service has national coverage, has been evaluated independently or is still running. A broader assessment could classify each case by its evidence: proposal, pilot, documented service or service with a published evaluation.

I would not turn that classification into a ranking. For each case, I would record the responsible institution, task, primary source, period, unit of evaluation and any evidence of use. Cases with insufficient information would stay visible rather than being counted as failures. That gives us something we can repeat as platforms change and new evaluations appear.

This note is limited to forest monitoring. It is not a census of AI in Peru or an update on the institutions' internal capabilities since 2025.
