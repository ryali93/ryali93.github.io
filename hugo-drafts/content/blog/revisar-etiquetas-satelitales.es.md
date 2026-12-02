+++
lang = "es"
slug = "revisar-etiquetas-satelitales"
date = "2026-11-17"
category = "tutorial"
featured = true
title = "Control de etiquetas satelitales con CloudSEN12"
summary = "Alineamiento del ráster, píxeles válidos e IoU por clase en una revisión de máscaras."
thumbnail = "assets/blog/cloudsen12-coverage.webp"
imageAlt = "Mapa de cobertura espacial del dataset CloudSEN12"
caption = "Cobertura espacial de CloudSEN12. Figura 1 del artículo original; conversión a WebP, sin recorte."
credit = "Aybar et al. · Scientific Data, 2022"
creditUrl = "https://doi.org/10.1038/s41597-022-01878-2"
license = "CC BY 4.0"
tags = ["Earth observation", "Python", "Datasets"]

[[links]]
label.es = "Artículo y figuras originales"
label.en = "Original article and figures"
href = "https://pmc.ncbi.nlm.nih.gov/articles/PMC9789947/"

[[links]]
label.es = "CloudSEN12: datos y ejemplos"
label.en = "CloudSEN12: data and examples"
href = "https://cloudsen12.github.io/"
+++

## Qué comprobar en los datos

Para reproducir una revisión de máscaras de nubes de CloudSEN12, abro la imagen y su etiqueta juntas. Primero verifico que los píxeles se correspondan; después inspecciono nubes finas, bordes y sombras. La figura del artículo muestra dónde se anotaron las escenas y con qué densidad. Esta nota describe la comprobación, no una nueva auditoría del dataset.

| Campo | Comprobación |
| --- | --- |
| Escena | Identificador, fecha y versión del archivo |
| Cuadrícula | CRS, transformación afín y dimensiones |
| Etiqueta | Clases válidas, anotación parcial y valor sin datos |
| Partición | Toda tesela derivada conserva la partición de su escena |

![Ejemplos de imágenes y anotaciones de CloudSEN12](assets/blog/cloudsen12-labels.webp "Aybar et al. (2022), figura 3. CC BY 4.0. Conversión a WebP, sin recorte.")

## Verificar alineamiento

```python
import rasterio

with rasterio.open("scene.tif") as image, rasterio.open("mask.tif") as label:
    assert image.crs is not None and image.crs == label.crs
    assert image.transform.almost_equals(label.transform)
    assert image.shape == label.shape
    reference = label.read(1, masked=True)
```

Si hay que reproyectar una máscara categórica, uso vecino más cercano. Una interpolación bilineal generaría valores que no corresponden a ninguna clase.

## Medir el error por clase

Sea $V$ el conjunto de píxeles etiquetados que se pueden evaluar. Para la clase $c$, $G_c$ y $P_c$ son los píxeles de referencia y predichos dentro de $V$. La intersección sobre unión es:

$$
\operatorname{IoU}_c=\frac{|G_c\cap P_c|}{|G_c\cup P_c|}.
$$

Si la unión está vacía, dejo esa clase como no calculable para la escena. Reporto nube fina, nube opaca y sombra por separado: acertar casi todos los píxeles de cielo despejado puede ocultar errores en clases pequeñas. La salida de revisión guarda el identificador, el defecto y la decisión: conservar, corregir o excluir.
