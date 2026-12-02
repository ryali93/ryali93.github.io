import { useEffect, useRef, useState } from "react";
import { Heart, MessageSquare, Send, Trash2 } from "lucide-react";
import { siteConfig } from "../data/siteConfig.js";
import {
  giscusReady,
  readDiscussion,
  writeDiscussion,
} from "../utils/discussion.js";

export default function Discussion({ slug, language, theme }) {
  const host = useRef(null);
  const config = siteConfig.discussion;
  const es = language === "es";
  const [value, setValue] = useState(() =>
    readDiscussion(
      { getItem: (key) => window.localStorage.getItem(key) },
      slug,
    ),
  );
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const online = giscusReady(config);

  useEffect(() => {
    if (!online || !host.current) return;
    const script = document.createElement("script");
    script.src = "https://giscus.app/client.js";
    script.async = true;
    script.crossOrigin = "anonymous";
    for (const [key, setting] of Object.entries({
      repo: config.repo,
      "repo-id": config.repoId,
      category: config.category,
      "category-id": config.categoryId,
      mapping: "specific",
      term: `post:${slug}`,
      strict: "1",
      "reactions-enabled": "1",
      "input-position": "top",
      theme: theme === "dark" ? "dark" : "light",
      lang: language,
      loading: "lazy",
    }))
      script.setAttribute(`data-${key}`, setting);
    const element = host.current;
    element.replaceChildren(script);
    return () => element.replaceChildren();
  }, [online, slug, language, theme]);

  if (!config?.enabled) return null;
  if (online)
    return (
      <section
        className="discussion"
        aria-label={es ? "Comentarios y reacciones" : "Comments and reactions"}
      >
        <h2>{es ? "Conversación" : "Discussion"}</h2>
        <div ref={host} />
      </section>
    );
  if (config.provider !== "local") return null;

  function persist(next) {
    if (
      !writeDiscussion(
        { setItem: (key, item) => window.localStorage.setItem(key, item) },
        slug,
        next,
      )
    ) {
      setError(
        es
          ? "El navegador no permite guardar los cambios."
          : "Your browser could not save these changes.",
      );
      return false;
    }
    setValue(next);
    setError("");
    return true;
  }

  function submit(event) {
    event.preventDefault();
    if (!name.trim() || !text.trim()) return;
    const comment = {
      id: crypto.randomUUID(),
      name: name.trim(),
      text: text.trim(),
      date: new Date().toISOString(),
    };
    if (
      persist({ ...value, comments: [...value.comments, comment].slice(-200) })
    )
      setText("");
  }

  return (
    <section className="discussion" id="discussion">
      <div className="discussion-heading">
        <h2>
          <MessageSquare size={21} />
          {es ? "Conversación" : "Discussion"}
        </h2>
        <span className="local-label">Local</span>
      </div>
      <p className="discussion-notice">
        {es
          ? "Comentarios y reacciones guardados solo en este navegador. No son públicos."
          : "Comments and reactions are saved only in this browser. They are not public."}
      </p>
      <button
        className={`reaction-button ${value.liked ? "liked" : ""}`}
        type="button"
        aria-pressed={value.liked}
        onClick={() => persist({ ...value, liked: !value.liked })}
      >
        <Heart size={18} fill={value.liked ? "currentColor" : "none"} />
        {value.liked ? (es ? "Te gusta" : "Liked") : es ? "Me gusta" : "Like"}
      </button>
      <form className="comment-form" onSubmit={submit}>
        <label htmlFor="comment-name">{es ? "Nombre" : "Name"}</label>
        <input
          id="comment-name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          maxLength={60}
          required
          autoComplete="name"
        />
        <label htmlFor="comment-text">{es ? "Comentario" : "Comment"}</label>
        <textarea
          id="comment-text"
          value={text}
          onChange={(event) => setText(event.target.value)}
          maxLength={3000}
          rows={4}
          required
        />
        <button
          className="button primary"
          type="submit"
          disabled={!name.trim() || !text.trim()}
        >
          <Send size={15} />
          {es ? "Guardar comentario local" : "Save local comment"}
        </button>
      </form>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <div className="comment-list" aria-live="polite">
        {[...value.comments].reverse().map((comment) => (
          <article key={comment.id} className="comment">
            <div className="comment-meta">
              <strong>{comment.name}</strong>
              <time dateTime={comment.date}>
                {new Intl.DateTimeFormat(language, {
                  dateStyle: "medium",
                }).format(new Date(comment.date))}
              </time>
              <button
                type="button"
                title={
                  es ? "Eliminar comentario local" : "Delete local comment"
                }
                aria-label={
                  es ? "Eliminar comentario local" : "Delete local comment"
                }
                onClick={() =>
                  persist({
                    ...value,
                    comments: value.comments.filter(
                      (item) => item.id !== comment.id,
                    ),
                  })
                }
              >
                <Trash2 size={15} />
              </button>
            </div>
            <p>{comment.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
