import { test, after } from "node:test";
import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
import { existsSync } from "node:fs";
import { createServer } from "vite";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import sharp from "sharp";
import { cv, selectActivities } from "../src/data/cv.js";
import { careerLocations, institutionEntries, institutionLocations } from "../src/data/careerGeography.js";
import { personalGallery } from "../src/data/personalGallery.js";
import { advising, semesters, teachingCourses, teachingMaterials } from "../src/data/teaching.js";
import { work } from "../src/data/editorial.js";
import {
  education,
  geocvActivities,
  personalProfile,
  profile,
  projects,
  publications,
  toGeoJson,
} from "../src/data/portfolio.js";
import { readPreference, routeFromHash, sitePalette } from "../src/utils/preferences.js";
import { parseTomlLite } from "../src/data/tomlLite.js";

test("CV selections reference unique, existing activities", () => {
  const ids = [...cv.experienceIds, ...cv.teachingIds, ...cv.softwareIds];
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(selectActivities(geocvActivities, ids).length, ids.length);
  assert.equal(
    new Set(geocvActivities.map((item) => item.id)).size,
    geocvActivities.length,
  );
});
test("education has dates and bilingual degrees", () => {
  assert.equal(education.length, 3);
  for (const item of education) {
    assert.match(item.period, /\d{4}/);
    assert.ok(item.degree && item.degreeEn && item.focus && item.focusEn);
  }
});
test("activities have valid coordinates, zoom and translated contributions", () => {
  for (const item of geocvActivities) {
    const [lat, lng] = item.coordinates;
    assert.ok(Math.abs(lat) <= 90 && Math.abs(lng) <= 180, item.id);
    assert.ok(item.zoom >= 0 && item.zoom <= 22, item.id);
    assert.equal(
      item.contributions.length,
      item.contributionsEn.length,
      item.id,
    );
  }
  assert.equal(toGeoJson().features.length, geocvActivities.length);
  assert.deepEqual(
    toGeoJson().features[0].geometry.coordinates,
    [...geocvActivities[0].coordinates].reverse(),
  );
});
test("profile links contain the supplied academic identifiers", () => {
  assert.ok(
    profile.links.some(
      (link) => link.href === "https://orcid.org/0000-0003-4542-3755",
    ),
  );
  assert.ok(profile.links.some((link) => link.href.includes("B-f-sv4AAAAJ")));
  for (const paper of publications)
    if (paper.href) assert.doesNotThrow(() => new URL(paper.href));
});
test("GeoCV distinguishes documented project areas from institutional references", () => {
  const features = toGeoJson(careerLocations).features;
  assert.equal(new Set(features.map(({ properties }) => properties.id)).size, careerLocations.length);
  assert.deepEqual(features.filter(({ properties }) => properties.location_kind === "project").map(({ properties }) => properties.id), ["chameleon-pilot", "gallito-ciego"]);
  for (const { geometry, properties } of features) {
    const [lng, lat] = geometry.coordinates;
    assert.ok(Math.abs(lat) <= 90 && Math.abs(lng) <= 180, properties.id);
    if (properties.location_kind === "project") assert.match(properties.location_source, /^https:\/\//);
  }
});
test("displayed images exist and WebP portrait is smaller", async () => {
  for (const path of [
    personalProfile.photo,
    ...personalGallery.map((entry) => entry.src),
    ...projects.map((project) => project.image),
  ]) {
    assert.ok(existsSync(`public/${path}`), path);
    assert.ok((await sharp(`public/${path}`).metadata()).width > 0, path);
  }
  assert.ok(
    (await stat("public/assets/profile-photo.webp")).size <
      (await stat("public/assets/profile-photo.jpg")).size,
  );
});
test("the CV map exports one marker per institution and excludes project zones", () => {
  const features = toGeoJson(institutionLocations).features;
  assert.equal(new Set(institutionLocations.map(({ organization }) => organization)).size, features.length);
  assert.ok(features.every(({ properties }) => properties.location_kind === "institution"));
  assert.ok(features.some(({ properties }) => properties.organization === "USAL / TIDOP"));
  assert.ok(institutionLocations.every(({ organization }) => institutionEntries(organization).length > 0));
  assert.ok(institutionEntries("SERNANP").some(({ href }) => href === "#/cv?section=experience&entry=sernanp-monitoring"));
});
test("CloudSEN12 animation retains its frames", async () => {
  const original = await sharp("public/assets/projects/cloudsen12.gif", {
    animated: true,
  }).metadata();
  const optimized = await sharp("public/assets/projects/cloudsen12.webp", {
    animated: true,
  }).metadata();
  assert.equal(optimized.pages, original.pages);
});
test("CV and print action are independently configurable", async () => {
  const config = parseTomlLite(await readFile("site.config.toml", "utf8"));
  assert.equal(typeof config.pages.cv, "boolean");
  assert.equal(typeof config.features.cvPrint, "boolean");
  assert.ok(["en", "es"].includes(config.defaults.language));
  assert.ok(["light", "dark"].includes(config.defaults.theme));
  assert.equal(sitePalette(config.defaults.palette), config.defaults.palette);
  assert.equal(sitePalette("unknown"), "contorno");
  assert.equal(sitePalette("folio"), "folio");
  assert.equal(sitePalette("atlas"), "atlas");
  assert.equal(sitePalette("ink"), "ink");
  assert.equal(sitePalette("oxide"), "oxide");
});
test("routes preserve CV deep links and tolerate malformed encoding", () => {
  assert.deepEqual(routeFromHash("#/cv?section=map&institution=usal-tidop"), { name: "cv", section: "map", institution: "usal-tidop" });
  assert.deepEqual(routeFromHash("#/cv?section=experience&entry=inei-census"), { name: "cv", section: "experience", entry: "inei-census" });
  assert.deepEqual(routeFromHash("#/cv?section=teaching"), {
    name: "teaching",
  });
  assert.deepEqual(routeFromHash("#/teaching"), { name: "teaching" });
  assert.deepEqual(routeFromHash("#projects"), { name: "blog" });
  assert.deepEqual(routeFromHash("#/blog/projects"), { name: "blog" });
  assert.deepEqual(routeFromHash("#/projects/chameleon"), { name: "blog-project", slug: "chameleon" });
  assert.deepEqual(routeFromHash("#/blog/projects/chameleon"), { name: "blog-project", slug: "chameleon" });
  assert.deepEqual(routeFromHash("#/blog?tag=Earth%20observation"), { name: "blog", tag: "Earth observation" });
  assert.deepEqual(routeFromHash("#/personal"), { name: "home", section: "personal" });
  assert.deepEqual(routeFromHash("#/teaching?section=teaching-materials"), { name: "teaching", section: "teaching-materials" });
  assert.deepEqual(routeFromHash("#/blog/hello%20world"), {
    name: "blog-detail",
    slug: "hello world",
  });
  assert.deepEqual(routeFromHash("#/blog/hello?section=section-7"), {
    name: "blog-detail",
    slug: "hello",
    section: "section-7",
  });
  assert.deepEqual(routeFromHash("#/blog/%E0%A4%A"), {
    name: "blog-detail",
    slug: "",
  });
  assert.deepEqual(routeFromHash("#education"), {
    name: "cv",
    section: "education",
  });
  assert.deepEqual(routeFromHash("#geocv"), {
    name: "cv",
    section: "map",
  });
  assert.deepEqual(routeFromHash("#/publications"), {
    name: "publications",
  });
  assert.deepEqual(routeFromHash("#/cv?section=publications"), { name: "publications" });
});
test("invalid or blocked storage falls back to configured preferences", () => {
  assert.equal(
    readPreference(
      {
        getItem: () => {
          throw new Error("blocked");
        },
      },
      "theme",
      ["dark", "light"],
      "light",
    ),
    "light",
  );
  assert.equal(
    readPreference({ getItem: () => "bad" }, "language", ["en", "es"], "en"),
    "en",
  );
  assert.equal(
    readPreference({ getItem: () => "es" }, "language", ["en", "es"], "en"),
    "es",
  );
});
let server;
after(async () => {
  await server?.close();
});
test("CV shows experience and institution icons before the map in both languages", async () => {
  server = await createServer({
    server: { middlewareMode: true, watch: null, ws: false },
    appType: "custom",
  });
  const { default: CvPage } = await server.ssrLoadModule(
    "/src/components/CvPage.jsx",
  );
  for (const language of ["en", "es"]) {
    const map = createElement("div", { "data-test-map": true });
    const html = renderToStaticMarkup(createElement(CvPage, { language, map }));
    for (const label of language === "es"
      ? ["Currículum académico", "Formación académica", "Imprimir / PDF"]
      : ["Academic CV", "Education", "Print / PDF"])
      assert.ok(html.includes(label), label);
    assert.ok(html.includes('id="cv-experience"'));
    assert.ok(!html.includes('id="cv-software"'));
    assert.ok(html.includes('id="cv-bibliography"'));
    assert.ok(html.includes('class="cv-section cv-publications print-only"'));
    assert.ok(html.indexOf("RoadEye") < html.indexOf('id="cv-map"'));
    assert.match(html, /class="cv-section screen-only" id="cv-map"[^>]*>.*<div data-test-map="true"/);
    assert.equal((html.match(/class="cv-entry cv-activity"/g) ?? []).length, cv.experienceIds.length + cv.teachingIds.length);
    assert.ok(html.includes('class="institution-logo"'));
    assert.match(html, /assets\/institutions\/usal\.png/);
    assert.match(html, /section=map&amp;institution=usal-tidop/);
    assert.ok(html.includes("RoadEye"));
    assert.ok(!renderToStaticMarkup(createElement(CvPage, { language })).includes("data-test-map"));
    assert.ok(!html.includes('#/cv?section=publications'));
    assert.equal(
      (html.match(/cv-entry cv-publication/g) ?? []).length,
      publications.length,
    );
    assert.ok(!html.includes("953527306") && !html.includes("Pendiente"));
    assert.ok(html.includes("<strong>Roy Yali"));
    if (language === "en") assert.ok(!html.includes("actualidad"));
  }
});

test("publications has one complete bibliography without a highlights section", async () => {
  const { default: PublicationsPage } = await server.ssrLoadModule("/src/components/PublicationsPage.jsx");
  for (const language of ["es", "en"]) {
    const html = renderToStaticMarkup(createElement(PublicationsPage, { language }));
    assert.ok(html.includes(language === "es" ? "Publicaciones" : "Publications"));
    assert.ok(html.includes('type="search"'));
    assert.equal((html.match(/class="publication-row"/g) ?? []).length, publications.length);
    assert.ok(html.includes("10.1016/B978-0-443-27696-5.00020-2"));
    assert.ok(html.includes("10.1016/B978-0-443-27696-5.00016-0"));
    assert.ok(html.includes("https://neurips.cc/virtual/2023/80091"));
    assert.ok(!html.includes('#/blog/insar-infraestructura'));
    assert.ok(!html.includes("publication-highlights"));
    assert.match(html, /class="keyword-button" type="button" aria-pressed="false"/);
  }
});

test("home has research prose, exactly three selected papers and recent posts", async () => {
  const { default: App } = await server.ssrLoadModule("/src/App.jsx");
  const html = renderToStaticMarkup(createElement(App));
  assert.ok(!html.includes('id="geocv"') && !html.includes('id="papers"'));
  assert.ok(html.includes('id="latest"'));
  assert.ok(!html.includes('class="project-list-entry"'));
  assert.ok(html.includes('class="profile-sidebar"'));
  assert.match(html, /class="ry-logo" data-look="(claro|oscuro)"/);
  assert.match(html, /class="ry-tail-motion"/);
  assert.equal((html.match(/class="ry-key"/g) ?? []).length, 7);
  assert.match(html, /Research interests|Intereses de investigación/);
  assert.match(html, /<ul class="research-interests">/);
  const selected = html.split('id="selected-articles"')[1].split("</section>")[0];
  assert.equal((selected.match(/<li>/g) ?? []).length, 3);
  assert.ok(!html.includes('href="#/projects"'));
  assert.ok(!html.includes('href="#/personal"'));
  assert.ok(html.indexOf('id="personal"') > html.indexOf('id="latest"'));
  assert.ok(html.includes('href="#/teaching"'));
  assert.ok(html.includes('href="#/cv"'));
  assert.ok(html.includes('href="#/publications"'));
  assert.ok(html.includes('aria-controls="primary-navigation"'));
});

test("project detail links back to the unified archive", async () => {
  const { default: ProjectsPage } = await server.ssrLoadModule("/src/components/ProjectsPage.jsx");
  assert.equal(work.length, projects.length + 2);
  const detail = renderToStaticMarkup(createElement(ProjectsPage, { language: "en", slug: "serfor-ai" }));
  assert.ok(detail.includes("forest disturbance and recovery"));
  assert.ok(detail.includes('href="#/blog"'));
  assert.ok(renderToStaticMarkup(createElement(ProjectsPage, { language: "en", slug: "unknown" })).includes("Project not found"));
});

test("teaching nests materials inside courses and shows the sourced UPCH advising project", async () => {
  assert.equal(new Set(teachingCourses.map(({ id }) => id)).size, teachingCourses.length);
  for (const semester of semesters) {
    assert.match(semester.term, /^\d{4}-\d$/);
    assert.ok(semester.courseIds.every((id) => teachingCourses.some((course) => course.id === id)));
  }
  assert.ok(teachingMaterials.every(({ courseId }) => teachingCourses.some(({ id }) => id === courseId)));
  const { default: TeachingPage } = await server.ssrLoadModule("/src/components/TeachingPage.jsx");
  for (const language of ["es", "en"]) {
    const html = renderToStaticMarkup(createElement(TeachingPage, { language }));
    assert.ok(html.includes("Universidad Peruana Cayetano Heredia"));
    assert.match(html, /assets\/institutions\/upch\.png/);
    assert.match(html, /assets\/institutions\/unmsm\.png/);
    assert.ok(html.includes("UNMSM_programacion"));
    assert.match(html, /<details class="course-detail"[^>]*>(?:(?!<\/details>).)*UNMSM_programacion/);
    assert.ok(html.includes("#/blog/proyecto-espacial-reproducible"));
    assert.ok(html.includes('id="teaching-advising"'));
    assert.ok(html.includes(advising[0].href));
    assert.ok(html.includes(language === "es" ? "Programación Avanzada" : "Advanced Programming"));
  }
});

test("the blog archive mixes all three content types and filters by broad topics", async () => {
  const { BlogPage } = await server.ssrLoadModule("/src/components/Blog.jsx");
  const html = renderToStaticMarkup(createElement(BlogPage, { language: "es", projectsEnabled: true }));
  assert.match(html, /class="journal-archive-entry" data-kind="post"/);
  assert.equal((html.match(/href="#\/blog\/cloudsen12-plus"/g) ?? []).length, 1);
  assert.ok(!html.includes("featured-post"));
  assert.match(html, /data-kind="consulting"/);
  assert.match(html, /data-kind="project"/);
  assert.ok(html.includes('class="topic-strip"'));
  assert.ok(!html.includes("<select"));
  const tagged = renderToStaticMarkup(createElement(BlogPage, { language: "es", initialTag: "WebGIS" }));
  assert.ok((tagged.match(/class="journal-archive-entry"/g) ?? []).length > 1);
  assert.ok(tagged.includes("#/blog/maplibre-vite-worker"));
  assert.ok(!tagged.includes("#/blog/cloudsen12-plus"));
});

test("GitHub Pages configuration retains relative deployment assets", async () => {
  const config = await readFile("vite.config.js", "utf8");
  assert.ok(config.includes(".github.io"));
  assert.ok(existsSync("public/.nojekyll"));
});
