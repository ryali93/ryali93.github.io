import { test, after } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { createServer } from "vite";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { buildBlogPosts, parsePost } from "../scripts/blog-content.mjs";
import { loadPosts, rssFeed } from "../scripts/blog-plugin.mjs";
import {
  filterPosts,
  postContent,
  assetUrl,
} from "../src/utils/blogContent.js";
import {
  readDiscussion,
  writeDiscussion,
  giscusReady,
  discussionKey,
} from "../src/utils/discussion.js";

const posts = loadPosts();
test("published posts are bilingual and draft placeholders stay hidden", () => {
  assert.ok(posts.length >= 4);
  for (const post of posts) {
    assert.ok(
      post.title.en && post.title.es && post.contents.en && post.contents.es,
      post.slug,
    );
    assert.ok(post.caption.en && post.caption.es, post.slug);
    assert.ok(existsSync(`public/${post.thumbnail}`), post.thumbnail);
    assert.ok(!postContent(post, "en").includes("## Propósito"));
  }
  assert.ok(!posts.some((post) => post.slug === "lecturas-observacion-tierra"));
});
test("TOML parser handles commas, multiline values and typed dates", () => {
  const source =
    '+++\nlang = "en"\nslug = "sample"\ndate = 2026-11-17\ntitle = "Hello, world"\nsummary = """A multi\nline summary."""\ntags = ["Data, models", "R"]\n+++\n## Body';
  const post = parsePost(source);
  assert.equal(post.title, "Hello, world");
  assert.equal(post.tags[0], "Data, models");
  assert.equal(post.date, "2026-11-17");
  assert.throws(() =>
    parsePost(source.replace('slug = "sample"', 'slug = "../bad"')),
  );
});
test("duplicate translations produce a useful build error", () => {
  const source = readFileSync(
    "hugo-drafts/content/blog/cloudsen12-plus.en.md",
    "utf8",
  );
  assert.throws(
    () =>
      buildBlogPosts([
        ["a.en.md", source],
        ["b.en.md", source],
      ]),
    /duplicate en/,
  );
});
test("archive filters category, tag, case and accents", () => {
  assert.ok(filterPosts(posts, { category: "news" }).length >= 1);
  assert.ok(filterPosts(posts, { category: "development" }).length >= 1);
  assert.ok(filterPosts(posts, { query: "SATELITALES", language: "es" }).length >= 1);
  assert.ok(
    filterPosts(posts, { tag: "Python" }).every((post) =>
      post.tags.includes("Python"),
    ),
  );
  assert.equal(filterPosts(posts, { query: "no-such-title-987" }).length, 0);
});
test("asset paths work at repository subpaths and reject unsafe protocols", () => {
  assert.equal(
    assetUrl("assets/test.webp", "/portfolio/"),
    "/portfolio/assets/test.webp",
  );
  assert.equal(
    assetUrl("https://example.org/figure.png", "/portfolio/"),
    "https://example.org/figure.png",
  );
  assert.equal(assetUrl("javascript:alert(1)"), "");
});
test("local reactions and comments persist per post without global counters", () => {
  const records = new Map();
  const storage = {
    getItem: (key) => records.get(key),
    setItem: (key, value) => records.set(key, value),
  };
  const value = {
    liked: true,
    comments: [
      {
        id: "one",
        name: "Reader",
        text: "A useful note",
        date: "2026-11-17T12:00:00Z",
      },
    ],
  };
  assert.ok(writeDiscussion(storage, "one", value));
  assert.deepEqual(readDiscussion(storage, "one"), value);
  assert.deepEqual(readDiscussion(storage, "two"), {
    liked: false,
    comments: [],
  });
  storage.setItem(discussionKey("broken"), "bad json");
  assert.deepEqual(readDiscussion(storage, "broken"), {
    liked: false,
    comments: [],
  });
});
test("discussion storage errors are handled and Giscus cannot start without IDs", () => {
  const storage = {
    setItem() {
      throw Error("blocked");
    },
    getItem() {
      throw Error("blocked");
    },
  };
  assert.equal(writeDiscussion(storage, "one", { liked: true }), false);
  assert.equal(readDiscussion(storage, "one").liked, false);
  assert.equal(giscusReady({ enabled: true, provider: "local" }), false);
  assert.equal(
    giscusReady({
      enabled: true,
      provider: "giscus",
      repo: "ryali93/ryali93.github.io",
    }),
    false,
  );
});
test("RSS includes published posts in reverse chronological order and escapes XML", () => {
  const rss = rssFeed(posts, "es");
  assert.equal((rss.match(/<item>/g) ?? []).length, posts.length);
  assert.ok(rss.indexOf(posts[0].slug) < rss.indexOf(posts.at(-1).slug));
  assert.ok(
    rssFeed([{ ...posts[0], title: { en: "A & B" } }]).includes("A &amp; B"),
  );
});

test("editorial review shows bilingual cases and publication notes without adding them to RSS", async () => {
  const research = ["vhr-cambio-infraestructura", "insar-infraestructura", "deslizamientos-andes-l4s-pe"];
  const slugs = ["sernanp-baseline", "serfor-ai", "ia-monitoreo-forestal-peru", ...research];
  const review = loadPosts({ includeReview: true }).filter((post) => post.draft);
  assert.deepEqual(review.map((post) => post.slug).sort(), slugs.toSorted());
  for (const post of review) {
    assert.ok(post.contents.es && post.contents.en && existsSync(post.thumbnail));
    assert.ok(!posts.some((published) => published.slug === post.slug));
    assert.ok(!rssFeed(review).includes(`#/blog/${post.slug}`));
  }
  const editorial = await createServer({
    mode: "editorial",
    server: { host: "127.0.0.1", port: 0, watch: null, ws: false },
  });
  try {
    await editorial.listen();
    const response = await fetch(`http://127.0.0.1:${editorial.httpServer.address().port}/@id/__x00__virtual:blog-posts`);
    assert.equal(response.status, 200);
    const client = await response.text();
    assert.match(client, /serfor-validation\.svg/);
    assert.doesNotMatch(client, /"sources":/);
    const { BlogPage } = await editorial.ssrLoadModule("/src/components/Blog.jsx");
    const { default: BlogPostPage } = await editorial.ssrLoadModule("/src/components/BlogPostPage.jsx");
    const { default: PublicationsPage } = await editorial.ssrLoadModule("/src/components/PublicationsPage.jsx");
    const archive = renderToStaticMarkup(createElement(BlogPage, { initialKind: "consulting", language: "es", projectsEnabled: true }));
    assert.equal((archive.match(/data-kind="consulting"/g) ?? []).length, 2);
    assert.match(archive, /href="#\/blog\/sernanp-baseline"/);
    assert.match(archive, /href="#\/blog\/serfor-ai"/);
    assert.doesNotMatch(archive, /href="#\/blog\/projects\/serfor-ai"|Forest-monitoring AI|ia-monitoreo-forestal-peru/);
    for (const post of review.filter((item) => ["consulting", "research"].includes(item.category))) {
      for (const language of ["es", "en"]) {
        const article = renderToStaticMarkup(createElement(BlogPostPage, { post, language, theme: "light" }));
        assert.match(article, /class="katex(?:-display)?"/);
        assert.match(article, /<table>/);
        assert.doesNotMatch(article, /katex-error|linkedin\.com\/sharing|giscus\.app/);
        if (post.category === "consulting") {
          assert.match(article, /href="#\/blog\?kind=consulting"/);
          assert.match(article, post.slug === "sernanp-baseline" ? /data-case-view="sernanp-atlas"/ : /data-case-view="serfor-results"/);
          if (post.slug === "sernanp-baseline") {
            assert.equal((article.match(/data-anp=/g) ?? []).length, 13);
            assert.doesNotMatch(article, /<select/);
          }
        } else {
          const images = [...post.contents[language].matchAll(/\]\((hugo-drafts\/content\/blog\/review-figures\/[^ ]+) /g)];
          assert.equal(images.length, 2, post.slug);
          for (const [, image] of images) {
            assert.ok(existsSync(image), image);
            assert.ok(article.includes(image), image);
          }
        }
      }
    }
    const bibliography = renderToStaticMarkup(createElement(PublicationsPage, { language: "es" }));
    for (const slug of research) assert.ok(bibliography.includes(`href="#/blog/${slug}"`), slug);
    const { coverageSummary } = await editorial.ssrLoadModule("/src/components/editorial/SernanpAtlas.jsx");
    assert.equal(coverageSummary(null), null);
    const example = coverageSummary({ a: [12, 8], b: [5, 5], c: [2, 2], d: [3, 3] });
    assert.deepEqual(example.leaders.map(({ key, share }) => [key, share]), [["a", 0.5], ["b", 0.25], ["d", 0.15]]);
    assert.ok(Math.abs(example.rest - 0.1) < 1e-10);
    const timeline = renderToStaticMarkup(createElement(BlogPostPage, {
      post: review.find((item) => item.category === "analysis"), language: "es", theme: "light",
    }));
    assert.match(timeline, /data-case-view="forest-timeline"/);
    assert.match(timeline, /data-institution="serfor"/);
    assert.match(timeline, /<time dateTime="2026-06-10"/i);
  } finally {
    await editorial.close();
  }
});

test("SERNANP atlas has 13 source maps and only identifiable monthly series", () => {
  const dir = "hugo-drafts/content/blog";
  const areas = JSON.parse(readFileSync(`${dir}/review-data/sernanp.json`, "utf8"));
  const { pins } = JSON.parse(readFileSync(`${dir}/review-data/peru.json`, "utf8"));
  assert.equal(areas.length, 13);
  assert.deepEqual(Object.keys(pins).sort(), areas.map((area) => area.id).sort());
  assert.equal(areas.filter((area) => area.inside).length, 12);
  assert.equal(areas.filter((area) => area.withBuffer).length, 10);
  assert.equal(areas.find((area) => area.id === "SH01").inside, null);
  assert.equal(areas.find((area) => area.id === "RN02").inside.totoral[7], 8115.5);
  const pantanos = areas.find((area) => area.id === "RVS02");
  assert.equal(pantanos.inside.agua[0], 24.16);
  assert.notDeepEqual(pantanos.withBuffer.agua, pantanos.inside.agua);
  for (const area of areas) {
    assert.ok(existsSync(`${dir}/review-figures/${area.map}`), area.id);
    for (const dataset of [area.inside, area.withBuffer]) {
      for (const series of Object.values(dataset ?? {})) {
        assert.equal(series.length, 12, area.id);
        assert.ok(series.every((value) => Number.isFinite(value) && value >= 0), area.id);
      }
    }
  }
});

let server;
after(async () => server?.close());
test("article renders GFM, figures, local interaction disclosure and both languages", async () => {
  server = await createServer({
    server: { middlewareMode: true, watch: null, ws: false },
    appType: "custom",
  });
  const { default: BlogPostPage } = await server.ssrLoadModule(
    "/src/components/BlogPostPage.jsx",
  );
  const { default: ArticleContent } = await server.ssrLoadModule(
    "/src/components/ArticleContent.jsx",
  );
  for (const language of ["es", "en"]) {
    const html = renderToStaticMarkup(
      createElement(BlogPostPage, {
        post: posts.find(
          (post) => post.slug === "revisar-etiquetas-satelitales",
        ),
        language,
        theme: "light",
      }),
    );
    assert.ok(html.includes("<table>"));
    assert.ok(html.includes("<dialog"));
    assert.ok(
      html.includes(
        language === "es" ? "No son públicos" : "They are not public",
      ),
    );
    assert.ok(!html.includes("https://giscus.app/client.js"));
    assert.ok(
      html.includes(language === "es" ? "Medir el error por clase" : "Measure error by class"),
    );
    assert.match(html, /class="katex-display"/);
    assert.match(html, /<math xmlns="http:\/\/www\.w3\.org\/1998\/Math\/MathML"/);
    assert.ok(!html.includes("katex-error"));
  }
  const unsafe = renderToStaticMarkup(
    createElement(ArticleContent, {
      source: "<script>alert(1)</script>\n\n[bad](javascript:alert(1))",
      language: "en",
    }),
  );
  assert.ok(
    !unsafe.includes("<script>") && !unsafe.includes('href="javascript:'),
  );
  for (const slug of ["cloudsen12-plus", "proyecto-espacial-reproducible"]) {
    for (const language of ["es", "en"]) {
      const html = renderToStaticMarkup(createElement(ArticleContent, {
        source: postContent(posts.find((post) => post.slug === slug), language), language,
      }));
      assert.match(html, /class="katex-display"/);
      assert.ok(!html.includes("katex-error"), slug);
    }
  }
});
