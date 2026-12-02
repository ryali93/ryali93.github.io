import { spawnSync } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const typing = process.argv.includes("--contorno-v2");
const root = fileURLToPath(new URL(typing ? "../brand/ryali93-contorno/" : "../brand/ryali93-finals/", import.meta.url));
const fontScript = fileURLToPath(new URL("outline-ryali93-signatures.py", import.meta.url));
const result = spawnSync("python", [fontScript], { encoding: "utf8" });
if (result.error || result.status !== 0) throw new Error(result.stderr || result.error?.message);
const fonts = JSON.parse(result.stdout);

const light = { ink: "#18128F", detail: "#BFCBDF" };
const dark = { ink: "#F7F9FF", detail: "#F7F9FF" };
const ry = "M12 13H22L20.7 17.9C24.7 14.1 29.6 12.2 35 13.2L39.3 32L49.8 13H60L43.7 43C39.1 51.5 31.7 55.5 22 55.4L24.1 46.7Q32.8 46.2 35.6 40L29.4 22.2Q21.7 23 18 32L13.7 42H3Z";
const tail = "M6 46.7H20L17.7 55.4H3Z";
const concepts = [
  {
    id: "contorno",
    name: "Contorno",
    note: "El marco abierto de Interlínea, con el ry inclinado y más espacio alrededor.",
    font: 0,
    frame: ["M60 21V60H4V5H46"],
    markTransform: "translate(8 7) scale(.78)",
    detail: "M52 5H60V12H52Z",
  },
  {
    id: "esquinas",
    name: "Esquinas",
    note: "Dos esquinas enfrentadas y un ry más grande. La opción más legible en pequeño.",
    font: 5,
    frame: ["M4 23V5H23", "M60 40V60H41"],
    markTransform: "translate(6 5) scale(.86)",
  },
  {
    id: "margen",
    name: "Margen",
    note: "Un marco en L y una firma con serifa. La alternativa editorial.",
    font: 1,
    frame: ["M54 60H4V7"],
    markTransform: "translate(8 3) scale(.83)",
    detail: "M54 5H60V11H54Z",
  },
];
const finalists = typing ? [{ ...concepts[0], note: "Marco abierto, ry inclinado y la firma escrita letra a letra." }] : concepts;
const title = typing ? "ryali93 · Contorno" : "ryali93 · Finalistas";
const keystrokes = [480, 625, 790, 920, 1030, 1185, 1330];
const caretStart = 415;
const caretDuration = 1140;
const caretPositions = fonts[concepts[0].font].letters.map(({ end }, i) =>
  `${((keystrokes[i] - caretStart) / caretDuration * 100).toFixed(3)}% { opacity: .82; transform: translateX(${end + 1}px); }`);

const css = `
.ry-logo { color: ${light.ink}; }
.ry-logo .ry-detail { fill: ${light.detail}; }
.ry-logo[data-look="oscuro"] { color: ${dark.ink}; }
.ry-logo[data-look="oscuro"] .ry-detail { fill: ${dark.detail}; }
.ry-logo[data-look="oscuro"] .ry-corner { display: none; }
@media (prefers-color-scheme: dark) {
  .ry-logo[data-look="auto"] { color: ${dark.ink}; }
  .ry-logo[data-look="auto"] .ry-detail { fill: ${dark.detail}; }
  .ry-logo[data-look="auto"] .ry-corner { display: none; }
}
@media (prefers-reduced-motion: no-preference) {
  .ry-logo .ry-frame { stroke-dasharray: 1; animation: ry-trace ${typing ? 820 : 500}ms cubic-bezier(.22,.67,.32,1) both; }
  .ry-logo .ry-mark { animation: ry-enter ${typing ? "540ms ease-out 145ms" : "320ms ease-out 100ms"} both; }
  ${typing ? `
    .ry-logo .ry-tail-motion { animation: ry-tail-slide 380ms cubic-bezier(.2,.7,.32,1) 365ms both; }
    .ry-logo .ry-corner { transform-box: fill-box; transform-origin: center; animation: ry-corner-set 330ms cubic-bezier(.22,.71,.32,1) 650ms both; }
    .ry-logo .ry-key { animation: ry-key 72ms ease-out var(--ry-delay) both; }
    .ry-logo .ry-caret { animation: ry-caret ${caretDuration}ms steps(1,end) ${caretStart}ms forwards; }
    @keyframes ry-key { from { opacity: 0; } to { opacity: 1; } }
    @keyframes ry-tail-slide { from { opacity: 0; transform: translate(-5px, 1px); } to { opacity: 1; transform: translate(0, 0); } }
    @keyframes ry-corner-set { from { opacity: 0; transform: translate(2px, -2px) scale(.62); } to { opacity: 1; transform: translate(0, 0) scale(1); } }
    @keyframes ry-caret {
      0% { opacity: .82; transform: translateX(1px); }
      ${caretPositions.join("\n")}
      100% { opacity: 0; transform: translateX(${fonts[concepts[0].font].width}px); }
    }
  ` : ".ry-logo .ry-word { animation: ry-enter 340ms ease-out 130ms both; }"}
  @keyframes ry-trace { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
  @keyframes ry-enter { from { opacity: 0; transform: translateY(2px); } to { opacity: 1; transform: translateY(0); } }
}`;

function path(d, fill, classes = "") {
  return `<path class="${classes}" fill="${fill}" d="${d}"/>`;
}

function artwork(item, type, inks, animated) {
  const separateDetails = typing && animated;
  const tailArt = path(tail, inks.detail, "ry-detail");
  const corner = item.detail && (animated || inks !== dark) ? path(item.detail, inks.detail, "ry-detail ry-corner") : "";
  const icon = item.frame.map((d) => `<path class="ry-frame" d="${d}" pathLength="1" stroke="${inks.ink}" stroke-width="4.5" stroke-linecap="square" stroke-linejoin="miter" fill="none"/>`).join("")
    + `<g class="ry-mark"><g transform="${item.markTransform}">${path(ry, inks.ink)}${separateDetails ? "" : tailArt}</g>${separateDetails ? "" : corner}</g>`
    + (separateDetails ? `<g transform="${item.markTransform}"><g class="ry-tail-motion">${tailArt}</g></g>${corner}` : "");
  if (type === "monograma") return icon;
  const font = fonts[item.font];
  const word = typing && animated
    ? font.letters.map(({ path: glyph }, i) =>
      `<path class="ry-key" fill="${inks.ink}" d="${glyph}" style="--ry-delay:${keystrokes[i]}ms"/>`).join("")
      + `<path class="ry-caret" d="M0 6V42" fill="none" stroke="${inks.ink}" stroke-width="1.4" opacity="0" aria-hidden="true"/>`
    : path(font.main, inks.ink) + path(font.index, inks.ink);
  return `<g transform="translate(1 1) scale(.79)">${icon}</g><g class="ry-word"><g transform="translate(61 4)">${word}</g></g>`;
}

if (typing) {
  const favicon = make(finalists[0], "monograma", "claro").replace("<title>", `<style>@media (prefers-color-scheme:dark){.ry-frame{stroke:${dark.ink}}path[fill="${light.ink}"],.ry-detail{fill:${dark.ink}}.ry-corner{display:none}}</style><title>`);
  await writeFile(fileURLToPath(new URL("../public/assets/ryali93-contorno-favicon.svg", import.meta.url)), favicon + "\n");
  await sharp(Buffer.from(make(finalists[0], "monograma", "claro", false, 32))).png()
    .toFile(fileURLToPath(new URL("../public/assets/ryali93-contorno-favicon.png", import.meta.url)));
}

function svg(content, w, h, title, size = w, height = h, look = "") {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${size}" height="${height}" role="img"${look ? ` class="ry-logo" data-look="${look}"` : ""}><title>${title}</title>${content}</svg>`;
}

function make(item, type, mode, animated = false, size) {
  const w = type === "monograma" ? 64 : Math.ceil(66 + fonts[item.font].width);
  const h = type === "monograma" ? 64 : 54;
  const inks = animated ? { ink: "currentColor", detail: light.detail } : mode === "oscuro" ? dark : light;
  const content = (animated ? `<style>${css}</style>` : "") + artwork(item, type, inks, animated);
  return svg(content, w, h, `ryali93 · ${item.name}`, size ?? w, size ? Math.round(size * h / w) : h, animated ? mode : "");
}

for (const item of finalists) {
  const dir = join(root, "exports", item.id);
  await mkdir(dir, { recursive: true });
  for (const type of ["monograma", "firma"]) {
    for (const look of ["auto", "claro", "oscuro"]) {
      await writeFile(join(dir, `${type}-animado-${look}.svg`), make(item, type, look, true) + "\n");
    }
    for (const look of ["claro", "oscuro"]) {
      const stem = join(dir, `${type}-${look}`);
      await writeFile(stem + ".svg", make(item, type, look) + "\n");
      for (const size of type === "monograma" ? [16, 32, 64, 512] : [120, 960]) {
        await sharp(Buffer.from(make(item, type, look, false, size))).png().toFile(`${stem}-${size}.png`);
      }
    }
  }
}

const preview = `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title}</title>
<style>
*{box-sizing:border-box}body{margin:0;font:16px/1.5 "Segoe UI",system-ui,sans-serif;color:#162039;background:#f6f8fc}main{width:min(1040px,calc(100% - 28px));margin:24px auto}h1,h2{margin:0}h1{font-size:2rem}h2{font-size:1.25rem}p{margin:4px 0;color:#45526b}
.bar{display:flex;flex-wrap:wrap;justify-content:space-between;gap:10px;align-items:center;margin-bottom:16px}
#repeat{font:600 .9rem/1.2 "Segoe UI",sans-serif;border:1px solid #a9b2ca;border-radius:4px;background:white;color:#18128f;min-height:42px;padding:8px 12px;cursor:pointer;display:inline-flex;align-items:center;gap:7px}
.options{display:grid;gap:12px}article{padding:12px;background:white;border:1px solid #dce1ed;border-radius:6px}
.views{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin-top:9px}.view{background:#eef1f7;padding:12px;border-radius:3px;min-height:116px;display:grid;align-content:center;gap:7px}.view[data-look=oscuro]{background:#0c1222;color:#dae1f4}.view svg{display:block;max-width:100%;height:auto}.view small{font-size:.78rem}.links{display:flex;flex-wrap:wrap;gap:4px 12px;margin-top:8px}.links a{color:#18128f;font-size:.88rem}
</style><main><header class="bar"><div><h1>${title}</h1><p>Sesgo libre e Interlínea, en claro y oscuro.</p></div><button id="repeat" type="button"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 1 2.64 6.36M3 12V6m0 6h6"/></svg>Repetir animación</button></header>
<div class="options">${finalists.map((item, i) => `<article><h2>0${i + 1} / ${item.name}</h2><p>${item.note}</p><div class="views">${["claro", "oscuro"].map((look) => `<div class="view" data-look="${look}"><small>${look === "claro" ? "Fondo claro" : "Fondo oscuro"}</small><div class="animation">${make(item, "firma", look, true, 212)}</div></div>`).join("")}</div><div class="links"><a download href="exports/${item.id}/firma-animado-auto.svg">Firma SVG animada</a><a download href="exports/${item.id}/monograma-animado-auto.svg">Monograma SVG animado</a><a download href="exports/${item.id}/monograma-claro.svg">Monograma estático</a></div></article>`).join("")}</div>
<script>document.getElementById("repeat").addEventListener("click", () => document.querySelectorAll(".animation svg").forEach(el => el.replaceWith(el.cloneNode(true))));</script></main></html>`;
await writeFile(join(root, typing ? "contorno.html" : "finalistas.html"), preview);

function label(x, y, text, size, color = "#44536D", weight = 400) {
  return `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" font-weight="${weight}" font-family="Segoe UI,sans-serif">${text}</text>`;
}
const sheetHeight = typing ? 258 : 550;
const proof = `<rect width="990" height="${sheetHeight}" fill="#FFFFFF"/>`
  + label(32, 49, title, 30, "#162039", 700)
  + label(32, 78, "Ultramar y plata · Blanco sobre azul tinta", 15)
  + label(235, 103, "Claro", 14) + label(598, 103, "Oscuro", 14)
  + finalists.map((item, i) => {
    const y = 115 + i * 141;
    return label(32, y + 29, `0${i + 1} / ${item.name}`, 20, "#162039", 600) + [light, dark].map((colors, n) => {
      const x = 235 + n * 363, w = Math.ceil(66 + fonts[item.font].width), bg = n ? "#0C1222" : "#EEF1F7", text = n ? "#D0DCF1" : "#44536D";
      return `<rect x="${x}" y="${y}" width="350" height="124" rx="4" fill="${bg}"/>`
        + `<g transform="translate(${x+12} ${y+15}) scale(.93)">${artwork(item, "firma", colors, false)}</g>`
        + `<g transform="translate(${x+12} ${y+78}) scale(${120/w})">${artwork(item, "firma", colors, false)}</g>`
        + [16,32,64].map((size,j)=> {
          const center=x+[209,249,305][j];
          return `<g transform="translate(${center-size/2} ${y+56-size/2}) scale(${size/64})">${artwork(item, "monograma", colors, false)}</g>`
            + label(center-6, y+103, String(size), 11, text);
        }).join("");
    }).join("");
  }).join("");
await sharp(Buffer.from(svg(proof, 990, sheetHeight, title))).png().toFile(join(root, "comparativa.png"));
