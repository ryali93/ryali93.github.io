+++
lang = "en"
slug = "maplibre-vite-worker"
date = "2026-11-16"
category = "development"
title = "Bundling the MapLibre 6 worker with Vite"
summary = "The GeoCV’s ESM worker setup and checks against the served production build."
thumbnail = "assets/blog/geocv-maplibre.webp"
imageAlt = "GeoCV globe with reference locations in Peru and Spain"
caption = "Current GeoCV rendered with MapLibre and OpenFreeMap. Basemap attribution is visible in the capture."
credit = "OpenFreeMap · OpenMapTiles · OpenStreetMap contributors"
creditUrl = "https://www.openstreetmap.org/copyright"
tags = ["WebGIS", "JavaScript", "Open source"]

[[links]]
label.es = "Instalación oficial de MapLibre con Vite"
label.en = "Official MapLibre installation with Vite"
href = "https://maplibre.org/maplibre-gl-js/docs/"
+++

## What failed in production

The GeoCV showed its controls but no map. The container and canvas were already present: the MapLibre 6 ESM worker was not loading correctly in the static build. Development mode made this distinction easy to miss.

## Change in the site

The `src/maps/loadMap.js` module passes Vite’s generated URL to MapLibre. The map component imports this module on demand, before creating a map:

```js
import * as maplibre from "maplibre-gl";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";

maplibre.setWorkerUrl(workerUrl);
export { maplibre };
```

The `?worker&url` suffix tells Vite to treat the file as a worker entry point. The resulting URL points to the bundled asset; the browser does not need a path into `node_modules`.

## Check the deployed files

```bash
npm run check
npm run preview
```

The local check serves `dist/`, locates the worker and verifies that its response is JavaScript. Check the content type: a server can return `200` while serving the SPA’s HTML at the wrong URL. Then open the GeoCV, check that tiles render and select a location to confirm the camera moves. The first check covers bundling; the second covers runtime rendering.
