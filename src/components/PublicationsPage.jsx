import { useState } from "react";
import { BookOpen, ExternalLink, FileText, Search } from "lucide-react";
import { findBlogPost } from "../data/blog.js";
import { profile, publications } from "../data/portfolio.js";
import { postHref } from "./Blog.jsx";
import { AuthorList } from "./CvPage.jsx";

const normalize = (text) => text.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");
const keywords = (paper) => {
  const spanish = paper.signal.split(" · ");
  return paper.signalEn.split(" · ").map((en, index) => ({
    id: normalize(en),
    en,
    es: spanish[index] ?? en,
  }));
};
const yearOptions = [...new Set(publications.map((paper) => paper.year))].sort((first, second) => Number(second) - Number(first));

export default function PublicationsPage({ language }) {
  const es = language === "es";
  const [query, setQuery] = useState("");
  const [year, setYear] = useState("");
  const [topic, setTopic] = useState("");
  const terms = normalize(query).trim().split(/\s+/);
  const selectedTopic = publications.flatMap(keywords).find(({ id }) => topic === id)?.[language];
  const results = publications.filter((paper) => (!year || paper.year === year) && (!topic || keywords(paper).some(({ id }) => topic === id)) && terms.every((term) => normalize(
    [paper.title, paper.authors, paper.venue, paper.year, paper.signal, paper.signalEn, paper.doi, paper.href].join(" "),
  ).includes(term)));

  return (
    <div className="publications-page subpage">
      <header className="plain-heading">
        <h1>{es ? "Publicaciones" : "Publications"}</h1>
        <p>{es ? "Artículos, capítulos, datos abiertos y software científico." : "Articles, book chapters, open data and scientific software."}</p>
        <div className="link-row">
          {profile.links.filter(({ label }) => ["Scholar", "ORCID"].includes(label)).map(({ label, href }) => (
            <a key={label} href={href}>{label === "Scholar" ? "Google Scholar" : label}<ExternalLink size={14} /></a>
          ))}
        </div>
      </header>
      <section className="publication-catalog" aria-label={es ? "Bibliografía" : "Bibliography"}>
        <div className="publication-filters">
          <label><Search size={17} /><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} aria-label={es ? "Buscar publicaciones" : "Search publications"} placeholder={es ? "Título, autor o tema" : "Title, author or topic"} /></label>
          <select aria-label={es ? "Año" : "Year"} value={year} onChange={(event) => setYear(event.target.value)}>
            <option value="">{es ? "Todos los años" : "All years"}</option>
            {yearOptions.map((option) => <option key={option}>{option}</option>)}
          </select>
        </div>
        <div className="publication-filter-status">
          <p className="publication-count" role="status">{es ? `Resultados: ${results.length}` : `Results: ${results.length}`}</p>
          {selectedTopic && <button className="keyword-button" type="button" onClick={() => setTopic("")} aria-label={es ? `Quitar filtro: ${selectedTopic}` : `Clear filter: ${selectedTopic}`}>{selectedTopic} ×</button>}
        </div>
        {results.map((paper) => {
          const note = paper.noteSlug ? findBlogPost(paper.noteSlug) : null;
          return (
            <article className="publication-row" key={paper.title}>
              <span>{paper.year}</span>
              <div>
                <p className="kicker">{es ? paper.kind : paper.kindEn}</p>
                <h3>{paper.href ? <a href={paper.href}>{paper.title} <ExternalLink size={13} /></a> : paper.title}</h3>
                <p><AuthorList authors={paper.authors} /></p>
                <p><em>{paper.venue}</em></p>
                {(paper.doi || note) && (
                  <div className="publication-resources">
                    {paper.doi && <span>DOI: <span className="publication-doi">{paper.doi}</span></span>}
                    {note && <a href={postHref(note)}><FileText size={14} aria-hidden="true" />{es ? "Nota técnica" : "Technical note"}</a>}
                  </div>
                )}
                <ul className="publication-topics" aria-label={es ? "Temas" : "Topics"}>
                  {keywords(paper).map((keyword) => <li key={keyword.id}><button className="keyword-button" type="button" aria-pressed={topic === keyword.id} onClick={() => setTopic(topic === keyword.id ? "" : keyword.id)}>{keyword[language]}</button></li>)}
                </ul>
              </div>
            </article>
          );
        })}
        {!results.length && <button type="button" className="projects-toggle" onClick={() => { setQuery(""); setYear(""); setTopic(""); }}><BookOpen size={15} />{es ? "Restablecer filtros" : "Reset filters"}</button>}
      </section>
    </div>
  );
}
