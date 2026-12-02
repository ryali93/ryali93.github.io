import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import "maplibre-gl/dist/maplibre-gl.css";
import {
  ArrowUpRight,
  BookOpen,
  Building2,
  Github,
  Languages,
  Linkedin,
  Mail,
  MapPin,
  Menu,
  Microscope,
  Moon,
  Orbit,
  Sun,
  University,
  X
} from "lucide-react";
import {
  copy,
  mindMap,
  navigation,
  organizations,
  personalProfile,
  profile,
  publications
} from "./data/portfolio.js";
import { biography, researchInterests, selectedPapers } from "./data/home.js";
import { findBlogPost } from "./data/blog.js";
import { siteConfig } from "./data/siteConfig.js";
import CvPage from "./components/CvPage.jsx";
import ContornoBrand from "./components/ContornoBrand.jsx";
import PublicationsPage from "./components/PublicationsPage.jsx";
import TeachingPage from "./components/TeachingPage.jsx";
import Figure from "./components/Figure.jsx";
import { personalGallery } from "./data/personalGallery.js";
import InstitutionMap from "./components/InstitutionMap.jsx";
import { BlogPage, BlogPreview } from "./components/Blog.jsx";
import { readPreference, savePreference, routeFromHash, sitePalette } from "./utils/preferences.js";

let blogPostReady = false;
const BlogPostPage = lazy(() => import("./components/BlogPostPage.jsx").then((module) => {
  blogPostReady = true;
  return module;
}));
const routeKey = (route) => `${route.name}:${route.slug ?? ""}`;

function pick(value, language) {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value[language] ?? value.es ?? value.en ?? "";
  }
  return value;
}

function field(item, key, language) {
  if (language === "en" && item?.[`${key}En`]) return item[`${key}En`];
  return pick(item?.[key], language);
}

function listField(item, key, language) {
  if (language === "en" && Array.isArray(item?.[`${key}En`])) return item[`${key}En`];
  return item?.[key] ?? [];
}


function sectionEnabled(key) {
  return siteConfig.sections?.[key] !== false;
}

function pageEnabled(key) {
  return siteConfig.pages?.[key] !== false;
}

function featureEnabled(key) {
  return siteConfig.features?.[key] !== false;
}

function configuredTheme() {
  return siteConfig.defaults?.theme === "light" ? "light" : "dark";
}

function configuredLanguage() {
  return siteConfig.defaults?.language === "es" ? "es" : "en";
}

function visibleNavigation() {
  return navigation.filter((item) => {
    if (item.href === "#education") return sectionEnabled("education");
    if (item.href === "#expertise") return sectionEnabled("expertise");
    if (item.href === "#geocv") return sectionEnabled("geocv");
    if (item.href === "#/teaching") return pageEnabled("teaching");
    if (item.href === "#/publications") return sectionEnabled("publications");
    if (item.href === "#/blog") return pageEnabled("blog");
    if (item.href === "#/cv") return pageEnabled("cv");
    return true;
  });
}


function useTheme() {
  const getInitialTheme = () => {
    if (typeof window === "undefined") return configuredTheme();
    return readPreference({ getItem: (key) => window.localStorage.getItem(key) }, "theme", ["light", "dark"], configuredTheme());
  };

  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.dataset.palette = sitePalette(siteConfig.defaults.palette);
  }, [theme]);

  function toggleTheme() {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    savePreference("theme", next);
  }

  return { theme, toggleTheme };
}

function useLanguage() {
  const getInitialLanguage = () => {
    if (typeof window === "undefined") return configuredLanguage();
    return readPreference({ getItem: (key) => window.localStorage.getItem(key) }, "language", ["en", "es"], configuredLanguage());
  };

  const [language, setLanguage] = useState(getInitialLanguage);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  function toggleLanguage() {
    const next = language === "es" ? "en" : "es";
    setLanguage(next);
    savePreference("language", next);
  }

  return { language, toggleLanguage };
}

function useRoute() {
  const getInitialRoute = () => {
    if (typeof window === "undefined") return { name: "home" };
    return routeFromHash(window.location.hash);
  };

  const [route, setRoute] = useState(getInitialRoute);
  const current = useRef(route);

  useEffect(() => {
    let updateId = 0;
    let transition;
    function handleHashChange() {
      const next = routeFromHash(window.location.hash);
      const old = current.current;
      const id = ++updateId;
      current.current = next;
      transition?.skipTransition();
      if (
        !document.startViewTransition ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
        routeKey(old) === routeKey(next) ||
        next.section ||
        (next.name === "blog-detail" && !blogPostReady)
      ) {
        setRoute(next);
        return;
      }
      transition = document.startViewTransition(() => {
        if (id !== updateId) return;
        flushSync(() => setRoute(next));
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      });
    }

    window.addEventListener("hashchange", handleHashChange);
    handleHashChange();
    return () => {
      updateId++;
      transition?.skipTransition();
      window.removeEventListener("hashchange", handleHashChange);
    };
  }, []);

  return route;
}

function Header({ theme, language, text, onThemeToggle, onLanguageToggle, routeName }) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return undefined;

    function closeOnEscape(event) {
      if (event.key === "Escape") setMenuOpen(false);
    }

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [menuOpen]);

  return (
    <header className="site-header" id="top">
      <ContornoBrand language={language} theme={theme} />

      <nav
        className={`nav ${menuOpen ? "open" : ""}`}
        id="primary-navigation"
        aria-label={language === "es" ? "Navegación principal" : "Main navigation"}
      >
        {visibleNavigation().map((item) => (
          <a key={item.href} href={item.href} aria-current={item.href === `#/${routeName.startsWith("blog") ? "blog" : routeName}` || (item.href === "#about" && routeName === "home") ? "page" : undefined} onClick={() => setMenuOpen(false)}>
            {pick(item.label, language)}
          </a>
        ))}
      </nav>

      <div className="header-actions">
        <button
          className="mobile-menu-button"
          type="button"
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          aria-label={
            language === "es"
              ? menuOpen ? "Cerrar navegación" : "Abrir navegación"
              : menuOpen ? "Close navigation" : "Open navigation"
          }
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={19} /> : <Menu size={19} />}
        </button>
        {featureEnabled("languageToggle") && (
          <button className="language-button" type="button" onClick={onLanguageToggle} aria-label={text.languageAria}>
            <Languages size={17} />
            <span>{text.languageLabel}</span>
          </button>
        )}
        {featureEnabled("themeToggle") && (
          <button
            className="icon-button"
            type="button"
            onClick={onThemeToggle}
            aria-label={language === "es" ? "Cambiar tema" : "Change theme"}
            title={language === "es" ? "Cambiar tema" : "Change theme"}
          >
            {theme === "light" ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        )}
        {featureEnabled("contactButton") && (
          <a className="contact-button" href={`mailto:${profile.email}`}>
            <Mail size={16} />
            {text.contact}
          </a>
        )}
      </div>
    </header>
  );
}

function ProfileLinkIcon({ label }) {
  const normalized = label.toLowerCase();
  if (normalized.includes("github")) return <Github size={15} />;
  if (normalized.includes("linkedin")) return <Linkedin size={15} />;
  if (normalized.includes("scholar")) return <BookOpen size={15} />;
  if (normalized.includes("orcid")) return <Orbit size={15} />;
  return <ArrowUpRight size={15} />;
}



function ProfileSidebar({ language, text }) {
  const es = language === "es";
  return (
    <aside className="profile-sidebar" aria-label={es ? "Perfil profesional" : "Professional profile"}>
      <div className="profile-card">
        <img className="profile-portrait" src={`${import.meta.env.BASE_URL}${personalProfile.photo}`} width="800" height="800" fetchpriority="high" alt={es ? `Retrato de ${profile.name}` : `Portrait of ${profile.name}`} />
        <div className="profile-card-body">
          <h1>{profile.name}</h1>
          <p className="profile-position">{text.profileTitle}</p>
          <p className="profile-affiliation">Universidad de Salamanca · TIDOP</p>
          <p className="profile-location"><MapPin size={14} />{field(profile, "location", language)}</p>
          {featureEnabled("contactButton") && <a className="profile-email" href={`mailto:${profile.email}`}><Mail size={15} />{profile.email}</a>}
          <div className="profile-socials">
            {profile.links.map((link) => (
              <a key={link.href} href={link.href}><ProfileLinkIcon label={link.label} />{link.label}</a>
            ))}
          </div>
          {pageEnabled("cv") && <a className="profile-cv-link" href="#/cv"><BookOpen size={16} />{es ? "Currículum académico" : "Academic CV"}<ArrowUpRight size={15} /></a>}
        </div>
      </div>
    </aside>
  );
}

function About({ text, language }) {
  return (
    <section className="section about-section" id="about">
      <h2>{text.heroTitle}</h2>
      {sectionEnabled("hero") && biography[language].map((paragraph) => <p className="about-copy" key={paragraph}>{paragraph}</p>)}
    </section>
  );
}

function SectionHeading({ kicker, title, children }) {
  return (
    <div className="section-heading">
      <div>
        <p className="kicker">{kicker}</p>
        <h2>{title}</h2>
      </div>
      {children && <p>{children}</p>}
    </div>
  );
}


function OrganizationMark({ org }) {
  const Icon = org.kind === "academic" ? University : org.kind === "research" ? Microscope : Building2;
  return (
    <a className="org-mark" href={org.href} title={org.fullName}>
      <Icon size={18} />
      <span>{org.name}</span>
    </a>
  );
}

function OrganizationStrip() {
  return (
    <section className="org-strip" aria-label="Instituciones y comunidades">
      {organizations.map((org) => (
        <OrganizationMark key={org.id} org={org} />
      ))}
    </section>
  );
}




function ResearchInterests({ language }) {
  const es = language === "es";
  return (
    <section className="section home-prose" id="expertise">
      <h2>{es ? "Intereses de investigación" : "Research interests"}</h2>
      <ul className="research-interests">
        {researchInterests.map(({ title, focus }) => (
          <li key={title.en}><strong>{title[language]}:</strong> {focus[language]}</li>
        ))}
      </ul>
    </section>
  );
}

function SelectedPapers({ language }) {
  const es = language === "es";
  return (
    <section className="section home-papers" id="selected-articles">
      <div className="home-section-heading">
        <h2>{es ? "Artículos seleccionados" : "Selected articles"}</h2>
        <a href="#/publications">{es ? "Ver publicaciones" : "All publications"}</a>
      </div>
      <ul>
        {selectedPapers.map(({ doi, note }) => {
          const paper = publications.find(({ href }) => href?.toLowerCase().endsWith(`/${doi}`));
          return paper && <li key={doi}>
            <div className="list-meta"><time>{paper.year}</time> · {paper.venue}</div>
            <h3><a href={paper.href}>{paper.title}</a></h3>
            <p>{note[language]}</p>
          </li>;
        })}
      </ul>
    </section>
  );
}

function ExpertiseMindMap({ text, language }) {
  const center = { x: 560, y: 340 };
  const groups = mindMap.groups.map((group, index) => {
    const positions = [
      { x: 300, y: 235, direction: "left" },
      { x: 560, y: 158, direction: "top" },
      { x: 820, y: 235, direction: "right" },
      { x: 820, y: 445, direction: "right" },
      { x: 560, y: 540, direction: "bottom" },
      { x: 300, y: 445, direction: "left" }
    ];
    return {
      ...group,
      ...positions[index],
      label: field(group, "label", language),
      nodes: listField(group, "nodes", language)
    };
  });

  function branchNodes(group) {
    const verticalOffsets = [-88, -44, 0, 44, 88];
    const horizontalOffsets = [-320, -160, 0, 160, 320];

    return group.nodes.map((node, index) => {
      if (group.direction === "top") {
        return { label: node, x: group.x + horizontalOffsets[index], y: group.y - 102 };
      }
      if (group.direction === "bottom") {
        return { label: node, x: group.x + horizontalOffsets[index], y: group.y + 102 };
      }
      if (group.direction === "right") {
        return { label: node, x: group.x + 205, y: group.y + verticalOffsets[index] };
      }
      return { label: node, x: group.x - 205, y: group.y + verticalOffsets[index] };
    });
  }

  function linkPath(a, b) {
    const midX = (a.x + b.x) / 2;
    return `M${a.x} ${a.y} C${midX} ${a.y}, ${midX} ${b.y}, ${b.x} ${b.y}`;
  }

  return (
    <section className="section mindmap-section" aria-label="Mapa mental de expertise">
      <details className="mindmap-disclosure">
        <summary>
          <div>
            <p className="kicker">{text.sections.mindmap.kicker}</p>
            <h2>{text.sections.mindmap.title}</h2>
          </div>
          <p>{text.sections.mindmap.copy}</p>
          <span className="disclosure-icon" aria-hidden="true">
            <ChevronDown size={20} />
          </span>
        </summary>

        <div className="mindmap">
        <svg className="mindmap-svg" viewBox="0 0 1120 680" role="img" aria-label="Mapa mental de áreas de trabajo">
          <defs>
            <filter id="softNodeShadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="10" stdDeviation="10" floodOpacity="0.22" />
            </filter>
          </defs>
          {groups.map((group) => (
            <g key={`${group.label}-links`} className={`mind-branch ${group.color} ${group.color === "cyan" ? "ai-branch" : ""}`}>
              <path className="mind-link main" d={linkPath(center, group)} />
              {branchNodes(group).map((node) => (
                <path key={node.label} className="mind-link" d={linkPath(group, node)} />
              ))}
            </g>
          ))}
          <foreignObject x={440} y={292} width={240} height={96}>
            <div className="mind-node center-node">
              {/* <span>centro</span> */}
              <strong>{field(mindMap, "center", language)}</strong>
            </div>
          </foreignObject>
          {groups.map((group) => (
            <g key={group.label} className={`mind-branch ${group.color} ${group.color === "cyan" ? "ai-branch" : ""}`}>
              <foreignObject x={group.x - 104} y={group.y - 34} width={208} height={68}>
                <div className="mind-node group-node">
                  <strong>{group.label}</strong>
                </div>
              </foreignObject>
              {branchNodes(group).map((node) => (
                <foreignObject key={node.label} x={node.x - 77} y={node.y - 21} width={154} height={42}>
                  <div className="mind-node child-node">{node.label}</div>
                </foreignObject>
              ))}
            </g>
          ))}
        </svg>

        <div className="mindmap-mobile" aria-label="Mapa de áreas de trabajo">
          <div className="mindmap-mobile-center">
            <span>{language === "en" ? "center" : "centro"}</span>
            <strong>{field(mindMap, "center", language)}</strong>
          </div>
          {groups.map((group) => (
            <div key={`${group.label}-mobile`} className={`mindmap-mobile-group mind-branch ${group.color} ${group.color === "cyan" ? "featured-ai" : ""}`}>
              <strong>{group.label}</strong>
              <div className="mindmap-mobile-nodes">
                {group.nodes.map((node) => (
                  <span key={node}>{node}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
        </div>
      </details>
    </section>
  );
}





function PersonalSection({ language }) {
  const es = language === "es";
  return (
    <section className="section home-personal" id="personal" aria-labelledby="personal-title">
      <header className="plain-heading">
        <h2 id="personal-title">Personal</h2>
        <p>{es
          ? "Fuera del trabajo me gusta salir en bici, hacer fotos y conocer pueblos a pie. En casa suelo dibujar piezas para imprimirlas en 3D."
          : "Outside work I like cycling, taking photos and exploring small towns on foot. At home I often design small objects to 3D-print."}</p>
      </header>
      {personalGallery.length > 0 && (
        <section className="personal-album document-section" aria-labelledby="personal-album-title">
            <h3 id="personal-album-title">{es ? "Fotos" : "Photos"}</h3>
          <div className="personal-gallery-grid" data-single={personalGallery.length === 1}>
            {personalGallery.map((photo) => <Figure key={photo.src} {...photo} alt={pick(photo.alt, language)} language={language} />)}
          </div>
        </section>
      )}
    </section>
  );
}


function Footer({ text }) {
  return (
    <footer className="site-footer">
      <div>
        <strong>{profile.name}</strong>
        <p>{text.footer}</p>
      </div>
      <div className="footer-links">
        {profile.links.map((link) => (
          <a key={link.href} href={link.href}>
            {link.label}
          </a>
        ))}
      </div>
    </footer>
  );
}

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const { language, toggleLanguage } = useLanguage();
  const route = useRoute();
  const text = copy[language];
  const viewKey = routeKey(route);
  const post = route.name === "blog-detail" || route.name === "blog-project" ? findBlogPost(route.slug) : null;
  const previousView = useRef(viewKey);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const frame = window.requestAnimationFrame(() => {
      if (previousView.current !== viewKey) {
        document.getElementById("main-content")?.focus({ preventScroll: true });
        previousView.current = viewKey;
      }
      const hash = window.location.hash;
      if (route.name === "cv" && route.section) {
        const entry = route.entry && document.getElementById(`cv-entry-${route.entry}`);
        (entry || document.getElementById(`cv-${route.section}`))?.scrollIntoView({ block: "start", behavior: "instant" });
        entry?.focus?.({ preventScroll: true });
        return;
      }
      if (route.name === "teaching" && route.section) {
        document.getElementById(route.section)?.scrollIntoView({ block: "start" });
        return;
      }
      if (route.name === "home" && (route.section || (hash && !hash.startsWith("#/") && hash !== "#"))) {
        document.getElementById(route.section ?? hash.slice(1))?.scrollIntoView({ block: "start" });
        return;
      }
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [route, viewKey]);

  const mainContent =
    route.name === "cv" && pageEnabled("cv") ? (
      <CvPage language={language} map={sectionEnabled("geocv") ? <InstitutionMap language={language} targetId={route.institution} /> : null} />
    ) : (route.name === "blog" || (route.name === "blog-project" && !post)) && pageEnabled("blog") ? (
      <BlogPage language={language} initialTag={route.tag} initialKind={route.kind} projectsEnabled={sectionEnabled("projects")} projectSlug={route.slug} />
    ) : (route.name === "blog-detail" || post) && pageEnabled("blog") ? (
      <Suspense fallback={<div className="subpage"><p role="status">{language === "es" ? "Cargando entrada…" : "Loading post…"}</p></div>}>
        <BlogPostPage key={route.slug} post={post} language={language} theme={theme} section={route.section} />
      </Suspense>
    ) : route.name === "teaching" && pageEnabled("teaching") ? (
      <TeachingPage language={language} />
    ) : route.name === "publications" && sectionEnabled("publications") ? (
      <PublicationsPage language={language} />
    ) : (
      <div className="home-layout">
        <ProfileSidebar language={language} text={text} />
        <div className="home-main">
          <About language={language} text={text} />
          {sectionEnabled("expertise") && <ResearchInterests language={language} />}
          {sectionEnabled("publications") && <SelectedPapers language={language} />}
          {pageEnabled("blog") && sectionEnabled("blogPreview") && <BlogPreview language={language} />}
          {sectionEnabled("organizations") && <OrganizationStrip />}
          {sectionEnabled("mindmap") && <ExpertiseMindMap text={text} language={language} />}
          {pageEnabled("personal") && <PersonalSection language={language} />}
        </div>
      </div>
    );

  return (
    <div className="page-shell">
      <a className="skip-link" href="#main-content" onClick={(event) => { event.preventDefault(); document.getElementById("main-content")?.focus(); }}>{language === "es" ? "Saltar al contenido" : "Skip to content"}</a>
      <Header
        theme={theme}
        language={language}
        text={text}
        onThemeToggle={toggleTheme}
        onLanguageToggle={toggleLanguage}
        routeName={route.name}
      />
      <main id="main-content" tabIndex={-1}><div className="route-view" key={viewKey}>{mainContent}</div></main>
      <Footer text={text} />
    </div>
  );
}
