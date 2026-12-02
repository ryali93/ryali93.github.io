export const discussionKey = (slug) => `ryali93:discussion:${slug}`;

export function normalizeDiscussion(value) {
  return {
    liked: value?.liked === true,
    comments: Array.isArray(value?.comments)
      ? value.comments
          .filter(
            (item) =>
              typeof item.id === "string" &&
              typeof item.name === "string" &&
              typeof item.text === "string" &&
              item.name.trim() &&
              item.name.length <= 60 &&
              item.text.trim() &&
              item.text.length <= 3000 &&
              Number.isFinite(Date.parse(item.date)),
          )
          .slice(-200)
      : [],
  };
}

export function readDiscussion(storage, slug) {
  try {
    return normalizeDiscussion(
      JSON.parse(storage.getItem(discussionKey(slug))),
    );
  } catch {
    return normalizeDiscussion(null);
  }
}

export function writeDiscussion(storage, slug, value) {
  try {
    storage.setItem(
      discussionKey(slug),
      JSON.stringify(normalizeDiscussion(value)),
    );
    return true;
  } catch {
    return false;
  }
}

export function giscusReady(config) {
  return (
    config?.provider === "giscus" &&
    config.enabled === true &&
    /^[\w.-]+\/[\w.-]+$/.test(config.repo ?? "") &&
    Boolean(config.repoId && config.category && config.categoryId)
  );
}
