import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import sharp from "sharp";

const root = fileURLToPath(new URL("../brand/ryali93-electric/", import.meta.url));
const designs = [
  { id: "disco", name: "Disco", color: "Lima", hex: "#DAFFA5", note: "Un haz oblicuo sobre el disco, como un barrido orbital.",
    primary: "M49 12A26 26 0 0 0 13 49L49 12ZM16 53A26 26 0 0 0 58 29L16 53Z",
    accent: "M16 48L51 14Q55 18 57 25L16 48Z" },
  { id: "muestreo", name: "Muestreo", color: "Coral", hex: "#FF9573", note: "Tres celdas avanzan en diagonal sobre una malla invisible.",
    primary: "M5 40h16v16H5zM24 23h16v16H24z",
    accent: "M43 6h16v16H43z" },
  { id: "franja", name: "Franja", color: "Menta", hex: "#67E6D1", note: "Dos pasadas de captura desplazadas, sin representar un satélite.",
    primary: "M5 25L53 8L48 24L0 41Z",
    accent: "M16 41L64 24L59 40L11 57Z" },
  { id: "ligadura", name: "Ligadura ry", color: "Lavanda", hex: "#D4B8FF", note: "Las iniciales comparten trazo, como una firma personal.",
    primary: "M12 13H21L19.5 17Q26 11 34 13L38 31L49 13H60L42.3 44Q35 56 21 55L24 46Q32 46 35 40L29 22Q20 21 17 30L12 41H2Z",
    accent: "M6 46H21L18 55H2Z" },
  { id: "apertura", name: "Apertura", color: "Albaricoque", hex: "#FFCA8C", note: "Dos arcos abiertos encuadran un espacio, como una óptica.",
    primary: "M58 7V18C31 17 11 28 12 47C5 44 3 40 4 33C7 15 28 5 58 7Z",
    accent: "M6 57V46C33 47 53 36 52 17C59 20 61 24 60 31C57 49 36 59 6 57Z" },
  { id: "relieve", name: "Relieve", color: "Acero", hex: "#B0C4D8", note: "Un escalón recortado recuerda el relieve de un mapa ráster.",
    primary: "M6 6H58V58H6ZM13 50H23V43H33V34H43V24H34V31H24V39H13Z",
    accent: "M41 13H51V23H41Z" },
];

const light = "#0040FF";
const dark = "#5686FF";
const wordPaths = "M5 37V16M5 24Q8 16 17 16M23 16L33 37M43 16L31 43Q28 50 22 48M49 20Q53 15 60 16Q68 16 68 24V37M68 26H58Q48 26 48 32Q48 38 56 38Q63 38 68 32M77 7V37M87 16V37M117 23Q115 28 108 28Q99 28 99 19Q99 10 108 10Q118 10 118 22Q118 37 105 38M126 14Q130 10 137 10Q146 10 146 17Q146 23 137 24Q148 24 148 31Q148 38 138 38Q131 38 126 34";

function mark(design, primary, accent) {
  return `<path fill="${primary}" fill-rule="evenodd" d="${design.primary}"/><path fill="${accent}" d="${design.accent}"/>`;
}

function lockup(design, primary, accent) {
  return `<g transform="translate(1 1) scale(.8)">${mark(design, primary, accent)}</g><g transform="translate(59 1)"><path fill="none" stroke="${primary}" stroke-width="5.7" stroke-linecap="round" stroke-linejoin="round" d="${wordPaths}"/><circle fill="${primary}" cx="87" cy="8" r="3.2"/></g>`;
}

function svg(body, w, h, title) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img"><title>${title}</title>${body}</svg>`;
}

function raster(source, width) {
  const resized = source.replace(/width="(\d+)" height="(\d+)"/, (_, w, h) =>
    `width="${width}" height="${Math.round(width * Number(h) / Number(w))}"`);
  return sharp(Buffer.from(resized)).png();
}

for (const design of designs) {
  const dir = join(root, "exports", design.id);
  await mkdir(dir, { recursive: true });
  const inks = {
    color: [light, design.hex],
    dark: [dark, design.hex],
    mono: ["#101827", "#101827"],
    reverse: ["#FFFFFF", "#FFFFFF"],
  };
  for (const [version, [primary, accent]] of Object.entries(inks)) {
    for (const [type, body, dimensions, sizes] of [
      ["symbol", mark(design, primary, accent), [64, 64], [16, 32, 64, 512]],
      ["horizontal", lockup(design, primary, accent), [216, 55], [120, 960]],
    ]) {
      const source = svg(body, ...dimensions, `ryali93 · ${design.name}`);
      const stem = join(dir, `${type}-${version}`);
      await writeFile(`${stem}.svg`, source + "\n");
      for (const size of sizes) await raster(source, size).toFile(`${stem}-${size}.png`);
    }
  }
}

const reference = "https://developers.arcgis.com/javascript/latest/visualization/symbols-color-ramps/esri-color-ramps/";
const cell = (design, index) => `<article data-id="${design.id}">
  <header><h2>${(index + 1).toString().padStart(2, "0")} / ${design.name}</h2><p>${design.note}</p></header>
  <div class="marks" aria-label="Marca horizontal"></div>
  <div class="tests" aria-label="Pruebas a tamaño real"></div>
  <footer><div class="swatches"></div><a href="exports/${design.id}/horizontal-color.svg" download>SVG</a><a href="exports/${design.id}/symbol-color-512.png" download>PNG</a></footer>
</article>`;

const preview = `<!doctype html>
<html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>ryali93 · Azul eléctrico</title>
<style>
  :root{color-scheme:light;--ink:#101827;--muted:#455164;--line:#d8dee9;--blue:#0040ff;font:1rem/1.45 "Segoe UI",system-ui,sans-serif}
  *{box-sizing:border-box}body{margin:0;background:#f6f8fc;color:var(--ink)}main{width:min(1170px,calc(100% - 32px));margin:30px auto}
  .page-head{display:flex;justify-content:space-between;align-items:end;gap:12px;flex-wrap:wrap;border-bottom:1px solid var(--line);padding-bottom:18px}
  h1{font-size:2rem;line-height:1.15;margin:0}h2{font-size:1.15rem;margin:0}p{margin:6px 0 0;color:var(--muted)}
  label{font-size:.9rem;font-weight:600}select{display:block;margin-top:3px;padding:5px 10px;min-height:40px;max-width:100%;border-radius:4px;border:1px solid #8c9ab2;background:#fff;font:inherit;color:var(--ink)}
  .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(340px,100%),1fr));gap:16px;margin:18px 0;}
  article{min-width:0;border:1px solid var(--line);border-radius:6px;background:white;padding:14px;display:flex;flex-direction:column}
  article>header{margin-bottom:12px;min-height:66px}article>header p{font-size:.9rem}svg{display:block;max-width:100%}
  .marks,.tests{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}.sample{background:#f0f3f9;padding:8px 6px;border-radius:3px;display:grid;align-content:center;justify-items:center;min-height:72px}
  .sample.dark{background:#121a2c;color:#f5f7ff}.marks svg{width:139px;height:auto}.tests{margin-top:5px}
  .tests .sample{display:flex;justify-content:center;gap:6px;align-items:end;min-height:86px;padding-inline:3px}
  .size{text-align:center;font-size:.68rem;line-height:1.2}.size span{display:block;margin-top:4px}
  footer{display:flex;align-items:center;flex-wrap:wrap;gap:8px;font-size:.83rem;margin-top:13px}footer a{color:#0034cd}
  .swatches{display:flex;gap:7px;flex-wrap:wrap;margin-right:auto;color:var(--muted)}.swatches span{display:flex;align-items:center;gap:4px}
  .swatches i{width:12px;height:12px;border:1px solid #1113;display:inline-block;border-radius:2px}
  .source{font-size:.9rem}.source a{color:#0034cd}
  @media(max-width:400px){main{width:calc(100% - 22px);margin-top:16px}.grid{gap:10px}article{padding:10px}.marks .sample{min-height:55px}.tests .sample{min-height:75px;gap:3px}.size{font-size:.63rem}}
</style>
<main>
  <header class="page-head"><div><h1>ryali93 · Azul eléctrico</h1><p>Seis propuestas para Roy Yali Samaniego</p></div>
    <label>Acento de la comparativa<select id="palette"><option value="">Original de cada propuesta</option>${designs.map(({ hex, color }) => `<option value="${hex}">${color} · ${hex}</option>`).join("")}<option value="mono">Monocromo</option></select></label>
  </header>
  <div class="grid">${designs.map(cell).join("")}</div>
  <p class="source">Paletas a partir de <a href="${reference}">Esri Color Ramps</a>. Los enlaces SVG y PNG descargan la versión original de cada propuesta.</p>
</main>
<script>
const designs = ${JSON.stringify(designs)};
const wordPaths = ${JSON.stringify(wordPaths)};
const mark = ${mark.toString()};
const lockup = ${lockup.toString()};
const svg = ${svg.toString()};
const palette = document.getElementById("palette");
function render() {
  for (const design of designs) {
    const panel = document.querySelector('[data-id="' + design.id + '"]');
    const hex = palette.value || design.hex;
    const versions = hex === "mono" ? [["#101827","#101827"],["#FFFFFF","#FFFFFF"]] : [["${light}",hex],["${dark}",hex]];
    panel.querySelector(".marks").innerHTML = versions.map(([primary, accent], i) => '<div class="sample ' + (i ? 'dark' : '') + '">' + svg(lockup(design, primary, accent),216,55,"ryali93") + '</div>').join("");
    panel.querySelector(".tests").innerHTML = versions.map(([primary, accent], i) => '<div class="sample ' + (i ? 'dark' : '') + '">' + [16,32,64].map(n => '<div class="size">' + svg('<g transform="scale(' + n / 64 + ')">' + mark(design, primary, accent) + '</g>',n,n,design.name) + '<span>' + n + ' px</span></div>').join("") + '</div>').join("");
    panel.querySelector(".swatches").innerHTML = [...new Set(versions[0])].map(color => '<span><i style="background:' + color + '"></i>' + color + '</span>').join("");
  }
}
palette.addEventListener("change", render);
render();
</script></html>`;
await writeFile(join(root, "comparar.html"), preview);

const label = (x, y, content, size = 15, fill = "#374259", weight = 400) =>
  `<text x="${x}" y="${y}" font-family="Segoe UI,sans-serif" font-size="${size}" font-weight="${weight}" fill="${fill}">${content}</text>`;
const block = designs.map((d, i) => {
  const y = 109 + 137 * i;
  const row = (offset, primary, bg, foreground) => {
    const top = y + offset;
    return `<rect x="295" y="${top}" width="670" height="61" rx="3" fill="${bg}"/><g transform="translate(310 ${top + 5}) scale(.94)">${lockup(d, primary, d.hex)}</g>
    <g transform="translate(555 ${top + 16}) scale(${120 / 216})">${lockup(d, primary, d.hex)}</g>` +
      [16, 32, 64].map((size, i) => `<g transform="translate(${[723, 793, 892][i] - size / 2} ${top + (61 - size) / 2}) scale(${size / 64})">${mark(d, primary, d.hex)}</g>`).join("") +
      label(940, top + 20, foreground, 10, foreground === "O" ? "#abb7d3" : "#566175");
  };
  return label(35, y + 24, `0${i + 1} / ${d.name}`, 19, "#101827", 600) +
    `<rect x="35" y="${y + 37}" width="17" height="17" rx="2" fill="${light}"/><rect x="59" y="${y + 37}" width="17" height="17" rx="2" fill="${d.hex}" stroke="#d3dbe7"/>` +
    label(87, y + 51, `${d.color} · ${d.hex}`, 14) +
    row(0, light, "#edf1f8", "C") + row(64, dark, "#121a2c", "O");
}).join("");
const sheet = svg(`<rect width="1000" height="953" fill="#FFFFFF"/>${label(35, 49, "ryali93 · Azul eléctrico", 31, "#101827", 700)}${label(35, 78, "Seis direcciones · Azul #0040FF en claro y #5686FF en oscuro")}${label(555, 98, "120 px", 12)}${label(706, 98, "16 px", 12)}${label(776, 98, "32 px", 12)}${label(875, 98, "64 px", 12)}${block}`, 1000, 953, "ryali93 · Comparativa de seis direcciones");
await sharp(Buffer.from(sheet)).png().toFile(join(root, "comparativa.png"));
