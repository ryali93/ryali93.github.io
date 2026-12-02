+++
lang = "es"
slug = "ia-monitoreo-forestal-peru"
date = "2026-11-24"
category = "analysis"
draft = true
review = true
title = "IA y monitoreo forestal en Perú: qué medir antes de escalar"
summary = "Una cronología de GeoBosques, SAMI y ADETOP, el diagnóstico de SERFOR en 2025 y qué exigir a un piloto antes de escalarlo."
thumbnail = "hugo-drafts/content/blog/review-figures/peru-monitoring.svg"
imageAlt = "Esquema de tres pasos: observación satelital, delineación de alerta y revisión del analista"
caption = "Esquema propio: 01, observación; 02, delineación; 03, revisión. Una predicción aún no es un evento confirmado."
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

## Qué se comparó en 2025

En el diagnóstico para SERFOR revisé el recorrido de una alerta: de dónde venía, quién la verificaba y qué producto terminaba usando la institución. Me interesaba identificar dónde podía ayudar un modelo. En incendios, por ejemplo, la revisión distinguía entre detectar un foco de calor, confirmar el evento y delimitar la superficie quemada. Son tres tareas con datos y errores distintos.

## Hitos del monitoreo y de la política de IA

~~~case-view
forest-timeline
~~~

La cronología reúne documentos públicos, no una secuencia de implementación de la consultoría. El año que acompaña a la memoria de SAMI es el de las estadísticas, no la fecha de lanzamiento de la plataforma.

## Tres productos que conviene distinguir

| Referencia pública | Qué aporta al flujo |
| --- | --- |
| [GeoBosques, MINAM](https://www.gob.pe/institucion/minam/pages/966-plataforma-de-monitoreo-de-bosques-geobosques) | Alertas de pérdida de bosque y cartografía anual; conviene evaluar esos productos por separado. |
| [SAMI, SERFOR](https://repositorio.serfor.gob.pe/bitstream/SERFOR/969/1/SERFOR%202024%20-%20Anuario%202023.pdf) | Monitoreo de focos de calor y alertas de incendio. Un foco no es un perímetro quemado. |
| [ADETOP, OSINFOR](https://www.gob.pe/institucion/osinfor/informes-publicaciones/7345686-aplicacion-de-inteligencia-artificial-y-nuevas-herramientas-tecnologicas-por-el-osinfor-para-el-seguimiento-y-monitoreo-de-los-recursos-forestales-del-peru) | Ejemplo documentado de una herramienta específica para detectar señales de tala selectiva. |

Una alerta de GeoBosques puede indicar dónde conviene mirar primero; un mapa anual sirve para otra pregunta, como comparar superficies en periodos definidos. Una capa de focos térmicos puede avisar de actividad antes de que haya una observación óptica útil para dibujar la cicatriz. Y un sistema de supervisión trabaja sobre unidades y evidencias distintas de las de un inventario nacional. Conviene comparar sistemas por la tarea que resuelven, no por quién usa un modelo más reciente.

La [Memoria anual 2024 de SERFOR](https://www.serfor.gob.pe/archivos/transparencia/Memoria%20anual%202024%20VF.pdf) muestra bien el problema de las unidades. Su tabla nacional de monitoreo de incendios distingue:

| Registro de 2024 | Total | Unidad |
| --- | ---: | --- |
| Focos de calor | 555 589 | Focos registrados |
| Alertas de incendios forestales | 6 852 | Alertas |
| Ocurrencias de incendios forestales | 24 867 | Ocurrencias reportadas |
| Cicatrices de incendios forestales | 777 373,05 | Hectáreas reportadas |

No usaría estos cuatro totales para calcular una tasa de detección. No son etapas de un mismo embudo con correspondencia uno a uno. Para calcular esa tasa hay que emparejar eventos y alertas por lugar y ventana temporal, y revisar también una muestra donde no hubo alerta.

## Qué medir en un piloto

Empezaría por una tarea de alcance acotado, como trazar cicatrices de incendio después de un aviso. Compararía el procedimiento habitual con el mismo procedimiento asistido por el modelo. Reservaría regiones y periodos completos para evaluar la transferencia, y devolvería a los analistas tanto los polígonos propuestos como un registro de los casos rechazados.

| Indicador propuesto | Cómo medirlo |
| --- | --- |
| Omisión y falsa alarma | Revisar una muestra estratificada de alertas y de zonas sin alertas, por región y temporada. |
| Tiempo hasta la revisión | Medir desde que hay una observación utilizable hasta que un analista confirma o descarta el evento. |
| Cobertura utilizable | Reportar el porcentaje de superficie con datos suficientes por ciclo y dónde quedaron huecos. |
| Trazabilidad | Registrar para cada respuesta la escena, la versión del modelo y la decisión del analista. |

Son indicadores propuestos, no resultados de un despliegue. Para un sistema de alertas, comunicaría por separado una detección preliminar y una confirmación revisada. Es especialmente útil cuando la estimación de la fecha requiere observaciones posteriores.

La pregunta para la segunda fase sería si el modelo cambia la jornada del analista. Si entrega polígonos más rápido pero hay que corregirlos todos, la latencia del servicio dice poco. Cronometraría el tiempo de revisión por evento y documentaría discrepancias de borde, avisos duplicados y zonas sin datos. Reportaría resultados por separado en ecosistemas y ventanas con distinta disponibilidad de imágenes.

Dos casos del portafolio ilustran la diferencia: [el prototipo de SERFOR](#/blog/serfor-ai) delimitó cambios candidatos y exploró cómo fecharlos; [la línea base de SERNANP](#/blog/sernanp-baseline) describe la cobertura de un año. Una línea base puede ayudar a interpretar una alerta futura, pero no es una alerta.

## Qué se puede decir en 2026

La PCM publicó la Estrategia Nacional de Inteligencia Artificial 2026–2030 y un catálogo de aplicaciones con IA en el Estado. Son puntos de partida para estudiar la adopción, pero una entrada de catálogo no demuestra que un servicio tenga cobertura nacional, evaluación independiente o una operación sostenida. Para un diagnóstico más amplio, empezaría clasificando la evidencia de cada caso: propuesta, piloto, servicio con uso documentado o servicio con evaluación publicada.

No reduciría esa clasificación a un ranking. Para cada caso anotaría la institución responsable, tarea, fuente primaria, periodo, unidad de evaluación y si hay registro de uso. Haría visibles los casos sin información suficiente en lugar de clasificarlos como fallidos. El esquema serviría para repetir el inventario cuando cambien las plataformas o aparezcan evaluaciones nuevas.

Esta nota recorta el tema al monitoreo forestal. No es un censo de la IA en Perú ni una actualización de las capacidades internas de las instituciones desde 2025.
