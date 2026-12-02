import { useId, useState } from "react";

const classes = {
  steady: { ndvi: [0.33, 0.37, 0.36], ndmi: [0.08, 0.11, 0.10], labels: ["Sin cambio suficiente", "Below thresholds"] },
  persistent: { ndvi: [0.32, 0.58, 0.54], ndmi: [0.06, 0.23, 0.20], labels: ["Candidato persistente", "Persistent candidate"] },
  pulse: { ndvi: [0.34, 0.56, 0.39], ndmi: [0.08, 0.21, 0.10], labels: ["Aumento transitorio", "Transient increase"] },
  missing: { ndvi: [0.30, 0.55, null], ndmi: [0.05, 0.18, null], labels: ["Seguimiento sin dato", "No follow-up observation"] },
};
const layout = [
  "........",
  ".PPP....",
  ".PPP..T.",
  "..PP.TT.",
  ".....??.",
  "......?.",
];
const kind = { ".": "steady", P: "persistent", T: "pulse", "?": "missing" };
const cells = layout.flatMap((row, y) => Array.from(row, (symbol, x) => ({ x, y, key: kind[symbol] })));
const sample = {
  persistent: [2, 2, "A"],
  pulse: [6, 2, "B"],
  missing: [5, 4, "C"],
};
const passes = (entry, date) => entry.ndvi[date] !== null && entry.ndmi[date] !== null
  && entry.ndvi[date] - entry.ndvi[0] >= 0.15
  && entry.ndmi[date] - entry.ndmi[0] >= 0.10;

function Grid({ stage, sampleKey, label }) {
  const hatch = useId();
  return (
    <svg viewBox="0 0 121 91" role="img" aria-label={label}>
      <defs>
        <pattern id={hatch} width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="4" height="4" className="gain-base" />
          <path d="M0 0V4" className="gain-hatch" />
        </pattern>
      </defs>
      {cells.map(({ x, y, key }) => {
        const entry = classes[key];
        const active = stage > 0 && passes(entry, 1) && (stage === 1 || passes(entry, 2));
        const missing = stage === 2 && entry.ndvi[2] === null;
        return <rect key={`${x}:${y}`} x={x * 15 + 1} y={y * 15 + 1} width="14" height="14" rx="1"
          className={active ? "gain-candidate" : "gain-base"} style={missing ? { fill: `url(#${hatch})` } : undefined} />;
      })}
      {Object.entries(sample).map(([key, [x, y, letter]]) => <g key={key}>
        {key === sampleKey && <rect x={x * 15 + 1} y={y * 15 + 1} width="14" height="14" rx="1" className="gain-selected" />}
        <text x={x * 15 + 8} y={y * 15 + 11} textAnchor="middle">{letter}</text>
      </g>)}
    </svg>
  );
}

export default function GainDiagnostic({ language }) {
  const es = language === "es";
  const [selected, setSelected] = useState("persistent");
  const entry = classes[selected];
  const number = new Intl.NumberFormat(language, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const display = (value) => value === null ? (es ? "Sin dato" : "No data") : number.format(value);
  const stages = es ? ["Base", "Umbral posterior", "Con seguimiento"] : ["Baseline", "Post-event threshold", "After follow-up"];
  return (
    <div className="gain-diagnostic" data-gain-diagnostic>
      <p className="case-status">{es ? "Ejemplo sintético · no es una predicción de Loreto" : "Synthetic example · not a prediction for Loreto"}</p>
      <div className="gain-panels">
        {stages.map((label, stage) => <figure key={label}>
          <Grid stage={stage} sampleKey={selected} label={label} />
          <figcaption>{label}</figcaption>
        </figure>)}
      </div>
      <div className="gain-legend">
        <span><i className="gain-candidate" />{es ? "Pasa el criterio" : "Passes the rule"}</span>
        <span><i className="gain-base" />{es ? "Fuera de la máscara" : "Outside mask"}</span>
        <span><i className="gain-missing" />{es ? "Sin observación" : "No observation"}</span>
      </div>
      <div className="case-switches" role="group" aria-label={es ? "Píxel de ejemplo" : "Example pixel"}>
        {Object.entries(sample).map(([key, [, , letter]]) => (
          <button type="button" key={key} aria-pressed={key === selected} onClick={() => setSelected(key)}>{letter} · {classes[key].labels[es ? 0 : 1]}</button>
        ))}
      </div>
      <div className="table-scroll gain-values" tabIndex={0} aria-label={es ? "Valores de los índices" : "Index values"}>
        <table>
          <caption>{sample[selected][2]} · {entry.labels[es ? 0 : 1]}</caption>
          <thead><tr><th scope="col">{es ? "Índice" : "Index"}</th><th scope="col">{es ? "Base" : "Baseline"}</th><th scope="col">{es ? "Después" : "After"}</th><th scope="col">{es ? "Seguimiento" : "Follow-up"}</th></tr></thead>
          <tbody>{["NDVI", "NDMI"].map((key) => <tr key={key}><th scope="row">{key}</th>{entry[key.toLowerCase()].map((value, i) => <td key={i}>{display(value)}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </div>
  );
}
