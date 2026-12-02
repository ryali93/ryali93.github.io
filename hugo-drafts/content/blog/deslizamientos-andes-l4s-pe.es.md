+++
lang = "es"
slug = "deslizamientos-andes-l4s-pe"
date = "2026-11-25"
category = "research"
organization = "NeurIPS 2023 · Latinx in AI"
draft = true
review = true
title = "Segmentar deslizamientos en los Andes peruanos"
summary = "838 teselas de L4S-PE, dos conjuntos de validación y un flujo que cose las predicciones para devolver un ráster COG."
thumbnail = "hugo-drafts/content/blog/review-figures/landslide-predictions.webp"
showCover = false
imageAlt = "Teselas RGB, predicciones y máscaras de referencia de deslizamientos"
caption = "Manuscrito del póster, figura 3. Recorte para revisión local."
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

## Por qué añadimos teselas peruanas

Landslide4Sense era un buen punto de partida, pero sus ejemplos procedían de Japón, India, Nepal y Taiwán. Para trabajar en los Andes añadimos **838 teselas de Junín, Pasco y Huánuco**. Revisamos escenas una por una, descartamos las que no permitían anotar con confianza y usamos IRIS para delinear las cicatrices. Las máscaras son binarias: deslizamiento y fondo.

| Conjunto | Teselas de 128 × 128 | Píxeles etiquetados como deslizamiento |
| --- | ---: | ---: |
| L4S | 3 799 | 2,21 % |
| L4S-PE | 838 | 1,80 % |
| Combinado | 4 637 | 2,14 % |

En conjunto, porcentajes tan bajos hacen poco informativa la exactitud global: acertar el fondo no dice cuánto se recuperó de una cicatriz. La cuadrícula de trabajo fue de 10 m. Combinamos bandas Sentinel-2 con elevación y pendiente derivadas de ALOS PALSAR; llevar todas las capas a la misma cuadrícula no iguala su resolución original.

## Qué comparamos

Probamos U-Net sin un codificador externo, variantes con ResNet34 y MobileNetV2, y SegFormer. Comparamos una entrada de 6 capas con la de 14. Usamos PyTorch Lightning, normalización min–max y un reparto 80/20. Para reducir el peso del fondo probamos una entropía cruzada ponderada en combinación con Dice:

$$
\mathcal L=(1-\alpha)\mathcal L_{\mathrm{WCE}}+\alpha\mathcal L_{\mathrm{Dice}}.
$$

La primera parte permite pesar más la clase minoritaria; la segunda responde al solape entre máscara y referencia. El cuadro resume las cuatro configuraciones de la U-Net simple que se pueden comparar en las tablas 2 y 3.

| Conjunto de validación | Capas | F1 | IoU |
| --- | ---: | ---: | ---: |
| L4S | 6 | 0,747 | 0,600 |
| L4S | 14 | 0,755 | 0,611 |
| L4S + L4S-PE | 6 | 0,714 | 0,559 |
| L4S + L4S-PE | 14 | 0,719 | 0,566 |

El **0,755** corresponde a L4S, no al conjunto combinado. El **0,719** se obtuvo al incluir L4S-PE en un reparto distinto. No se puede atribuir la diferencia solo al efecto de añadir teselas peruanas: cambia también el conjunto de validación. Para medir transferencia a otra cuenca reservaría todos sus eventos y escenas, en vez de partir teselas al azar.

![Composición RGB, predicción de U-Net y referencia para varias teselas](hugo-drafts/content/blog/review-figures/landslide-predictions.webp "Figura 3 del manuscrito. Al comparar la segunda y la tercera fila se ven parches omitidos y diferencias en la extensión delineada. Recorte para revisión local.")

## Una máscara por escena y un ráster por área

El flujo usa Earth Engine para consultar Sentinel-2 por fecha, nubosidad y región. Cuando el área no cabe en una tesela, la inferencia se hace por bloques y se reconstruye un ráster binario sobre toda la extensión. La salida **Cloud Optimized GeoTIFF (COG)** se puede consultar desde un visor sin volver a ejecutar el modelo.

![Comparación de Sentinel-2 en 2016 y 2019 con contornos sobre PlanetScope de 2023](hugo-drafts/content/blog/review-figures/landslide-time.webp "Figura 4 del manuscrito. Los contornos de 2016 y 2019 se comparan sobre la imagen de 2023. No son un pronóstico ni una datación diaria del evento. Recorte para revisión local.")

Para esa comparación se usó U-Net de 6 capas, entrenada con el conjunto combinado. La segunda fecha sirve para comprobar cómo cambia la máscara; el intervalo entre escenas y la nubosidad limitan la fecha que se puede dar. Este trabajo se presentó como póster en **Latinx in AI, NeurIPS 2023**. El código está enlazado abajo; el artículo describe la arquitectura en la nube, no un sistema nacional de alerta temprana.

*Fuente: Roy Yali, Pablo Fonseca y César A. Beltrán Castañón. «Assessment of Semantic Segmentation Models for Landslide Monitoring Using Satellite Imagery in Peruvian Andes».*
