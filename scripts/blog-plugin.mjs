import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { buildBlogPosts } from "./blog-content.mjs";
import parseToml from "@iarna/toml/parse-string.js";

const virtualId = "virtual:blog-posts";
const resolvedId = `\0${virtualId}`;
const widgetId = "virtual:editorial-widgets";
const resolvedWidgetId = `\0${widgetId}`;
const config = parseToml(readFileSync(resolve("site.config.toml"), "utf8"));
const directory = resolve(
  config.content?.blogSource ?? "hugo-drafts/content/blog",
);
const escapeXml = (value) =>
  String(value ?? "").replace(
    /[<>&"']/g,
    (character) =>
      ({
        "<": "&lt;",
        ">": "&gt;",
        "&": "&amp;",
        '"': "&quot;",
        "'": "&apos;",
      })[character],
  );

export function loadPosts(options) {
  return buildBlogPosts(
    readdirSync(directory)
      .filter((name) => name.endsWith(".md"))
      .map((name) => [
        join(directory, name),
        readFileSync(join(directory, name), "utf8"),
      ]),
    options,
  );
}

export function rssFeed(posts, language = "en") {
  const items = posts
    .filter((post) => post.draft !== true)
    .map(
      (post) =>
        `<item><title>${escapeXml(post.title[language] ?? post.title.es)}</title><link>https://ryali93.github.io/#/blog/${post.slug}</link><guid isPermaLink="true">https://ryali93.github.io/#/blog/${post.slug}</guid><pubDate>${new Date(`${post.date}T12:00:00Z`).toUTCString()}</pubDate><description>${escapeXml(post.summary[language] ?? post.summary.es)}</description></item>`,
    )
    .join("");
  return `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Roy Yali · Blog</title><link>https://ryali93.github.io/#/blog</link><description>Earth observation, geocomputation and software.</description><language>${language}</language>${items}</channel></rss>`;
}

export function blogPlugin({ includeReview = false } = {}) {
  return {
    name: "markdown-blog",
    resolveId(id) {
      if (id === virtualId) return resolvedId;
      if (id === widgetId) return resolvedWidgetId;
    },
    load(id) {
      if (id === resolvedWidgetId) return includeReview
        ? 'export { default } from "/src/components/editorial/widgets.jsx";'
        : "export default {};";
      if (id !== resolvedId) return;
      for (const entry of readdirSync(directory, { withFileTypes: true })) {
        if (entry.isFile() && entry.name.endsWith(".md")) this.addWatchFile(join(directory, entry.name));
      }
      const posts = loadPosts({ includeReview }).map(({ sources, content, ...post }) => post);
      return `export default ${JSON.stringify(posts)};`;
    },
    configureServer(server) {
      const refresh = (path) => {
        if (
          !path
            .replaceAll("\\", "/")
            .startsWith(directory.replaceAll("\\", "/")) ||
          !path.endsWith(".md")
        )
          return;
        const module = server.moduleGraph.getModuleById(resolvedId);
        if (module) server.moduleGraph.invalidateModule(module);
        server.ws.send({ type: "full-reload" });
      };
      server.watcher.add(directory);
      for (const event of ["add", "change", "unlink"])
        server.watcher.on(event, refresh);
      server.httpServer?.once("close", () => {
        for (const event of ["add", "change", "unlink"])
          server.watcher.off(event, refresh);
      });
      server.middlewares.use((request, response, next) => {
        if (!/^\/(?:feed|feed\.es)\.xml(?:\?|$)/.test(request.url ?? ""))
          return next();
        response.setHeader(
          "Content-Type",
          "application/rss+xml; charset=utf-8",
        );
        response.end(
          rssFeed(
            loadPosts(),
            request.url.startsWith("/feed.es") ? "es" : "en",
          ),
        );
      });
    },
    generateBundle() {
      for (const language of ["en", "es"])
        this.emitFile({
          type: "asset",
          fileName: language === "en" ? "feed.xml" : "feed.es.xml",
          source: rssFeed(loadPosts(), language),
        });
    },
  };
}
