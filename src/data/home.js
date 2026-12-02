export const biography = {
  es: [
    "Soy ingeniero geógrafo, máster en Informática y doctorando en Geotecnologías Aplicadas en la Universidad de Salamanca (TIDOP). Trabajo con imágenes de satélite y fotografías: las primeras para medir cambios en el territorio, las segundas para reconstruir escenas en 3D.",
    "Antes del doctorado trabajé en Perú en cartografía censal, hidrología y monitoreo de áreas protegidas. También doy clases de programación y he colaborado en rgee y CloudSEN12.",
  ],
  en: [
    "I’m a geographical engineer with an MSc in Computer Science and a PhD candidate in Applied Geotechnologies at the University of Salamanca (TIDOP). I use satellite imagery to measure changes on the ground and photographs to reconstruct scenes in 3D.",
    "Before my PhD I worked in Peru on census mapping, hydrology and protected-area monitoring. I also teach programming and have contributed to rgee and CloudSEN12.",
  ],
};

export const researchInterests = [
  { title: { es: "Observación de la Tierra", en: "Earth observation" }, focus: { es: "Segmentación de imágenes Sentinel-2, nubes y sombras, y cambios de cobertura.", en: "Sentinel-2 image segmentation, cloud and shadow detection, and land-cover change." } },
  { title: { es: "Visión por computador", en: "Computer vision" }, focus: { es: "Reconstrucción 3D con SfM, NeRF y Gaussian Splatting; comparación de nubes de puntos.", en: "3D reconstruction with SfM, NeRF and Gaussian Splatting; point cloud comparison." } },
  { title: { es: "Evaluación de modelos", en: "Model evaluation" }, focus: { es: "Calidad de las anotaciones y validación en zonas que no entraron al entrenamiento.", en: "Annotation quality and validation in areas held out from training." } },
  { title: { es: "Geocomputación", en: "Geocomputation" }, focus: { es: "Flujos reproducibles para procesar, analizar y publicar datos espaciales.", en: "Reproducible workflows for processing, analysing and publishing spatial data." } },
];

export const selectedPapers = [
  {
    doi: "10.3390/rs17142535",
    note: {
      es: "Comparación de SfM y NeRF para reconstruir en 3D piezas arqueológicas pequeñas.",
      en: "A comparison of SfM and NeRF for reconstructing small archaeological artifacts in 3D.",
    },
  },
  {
    doi: "10.1038/s41597-022-01878-2",
    note: {
      es: "Un conjunto global de imágenes Sentinel-2 anotadas para estudiar la detección de nubes y sombras.",
      en: "A global set of annotated Sentinel-2 images for studying cloud and shadow detection.",
    },
  },
  {
    doi: "10.21105/joss.02272",
    note: {
      es: "Una interfaz de R para trabajar con Google Earth Engine.",
      en: "An R interface for working with Google Earth Engine.",
    },
  },
];
