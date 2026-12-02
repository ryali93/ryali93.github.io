import configSource from "../../site.config.toml?raw";
import { parseTomlLite } from "./tomlLite.js";

const defaults = {
  sections: {
    hero: true,
    education: true,
    organizations: true,
    expertise: true,
    mindmap: true,
    geocv: true,
    projects: true,
    blogPreview: true,
    publications: true,
  },
  pages: {
    cv: true,
    blog: true,
    teaching: true,
    personal: true,
  },
  features: {
    cvPrint: true,
    languageToggle: true,
    themeToggle: true,
    contactButton: true,
    geojsonDownload: true,
    linkedinShare: true,
  },
  defaults: {
    language: "en",
    theme: "dark",
    palette: "contorno",
  },
  content: {
    blogSource: "hugo-drafts/content/blog",
    blogPreviewLimit: 3,
  },
  discussion: {
    enabled: true,
    provider: "local",
    repo: "ryali93/ryali93.github.io",
    repoId: "",
    category: "Blog",
    categoryId: "",
  },
};

const parsed = parseTomlLite(configSource);

export const siteConfig = {
  ...defaults,
  ...parsed,
  sections: {
    ...defaults.sections,
    ...(parsed.sections ?? {}),
  },
  pages: {
    ...defaults.pages,
    ...(parsed.pages ?? {}),
  },
  features: {
    ...defaults.features,
    ...(parsed.features ?? {}),
  },
  defaults: {
    ...defaults.defaults,
    ...(parsed.defaults ?? {}),
  },
  content: {
    ...defaults.content,
    ...(parsed.content ?? {}),
  },
  discussion: { ...defaults.discussion, ...(parsed.discussion ?? {}) },
};
