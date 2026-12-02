import { useState } from "react";
import { ArrowUpRight, Building2, ChartNoAxesCombined, Globe2, Satellite } from "lucide-react";
import InstitutionLogo from "../InstitutionLogo.jsx";

const milestones = [
  {
    date: "2017-03-16", period: ["Mar 2017", "Mar 2017"], institution: "MINAM", icon: Satellite,
    title: ["Alertas tempranas de GeoBosques", "GeoBosques early warnings"],
    text: ["El Programa Bosques documenta una metodología de alerta temprana de pérdida de bosque húmedo basada en Landsat. La alerta es un producto distinto del mapa anual.", "The Forest Programme documents a Landsat-based early warning method for loss of humid forest. An alert is separate from the annual loss map."],
    href: "https://geobosques.minam.gob.pe/geobosque/view/moduloalertas/index.php",
  },
  {
    date: "2024", period: ["Datos 2024", "2024 data"], institution: "SERFOR",
    title: ["Focos, alertas y cicatrices en SAMI", "Hotspots, alerts and burn scars in SAMI"],
    text: ["La memoria anual de SERFOR desglosa focos de calor, alertas, ocurrencias y superficie de cicatrices. Las unidades son distintas; sus totales no se pueden sustituir unos por otros.", "SERFOR's annual report lists hotspots, alerts, occurrences and the area of burn scars. The units differ; the totals are not interchangeable."],
    href: "https://www.serfor.gob.pe/archivos/transparencia/Memoria%20anual%202024%20VF.pdf",
  },
  {
    date: "2025-08-29", period: ["Ago 2025", "Aug 2025"], institution: "OSINFOR", icon: Globe2,
    title: ["ADETOP y la detección de tala selectiva", "ADETOP and selective logging detection"],
    text: ["OSINFOR documenta ADETOP junto con otras herramientas usadas para seguimiento forestal. Su tarea es localizar indicios de tala selectiva para apoyar la supervisión, no producir un mapa anual de pérdida.", "OSINFOR documents ADETOP alongside its other forest-monitoring tools. It looks for signs of selective logging to support supervision, rather than producing an annual loss map."],
    href: "https://www.gob.pe/institucion/osinfor/noticias/1236367-osinfor-gana-premio-mapbiomas-peru-2025-por-innovacion-en-monitoreo-forestal-con-inteligencia-artificial-y-datos-satelitales",
  },
  {
    date: "2025-09-09", period: ["Sep 2025", "Sep 2025"], institution: "PCM", icon: Building2,
    title: ["Reglamento de la Ley de IA", "AI law regulations"],
    text: ["La PCM publica el Decreto Supremo 115-2025-PCM, que aprueba el reglamento de la Ley 31814. Es una referencia de gobernanza, no una evaluación de una herramienta de monitoreo.", "PCM publishes Supreme Decree 115-2025-PCM, approving the regulations for Law 31814. This is a governance milestone, not an evaluation of a forest-monitoring tool."],
    href: "https://www.gob.pe/institucion/pcm/normas-legales/7133522-115-2025-pcm",
  },
  {
    date: "2026-04-29", period: ["Abr 2026", "Apr 2026"], institution: "PCM", icon: Building2,
    title: ["Estrategia Nacional de IA 2026–2030", "National AI Strategy 2026–2030"],
    text: ["La PCM publica la estrategia nacional. Sirve para situar un piloto dentro de la agenda pública; no permite deducir qué modelos se usan en cada oficina.", "PCM publishes the national strategy. It places a pilot in the context of public policy without telling us which models are used by each agency."],
    href: "https://www.gob.pe/institucion/pcm/informes-publicaciones/8408055-estrategia-nacional-de-inteligencia-artificial-2026-2030",
  },
  {
    date: "2026-05-07", period: ["May 2026", "May 2026"], institution: "SERFOR",
    title: ["SERFOR describe su plataforma de incendios", "SERFOR describes its fire-monitoring platform"],
    text: ["La nota institucional describe la publicación de focos, alertas y áreas afectadas. No identifica el prototipo de la consultoría como componente de esa plataforma.", "The agency describes publication of hotspots, alerts and affected areas. It does not identify the consulting prototype as a component of that platform."],
    href: "https://www.gob.pe/institucion/serfor/noticias/1388745-serfor-optimiza-la-deteccion-y-respuesta-ante-incendios-forestales-con-plataforma-de-monitoreo-a-nivel-nacional",
  },
  {
    date: "2026-06-10", period: ["Jun 2026", "Jun 2026"], institution: "PCM", icon: ChartNoAxesCombined,
    title: ["Catálogo de aplicaciones con IA en el Estado", "Catalogue of government AI applications"],
    text: ["El catálogo recoge iniciativas públicas, su propósito y tecnologías. Permite localizar casos para estudiar; no mide cobertura, continuidad o impacto por su sola inclusión.", "The catalogue records public initiatives, their purpose and technologies. It helps find cases for study, but inclusion alone does not establish coverage, continuity or impact."],
    href: "https://www.gob.pe/institucion/pcm/informes-publicaciones/6879780-catalogo-de-aplicaciones-con-inteligencia-artificial-en-el-estado-peruano",
  },
];

export default function ForestTimeline({ language }) {
  const es = language === "es";
  const lang = es ? 0 : 1;
  const [selected, setSelected] = useState(0);
  const { date, period, institution, title, text, href, icon: Icon } = milestones[selected];
  return (
    <div className="case-widget forest-timeline" data-case-view="forest-timeline">
      <div className="timeline-identities">
        <span><InstitutionLogo organization="SERFOR" /> SERFOR <small>SAMI</small></span>
        <span><InstitutionLogo organization="SERNANP" /> SERNANP <small>{es ? "Línea base" : "Land-cover baseline"}</small></span>
      </div>
      <ol aria-label={es ? "Hitos de monitoreo y política pública" : "Monitoring and policy milestones"}>
        {milestones.map((event, i) => <li key={event.date}>
          <button type="button" onClick={() => setSelected(i)} aria-pressed={i === selected}>
            <time dateTime={event.date}>{event.period[lang]}</time>
            <span>{event.title[lang]}</span>
          </button>
        </li>)}
      </ol>
      <div className="timeline-entry" aria-live="polite">
        <div className="case-status">
          {Icon ? <Icon size={18} aria-hidden="true" /> : <InstitutionLogo organization={institution} />}
          {institution} <time dateTime={date}>{period[lang]}</time>
        </div>
        <h3>{title[lang]}</h3>
        <p>{text[lang]}</p>
        <a href={href} target="_blank" rel="noreferrer">{es ? "Consultar la fuente" : "Read the source"} <ArrowUpRight size={15} aria-hidden="true" /></a>
      </div>
    </div>
  );
}
