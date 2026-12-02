import { preview } from "vite";
import { readdir } from "node:fs/promises";
import assert from "node:assert/strict";
import { loadPosts } from "./blog-plugin.mjs";

const server = await preview({ preview: { host: "127.0.0.1", port: 0, strictPort: true, open: false } });
try {
  const { port } = server.httpServer.address();
  const origin = `http://127.0.0.1:${port}`;
  const home = await fetch(origin);
  assert.equal(home.status, 200);
  const assets = await readdir("dist/assets");
  const worker = assets.find((name) => /^maplibre-gl-worker-.*\.js$/.test(name));
  assert.ok(worker, "Missing map worker");
  const response = await fetch(`${origin}/assets/${worker}`);
  assert.match(response.headers.get("content-type"), /javascript/);
  assert.ok((await response.text()).length > 10000, "Worker should be real JavaScript, not an SPA fallback");
  for (const post of loadPosts()) {
    const image = await fetch(`${origin}/${post.thumbnail}`);
    assert.equal(image.status, 200, post.thumbnail);
    assert.match(image.headers.get("content-type"), /^image\//, post.thumbnail);
  }
  const rss = await fetch(`${origin}/feed.xml`);
  assert.match(rss.headers.get("content-type"), /xml/);
  assert.ok((await rss.text()).includes("<rss"));
  console.log("HTTP smoke test passed: home, MapLibre worker, all post figures and RSS.");
} finally {
  await new Promise((resolve, reject) => server.httpServer.close((error) => error ? reject(error) : resolve()));
}
