+++
lang = "es"
slug = "maplibre-vite-worker"
date = "2026-11-16"
category = "development"
title = "Empaquetado del worker de MapLibre 6 con Vite"
summary = "Configuración del worker ESM del GeoCV y comprobaciones sobre el build servido."
thumbnail = "assets/blog/geocv-maplibre.webp"
imageAlt = "Globo del GeoCV con sedes de referencia en Perú y España"
caption = "GeoCV actual renderizado con MapLibre y OpenFreeMap. La atribución del mapa base figura en la captura."
credit = "OpenFreeMap · OpenMapTiles · colaboradores de OpenStreetMap"
creditUrl = "https://www.openstreetmap.org/copyright"
tags = ["WebGIS", "JavaScript", "Open source"]

[[links]]
label.es = "Instalación oficial de MapLibre con Vite"
label.en = "Official MapLibre installation with Vite"
href = "https://maplibre.org/maplibre-gl-js/docs/"
+++

## El fallo en producción

El GeoCV mostraba los controles, pero no el mapa. El contenedor y el lienzo ya existían: lo que faltaba era cargar correctamente el worker ESM de MapLibre 6 en la compilación estática. En desarrollo esa diferencia era fácil de pasar por alto.

## Cambio en el sitio

El módulo `src/maps/loadMap.js` entrega a MapLibre la URL que genera Vite. El componente del mapa importa el módulo bajo demanda, antes de crear la instancia:

```js
import * as maplibre from "maplibre-gl";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";

maplibre.setWorkerUrl(workerUrl);
export { maplibre };
```

El sufijo `?worker&url` hace que Vite trate el archivo como un punto de entrada de worker. La URL resultante apunta al archivo empaquetado; no hace falta construir una ruta a `node_modules` en el navegador.

## Verificar el artefacto

```bash
npm run check
npm run preview
```

El chequeo local sirve `dist/`, localiza el worker y comprueba que su respuesta sea JavaScript. Es importante mirar el tipo de contenido: un servidor puede devolver `200` y servir el HTML de la SPA en una ruta incorrecta. Después abro el GeoCV y compruebo que haya teselas y que al seleccionar una sede cambie la cámara. La primera prueba cubre empaquetado; la segunda, ejecución y renderizado.
