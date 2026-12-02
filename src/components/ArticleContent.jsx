import { memo, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";
import { Check, Copy } from "lucide-react";
import Figure from "./Figure.jsx";
import widgets from "virtual:editorial-widgets";

function CodeBlock({ children, language }) {
  const host = useRef(null);
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(host.current?.textContent ?? "");
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setFailed(true);
    }
  }
  return (
    <div className="code-block">
      <button
        type="button"
        title={language === "es" ? "Copiar código" : "Copy code"}
        aria-label={language === "es" ? "Copiar código" : "Copy code"}
        onClick={copy}
      >
        {copied ? <Check size={16} /> : <Copy size={16} />}
      </button>
      <pre ref={host}>{children}</pre>
      {failed && (
        <small role="status">
          {language === "es"
            ? "No se pudo acceder al portapapeles."
            : "Clipboard access was unavailable."}
        </small>
      )}
    </div>
  );
}

export default memo(function ArticleContent({ source, language }) {
  return (
    <div className="markdown-body article-prose">
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        skipHtml
        components={{
          h2: ({ node, children }) => (
            <h2 id={`section-${node.position?.start.line}`}>{children}</h2>
          ),
          h3: ({ node, children }) => (
            <h3 id={`section-${node.position?.start.line}`}>{children}</h3>
          ),
          a: ({ node, href, children, ...props }) => (
            <a
              href={href === "#geocv" ? "#/cv?section=map" : href}
              {...(/^https:\/\//.test(href ?? "")
                ? { target: "_blank", rel: "noreferrer" }
                : {})}
              {...props}
            >
              {children}
            </a>
          ),
          p: ({ node, children }) =>
            node.children.some((child) => child.tagName === "img") ? (
              <div className="prose-figure">{children}</div>
            ) : (
              <p>{children}</p>
            ),
          img: ({ src, alt, title }) => (
            <Figure src={src} alt={alt} caption={title} language={language} />
          ),
          pre: ({ node, children }) => {
            const code = node.children[0];
            const id = code?.children?.[0]?.value?.trim();
            const Widget = code?.properties?.className?.includes("language-case-view") && Object.hasOwn(widgets, id)
              ? widgets[id]
              : null;
            return Widget ? <Widget language={language} /> : <CodeBlock language={language}>{children}</CodeBlock>;
          },
          table: ({ children }) => (
            <div className="table-scroll" tabIndex={0}>
              <table>{children}</table>
            </div>
          ),
        }}
      >
        {source}
      </ReactMarkdown>
    </div>
  );
});
