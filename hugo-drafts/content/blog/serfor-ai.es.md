+++
lang = "es"
slug = "serfor-ai"
date = "2026-11-24"
category = "consulting"
organization = "SERFOR"
draft = true
review = true
title = "Segmentación de pérdida de bosque y cicatrices de incendio"
summary = "Cómo preparé las etiquetas y los 11 canales del prototipo de SERFOR, y por qué una máscara de cambio no basta para hablar de recuperación."
thumbnail = "hugo-drafts/content/blog/review-figures/serfor-validation.svg"
showCover = false
imageAlt = "F1 y mIoU de validación: 0,774 y 0,643 para pérdida forestal; 0,786 y 0,681 para cicatrices"
caption = "Validación del prototipo. Azul: pérdida forestal; verde azulado: cicatrices de incendio. Gráfico propio a partir de la tabla 3 del entregable 4."
tags = ["earth", "vision", "environment", "software"]

[[links]]
label.es = "Cloud Score+ en el catálogo de Earth Engine"
label.en = "Cloud Score+ in the Earth Engine catalogue"
href = "https://developers.google.com/earth-engine/datasets/catalog/GOOGLE_CLOUD_SCORE_PLUS_V1_S2_HARMONIZED"

[[links]]
label.es = "GeoBosques: datos y servicios publicados"
label.en = "GeoBosques: published data and services"
href = "https://geobosques.minam.gob.pe/geobosque/view/servicios.php"
+++

## Qué tenía que salir del modelo

En la revisión para SERFOR seguí el recorrido de una alerta hasta el mapa que consulta el analista. Un foco de calor, por ejemplo, no trae el borde de la cicatriz. El prototipo debía proponer ese borde y distinguir, en otro modelo, la pérdida forestal reciente de la histórica. Dejé el fechado para un paso posterior: con una tesela se puede delinear una mancha, pero no saber cuándo empezó.

La revisión de métodos del segundo entregable incluyó nueve experiencias, entre ellas GeoBosques, MapBiomas y ADETOP. El cuarto entregable recoge lo que llegué a entrenar y servir: dos segmentadores a 10 m con Sentinel-1 y Sentinel-2. La recuperación de cobertura quedó en un piloto, con una referencia y un problema de validación distintos.

## Cómo armé las teselas

~~~case-view
serfor-workflow
~~~

| Bloque | Canales o etiqueta | Preparación |
| --- | --- | --- |
| Sentinel-2 | Azul, verde, rojo, NIR, SWIR1 y SWIR2 | Reflectancia de superficie. Preparé mosaicos mensuales en Earth Engine con [Cloud Score+](https://developers.google.com/earth-engine/datasets/catalog/GOOGLE_CLOUD_SCORE_PLUS_V1_S2_HARMONIZED) para filtrar nubes y sombras. |
| Índices ópticos | NDVI y NBR | Contrastes calculados a partir de las bandas. La figura 1 del informe muestra los dos índices y las seis bandas ópticas. |
| Sentinel-1 GRD | VV, VH y RVI | Dos polarizaciones y un índice de radar. Guardé los canales en la misma cuadrícula que las bandas ópticas. El radar no elimina los huecos de adquisición ni las sombras por relieve. |
| Referencias | Pérdida 2023–2024 y cicatrices 2024 | Rastericé los polígonos de referencia sobre la cuadrícula de las teselas. Para pérdida se usaron, entre otras fuentes, las capas de GeoBosques. |

Hay dos cosas que no cambian al alinear todo a 10 m: el detalle original de SWIR y el de las etiquetas de pérdida que venían de capas a 30 m. En una máscara rasterizada, esos bordes pueden verse escalonados. Antes de corregir una predicción por ese motivo, miraría de nuevo la imagen y el polígono del que salió la etiqueta.

Entrené una U-Net con un codificador ResNet y fusión temprana: los **11 canales** entran juntos, no se combinan dos máscaras al final. Usé PyTorch, entropía cruzada ponderada y pérdida Dice, y seleccioné el modelo por F1 de validación. Las figuras documentan tamaños distintos para la malla de procesamiento y el esquema de la red; no usaría ninguna como especificación de la entrada ONNX sin abrir el modelo. Tampoco medí por separado cuánto del resultado se debe al radar.

## Qué aparece en las máscaras

~~~case-view
serfor-results
~~~

En pérdida, la primera fila de la figura 8 deja ver un error que una métrica global esconde: varias manchas pequeñas de la referencia se conectan en la predicción. La figura distingue pérdida reciente (rojo) e histórica (amarillo); no clasifica la causa. En incendios, comparé el perímetro estimado con una máscara de cicatriz. No hay un mapa de severidad.

## Validación de los dos segmentadores

| Tarea | Precisión | Exhaustividad | F1 | mIoU | Pérdida |
| --- | ---: | ---: | ---: | ---: | ---: |
| Pérdida forestal | 0,764 | 0,789 | 0,774 | 0,643 | 0,38 |
| Cicatrices de incendio | 0,788 | 0,790 | 0,786 | 0,681 | 0,34 |

Copié los valores de la tabla 3 del entregable 4. Para una clase, si $TP$, $FP$ y $FN$ se cuentan en los mismos píxeles de validación, se obtiene:

$$
F_1=\frac{2TP}{2TP+FP+FN}.
$$

Conservo las cifras tabuladas: las curvas del informe no acaban exactamente en los mismos valores para pérdida, y no está indicado si representan el mismo punto de entrenamiento. Estas muestras validan el prototipo, no su rendimiento en todo el país. Para comparar regiones usaría cortes por ecorregión, año y disponibilidad de observaciones, y contaría también errores por polígono. Una cicatriz grande puede pesar más que muchas pequeñas en una métrica por píxel.

## Qué significa ganancia en el piloto

En Loreto partí de una referencia de ganancia de la zonificación forestal y comparé compuestos de dos periodos. El entregable también muestra un experimento con **una sola clase de cambio** que junta pérdida, cicatriz y ganancia. Una detección de esa clase no dice en qué dirección cambió la cobertura. Tampoco se puede delimitar la ganancia a partir de la lámina de color del informe: no trae la máscara ni un contorno de referencia.

La pestaña **Ganancia** separa esa lámina de un ejemplo calculado. En él, el objeto de interés es un aumento persistente de la señal de vegetación en el mismo píxel, respecto a una base comparable. La diferencia tiene un orden explícito:

$$
\Delta I(p)=I_{\mathrm{post}}(p)-I_{\mathrm{pre}}(p),\qquad I\in\{\mathrm{NDVI},\mathrm{NBR},\mathrm{NDMI}\}.
$$

En la figura sintética marco un candidato si $\Delta\mathrm{NDVI}\ge0{,}15$ y $\Delta\mathrm{NDMI}\ge0{,}10$. Compruebo ambos umbrales otra vez en el seguimiento, siempre respecto a la base. El píxel **A** mantiene la señal; **B** la pierde; para **C** no hay observación posterior y lo dejo sin clasificar. Los umbrales son didácticos, no proceden del ajuste en Loreto. El informe menciona también una regla con NBR; antes de implementarla comprobaría el signo de la diferencia en el código y en un caso conocido.

Esa máscara sirve para escoger qué revisar. Por sí sola no mide área recuperada de bosque, biomasa ni carbono. Un cultivo en crecimiento o una diferencia estacional puede pasar el primer filtro. Para estimar ganancia forestal hace falta una serie en la misma estación, una referencia independiente de la cobertura anterior y posterior y una muestra de negativos (cultivo, vegetación estacional y áreas sin cambio). Sin eso no reporto F1 de ganancia.

## Fechar después de delinear

Probé KLIEP sobre series mensuales de NDVI para buscar quiebres en las zonas segmentadas. El método necesita observaciones a ambos lados del cambio; un mes nublado puede ampliar el intervalo sin que haya forma de recuperar el día exacto. En el visor mantendría la última fecha sin cambio visible y la primera con evidencia, en vez de mostrar una fecha única como si fuera de campo.

## Cómo se integraron las piezas

| Componente | Función |
| --- | --- |
| Earth Engine y Node/Express | Consulta de imágenes, teselas, series e información zonal |
| FastAPI y ONNX Runtime | Inferencia sin cargar PyTorch en el servicio; posprocesamiento y exportación GeoJSON |
| React y OpenLayers | Inspección de capas, polígonos y atributos |
| Docker Compose | Ejecución coordinada de los tres servicios |

## Qué haría falta para implementarlo

Empezaría con una o dos regiones donde ya se revisen alertas. Ejecutaría ONNX en paralelo al proceso habitual, dejando el modelo sin permiso para emitir confirmaciones. Así puedo medir si reduce el tiempo de revisión o solo cambia el tipo de corrección que tiene que hacer el analista.

| Etapa propuesta | Qué hace falta | Qué decidir antes de avanzar |
| --- | --- | --- |
| Preparar un piloto | Etiquetas versionadas, escenas de referencia, zonas y periodos reservados para evaluación. Un servidor con Docker para ejecutar ONNX y acceso al preprocesamiento. | ¿La muestra distingue pérdidas recientes, antiguas, cicatrices y casos sin cambio? ¿En qué zonas o meses faltan observaciones? |
| Probarlo con analistas | Revisión asistida con registro de aceptaciones, rechazos y correcciones; procedimiento para repetir inferencias. GPU para reentrenar si hace falta, no como requisito para servir el prototipo. | Comparar demora, omisiones y falsas alarmas por ecorregión con el procedimiento habitual. Medir latencia y disponibilidad, no asumirlas. |
| Incorporar ganancia y ampliar | Más muestras verificadas de recuperación y de falsos análogos, vistas de seguimiento y presupuesto para mantener datos y modelos. | Mantener ganancia como una salida separada hasta contar con una evaluación propia. Publicar solo resultados con trazabilidad y revisión definida. |

Guardaría con cada GeoJSON la versión del modelo, fechas de los compuestos, fracción de observación válida y decisión humana. El control que más me interesa es el más simple: si faltan imágenes, el visor debe diferenciar «sin dato» de «sin cambio». El informe propone la integración con sistemas institucionales como paso siguiente; el prototipo no fue un servicio nacional en producción.

*Fuentes del caso: SERFOR, entregable 1 (diagnóstico), entregable 2 (comparación de métodos) y entregable 4 (prototipo y validación).*
