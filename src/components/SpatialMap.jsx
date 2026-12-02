import { useEffect, useRef, useState } from "react";
import { Globe2, LocateFixed, RefreshCw } from "lucide-react";
import { mapStyleUrl, toGeoJson } from "../data/portfolio.js";

const projectPoint = ["==", ["get", "location_kind"], "project"];
const markerColor = ["case", projectPoint, "#ac4c24", "#18128f"];
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const position = (activity) => [
  activity.coordinates[1],
  activity.coordinates[0],
];

export default function SpatialMap({ activities, active, onSelect, focusRequest, language }) {
  const container = useRef(null);
  const mapRef = useRef(null);
  const current = useRef({ activities, active, onSelect, language });
  current.current = { activities, active, onSelect, language };
  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState("loading");
  const [ready, setReady] = useState(false);
  const initialized = useRef(false);
  const lastActive = useRef(active.id);
  const lastFocus = useRef(0);
  const es = language === "es";

  function overview() {
    const map = mapRef.current;
    if (!map || !current.current.activities.length) return;
    const coordinates = current.current.activities.map(position);
    const lng = coordinates.map((point) => point[0]);
    const lat = coordinates.map((point) => point[1]);
    map.fitBounds(
      [
        [Math.min(...lng), Math.min(...lat)],
        [Math.max(...lng), Math.max(...lat)],
      ],
      { padding: Math.min(65, Math.floor(map.getContainer().clientWidth / 6)), maxZoom: 9, duration: reducedMotion() ? 0 : 650 },
    );
  }

  function focusActive() {
    mapRef.current?.flyTo({
      center: position(current.current.active),
      zoom: current.current.active.zoom ?? 6,
      duration: reducedMotion() ? 0 : 850,
      essential: false,
    });
  }

  useEffect(() => {
    let disposed = false;
    let map;
    let observer;
    setStatus("loading");
    setReady(false);
    initialized.current = false;
    const timer = window.setTimeout(() => {
      if (!disposed && !initialized.current) setStatus("error");
    }, 20000);

    async function initialize() {
      const { maplibre } = await import("../maps/loadMap.js");
      if (disposed) return;
      map = new maplibre.Map({
        container: container.current,
        style: mapStyleUrl,
        center: [-35, 15],
        zoom: 1.5,
        attributionControl: false,
        dragRotate: false,
        cooperativeGestures: true,
      });
      mapRef.current = map;
      map.touchZoomRotate.disableRotation();
      map.addControl(
        new maplibre.NavigationControl({ showCompass: false }),
        "top-right",
      );
      map.addControl(new maplibre.FullscreenControl(), "top-right");
      map.addControl(
        new maplibre.AttributionControl({ compact: true }),
        "bottom-right",
      );
      map.on("error", (event) => {
        if (!disposed && /worker|webgl|gpu/i.test(event.error?.message ?? ""))
          setStatus("error");
      });
      map.once("style.load", () => {
        if (disposed) return;
        try {
          map.setProjection({ type: "globe" });
          map.addControl(new maplibre.GlobeControl(), "top-right");
          map.addSource("career", {
            type: "geojson",
            data: toGeoJson(current.current.activities),
          });
          map.addLayer({
            id: "career-halo",
            type: "circle",
            source: "career",
            paint: {
              "circle-radius": 15,
              "circle-color": markerColor,
              "circle-opacity": 0.15,
            },
          });
          map.addLayer({
            id: "career-points",
            type: "circle",
            source: "career",
            paint: {
              "circle-radius": ["case", projectPoint, 7, 5],
              "circle-color": ["case", projectPoint, markerColor, "#fff"],
              "circle-stroke-color": markerColor,
              "circle-stroke-width": 2.5,
            },
          });
          map.addLayer({
            id: "career-labels",
            type: "symbol",
            source: "career",
            layout: {
              "text-field": ["get", "marker_label"],
              "symbol-sort-key": ["case", projectPoint, 0, 1],
              "text-font": ["Noto Sans Regular"],
              "text-size": 11,
              "text-offset": [0, 1.6],
              "text-anchor": "top",
            },
            paint: {
              "text-color": "#203c3c",
              "text-halo-color": "#fff",
              "text-halo-width": 1.5,
            },
          });
          map.on("click", "career-points", (event) => {
            const hits = [...new Set((event.features ?? []).map((feature) => feature.properties?.id).filter(Boolean))];
            const next = hits[(hits.indexOf(current.current.active.id) + 1) % hits.length];
            if (next) current.current.onSelect(next);
          });
          map.on("mouseenter", "career-points", () => {
            map.getCanvas().style.cursor = "pointer";
          });
          map.on("mouseleave", "career-points", () => {
            map.getCanvas().style.cursor = "";
          });
          initialized.current = true;
          lastActive.current = current.current.active.id;
          window.clearTimeout(timer);
          setStatus("ready");
          setReady(true);
          overview();
        } catch {
          setStatus("error");
        }
      });
      observer = new ResizeObserver(() => map?.resize());
      observer.observe(container.current);
    }
    initialize().catch(() => {
      if (!disposed) setStatus("error");
    });
    return () => {
      disposed = true;
      window.clearTimeout(timer);
      observer?.disconnect();
      map?.remove();
      mapRef.current = null;
    };
  }, [attempt]);

  useEffect(() => {
    if (!ready || !mapRef.current) return;
    mapRef.current.getSource("career")?.setData(toGeoJson(activities));
    overview();
  }, [activities, ready]);

  useEffect(() => {
    if (!ready || !mapRef.current) return;
    const selected = ["==", ["get", "id"], active.id];
    mapRef.current.setPaintProperty("career-points", "circle-radius", [
      "case",
      selected,
      10,
      ["case", projectPoint, 7, 5],
    ]);
    mapRef.current.setPaintProperty("career-halo", "circle-opacity", [
      "case",
      selected,
      0.28,
      0.1,
    ]);
    if (lastActive.current !== active.id || lastFocus.current !== focusRequest) focusActive();
    lastActive.current = active.id;
    lastFocus.current = focusRequest;
  }, [active, focusRequest, ready]);

  return (
    <div className="geocv-map-wrap" data-map-status={status}>
      <div
        ref={container}
        className="geocv-map"
        role="region"
        aria-label={es ? "Mapa de trayectoria" : "Career map"}
      />
      {status === "loading" && (
        <div className="map-loading" role="status">
          {es ? "Cargando mapa…" : "Loading map…"}
        </div>
      )}
      {status === "error" && (
        <div className="map-fallback" role="status">
          <Globe2 size={30} />
          <p>
            {es
              ? "No se ha podido cargar el mapa. Las experiencias y sus detalles siguen disponibles."
              : "The map could not load. Experience entries and their details remain available."}
          </p>
          <button
            className="button secondary"
            onClick={() => setAttempt((value) => value + 1)}
          >
            <RefreshCw size={16} />
            {es ? "Reintentar" : "Retry"}
          </button>
        </div>
      )}
      {status === "ready" && (
        <div className="map-view-actions">
          <button
            type="button"
            title={es ? "Vista general" : "Overview"}
            aria-label={es ? "Vista general" : "Overview"}
            onClick={overview}
          >
            <Globe2 size={17} />
          </button>
          <button
            type="button"
            title={es ? "Centrar la sede" : "Focus location"}
            aria-label={es ? "Centrar la sede" : "Focus location"}
            onClick={focusActive}
          >
            <LocateFixed size={17} />
          </button>
        </div>
      )}
    </div>
  );
}
