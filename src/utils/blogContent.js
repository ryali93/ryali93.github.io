export function postContent(post, language) {
  return (
    post.contents?.[language] ??
    post.contents?.es ??
    post.contents?.en ??
    post.content ??
    ""
  );
}

export function localized(value, language) {
  return typeof value === "object" && value !== null
    ? (value[language] ?? value.es ?? value.en ?? "")
    : (value ?? "");
}

export function readingMinutes(post, language) {
  return Math.max(
    1,
    Math.ceil(postContent(post, language).split(/\s+/).length / 200),
  );
}

const normalized = (value) =>
  String(value)
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
export function filterPosts(
  posts,
  { query = "", category = "all", tag = "", language = "en" } = {},
) {
  const terms = normalized(query).trim().split(/\s+/).filter(Boolean);
  return posts.filter(
    (post) =>
      (category === "all" || post.category === category) &&
      (!tag || post.tags.includes(tag)) &&
      terms.every((term) =>
        normalized(
          [
            localized(post.title, language),
            localized(post.summary, language),
            ...post.tags,
          ].join(" "),
        ).includes(term),
      ),
  );
}

export function assetUrl(path, base = "/") {
  if (/^https:\/\//.test(path ?? "")) return path;
  if (!path || /^(?:[a-z]+:|\/\/)/i.test(path)) return "";
  return `${base}${path.replace(/^\//, "")}`;
}
