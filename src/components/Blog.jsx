import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  Clock3,
  FolderGit2,
  NotebookPen,
  Rss,
  Search,
  X,
} from "lucide-react";
import { blogPosts } from "../data/blog.js";
import { editorialKinds, postTopics, topicId, topics, work, workHref } from "../data/editorial.js";
import { siteConfig } from "../data/siteConfig.js";
import {
  assetUrl,
  localized as l,
  readingMinutes,
} from "../utils/blogContent.js";
import ProjectsPage from "./ProjectsPage.jsx";

const categoryLabels = {
  all: { es: "Todo", en: "All" },
  tutorial: { es: "Tutoriales", en: "Tutorials" },
  development: { es: "Desarrollo", en: "Development" },
  teaching: { es: "Docencia", en: "Teaching" },
  news: { es: "Noticias", en: "News" },
  analysis: { es: "Análisis", en: "Analysis" },
  research: { es: "Investigación", en: "Research" },
  consulting: editorialKinds.consulting,
};
export const postHref = (post) => `#/blog/${encodeURIComponent(post.slug)}`;
export const tagHref = (tag) => `#/blog?tag=${encodeURIComponent(tag)}`;
const formatDate = (date, language) =>
  new Intl.DateTimeFormat(language === "es" ? "es-ES" : "en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T12:00:00Z`));

function PostImage({ post, language, decorative = false }) {
  return (
    <img
      className="journal-image"
      src={assetUrl(post.thumbnail, import.meta.env.BASE_URL)}
      alt={decorative ? "" : l(post.imageAlt, language) || l(post.title, language)}
      loading="lazy"
      decoding="async"
    />
  );
}

export function PostMeta({ post, language }) {
  return (
    <div className="journal-meta">
      <span>
        {l(categoryLabels[post.category] ?? categoryLabels.news, language)}
      </span>
      <time dateTime={post.date}>{formatDate(post.date, language)}</time>
      {post.organization && <span>{post.organization}</span>}
      {post.draft && <strong>{language === "es" ? "Borrador local" : "Local draft"}</strong>}
      <span>
        <Clock3 size={12} />
        {readingMinutes(post, language)} min
      </span>
    </div>
  );
}

export function PostCard({ post, language }) {
  return (
    <article className="journal-card">
      <a
        className="journal-image-link"
        href={postHref(post)}
        tabIndex={-1}
        aria-hidden="true"
      >
        <PostImage post={post} language={language} decorative />
      </a>
      <div className="journal-card-body">
        <PostMeta post={post} language={language} />
        <h2>
          <a href={postHref(post)}>{l(post.title, language)}</a>
        </h2>
        <p>{l(post.summary, language)}</p>
        <div className="journal-card-bottom">
          <span>{post.tags.slice(0, 2).join(" / ")}</span>
          <a
            href={postHref(post)}
            aria-label={`${language === "es" ? "Leer" : "Read"}: ${l(post.title, language)}`}
          >
            <ArrowUpRight size={19} />
          </a>
        </div>
      </div>
    </article>
  );
}

export function BlogPreview({ language }) {
  const published = blogPosts.filter((post) => !post.draft);
  if (!published.length) return null;
  return (
    <section className="section journal-preview" id="latest">
      <div className="journal-section-head">
        <div>
          <h2>{language === "es" ? "Entradas recientes" : "Recent posts"}</h2>
        </div>
        <a href="#/blog">
          {language === "es" ? "Ver el blog" : "View blog"}
        </a>
      </div>
      <div className="journal-preview-grid">
        {published
          .slice(
            0,
            Math.max(1, Number(siteConfig.content.blogPreviewLimit) || 3),
          )
          .map((post) => (
            <article className="journal-brief" key={post.slug}>
              <a href={postHref(post)}>
                <PostImage post={post} language={language} decorative />
                <div>
                  <time dateTime={post.date}>{formatDate(post.date, language)}</time>
                  <h3>{l(post.title, language)}</h3>
                  <p>{l(post.summary, language)}</p>
                </div>
              </a>
            </article>
          ))}
      </div>
    </section>
  );
}

const archiveKinds = { post: NotebookPen, project: FolderGit2, consulting: BriefcaseBusiness };
const consultingPosts = new Set(blogPosts.filter((post) => post.category === "consulting").map((post) => post.slug));
const archiveItems = [
  ...blogPosts.map((post) => ({
    ...post,
    kind: post.category === "consulting" ? "consulting" : "post",
    topics: postTopics(post),
    sortDate: post.date,
  })),
  ...work.filter((item) => item.kind !== "consulting" || !consultingPosts.has(item.id)),
].sort((a, b) => b.sortDate.localeCompare(a.sortDate));

function archiveSearch(item, query, language) {
  const normalize = (text) => text.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");
  const haystack = normalize([l(item.title, language), l(item.summary, language), item.organization, ...(item.tags ?? []),
    ...item.topics.flatMap((id) => [topics[id]?.[language], id]),
  ].join(" "));
  return normalize(query).trim().split(/\s+/).every((term) => haystack.includes(term.replace(/^#/, "")));
}

export function BlogPage({ language, initialTag, initialKind, projectsEnabled, projectSlug }) {
  if (projectsEnabled && projectSlug) return <ProjectsPage language={language} slug={projectSlug} />;
  return <BlogArchive key={`${initialTag ?? ""}:${initialKind ?? ""}`} language={language} initialTag={initialTag} initialKind={initialKind} projectsEnabled={projectsEnabled} />;
}

function BlogArchive({ language, initialTag, initialKind, projectsEnabled }) {
  const es = language === "es";
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState(topicId(initialTag));
  const [kind, setKind] = useState(projectsEnabled ? initialKind ?? "" : "");
  const [page, setPage] = useState(1);
  const entries = projectsEnabled ? archiveItems : archiveItems.filter((item) => item.kind === "post");
  const kindMatches = entries.filter((item) => !kind || item.kind === kind);
  const hasTopic = (id) => kindMatches.some((item) => item.topics.includes(id));
  const filtered = kindMatches.filter((item) => (!tag || item.topics.includes(tag)) && archiveSearch(item, query, language));
  const pageSize = 9;
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const visible = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  function changeKind(nextKind) {
    setKind(nextKind);
    if (tag && !entries.some((item) => (!nextKind || item.kind === nextKind) && item.topics.includes(tag))) setTag("");
    setPage(1);
  }

  return (
    <div className="journal-page subpage">
      <header className="journal-header plain-heading">
        <h1>Blog</h1>
        <p>{es ? "Notas, tutoriales, proyectos y consultorías sobre datos geoespaciales." : "Notes, tutorials, projects and consulting on geospatial data."}</p>
        <a className="feed-link" href={`${import.meta.env.BASE_URL}${es ? "feed.es.xml" : "feed.xml"}`}><Rss size={15} /> RSS</a>
      </header>
      <div className="journal-controls editorial-controls">
        {projectsEnabled && <div className="journal-categories" role="group" aria-label={es ? "Tipo de contenido" : "Content type"}>
          <button type="button" aria-pressed={!kind} onClick={() => changeKind("")}>{es ? "Todo" : "All"}</button>
          {Object.entries(editorialKinds).map(([id, label]) => (
            <button type="button" key={id} aria-pressed={kind === id} onClick={() => changeKind(id)}>{l(label, language)}</button>
          ))}
        </div>}
        <label className="journal-search">
          <Search size={17} />
          <span className="sr-only">{es ? "Buscar en el blog" : "Search the blog"}</span>
          <input type="search" placeholder={es ? "Buscar…" : "Search…"} value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} />
        </label>
      </div>
      <div className="topic-strip" role="group" aria-label={es ? "Temas" : "Topics"}>
        {Object.entries(topics).filter(([id]) => hasTopic(id)).map(([id, label]) => (
          <button key={id} type="button" aria-pressed={tag === id} onClick={() => { setTag(tag === id ? "" : id); setPage(1); }}>
            <span aria-hidden="true">#</span> {l(label, language)}
          </button>
        ))}
      </div>
      <p className="publication-count" role="status">{es ? `Resultados: ${filtered.length}` : `Results: ${filtered.length}`}</p>
      <div className="journal-archive">
        {visible.map((item) => {
          const post = Boolean(item.slug);
          const Icon = archiveKinds[item.kind];
          const image = item.thumbnail ?? item.image;
          return (
            <article key={`${item.kind}:${item.id}`} className="journal-archive-entry" data-kind={item.kind}>
              <a href={post ? postHref(item) : workHref(item)}>
                {image ? <img className="journal-image" src={assetUrl(image, import.meta.env.BASE_URL)} alt="" loading="lazy" /> : <span className="journal-image archive-placeholder"><Icon size={24} aria-hidden="true" /></span>}
                <div>
                  <div className="journal-meta">
                    <strong className="archive-kind"><Icon size={14} aria-hidden="true" />{l(editorialKinds[item.kind], language)}</strong>
                    {post ? <time dateTime={item.date}>{formatDate(item.date, language)}</time> : <span>{es ? item.year : item.year.replace("actualidad", "present")}</span>}
                    {item.organization && <span>{item.organization}</span>}
                    {item.draft && <strong>{es ? "Borrador local" : "Local draft"}</strong>}
                  </div>
                  <h2>{l(item.title, language)}</h2>
                  <p>{l(item.summary, language)}</p>
                </div>
              </a>
            </article>
          );
        })}
      </div>
      {!filtered.length && (
        <div className="journal-empty">
          <h2>{es ? "No hay coincidencias" : "No matching entries"}</h2>
          <button type="button" className="button secondary" onClick={() => { setQuery(""); setTag(""); changeKind(""); }}>
            {es ? "Limpiar filtros" : "Clear filters"}
          </button>
        </div>
      )}
      {totalPages > 1 && (
        <nav className="journal-pagination" aria-label={es ? "Paginación" : "Pagination"}>
          <button type="button" className="icon-button" disabled={currentPage === 1} aria-label={es ? "Página anterior" : "Previous page"} onClick={() => setPage(currentPage - 1)}><ArrowLeft size={18} /></button>
          <span>{currentPage} / {totalPages}</span>
          <button type="button" className="icon-button" disabled={currentPage === totalPages} aria-label={es ? "Página siguiente" : "Next page"} onClick={() => setPage(currentPage + 1)}><ArrowRight size={18} /></button>
        </nav>
      )}
    </div>
  );
}

