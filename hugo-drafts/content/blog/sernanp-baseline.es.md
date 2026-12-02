+++
lang = "es"
slug = "sernanp-baseline"
date = "2026-11-24"
category = "consulting"
organization = "SERNANP"
draft = true
review = true
title = "Coberturas mensuales en 13 áreas naturales protegidas"
summary = "Una línea base de 2023 a 5 m: clasificación mensual, filtros espacio-temporales y revisión con las jefaturas."
thumbnail = "hugo-drafts/content/blog/review-figures/sernanp-atlas.webp"
showCover = false
imageAlt = "Cuatro mapas de cobertura anual del Grupo 2"
caption = "Selección de mapas anuales de 2023, entregable 3 de SERNANP."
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

## Qué entregué

La consultoría de SERNANP consistió en construir una línea base de coberturas de la tierra para 13 áreas naturales protegidas del Grupo 2 y sus zonas de amortiguamiento. El periodo fue enero a diciembre de 2023. La entrega incluyó mapas mensuales a 5 m, una síntesis anual por moda mensual y cuadros en hectáreas por clase y mes. Los cuadros se calcularon tanto para el interior de cada área protegida como para el área con su zona de amortiguamiento.

## Resultados por área

La tabla reúne las 13 áreas. Cada barra muestra qué proporción de la superficie tabulada ocuparon, en promedio, las tres clases más extensas y el resto. El matorral y el bosque seco destacan en Illescas; el bofedal y el agua, en Junín. Al abrir una fila aparecen la lámina anual y los valores mensuales en hectáreas.

~~~case-view
sernanp-atlas
~~~

El cambio de ámbito afecta a toda la tabla. En Zárate y Huayhuash solo hay cifras del interior. Chacamarca conserva su lámina, pero no muestro los cuadros rotulados con su nombre: repiten los de Pagaibamba. Habría que cotejarlos con los CSV originales. La lámina, que no cambia al alternar el ámbito de la tabla, representa la moda por píxel del año, no el promedio de superficies de las barras.

Los mapas y cuadros salen del entregable 3. El localizador usa un contorno de [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/) y puntos calculados sobre la extensión de cada polígono del [catastro de SERNANP](https://geoservicios.sernanp.gob.pe/arcgis/rest/services/sernanp_visor/servicio_descarga/MapServer/layers), no sus límites oficiales.

## Insumos de la clasificación

| Insumo | Uso en la clasificación |
| --- | --- |
| Mosaicos PlanetScope 2023 | Bandas visible e infrarrojo cercano, NDVI y NDWI; filtrado por umbral en la banda azul |
| MapBiomas Perú, colección 3, y ESA WorldCover 2021 | Referencias remapeadas a la leyenda del proyecto |
| SRTM y altura de dosel | Elevación, pendiente y estructura de la vegetación |
| Fotointerpretación y límites oficiales | Muestras adicionales para clases difíciles y recortes para el reporte |

## De los mosaicos al mapa anual

Implementé el flujo en Google Earth Engine. Por área y mes, la segmentación SNIC agrupó píxeles vecinos. El muestreo se estratificó por clase y polígono, combinando referencias fijas con muestras del mes correspondiente. Cada Random Forest se entrenó y evaluó por mes con una matriz de confusión, exactitud global y kappa. Los mapas mensuales se apilaron en un ráster de 12 bandas.

Las referencias cartográficas cumplían una función práctica: daban una primera leyenda que se podía contrastar con las imágenes. No sustituían la fotointerpretación. Un mapa global de 10 m y un mosaico PlanetScope no describen igual un borde estrecho o un parche húmedo de pocos píxeles. Las muestras añadidas a mano se concentraron donde esa diferencia importaba. El informe describe la evaluación interna, pero no ofrece una tabla homogénea de exactitud final para comparar las 13 áreas.

## Qué se corrigió después de clasificar

| Paso | Qué corrige |
| --- | --- |
| P01 | Rellena vacíos con datos válidos de otros meses, primero hacia delante y luego hacia atrás. Si ningún mes aporta dato, conserva la máscara. |
| P02A y P02B | Corrigen saltos aislados de uno o dos meses y estabilizan grupos de clases según su frecuencia anual. |
| P03 | Reasigna parches pequeños con la moda del vecindario; las clases protegidas se conservan. |
| P04 y P05 | Incorporan digitalización manual y reglas de reclasificación por zona. |

La revisión con especialistas de las áreas protegidas sirvió, por ejemplo, para ajustar la confusión con totorales en la Reserva Nacional de Junín y reclasificar vegetación artificializada en la zona de amortiguamiento de Pantanos de Villa. Son correcciones de la cartografía, no una validación de campo independiente.

Por ejemplo, si un píxel aparece como bosque, pasto y bosque en el transcurso de tres meses, P02A puede tratar el mes intermedio como un salto aislado. P02B mira otra cosa: cuántos meses ocupa una clase o grupo de clases en todo el año. Ambas reglas hacen más estable la línea base, pero pueden borrar eventos de corta duración. Para responder una pregunta de cambio habría que volver a los mosaicos y a las máscaras de observación antes de generar la síntesis.

## Cómo leer las hectáreas

Para interpretar estos cuadros, la superficie de una clase $c$ en el mes $t$ es la suma de las áreas de los píxeles válidos que recibieron esa etiqueta:

$$
A_{c,t}=\frac{1}{10^4}\sum_{p\in V_t} a_p\,\mathbf{1}[\hat y_{p,t}=c].
$$

Aquí $a_p$ es el área del píxel en metros cuadrados y $V_t$ excluye los píxeles sin dato. La moda anual resume la clase dominante por píxel: puede ocultar coberturas estacionales. Tampoco conviene interpretar las diferencias entre meses como pérdidas o ganancias confirmadas; pueden incluir efectos del relleno temporal, de los filtros y de la confusión entre clases. Los 5 m son la resolución del producto, no una medida de exactitud.

Para comparar las áreas en la tabla dividí las hectáreas medias de cada clase entre la suma de las medias de todas las clases de esa fila, $\bar A_c / \sum_k \bar A_k$. El denominador corresponde al cuadro, no necesariamente a la superficie oficial del área. Dos barras parecidas pueden corresponder a extensiones muy distintas.

El contraste más útil que encontré al revisar los cuadros fue el de Junín: el totoral dentro de la reserva pasa de **9 104,1 ha** en enero a **9 608,8 ha** en diciembre, mientras que en agosto el mapa asigna **8 115,5 ha**. El ejemplo da una idea de lo que se pierde al quedarse solo con la moda. En la costa, en cambio, la pregunta puede ser cuánto cambia el cuadro al incluir el amortiguamiento; en Pantanos de Villa basta alternar el ámbito para ver por qué no conviene comparar superficies sin especificar el recorte.

*Fuente de las láminas, cuadros y metodología: SERNANP, entregable 3, Grupo 2. El atlas transcribe los cuadros que se pueden identificar en el documento; no recalcula las superficies a partir de los rásteres.*
