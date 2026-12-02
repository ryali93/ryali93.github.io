+++
lang = "es"
slug = "proyecto-espacial-reproducible"
date = "2026-11-15"
category = "teaching"
title = "Práctica: área de una máscara ráster reproducible"
summary = "Un ejercicio de programación geoespacial con un ráster binario, área por píxel y salida verificable."
thumbnail = "assets/blog/area-mascara-raster.webp"
imageAlt = "Ráster binario con cuatro píxeles válidos de clase 1 y un píxel sin datos"
caption = "Caso sintético: cuatro píxeles marcados de 10 m dan 0,04 ha. La celda rayada se excluye."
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

## Entrada y resultado esperado

Esta práctica acompaña el material de programación geoespacial. El notebook se usa para inspeccionar los datos; el cálculo queda en un script que se puede lanzar desde cero. La entrada es una máscara de una banda en EPSG:6933: `1` identifica la clase de interés, `0` el fondo y el valor sin datos se excluye. La salida es el área en hectáreas. Se puede usar una máscara propia sin cambiar el algoritmo.

## Área por píxel

La parte lineal de la transformación afín es $\begin{pmatrix}a&b\\d&e\end{pmatrix}$. Como la cuadrícula es de área equivalente y sus unidades son metros, el área cubierta por $N_1$ píxeles válidos de la clase $1$ es:

$$
A_{\mathrm{ha}} = \frac{N_1\,|ae-bd|}{10^4}.
$$

No aplico la fórmula directamente a una cuadrícula en grados. Si hay que preparar la máscara, la reproyecto conservando sus categorías con vecino más cercano.

## Script mínimo

```python
import sys
import rasterio

with rasterio.open(sys.argv[1]) as src:
    if src.crs is None or src.crs.to_epsg() != 6933:
        raise ValueError("Se espera una máscara en EPSG:6933")
    pixels = src.read(1, masked=True).compressed()
    if pixels.size == 0 or ((pixels != 0) & (pixels != 1)).any():
        raise ValueError("Se requiere una máscara binaria con datos")
    t = src.transform
    area = (pixels == 1).sum() * abs(t.a * t.e - t.b * t.d)
    print(f"{area / 10_000:.4f} ha")
```

## Comprobar la entrega

Un ráster de 10 m con cuatro píxeles marcados debe devolver `0.0400 ha`. Si uno de ellos es *nodata*, el resultado debe ser `0.0300 ha`. Junto al script guardo la fuente de la máscara, la versión de las dependencias y el comando de ejecución. La tabla o el mapa del notebook se genera a partir de esa misma entrada.
