import { geocvActivities, projects } from "./portfolio.js";

export const topics = {
  earth: { es: "Observación de la Tierra", en: "Earth observation" },
  vision: { es: "IA y visión", en: "AI and vision" },
  software: { es: "Software geoespacial", en: "Geospatial software" },
  data: { es: "Datos y métodos", en: "Data and methods" },
  environment: { es: "Medio ambiente", en: "Environment" },
  teaching: { es: "Docencia", en: "Teaching" },
};

const aliases = {
  "earth observation": "earth",
  datasets: "data",
  reproducibility: "data",
  webgis: "software",
  javascript: "software",
  python: "software",
  "open source": "software",
};

export function topicId(tag) {
  const key = tag?.toLowerCase().trim();
  if (Object.hasOwn(topics, key)) return key;
  return aliases[key] ?? "";
}

export function postTopics(post) {
  return [...new Set(post.tags.map(topicId).filter(Boolean))];
}

const projectTopics = {
  cloudsen12: ["earth", "vision", "data"],
  rgee: ["earth", "software"],
  "deforestation-dashboard": ["earth", "software", "environment"],
  "law-game": ["vision", "software"],
  chameleon: ["earth", "software"],
  "rural-segmentation": ["software", "data"],
  "water-balance": ["software", "environment"],
  "sediment-yield": ["earth", "environment", "data"],
  "sernanp-baseline": ["earth", "environment", "data"],
  "serfor-ai": ["earth", "vision", "environment"],
};

const consulting = [
  ["sernanp-baseline", "2025-12"],
  ["serfor-ai", "2025-09"],
];
export const work = [
  ...projects.map((project) => ({
    ...project,
    title: { es: project.titleEs ?? project.title, en: project.title },
    summary: { es: project.summary, en: project.summaryEn ?? project.summary },
    note: { es: project.note, en: project.noteEn ?? project.note },
    kind: project.category === "consulting" ? "consulting" : "project",
    sortDate: project.year.match(/\d{4}/g)?.at(-1) ?? "",
    topics: project.topics ?? projectTopics[project.id] ?? [],
  })),
  ...consulting.flatMap(([id, sortDate]) => {
    const activity = geocvActivities.find((item) => item.id === id);
    if (!activity) return [];
    return [{
      id,
      title: { es: activity.title, en: activity.titleEn },
      summary: { es: activity.contributions[0], en: activity.contributionsEn[0] },
      note: { es: activity.contributions.slice(1).join(" "), en: activity.contributionsEn.slice(1).join(" ") },
      year: activity.period,
      organization: activity.organization,
      kind: "consulting",
      sortDate,
      topics: projectTopics[id],
      links: activity.evidence,
    }];
  }),
];

export const workHref = (item) => `#/blog/projects/${encodeURIComponent(item.id)}`;
export const editorialKinds = {
  post: { es: "Entrada", en: "Post" },
  project: { es: "Proyecto", en: "Project" },
  consulting: { es: "Consultoría", en: "Consulting" },
};
