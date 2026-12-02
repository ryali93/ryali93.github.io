+++
lang = "es"
slug = "cloudsen12-plus"
date = "2024-08-19"
category = "news"
title = "CloudSEN12+: parches, etiquetas y particiones"
summary = "Cómo están organizados los parches de Sentinel-2 y qué comprobar antes de evaluar un modelo de nubes y sombras."
thumbnail = "assets/blog/cloudsen12-plus-coverage.webp"
imageAlt = "Distribución espacial de CloudSEN12+"
caption = "Cobertura de CloudSEN12+. Figura 1 de la publicación de 2024. Conversión a WebP, sin recorte."
credit = "Aybar et al. · Data in Brief, 2024"
creditUrl = "https://doi.org/10.1016/j.dib.2024.110852"
license = "CC BY 4.0"
tags = ["News", "Datasets", "Earth observation"]

[[links]]
label.es = "Publicación y datos"
label.en = "Publication and data"
href = "https://pmc.ncbi.nlm.nih.gov/articles/PMC11399688/"
+++

## Datos y estructura

CloudSEN12+ amplía CloudSEN12 con anotaciones revisadas, ejemplos difíciles y parches de mayor tamaño. El artículo distingue dos colecciones: `p509`, de 509 × 509 píxeles, y `p2000`, de 2000 × 2000, ambas en la cuadrícula de 10 m. Los parches grandes dan más contexto cuando la nube y su sombra quedan lejos entre sí.

| Colección | Anotación humana | Uso |
| --- | --- | --- |
| `p509/high` | Densa | Entrenar o evaluar por píxel en la partición correspondiente |
| `p509/scribble` | Parcial | Evaluar únicamente donde hay trazos anotados |
| `p509/nolabel` | Ninguna | Datos de entrenamiento sin etiquetas humanas |
| `p2000/high` | Densa | Estudiar escenas de mayor extensión |

Las máscaras derivadas de un modelo que acompañan al dataset no sustituyen las etiquetas humanas para medir el rendimiento. Para las anotaciones parciales uso un conjunto de píxeles válidos $V$ y limito ahí la pérdida:

$$
\mathcal L = -\frac{1}{|V|}\sum_{i\in V}\log p_{i,y_i}.
$$

Aquí $p_{i,y_i}$ es la probabilidad que el modelo asigna a la clase anotada del píxel $i$. Se omite un lote si $V$ está vacío; asignar «cielo despejado» a los píxeles sin trazo sesgaría el entrenamiento.

## Qué registrar al evaluar

Conservaría la versión del dataset, el tipo de máscara, la colección y la partición oficial. Si un parche se corta en teselas, todas deben heredar la partición original. Reportaría la IoU de nube y sombra por separado para `p509` y `p2000`, junto con el número de píxeles anotados. Es un protocolo de uso; aquí no se reporta un entrenamiento nuevo.
