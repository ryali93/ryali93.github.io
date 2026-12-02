import parseToml from "@iarna/toml/parse-string.js";

export function parsePost(source, path = "post.md") {
  const match = source.match(
    /^\+\+\+\s*\r?\n([\s\S]*?)\r?\n\+\+\+\s*\r?\n([\s\S]*)$/,
  );
  if (!match) throw new Error(`${path}: TOML frontmatter is required`);
  const data = parseToml(match[1]);
  const language = data.lang ?? "es";
  const slug =
    data.slug ??
    path
      .split("/")
      .pop()
      .replace(/(?:\.(?:en|es))?\.md$/, "");
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug))
    throw new Error(`${path}: invalid slug`);
  if (!["es", "en"].includes(language))
    throw new Error(`${path}: unsupported language`);
  const date =
    data.date instanceof Date
      ? data.date.toISOString().slice(0, 10)
      : data.date;
  if (!date || !Number.isFinite(Date.parse(date)))
    throw new Error(`${path}: invalid date`);
  return { ...data, date, slug, language, content: match[2].trim() };
}

export function buildBlogPosts(entries, { includeReview = false } = {}) {
  const groups = new Map();
  for (const [path, source] of entries) {
    const post = parsePost(source, path);
    if (post.draft === true && !(includeReview && post.review === true)) continue;
    const current = groups.get(post.slug) ?? {
      ...post,
      id: post.slug,
      title: {},
      summary: {},
      caption: {},
      imageAlt: {},
      credit: {},
      contents: {},
      links: post.links ?? [],
      tags: post.tags ?? [],
      sources: {},
    };
    if (current.contents[post.language])
      throw new Error(`${post.slug}: duplicate ${post.language} translation`);
    for (const key of ["title", "summary", "caption", "imageAlt", "credit"]) {
      const value =
        typeof post[key] === "object" ? post[key][post.language] : post[key];
      if (!value && ["title", "summary"].includes(key))
        throw new Error(`${path}: ${key} is required`);
      if (value) current[key][post.language] = value;
    }
    current.contents[post.language] = post.content;
    current.sources[post.language] = path;
    groups.set(post.slug, current);
  }
  return [...groups.values()].sort(
    (a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug),
  );
}
