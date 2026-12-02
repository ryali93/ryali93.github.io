export function readPreference(storage, key, allowed, fallback) {
  try {
    const value = storage?.getItem(key);
    return allowed.includes(value) ? value : fallback;
  } catch {
    return fallback;
  }
}

export function savePreference(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Preferences remain usable in browsers that block local storage.
  }
}

export function sitePalette(value) {
  return ["contorno", "folio", "atlas", "ink", "oxide"].includes(value) ? value : "contorno";
}

export function routeFromHash(hash) {
  const [path, query] = hash.split("?");
  const params = new URLSearchParams(query);
  if (path === "#projects" || path === "#/projects" || path === "#/blog/projects") return { name: "blog" };
  const project = path.match(/^#\/(?:blog\/)?projects\/(.+)$/);
  if (project) return { name: "blog-project", slug: project[1] };
  if (path === "#/teaching" || hash === "#/cv?section=teaching") {
    const section = params.get("section");
    return { name: "teaching", ...(/^teaching-(semesters|materials|advising)$/.test(section) ? { section } : {}) };
  }
  if (hash === "#/publications" || hash === "#/cv?section=publications")
    return { name: "publications" };
  if (hash === "#geocv") return { name: "cv", section: "map" };
  if (hash === "#/experience")
    return { name: "cv", section: "experience" };
  if (hash === "#education") return { name: "cv", section: "education" };
  if (path === "#/cv") {
    const section = params.get("section");
    const entry = params.get("entry");
    const institution = params.get("institution");
    return {
      name: "cv",
      section,
      ...((section === "experience" || section === "education") && /^[a-z0-9-]+$/.test(entry ?? "") ? { entry } : {}),
      ...(section === "map" && /^[a-z0-9-]+$/.test(institution ?? "") ? { institution } : {}),
    };
  }
  if (hash.startsWith("#/blog/")) {
    try {
      const section = new URLSearchParams(hash.split("?")[1]).get("section");
      return {
        name: "blog-detail",
        slug: decodeURIComponent(hash.slice("#/blog/".length).split("?")[0]),
        ...(section ? { section } : {}),
      };
    } catch {
      return { name: "blog-detail", slug: "" };
    }
  }
  if (path === "#/blog") {
    const tag = params.get("tag");
    const kind = params.get("kind");
    return { name: "blog", ...(tag ? { tag } : {}), ...(["post", "project", "consulting"].includes(kind) ? { kind } : {}) };
  }
  if (hash === "#/personal" || hash === "#personal") return { name: "home", section: "personal" };
  return { name: "home" };
}
