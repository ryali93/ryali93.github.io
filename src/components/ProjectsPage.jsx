import { ExternalLink } from "lucide-react";
import { editorialKinds, topics, work } from "../data/editorial.js";
import { assetUrl, localized as l } from "../utils/blogContent.js";

const englishLinks = { Sitio: "Website", Repositorio: "Repository", Documento: "Document", Aplicación: "Application" };

export default function ProjectsPage({ language, slug }) {
  const es = language === "es";
  const project = work.find(({ id }) => id === slug);
  return (
    <div className="subpage reading-page">
      <a className="back-link" href="#/blog">{es ? "Volver al blog" : "Back to the blog"}</a>
      {project ? (
        <article>
          <header className="plain-heading">
            <p className="list-meta">{l(editorialKinds[project.kind], language)} · {es ? project.year : project.year.replace("actualidad", "present")}{project.organization && ` · ${project.organization}`}</p>
            <h1>{l(project.title, language)}</h1>
            <p>{l(project.summary, language)}</p>
          </header>
          {project.image && <img className="project-detail-image" src={assetUrl(project.image, import.meta.env.BASE_URL)} alt={l(project.title, language)} />}
          {l(project.note, language) && <p>{l(project.note, language)}</p>}
          <ul className="document-links">
            {project.links.map((link) => (
              <li key={link.href}><a href={link.href}>{es ? link.label : link.labelEn ?? englishLinks[link.label] ?? link.label}<ExternalLink size={14} /></a></li>
            ))}
          </ul>
          <div className="article-tags">
            {project.topics.map((id) => <a key={id} href={`#/blog?tag=${id}`}># {l(topics[id], language)}</a>)}
          </div>
        </article>
      ) : <h1>{es ? "Proyecto no encontrado" : "Project not found"}</h1>}
    </div>
  );
}
