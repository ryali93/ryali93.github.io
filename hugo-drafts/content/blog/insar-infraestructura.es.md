+++
lang = "es"
slug = "insar-infraestructura"
date = "2026-11-25"
category = "research"
organization = "Elsevier"
draft = true
review = true
title = "InSAR para priorizar la inspección de gasoductos y carreteras"
summary = "De EGMS a seis puntos SBAS y cinco puntos PSI: qué mostró el filtrado de las series y qué exige una inspección en campo."
thumbnail = "hugo-drafts/content/blog/review-figures/insar-sbas.webp"
showCover = false
imageAlt = "Series SBAS originales y filtradas de seis puntos a lo largo de un gasoducto"
caption = "Capítulo 22, figura 22.11. Recorte para revisión local."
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

## Primero, decidir qué tramo mirar

En el capítulo 22 combinamos una consulta regional de movimiento del terreno con un análisis local. El problema no era obtener otra capa de velocidades, sino decidir en qué tramos valía la pena abrir la serie y revisar si el movimiento se sostenía. Probamos el flujo con un gasoducto enterrado y una carretera.

Para el cribado general planteamos recortar **EGMS Ortho (L3)** en un corredor del activo, típicamente de 400 m (200 m a cada lado), y ajustar una tendencia lineal a su componente vertical. Además de la velocidad, miramos la dispersión y el RMSE: dos puntos con la misma pendiente pueden tener historias muy distintas. Los dos ejemplos del capítulo partieron de **EGMS Calibrated (L2B)** para localizar sectores. Ese producto mide en línea de visión; no lo interpretamos como velocidad vertical de Ortho.

| Capa o método | Qué aporta | Cuándo recurrir a ella |
| --- | --- | --- |
| EGMS Ortho | Componentes vertical y este–oeste sobre una rejilla de 100 m | Cribado regional con componentes comparables. |
| EGMS Calibrated | Series y velocidades en línea de visión, referidas a un marco geodésico | Ubicar sectores y revisar la geometría ascendente o descendente. |
| SBAS | Red de interferogramas con líneas de base cortas | Seguir un campo de deformación donde escasean reflectores persistentes. |
| PSI | Series de dispersores persistentes | Refinar en tramos con reflectores estables, sin asumir cobertura entre puntos. |

Si $\mathbf u$ es un desplazamiento en tres dimensiones, la observación con una geometría radar es su proyección sobre el vector unitario de la línea de visión:

$$
d_{\mathrm{LOS}}=\hat{\boldsymbol{\ell}}^{\,T}\mathbf u.
$$

El signo depende de cómo se define $\hat{\boldsymbol{\ell}}$. Con una sola geometría, ese número no basta para recuperar los tres componentes del movimiento.

## Qué hicimos con la serie

La fase no solo contiene deformación: también arrastra errores de topografía, órbita y atmósfera. Al mirar series ya procesadas con PSI o SBAS usamos el espectro de Fourier para comparar tendencia, variación cíclica y componentes rápidas. Conservamos los intervalos elegidos en frecuencia y reconstruimos la serie con la transformada inversa.

$$
x_{\mathrm{filtrado}}=\mathcal F^{-1}\!\left[M(f)\,\mathcal F(x)\right].
$$

$M(f)$ selecciona las bandas que se conservan. Una oscilación rápida no es necesariamente ruido; un salto corto también puede ser real. Para repetir ese paso en otro tramo revisaría el intervalo temporal de muestreo antes de asignar frecuencias a la DFT y compararía siempre la serie original con la filtrada.

## Dos inspecciones distintas

![Series de seis puntos SBAS en el corredor del gasoducto, antes y después de filtrar](hugo-drafts/content/blog/review-figures/insar-sbas.webp "Capítulo 22, figura 22.11, p. 606. Izquierda: series SBAS; derecha: reconstrucción sin las componentes de alta frecuencia seleccionadas. Recorte para revisión local.")

| Caso | Refinamiento | Lectura de la serie filtrada |
| --- | --- | --- |
| Gasoducto | 6 puntos SBAS | Descenso del orden de 2–4 cm, según el punto. Indica dónde revisar el terreno sobre la conducción. |
| Carretera | 5 puntos PSI | Descenso que empieza a distinguirse alrededor de 2018 y llega hasta unos 8 mm en el ejemplo descrito. |

![Series de cinco puntos PSI junto a una carretera antes y después del filtrado](hugo-drafts/content/blog/review-figures/insar-psi.webp "Capítulo 22, figura 22.14, p. 608. La comparación deja ver qué variaciones sobreviven al filtrado de alta frecuencia. Recorte para revisión local.")

El visor del capítulo reúne el corredor, el cribado y las series por punto. No usaría sus colores como diagnóstico estructural. En el gasoducto estamos viendo la superficie, no midiendo la deformación de la tubería enterrada. En la carretera, la serie indica dónde contrastar con inspección o instrumentación; no identifica la causa del descenso.

*Fuente: Roy Yali-Samaniego, Adolfo Molada-Tebar, Alberto Morcillo-Sanz, Juan Ramon Charco-Toboso, Susana Lagüela, Josué Casado-Rabasco y Diego González-Aguilera. «Advanced InSAR techniques for the monitoring of critical infrastructure: gas pipelines and road transport», cap. 22, pp. 579–615. DOI del capítulo: 10.1016/B978-0-443-27696-5.00016-0.*
