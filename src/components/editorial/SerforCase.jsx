import { useState } from "react";
import { Database, Flame, Layers3, ScanLine, Sprout, Trees } from "lucide-react";
import Figure from "../Figure.jsx";
import GainDiagnostic from "./GainDiagnostic.jsx";
import { figures } from "./shared.js";

const outputs = [
  {
    key: "loss", icon: Trees, label: ["Pérdida", "Forest loss"], figure: "loss", stats: [0.764, 0.789, 0.774, 0.643, 0.38],
    alt: ["Dos teselas: RGB, referencia y predicción de pérdida forestal reciente e histórica", "Two tiles: RGB, reference and prediction of recent and historical forest loss"],
    caption: [
      "Entregable 4, figura 8, filas 1–2. Rojo: pérdida reciente; amarillo: histórica. La predicción delimita manchas más continuas que la referencia en estos ejemplos.",
      "Deliverable 4, Figure 8, rows 1–2. Red: recent loss; yellow: historical loss. The prediction has more continuous patches than the reference in these examples.",
    ],
  },
  {
    key: "burn", icon: Flame, label: ["Incendios", "Burn scars"], figure: "burn", stats: [0.788, 0.790, 0.786, 0.681, 0.34],
    alt: ["Tesela RGB y máscaras de referencia y predicción de cicatrices de incendio", "RGB tile and reference and predicted masks for burn scars"],
    caption: [
      "Entregable 4, figura 8, fila 3. En rojo se muestra la cicatriz. Se ven diferencias de contorno y parches que aparecen solo en una de las dos máscaras.",
      "Deliverable 4, Figure 8, row 3. Red shows the burn scar. Boundaries differ, and some patches only appear in one of the masks.",
    ],
  },
  {
    key: "gain", icon: Sprout, label: ["Ganancia", "Vegetation gain"], figure: "loreto",
    alt: ["Composiciones satelitales en dos momentos para dos ejemplos de recuperación en Loreto", "Satellite composites at two dates for two recovery examples in Loreto"],
    caption: [
      "Entregable 4, figura 4. Compuestos en localidades de Loreto. La lámina no incluye máscara de ganancia ni referencia delineada.",
      "Deliverable 4, Figure 4. Composites from locations in Loreto. The figure does not include a gain mask or delineated reference.",
    ],
  },
];

const workflow = [
  {
    key: "data", icon: Database, label: ["Datos", "Data"], figure: "inputs",
    description: [
      "Sentinel-2 aporta seis bandas ópticas y dos índices; Sentinel-1 aporta VV, VH y RVI. Las etiquetas de pérdida y cicatrices se alinean con el ráster de entrada.",
      "Sentinel-2 supplies six optical bands and two indices; Sentinel-1 adds VV, VH and RVI. Forest-loss and burn-scar labels are aligned with the input raster.",
    ],
    caption: ["Entregable 4, figura 1, recorte de los insumos por sensor.", "Deliverable 4, Figure 1, cropped to show the inputs by sensor."],
  },
  {
    key: "train", icon: Layers3, label: ["Entrenamiento", "Training"], figure: "workflow",
    description: [
      "Earth Engine prepara mosaicos y etiquetas. La U-Net entrena con entradas ópticas y radar apiladas y se selecciona con F1 de validación.",
      "Earth Engine prepares mosaics and labels. U-Net is trained on stacked optical and radar inputs and selected using validation F1.",
    ],
    caption: ["Entregable 4, figura 3. Flujo de generación de datos, entrenamiento y predicción.", "Deliverable 4, Figure 3. Dataset generation, training and prediction."],
  },
  {
    key: "change", icon: ScanLine, label: ["Comparación temporal", "Change over time"], figure: "bi-temporal-a",
    description: [
      "Para examinar cambios entre dos periodos se comparan compuestos pre y post. Es un camino distinto a estimar la fecha de quiebre con KLIEP: una diferencia entre ventanas no indica qué día ocurrió el cambio.",
      "Pre- and post-event composites help examine changes between two periods. This is different from estimating a breakpoint with KLIEP: a difference between two windows does not give an event date.",
    ],
    caption: ["Entregable 4, figura 9. Comparación exploratoria de compuestos y máscaras.", "Deliverable 4, Figure 9. Exploratory comparison of composites and masks."],
  },
];

function Selector({ items, active, onChange, language, label }) {
  const lang = language === "es" ? 0 : 1;
  return <div className="case-switches" role="group" aria-label={label}>
    {items.map(({ key, icon: Icon, label: names }) => <button type="button" key={key} aria-pressed={active === key} onClick={() => onChange(key)}>
      <Icon size={16} aria-hidden="true" /> {names[lang]}
    </button>)}
  </div>;
}

export function SerforWorkflow({ language }) {
  const es = language === "es";
  const [step, setStep] = useState("data");
  const selected = workflow.find((item) => item.key === step);
  const lang = es ? 0 : 1;
  return (
    <div className="case-widget" data-case-view="serfor-workflow">
      <Selector items={workflow} active={step} onChange={setStep} language={language} label={es ? "Etapa del método" : "Workflow step"} />
      <p>{selected.description[lang]}</p>
      <Figure key={step} src={`${figures}/serfor-${selected.figure}.webp`} alt={selected.description[lang]} caption={selected.caption[lang]} language={language} />
    </div>
  );
}

function QualityPlot({ stats, language }) {
  const es = language === "es";
  const labels = [es ? "Precisión" : "Precision", es ? "Exhaustividad" : "Recall", "F1", "mIoU"];
  const format = new Intl.NumberFormat(language, { minimumFractionDigits: 3, maximumFractionDigits: 3 });
  return (
    <svg className="case-chart serfor-quality" viewBox="0 0 480 158" role="img"
      aria-label={labels.map((label, index) => `${label}: ${format.format(stats[index])}`).join(", ")}>
      {labels.map((label, index) => <g key={label}>
        <text x="98" y={29 + index * 35} textAnchor="end">{label}</text>
        <rect className="case-bar-base" x="111" y={15 + index * 35} width="305" height="20" rx="2" />
        <rect className="case-bar" x="111" y={15 + index * 35} width={305 * stats[index]} height="20" rx="2" />
        <text x="428" y={29 + index * 35}>{format.format(stats[index])}</text>
      </g>)}
    </svg>
  );
}

export function SerforResults({ language }) {
  const es = language === "es";
  const lang = es ? 0 : 1;
  const [item, setItem] = useState("loss");
  const selected = outputs.find((output) => output.key === item);
  return (
    <div className="case-widget serfor-results" data-case-view="serfor-results">
      <Selector items={outputs} active={item} onChange={setItem} language={language} label={es ? "Resultado a comparar" : "Result to compare"} />
      <p className="case-status" data-validated={Boolean(selected.stats)} aria-live="polite">
        {selected.stats ? (es ? "Validación del prototipo · tabla 3" : "Prototype validation · Table 3") : (es ? "Piloto de Loreto · sin validación cuantitativa" : "Loreto pilot · no quantitative validation")}
      </p>
      {selected.stats ? (
        <>
          <QualityPlot stats={selected.stats} language={language} />
          <Figure key={item} src={`${figures}/serfor-${selected.figure}.webp`} alt={selected.alt[lang]} caption={selected.caption[lang]} language={language} />
        </>
      ) : (
        <>
          <GainDiagnostic language={language} />
          <details className="case-details">
            <summary>{es ? "Compuestos de Loreto en el informe" : "Loreto composites from the report"}</summary>
            <Figure src={`${figures}/serfor-loreto.webp`} alt={selected.alt[lang]} caption={selected.caption[lang]} language={language} />
          </details>
        </>
      )}
    </div>
  );
}
