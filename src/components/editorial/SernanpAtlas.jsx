import { Fragment, useState } from "react";
import { ChevronDown, Layers2, MapPinned } from "lucide-react";
import areas from "../../../hugo-drafts/content/blog/review-data/sernanp.json";
import peru from "../../../hugo-drafts/content/blog/review-data/peru.json";
import Figure from "../Figure.jsx";
import { figures, formatter, monthName } from "./shared.js";

const labels = {
  "area urbana": ["Área urbana", "Urban area"], mineria: ["Minería", "Mining"],
  agricultura: ["Agricultura", "Agriculture"], "bosque seco": ["Bosque seco", "Dry forest"],
  bosque: ["Bosque", "Forest"], "bosque plantado": ["Bosque plantado", "Planted forest"],
  pastizal: ["Pastizal", "Grassland"], "arbustal matorral": ["Arbustal / matorral", "Shrubland"],
  "poca vegetacion": ["Poca vegetación", "Sparse vegetation"], totoral: ["Totoral", "Reed bed"],
  bofedal: ["Bofedal", "High-Andean wetland"], agua: ["Agua", "Water"],
  glaciar: ["Glaciar", "Glacier"], "area salina": ["Área salina", "Saline area"],
  "cultivo transitorio": ["Cultivo transitorio", "Temporary crops"],
  "afloramiento rocoso": ["Afloramiento rocoso", "Rock outcrop"],
  "banco arena": ["Banco de arena", "Sandbank"], "agua maritima": ["Agua marítima", "Marine waters"],
  "areas humedas costeras": ["Áreas húmedas costeras", "Coastal wetlands"],
  gramadal: ["Gramadal", "Gramadal grassland"], "bosque puyas": ["Bosque de puyas", "Puya stands"],
  pajonal: ["Pajonal", "Tussock grassland"], pasto: ["Pasto", "Pasture"],
};
const labelFor = (key, language) => labels[key]?.[language === "es" ? 0 : 1] ?? key;

const project = ([lon, lat]) => [28 + (lon + 82) * 22, 14 - lat * 21];
const outline = peru.outline.map((point, index) => `${index === 0 ? "M" : "L"}${project(point).join(" ")}`).join(" ") + " Z";
const pins = Object.entries(peru.pins).map(([id, coords]) => [id, ...project(coords)]);

export function coverageSummary(data) {
  if (!data) return null;
  const classes = Object.entries(data).map(([key, months]) => ({
    key,
    months,
    mean: months.reduce((sum, value) => sum + value, 0) / months.length,
  })).sort((a, b) => b.mean - a.mean);
  const total = classes.reduce((sum, entry) => sum + entry.mean, 0);
  if (total <= 0) return null;
  const leaders = classes.slice(0, 3).map((entry) => ({ ...entry, share: entry.mean / total }));
  return { classes, total, leaders, rest: Math.max(0, 1 - leaders.reduce((sum, entry) => sum + entry.share, 0)) };
}

function Composition({ summary, language }) {
  const percent = new Intl.NumberFormat(language, { style: "percent", maximumFractionDigits: 1 });
  const pieces = [...summary.leaders.map((entry, i) => [i, entry.share]), [3, summary.rest]];
  const { rects } = pieces.reduce(({ x, rects }, [rank, share]) => ({
    x: x + 100 * share,
    rects: [...rects, <rect key={rank} className={`anp-rank-${rank}`} x={x} width={100 * share} height="8" />],
  }), { x: 0, rects: [] });
  return (
    <div className="anp-composition">
      <svg viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden="true">{rects}</svg>
      <ul>
        {summary.leaders.map(({ key, share }, i) => (
          <li key={key}><i className={`anp-rank-${i}`} aria-hidden="true" />{labelFor(key, language)} <strong>{percent.format(share)}</strong></li>
        ))}
        {summary.rest > 0.0005 && <li><i className="anp-rank-3" aria-hidden="true" />{language === "es" ? "Resto" : "Other"} <strong>{percent.format(summary.rest)}</strong></li>}
      </ul>
    </div>
  );
}

function AreaDetail({ area, summary, scope, language }) {
  const es = language === "es";
  const display = formatter(language, 2);
  const months = Array.from({ length: 12 }, (_, i) => monthName(language, i, "short"));
  return (
    <div className="anp-detail">
      <div className="anp-map-grid">
        <figure className="anp-locator">
          <svg viewBox="0 0 350 420" role="img" aria-label={`${es ? "Ubicación aproximada" : "Approximate location"}: ${area.name}`}>
            <path d={outline} className="anp-outline" />
            {pins.map(([id, x, y]) => <circle key={id} cx={x} cy={y} r={id === area.id ? 8 : 3.4} className={id === area.id ? "is-current" : undefined} />)}
          </svg>
          <figcaption>{es ? "Perú · ubicación aproximada" : "Peru · approximate location"}</figcaption>
        </figure>
        <Figure src={`${figures}/${area.map}`} alt={`${es ? "Mapa anual 2023" : "Annual map 2023"}: ${area.name}`}
          caption={`${area.name} · ${es ? "Moda mensual, 2023" : "Monthly mode, 2023"}`} language={language} />
      </div>
      {summary ? (
        <div className="table-scroll" tabIndex={0} aria-label={es ? "Tabla mensual desplazable" : "Scrollable monthly table"}>
          <table className="anp-monthly">
            <caption>{es ? "Hectáreas por mes · " : "Hectares by month · "}{scope === "inside" ? (es ? "Interior" : "Inside") : (es ? "Interior y amortiguamiento" : "Area and buffer")}</caption>
            <thead><tr><th scope="col">{es ? "Clase" : "Class"}</th>{months.map((month, i) => <th scope="col" key={i}>{month}</th>)}</tr></thead>
            <tbody>{summary.classes.map(({ key, months: series }) => (
              <tr key={key}><th scope="row">{labelFor(key, language)}</th>{series.map((value, i) => <td key={i}>{display.format(value)}</td>)}</tr>
            ))}</tbody>
          </table>
        </div>
      ) : <p className="anp-no-data">{area.id === "SH01"
        ? (es ? "El informe repite los cuadros de Pagaibamba bajo Chacamarca. Muestro la lámina anual, pero no esas cifras." : "The report repeats Pagaibamba's tables under Chacamarca. The annual map is shown without those values.")
        : (es ? "El informe solo trae el cuadro interior para esta área." : "The report only includes an inside-area table for this site.")}</p>}
    </div>
  );
}

const summaries = Object.fromEntries(areas.map((area) => [area.id, {
  inside: coverageSummary(area.inside),
  withBuffer: coverageSummary(area.withBuffer),
}]));

export default function SernanpAtlas({ language }) {
  const es = language === "es";
  const [scope, setScope] = useState("inside");
  const [expanded, setExpanded] = useState(null);
  const count = areas.filter((area) => summaries[area.id][scope]).length;
  return (
    <div className="case-widget anp-atlas" data-case-view="sernanp-atlas">
      <div className="anp-scope">
        <div className="case-switches" role="group" aria-label={es ? "Ámbito de la comparación" : "Comparison extent"}>
          <button type="button" aria-pressed={scope === "inside"} onClick={() => setScope("inside")}><MapPinned size={15} aria-hidden="true" />{es ? "Interior" : "Inside"}</button>
          <button type="button" aria-pressed={scope === "withBuffer"} onClick={() => setScope("withBuffer")}><Layers2 size={15} aria-hidden="true" />{es ? "Con amortiguamiento" : "With buffer"}</button>
        </div>
        <small aria-live="polite">{es ? `${count} de 13 con cifras` : `${count} of 13 with data`}</small>
      </div>
      <div className="anp-ranking">
        <table>
          <thead><tr><th scope="col">{es ? "Área protegida" : "Protected area"}</th><th scope="col">{es ? "Composición mensual media" : "Mean monthly composition"}</th></tr></thead>
          <tbody>{areas.map((area) => {
            const summary = summaries[area.id][scope];
            const open = expanded === area.id;
            const detailId = `anp-detail-${area.id}`;
            return (
              <Fragment key={area.id}>
                <tr data-anp={area.id}>
                  <th scope="row">
                    <button type="button" className="anp-row-toggle" aria-expanded={open} aria-controls={detailId} onClick={() => setExpanded(open ? null : area.id)}>
                      <span><strong>{area.name}</strong><small>{area.id}</small></span><ChevronDown size={15} aria-hidden="true" />
                    </button>
                  </th>
                  <td>{summary ? <Composition summary={summary} language={language} />
                    : <small className="anp-no-data">{area.id === "SH01" ? (es ? "Cuadro duplicado" : "Duplicate table") : (es ? "Sin cuadro con amortiguamiento" : "No table with buffer")}</small>}</td>
                </tr>
                <tr id={detailId} className="anp-detail-row" hidden={!open}>
                  <td colSpan={2}>{open && <AreaDetail area={area} summary={summary} scope={scope} language={language} />}</td>
                </tr>
              </Fragment>
            );
          })}</tbody>
        </table>
      </div>
      <p className="anp-notes">{es
        ? "El color indica el orden de las clases dentro de cada fila, no una clase fija. Abre un área para ver su mapa y las hectáreas de enero a diciembre."
        : "Colour shows the rank within each row, not a fixed class. Open a row for its map and January–December areas in hectares."}</p>
    </div>
  );
}
