+++
lang = "es"
slug = "vhr-cambio-infraestructura"
date = "2026-11-25"
category = "research"
organization = "Elsevier"
draft = true
review = true
title = "Detectar cambios en edificios y vías con Sentinel"
summary = "Del píxel de 10 m a una máscara de 2,5 m: superresolución como apoyo, dos decodificadores y fechas candidatas con KLIEP y CVA."
thumbnail = "hugo-drafts/content/blog/review-figures/vhr-segmentation.webp"
showCover = false
imageAlt = "Imágenes RGB y mapas de probabilidad para vías y edificios"
caption = "Comparación del capítulo 8, figura 8.12. Recorte para revisión local."
tags = ["earth", "vision", "data"]

[[links]]
label.es = "Libro y tabla de contenidos · Elsevier"
label.en = "Book and table of contents · Elsevier"
href = "https://shop.elsevier.com/books/intelligent-monitoring-of-transport-infrastructure/solla-carracelas/978-0-443-27696-5"
+++

## Una vía nueva no siempre es un trazado nuevo

En el caso V01 ya había un camino. Lo que cambió en las imágenes fue la superficie: el tramo aparece pavimentado y más continuo a mediados de agosto de 2021. Para seguir ese proceso necesitábamos dos salidas del mismo flujo: una máscara que permitiera aislar el tramo y una serie temporal que ayudara a acotar la fecha. Es uno de los ejemplos del capítulo 8 de *Intelligent Monitoring of Transport Infrastructure*.

## Cómo construimos las máscaras

Trabajamos con **30 963 teselas** sobre zonas urbanas y periurbanas de España. Las entradas de Sentinel-1/2 estaban en teselas de 64 × 64 píxeles sobre una cuadrícula de 10 m. Las etiquetas se rasterizaron a **2,5 m**, en imágenes de 256 × 256. Eso mantiene la extensión de cada tesela, pero hace que el modelo tenga que predecir a una escala que el sensor no observa directamente.

| Entrada | Qué usamos | Límite |
| --- | --- | --- |
| Sentinel-2 | RGB, NIR, SWIR1 y SWIR2; filtrado de nubes con Cloud Score+ | La cuadrícula común no cambia la resolución nativa de SWIR. |
| Sentinel-1 | VV y VH de órbita descendente; alineación con las teselas ópticas | Las observaciones no siempre coinciden en fecha. |
| Overture Maps | Huellas de edificios y ejes de vías; se excluyeron edificios menores de 100 m² | No hay fecha de captura por objeto. |
| Etiquetas de vías | Ejes convertidos a superficies con radios de 3,5, 2,5 o 1,5 m según la clase | El ancho es una aproximación cartográfica, no una medida de campo. |

Real-ESRGAN amplió el RGB por un factor cuatro. Lo usamos como fuente adicional de textura, no como producto fotogramétrico: una cubierta más nítida en pantalla no es una cubierta medida a 2,5 m. Conservamos las bandas multiespectrales y SAR junto al RGB ampliado. Un codificador compartido alimentó dos cabezas, una de edificios y otra de vías, con intercambio de rasgos a distintas escalas. La idea era no perder continuidad en las vías finas al compartir el mismo modelo con edificios.

## Qué cambió en la segmentación

![Tres teselas urbanas: RGB, predicción conjunta, probabilidad de vía y probabilidad de edificio](hugo-drafts/content/blog/review-figures/vhr-segmentation.webp "Capítulo 8, figura 8.12, p. 246. La tercera y la cuarta columna separan las probabilidades que se superponen en la máscara conjunta. Recorte para revisión local.")

| Clase | Modelo | Precisión | Exhaustividad | F1 | IoU |
| --- | --- | ---: | ---: | ---: | ---: |
| Edificio | Colaborativo | 0,645 | 0,677 | 0,665 | 0,501 |
| Edificio | U-Net++ | 0,621 | 0,700 | 0,657 | 0,494 |
| Vía | Colaborativo | 0,452 | 0,499 | 0,474 | 0,311 |
| Vía | D-LinkNet34 | 0,417 | 0,454 | 0,434 | 0,279 |

En edificios subió el F1, pero U-Net++ recuperó más píxeles de referencia. En vías subieron las cuatro métricas; aun así, un IoU de 0,311 no basta para dar por buena la geometría de un carril. Revisaría por separado los cortes de continuidad y el error de ancho. La tabla 8.2 corresponde a la validación 80/20 de este trabajo, no a una evaluación externa en otra red vial.

## Cómo acotamos la fecha

KLIEP ordena cambios en la distribución de probabilidades; CVA cuantifica la magnitud del cambio entre observaciones. Combinamos los indicadores en un puntaje y revisamos la consistencia en una ventana temporal. El flujo descarta escenas con más de 30 % de nubosidad sobre el área de interés.

![Secuencia Sentinel-2, RGB ampliado y máscaras junto a la serie de probabilidad para el tramo V01](hugo-drafts/content/blog/review-figures/vhr-change-date.webp "Capítulo 8, figura 8.13, p. 248. El 14 de agosto es la fecha candidata mejor puntuada; la figura no aporta una fecha de obra verificada. Recorte para revisión local.")

| V01: fecha candidata | KLIEP | CVA | Puntaje |
| --- | ---: | ---: | ---: |
| 2021-08-14 | 0,9018 | 0,4062 | 0,654 |
| 2021-08-16 | 0,8921 | 0,3078 | 0,599 |
| 2021-08-21 | 0,8505 | 0,2106 | 0,531 |

En la primera fila, $(K_t+C_t)/2$ da 0,654. El 14 de agosto encabeza el orden porque el salto empieza a sostenerse, no porque sea la fecha exacta de asfaltado. En el desglose Top-3 del capítulo hay **16 aciertos en 19 edificios** y **10 en 12 vías**. No traslado el total de la tabla 8.5: no cuadra con sus subtotales.

La siguiente comprobación que haría es reservar ciudades completas para validación. También separaría los cambios que la serie puede acotar de aquellos que necesitan imágenes de más resolución o registros de obra.

*Fuente: Roy Yali-Samaniego, Jair Flores-Farfan, Diego González-Aguilera, Diego Guerrero-Sevilla, Susana Lagüela y Adolfo Molada-Tebar. «Very high resolution satellite and artificial intelligence developments for change detection in infrastructure», cap. 8, pp. 223–258. DOI del capítulo: 10.1016/B978-0-443-27696-5.00020-2.*
