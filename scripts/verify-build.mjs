import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { personalProfile, projects } from "../src/data/portfolio.js";
import { loadPosts } from "./blog-plugin.mjs";

const directory = process.argv[2] ?? "dist";
const html = await readFile(join(directory, "index.html"), "utf8");
const assets = [...html.matchAll(/(?:src|href)="([^\"]*assets\/[^\"]+)"/g)].map(
  (match) => match[1],
);
assert.ok(assets.length >= 2, "Expected JS and CSS entry points");
for (const asset of assets) {
  const assetPath = asset.slice(asset.indexOf("assets/"));
  assert.ok(existsSync(join(directory, assetPath)), assetPath);
}
for (const image of [
  personalProfile.photo,
  ...projects.map((project) => project.image),
])
  assert.ok(existsSync(join(directory, image)), image);
assert.match(html, /rel="icon"[^>]*ryali93-contorno-favicon\.svg/);
const favicon = await readFile(join(directory, "assets", "ryali93-contorno-favicon.svg"), "utf8");
assert.match(favicon, /<title>ryali93 · Contorno<\/title>/);
for (const file of ["ana", "inei", "ingemmet", "pucp", "senamhi", "serfor", "sernanp", "unmsm", "upch", "usal"]) {
  assert.ok(existsSync(join(directory, "assets", "institutions", `${file}.png`)), file);
}
assert.ok(readdirSync(join(directory, "assets")).some((file) => /^KaTeX_Main-Regular-.*\.woff2$/.test(file)));
assert.ok(existsSync(join(directory, ".nojekyll")));
const worker = readdirSync(join(directory, "assets")).find((name) =>
  /^maplibre-gl-worker-.*\.js$/.test(name),
);
assert.ok(worker, "MapLibre v6 worker must be emitted for production");
const workerSource = await readFile(join(directory, "assets", worker), "utf8");
assert.ok(!workerSource.startsWith("<!doctype"));
assert.ok(existsSync(join(directory, "feed.xml")));
const reviewPosts = loadPosts({ includeReview: true }).filter((post) => post.draft);
if (reviewPosts.length) {
  const js = readdirSync(join(directory, "assets")).filter((file) => /\.js$/.test(file));
  const builtContent = (await Promise.all(
    [...js.map((file) => join(directory, "assets", file)), join(directory, "feed.xml"), join(directory, "feed.es.xml")]
      .map((file) => readFile(file, "utf8")),
  )).join("\n");
  for (const post of reviewPosts) {
    assert.ok(!existsSync(join(directory, post.thumbnail)), post.thumbnail);
    assert.ok(!builtContent.includes(post.thumbnail), post.thumbnail);
    assert.ok(!builtContent.includes(post.title.en), post.title.en);
  }
  for (const folder of ["review-data", "review-figures"]) {
    assert.ok(!existsSync(join(directory, "hugo-drafts", "content", "blog", folder)), folder);
    assert.ok(!builtContent.includes(`blog/${folder}/`), folder);
  }
}
console.log(
  `Verified ${directory}: entry points, portrait, project images and .nojekyll.`,
);
