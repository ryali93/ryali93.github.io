import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowUpRight, Check, Copy, Linkedin } from "lucide-react";
import { blogPosts } from "../data/blog.js";
import { postTopics, topics } from "../data/editorial.js";
import { profile } from "../data/portfolio.js";
import { localized as l, postContent } from "../utils/blogContent.js";
import { PostCard, PostMeta, postHref, tagHref } from "./Blog.jsx";
import ArticleContent from "./ArticleContent.jsx";
import Figure from "./Figure.jsx";
import Discussion from "./Discussion.jsx";

export default function BlogPostPage({ post, language, theme, section }) {
  const article = useRef(null);
  const [headings, setHeadings] = useState([]);
  const [progress, setProgress] = useState(0);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const es = language === "es";
  const source = post ? postContent(post, language) : "";
  useEffect(() => {
    const previous = document.title;
    if (post) document.title = `${l(post.title, language)} | ${profile.name}`;
    return () => {
      document.title = previous;
    };
  }, [post, language]);

  useEffect(() => {
    if (!article.current) return;
    setHeadings(
      [...article.current.querySelectorAll(".article-prose h2[id]")].map(
        (element) => ({ id: element.id, title: element.textContent }),
      ),
    );
    let frame;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const rect = article.current?.getBoundingClientRect();
        if (rect)
          setProgress(
            Math.max(
              0,
              Math.min(
                100,
                (-rect.top / Math.max(1, rect.height - window.innerHeight)) *
                  100,
              ),
            ),
          );
      });
    };
    window.addEventListener("scroll", update, { passive: true });
    update();
    return () => {
      window.removeEventListener("scroll", update);
      cancelAnimationFrame(frame);
    };
  }, [source]);

  useEffect(() => {
    if (!section) return;
    const frame = requestAnimationFrame(() => {
      document.getElementById(section)?.scrollIntoView({ block: "start", behavior: "instant" });
    });
    return () => cancelAnimationFrame(frame);
  }, [section, source]);

  if (!post)
    return (
      <section className="subpage journal-empty">
        <h1>{es ? "Entrada no encontrada" : "Post not found"}</h1>
        <a href="#/blog">{es ? "Volver al blog" : "Back to blog"}</a>
      </section>
    );
  const shareUrl =
    typeof window === "undefined"
      ? `https://ryali93.github.io/${postHref(post)}`
      : `${window.location.origin}${import.meta.env.BASE_URL}${postHref(post)}`;
  const otherPosts = blogPosts
    .filter((item) => item.slug !== post.slug && (!item.draft || post.draft))
    .slice(0, 2);
  async function copyLink() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopyError(true);
    }
  }

  return (
    <div className="article-page subpage">
      <div className="reading-progress" aria-hidden="true">
        <span style={{ width: `${progress}%` }} />
      </div>
      <a className="back-link" href={post.category === "consulting" ? "#/blog?kind=consulting" : "#/blog"}>
        <ArrowLeft size={16} />
        {post.category === "consulting"
          ? (es ? "Volver a Consultoría" : "Back to Consulting")
          : (es ? "Volver al blog" : "Back to blog")}
      </a>
      <header className="article-header">
        <PostMeta post={post} language={language} />
        <h1>{l(post.title, language)}</h1>
        <p className="article-deck">{l(post.summary, language)}</p>
        <div className="article-byline">
          <img
            src={`${import.meta.env.BASE_URL}assets/profile-photo.webp`}
            alt=""
            width={34}
            height={34}
          />
          <span>{profile.name}</span>
          {!post.draft && <div className="article-share">
            <button
              type="button"
              title={es ? "Copiar enlace" : "Copy link"}
              aria-label={es ? "Copiar enlace" : "Copy link"}
              onClick={copyLink}
            >
              {copied ? <Check size={17} /> : <Copy size={17} />}
            </button>
            <a
              href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`}
              target="_blank"
              rel="noreferrer"
              title={es ? "Compartir en LinkedIn" : "Share on LinkedIn"}
              aria-label={es ? "Compartir en LinkedIn" : "Share on LinkedIn"}
            >
              <Linkedin size={17} />
            </a>
          </div>}
        </div>
        {copyError && (
          <p role="status">
            {es
              ? "No se pudo copiar el enlace."
              : "The link could not be copied."}
          </p>
        )}
      </header>
      {post.showCover !== false && <Figure
        src={post.thumbnail}
        alt={l(post.imageAlt, language) || l(post.title, language)}
        caption={post.caption}
        credit={post.credit}
        creditUrl={post.creditUrl}
        license={post.license}
        language={language}
        eager
      />}
      <div className="article-layout">
        <aside className="article-toc">
          <span>{es ? "En esta entrada" : "In this post"}</span>
          {headings.map((heading) => (
            <a
              href={`${postHref(post)}?section=${heading.id}`}
              key={heading.id}
              onClick={(event) => {
                event.preventDefault();
                document.getElementById(heading.id)?.scrollIntoView({
                  behavior: window.matchMedia(
                    "(prefers-reduced-motion: reduce)",
                  ).matches
                    ? "instant"
                    : "smooth",
                });
              }}
            >
              {heading.title}
            </a>
          ))}
        </aside>
        <article ref={article} className="article-main">
          <ArticleContent source={source} language={language} />
          {post.links.length > 0 && (
            <section className="article-resources">
              <h2>{es ? "Recursos" : "Resources"}</h2>
              {post.links.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                >
                  {l(link.label, language)}
                  <ArrowUpRight size={15} />
                </a>
              ))}
            </section>
          )}
          <div className="article-tags">
            {postTopics(post).map((tag) => (
              <a key={tag} href={tagHref(tag)}># {l(topics[tag], language)}</a>
            ))}
          </div>
          {!post.draft && <Discussion
            key={post.slug}
            slug={post.slug}
            language={language}
            theme={theme}
          />}
        </article>
      </div>
      <section className="article-related">
        <h2>{es ? "Más entradas" : "More posts"}</h2>
        <div className="journal-grid">
          {otherPosts.map((item) => (
            <PostCard key={item.slug} post={item} language={language} />
          ))}
        </div>
      </section>
    </div>
  );
}
