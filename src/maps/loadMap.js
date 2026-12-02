import * as maplibre from "maplibre-gl";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";

// v6 workers are separate ESM files. Vite must bundle the worker and its imports.
maplibre.setWorkerUrl(workerUrl);
export { maplibre };
