// Additional CV content transcribed from Roy's supplied LaTeX (November 2026).
// Education, experience and publications remain shared with the portfolio.
export const cv = {
  updated: "2026-11-17",
  title: { es: "Currículum académico", en: "Academic CV" },
  role: {
    es: "Doctorando en Geotecnologías Aplicadas · Ingeniero geógrafo · Máster en Informática",
    en: "PhD candidate in Applied Geotechnologies · Geographical engineer · MSc in Computer Science",
  },
  summary: {
    es: "Trabajo en teledetección, análisis espacial y reconstrucción 3D. He desarrollado aplicaciones SIG para instituciones públicas en Perú y doy clases de programación geoespacial.",
    en: "I work in remote sensing, spatial analysis and 3D reconstruction. I have built GIS applications for public institutions in Peru and teach geospatial programming.",
  },
  experienceIds: [
    "usal-tidop",
    "sernanp-baseline",
    "serfor-ai",
    "sernanp-monitoring",
    "ingemmet-geocatmin",
    "senamhi-webgis",
    "inei-census",
    "ana-hydro",
  ],
  teachingIds: ["upch", "unmsm-teaching"],
  softwareIds: ["rgee", "cloudsen12"],
  training: [
    {
      year: "2026",
      title: { es: "Gestión de Proyectos", en: "Project Management" },
      institution: "CENTRUM PUCP",
      href: "https://centrum.pucp.edu.pe/",
    },
    {
      year: "2025",
      title: {
        es: "Escuela de Computación de Alto Rendimiento y Disruptiva en Teledetección",
        en: "High-Performance and Disruptive Computing in Remote Sensing School",
      },
      institution: "USC · IEEE GRSS / HDCRS",
      href: "https://www.hdc-rs.com/",
    },
    {
      year: "2024",
      title: {
        es: "Sistemas Predictivos con IA",
        en: "Predictive Systems with AI",
      },
      institution: "La Vega Innova",
      href: "https://lavegainnova.es/",
    },
    {
      year: "2019",
      title: {
        es: "Ciencia de Datos para Desarrolladores",
        en: "Data Science for Developers",
      },
      institution: "CIBERTEC",
      href: "https://www.cibertec.edu.pe/",
    },
  ],
  skills: [
    {
      label: { es: "Programación", en: "Programming" },
      value: "Python, R, JavaScript, SQL, React, Node.js, Git",
    },
    {
      label: { es: "Datos geoespaciales", en: "Geospatial data" },
      value: "GDAL, Rasterio, PostGIS, STAC, Zarr, QGIS, ArcGIS, GeoServer",
    },
    {
      label: { es: "Observación de la Tierra", en: "Earth observation" },
      value:
        "Google Earth Engine, Planetary Computer, Sentinel Hub, Open Data Cube, SNAP",
    },
    {
      label: { es: "IA y visión por computador", en: "AI and computer vision" },
      value: "Machine learning, deep learning, SfM, NeRF, Gaussian Splatting",
    },
    {
      label: {
        es: "Infraestructura y campo",
        en: "Infrastructure and fieldwork",
      },
      value: "Docker, Kubernetes, SLURM, GCP, AWS, XLSForm, Survey123, QField",
    },
  ],
  languages: [
    { es: "Español · nativo", en: "Spanish · native" },
    {
      es: "Inglés · intermedio alto (B2)",
      en: "English · upper intermediate (B2)",
    },
  ],
};

export function selectActivities(activities, ids) {
  return ids
    .map((id) => activities.find((activity) => activity.id === id))
    .filter(Boolean);
}
