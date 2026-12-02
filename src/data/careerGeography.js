import { education, geocvActivities } from "./portfolio.js";
import { cv, selectActivities } from "./cv.js";

const byId = Object.fromEntries(geocvActivities.map((activity) => [activity.id, activity]));
const institution = (activity) => ({
  kind: "institution",
  label: { es: activity.place, en: activity.placeEn ?? activity.place },
});

export const locationLabels = {
  project: { es: "Zona de proyecto", en: "Project area" },
  institution: { es: "Referencia institucional", en: "Institutional reference" },
};

const lima = { es: "Lima, Perú", en: "Lima, Peru" };
const locations = {
  "sernanp-monitoring": { kind: "institution", label: lima },
  "sernanp-baseline": { kind: "institution", label: lima },
  "serfor-ai": { kind: "institution", label: lima },
  rgee: {
    kind: "institution", label: lima, affiliation: "UNMSM",
    coordinates: byId["unmsm-teaching"].coordinates, zoom: 12,
    source: "https://doi.org/10.21105/joss.02272",
  },
  cloudsen12: {
    kind: "institution", label: lima, affiliation: "PUCP",
    coordinates: [-12.0692, -77.0794], zoom: 12,
    source: "https://doi.org/10.1038/s41597-022-01878-2",
  },
};

function withLocation(activity, location) {
  return {
    ...activity,
    coordinates: location.coordinates ?? activity.coordinates,
    zoom: location.zoom ?? activity.zoom,
    location,
  };
}

const chameleon = withLocation({
  ...byId["usal-tidop"],
  id: "chameleon-pilot",
  title: "CHAMELEON · Piloto español",
  titleEn: "CHAMELEON · Spanish pilot",
  shortName: "CHAMELEON",
  period: "2024–2025",
  periodEn: "2024–2025",
  place: "Valle del Tiétar, Ávila",
  placeEn: "Tiétar Valley, Ávila",
  contributions: [byId["usal-tidop"].contributions[2]],
  contributionsEn: [byId["usal-tidop"].contributionsEn[2]],
  locationNote: "Punto orientativo en el valle, no coordenada de vuelo ni indicación de presencia en campo.",
  locationNoteEn: "Reference point in the valley, not a flight coordinate or an indication of field attendance.",
  stack: ["Google Earth Engine", "Sentinel Hub", "Planet"],
  evidence: [], repositories: [], images: [], awards: [],
}, {
  kind: "project", label: { es: "Valle del Tiétar · Ávila, España", en: "Tiétar Valley · Ávila, Spain" },
  coordinates: [40.20887, -5.09039], zoom: 9, affiliation: "USAL / TIDOP",
  source: "https://chameleon-heu.eu/wp-content/uploads/2024/07/CHAMELEON_OC2_Guide-for-Applicants_v1_1.pdf",
  affiliationId: "usal-tidop",
});

const gallitoCiego = withLocation({
  id: "gallito-ciego",
  layer: "research",
  organization: "UNMSM",
  logo: byId["unmsm-teaching"].logo,
  shortName: "Gallito Ciego",
  title: "Erosión y sedimentación en el embalse Gallito Ciego",
  titleEn: "Erosion and sedimentation at Gallito Ciego Reservoir",
  period: "2018",
  place: "Cuenca del Jequetepeque, Perú",
  placeEn: "Jequetepeque basin, Peru",
  contributions: ["Validación de un modelo de erosión y aporte de sedimentos con datos del embalse Gallito Ciego."],
  contributionsEn: ["Validated a soil erosion and sediment delivery model against data from Gallito Ciego Reservoir."],
  locationNote: "Punto orientativo del embalse; no delimita la cuenca de estudio.",
  locationNoteEn: "Approximate reservoir location; it does not delineate the study basin.",
  stack: ["RUSLE", "SDR", "GIS"],
  evidence: [], repositories: [], images: [], awards: [],
}, {
  kind: "project", label: { es: "Embalse Gallito Ciego · Cajamarca, Perú", en: "Gallito Ciego Reservoir · Cajamarca, Peru" },
  coordinates: [-7.23, -79.17], zoom: 11, affiliation: "UNMSM",
  source: "https://hdl.handle.net/20.500.12672/10078",
});

export const careerLocations = [
  chameleon,
  gallitoCiego,
  ...[...geocvActivities].reverse().map((activity) => withLocation(activity, locations[activity.id] ?? institution(activity))),
];

// Prefer the institution's own record when a software or data affiliation shares its location.
const institutions = new Map();
for (const activity of careerLocations.filter(({ location }) => location.kind === "institution")) {
  const name = activity.location.affiliation ?? activity.organization;
  const previous = institutions.get(name);
  if (!previous || (previous.organization !== name && activity.organization === name)) {
    institutions.set(name, activity);
  }
}
export const institutionLocations = [...institutions].map(([name, activity]) => ({
  ...activity,
  organization: name,
  shortName: name,
  country: name === "USAL / TIDOP" ? "ES" : "PE",
  zoom: Math.max(activity.zoom, 10.5),
  location: { ...activity.location, affiliation: name },
}));

export const careerEntryHref = (id) => `#/cv?section=experience&entry=${encodeURIComponent(id)}`;
export const educationEntryHref = (id) => `#/cv?section=education&entry=${encodeURIComponent(id)}`;
export const institutionHref = (id) => `#/cv?section=map&institution=${encodeURIComponent(id)}`;

export function institutionEntries(organization) {
  return [
    ...selectActivities(geocvActivities, [...cv.experienceIds, ...cv.teachingIds])
      .filter((entry) => entry.organization === organization)
      .map((entry) => ({
        ...entry,
        kind: entry.layer === "teaching" ? "teaching" : "experience",
        href: entry.layer === "teaching" ? "#/teaching?section=teaching-semesters" : careerEntryHref(entry.id),
      })),
    ...education.filter((entry) => entry.organization === organization).map((entry) => ({
      id: entry.id, title: entry.degree, titleEn: entry.degreeEn, period: entry.period, periodEn: entry.periodEn,
      kind: "education", href: educationEntryHref(entry.id),
    })),
  ];
}
