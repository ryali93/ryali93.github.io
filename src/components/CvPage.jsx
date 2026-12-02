import {
  ArrowUpRight,
  Mail,
  MapPin,
  Printer,
} from "lucide-react";
import { cv, selectActivities } from "../data/cv.js";
import {
  education,
  geocvActivities,
  personalProfile,
  profile,
  publications,
} from "../data/portfolio.js";
import { siteConfig } from "../data/siteConfig.js";
import InstitutionLogo from "./InstitutionLogo.jsx";
import { institutionHref, institutionLocations } from "../data/careerGeography.js";

const pick = (value, language) =>
  typeof value === "object" ? value[language] : value;
const field = (item, key, language) =>
  language === "en" ? (item[`${key}En`] ?? item[key]) : item[key];

const labels = {
  es: {
    print: "Imprimir / PDF",
    contents: "Contenido",
    education: "Formación académica",
    experience: "Investigación y experiencia profesional",
    map: "Trayectoria por sede",
    locate: "Ubicar en el mapa",
    publications: "Publicaciones",
    teaching: "Docencia",
    training: "Formación complementaria",
    skills: "Competencias técnicas",
    languages: "Idiomas",
    updated: "Actualizado",
  },
  en: {
    print: "Print / PDF",
    contents: "Contents",
    education: "Education",
    experience: "Research and professional experience",
    map: "Career locations",
    locate: "Locate on map",
    publications: "Publications",
    teaching: "Teaching",
    training: "Further training",
    skills: "Technical skills",
    languages: "Languages",
    updated: "Updated",
  },
};

export function AuthorList({ authors }) {
  return authors
    .split(/(Roy Yali(?:[- ]Samaniego)?)/g)
    .map((part, index) =>
      part.startsWith("Roy Yali") ? <strong key={index}>{part}</strong> : part,
    );
}

function LocateInstitution({ organization, language }) {
  const institution = institutionLocations.find((item) => item.organization === organization);
  return institution && <a className="cv-locate screen-only" href={institutionHref(institution.id)}><MapPin size={15} aria-hidden="true" />{labels[language].locate}</a>;
}

function CvActivities({ ids, language, hasMap = false }) {
  return selectActivities(geocvActivities, ids).map((activity) => (
    <article className="cv-entry cv-activity" key={activity.id} id={`cv-entry-${activity.id}`} tabIndex={-1}>
      <div className="cv-activity-period">
        <InstitutionLogo organization={activity.organization} />
        <p className="cv-date">{field(activity, "period", language)}</p>
      </div>
      <div>
        <p className="cv-institution">
          {activity.logo?.label ?? activity.organization}
        </p>
        <h3>{field(activity, "title", language)}</h3>
        <p className="cv-place">{field(activity, "place", language)}</p>
        <ul>
          {field(activity, "contributions", language).map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <div className="link-row cv-evidence">
          {[...new Map([...activity.evidence, ...activity.repositories, ...activity.images, ...activity.awards].map((link) => [link.href, link])).values()].map((link) => (
            <a
              href={link.href}
              key={link.href}
              target="_blank"
              rel="noreferrer"
            >
              {field(link, "label", language)}
              <ArrowUpRight size={13} />
            </a>
          ))}
          {hasMap && <LocateInstitution organization={activity.organization} language={language} />}
        </div>
      </div>
    </article>
  ));
}

export default function CvPage({ language, map }) {
  const t = labels[language];
  const sections = [
    "education",
    "experience",
    ...(map ? ["map"] : []),
    "training",
    "skills",
    "languages",
  ].filter(
    (key) =>
      key !== "education" ||
      siteConfig.sections[key] !== false,
  );
  const updated = new Intl.DateTimeFormat(
    language === "es" ? "es-ES" : "en-GB",
    { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" },
  ).format(new Date(`${cv.updated}T12:00:00Z`));
  const profiles = profile.links.filter(
    (link) => !link.label.includes("Twitter"),
  );

  return (
    <div className="cv-page subpage">
      <header className="cv-heading">
        <div>
          <p className="kicker">{pick(cv.title, language)}</p>
          <h1>{profile.name}</h1>
          <p className="cv-role">{pick(cv.role, language)}</p>
          <p className="cv-summary">{pick(cv.summary, language)}</p>
          <div className="cv-profile-links">
            <a href={`mailto:${profile.email}`}>
              <Mail size={15} />
              {profile.email}
            </a>
            {profiles.map((link) => (
              <a
                href={link.href}
                key={link.href}
                target="_blank"
                rel="noreferrer"
              >
                {link.label}
                <ArrowUpRight size={13} />
              </a>
            ))}
          </div>
          <p className="cv-updated">
            {t.updated}: <time dateTime={cv.updated}>{updated}</time>
          </p>
        </div>
        <div className="cv-portrait-actions screen-only">
          <img src={`${import.meta.env.BASE_URL}${personalProfile.photo}`} alt="" width="140" height="140" />
          {siteConfig.features.cvPrint !== false && (
            <button type="button" className="icon-button cv-print-button" title={t.print} aria-label={t.print} onClick={() => window.print()}>
              <Printer size={18} />
            </button>
          )}
        </div>
      </header>
      <div className="cv-layout">
        <nav className="cv-toc" aria-label={t.contents}>
          <span>{t.contents}</span>
          {sections.map((section) => (
            <a
              href={`#/cv?section=${section}`}
              key={section}
            >
              {t[section]}
            </a>
          ))}
        </nav>
        <div className="cv-body">
          {siteConfig.sections.education !== false && (
            <section className="cv-section" id="cv-education" tabIndex={-1}>
              <h2>{t.education}</h2>
              {education.map((item) => (
                <article className="cv-entry" key={item.id} id={`cv-entry-${item.id}`} tabIndex={-1}>
                  <div className="cv-activity-period">
                    <InstitutionLogo organization={item.organization} />
                    <p className="cv-date">{field(item, "period", language)}</p>
                  </div>
                  <div>
                    <h3>{field(item, "degree", language)}</h3>
                    <p className="cv-institution">
                      {field(item, "institution", language)}
                    </p>
                    <p>{field(item, "focus", language)}</p>
                    {map && <LocateInstitution organization={item.organization} language={language} />}
                  </div>
                </article>
              ))}
            </section>
          )}
          <section className="cv-section" id="cv-experience" tabIndex={-1}>
            <h2>{t.experience}</h2>
            <CvActivities ids={cv.experienceIds} language={language} hasMap={Boolean(map)} />
          </section>
          {map && <section className="cv-section screen-only" id="cv-map" tabIndex={-1}>
            <h2>{t.map}</h2>
            {map}
          </section>}
          <section className="cv-section print-only">
            <h2>{t.teaching}</h2>
            <CvActivities ids={cv.teachingIds} language={language} />
          </section>
          {siteConfig.sections.publications !== false && (
            <section
              className="cv-section cv-publications print-only"
              id="cv-bibliography"
            >
              <h2>{t.publications}</h2>
              {publications.map((paper) => (
                <article className="cv-entry cv-publication" key={paper.title}>
                  <p className="cv-date">{paper.year}</p>
                  <div>
                    <p className="cv-paper-kind">
                      {field(paper, "kind", language)}
                    </p>
                    <h3>
                      {paper.href ? (
                        <a href={paper.href}>
                          {paper.title}
                          <ArrowUpRight size={14} />
                        </a>
                      ) : (
                        paper.title
                      )}
                    </h3>
                    <p>
                      <AuthorList authors={paper.authors} />
                    </p>
                    <p>
                      <em>{paper.venue}</em>
                    </p>
                    {paper.href && (
                      <a className="cv-doi" href={paper.href}>
                        {paper.href.replace("https://", "")}
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </section>
          )}
          <section className="cv-section" id="cv-training" tabIndex={-1}>
            <h2>{t.training}</h2>
            {cv.training.map((item) => (
              <article className="cv-entry" key={item.title.en}>
                <p className="cv-date">{item.year}</p>
                <div>
                  <h3>{pick(item.title, language)}</h3>
                  <a href={item.href}>
                    {item.institution}
                    <ArrowUpRight size={13} />
                  </a>
                </div>
              </article>
            ))}
          </section>
          <section className="cv-section" id="cv-skills" tabIndex={-1}>
            <h2>{t.skills}</h2>
            <dl className="cv-skills">
              {cv.skills.map((skill) => (
                <div key={skill.label.en}>
                  <dt>{pick(skill.label, language)}</dt>
                  <dd>{skill.value}</dd>
                </div>
              ))}
            </dl>
          </section>
          <section className="cv-section" id="cv-languages" tabIndex={-1}>
            <h2>{t.languages}</h2>
            <p>
              {cv.languages.map((item) => pick(item, language)).join(" · ")}
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
