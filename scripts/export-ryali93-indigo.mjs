import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = fileURLToPath(new URL("../brand/ryali93-indigo/", import.meta.url));
const palettes = [
  { name: "Imperial + hielo", blue: "#2000D8", night: "#897DFF", accent: "#7DE7FF" },
  { name: "Índigo + azafrán", blue: "#2B00F0", night: "#947AFF", accent: "#FFD24A" },
  { name: "Orcela + rosa", blue: "#3900CB", night: "#A183FF", accent: "#FF65B6" },
  { name: "Ultramar + kiwi", blue: "#170099", night: "#8778FF", accent: "#BDF94A" },
  { name: "Medianoche + mandarina", blue: "#160069", night: "#9C89FF", accent: "#FF9051" },
];

const marks = [
  { id: "sesgo", name: "Sesgo", note: "Inclinada, con el acento en la cola. La más cercana a la anterior.",
    body: '<path fill="B" d="M11 13H21L19.7 17.6C24 13.9 30 12 35 13L38.7 31.8 49.7 13H60L42.8 42.8C38.2 51.2 31 55 21 55L24 46C30.5 46 34 43.2 35.5 39.6L30 22.1C23.3 21.7 19.8 25 17.5 30.6L13.3 41H3Z"/><path fill="A" d="M6.6 46H21L18 55H3Z"/>' },
  { id: "continua", name: "Continua", note: "Una línea redondeada enlaza las iniciales sin bloques ni placa.",
    body: '<path d="M8 41V17M8 29Q12 16 25 17L37 40M55 17L38 45Q33 54 24 54" fill="none" stroke="B" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 54H24" fill="none" stroke="A" stroke-width="7.5" stroke-linecap="round"/>' },
  { id: "modulo", name: "Módulo", note: "Uniones rectas y brazo elevado, con el gesto de una retícula.",
    body: '<path fill="B" d="M5 13H15V18L19 13H29V22H23L15 30V43H5ZM32 21H42V30H47L52 13H62L53 43C50.6 51 45 55 36 55H30V46H36C40.3 46 42.1 43.9 43.4 39H32Z"/><path fill="A" d="M32 8H42V17H32Z"/>' },
  { id: "enlace", name: "Enlace", note: "Un hombro amplio y una y curvada. El color marca la unión.",
    body: '<path fill="B" d="M5 42V11H14V16C18 11.8 23 10.5 30 11L29 20C19 19.1 14.5 23.2 14.5 30.5V42Z"/><path fill="A" d="M30 12H40L44 29.7L52 12H62L47.7 43.2C43.6 51.9 37.3 55 28 55H22V46H28C32.8 46 35.6 43.8 37.5 40Z"/>' },
  { id: "sello", name: "Sello", note: "Las letras se recortan en un cuadrado. Pensado como avatar.",
    body: '<path fill="B" fill-rule="evenodd" d="M5 5H59V59H5ZM13 40H20V31C20 26 22.8 23.5 27.7 23.5L33 39C31.4 42.2 28.5 43 24.5 43V50C33 50.3 38 47.3 41 40.5L51 17H43.2L37.6 31.5L33.5 17C27.8 15.9 23.4 17.6 19.7 20.5V17H13Z"/><path fill="A" d="M44 45H53V53H44Z"/>' },
];

const word = "M5 37V16M5 24Q8 16 17 16M23 16L33 37M43 16L31 43Q28 50 22 48M49 20Q53 15 60 16Q68 16 68 24V37M68 26H58Q48 26 48 32Q48 38 56 38Q63 38 68 32M77 7V37M87 16V37M117 23Q115 28 108 28Q99 28 99 19Q99 10 108 10Q118 10 118 22Q118 37 105 38M126 14Q130 10 137 10Q146 10 146 17Q146 23 137 24Q148 24 148 31Q148 38 138 38Q131 38 126 34";
function mark(item, blue, accent) {
  return item.body.replaceAll('"B"', '"' + blue + '"').replaceAll('"A"', '"' + accent + '"');
}
function horizontal(item, blue, accent) {
  return `<g transform="translate(1 1) scale(.8)">${mark(item, blue, accent)}</g><g transform="translate(59 1)"><path fill="none" stroke="${blue}" stroke-width="5.7" stroke-linecap="round" stroke-linejoin="round" d="${word}"/><circle fill="${blue}" cx="87" cy="8" r="3.2"/></g>`;
}
function svg(body, w, h, title, outW = w, outH = h) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${outW}" height="${outH}" role="img"><title>${title}</title>${body}</svg>`;
}

for (const [i, item] of marks.entries()) {
  const palette = palettes[i];
  const dir = join(root, "exports", item.id);
  await mkdir(dir, { recursive: true });
  const modes = {
    color: [palette.blue, palette.accent], dark: [palette.night, palette.accent],
    mono: ["#100D26", "#100D26"], reverse: ["#FFFFFF", "#FFFFFF"],
  };
  for (const [mode, [blue, accent]] of Object.entries(modes)) {
    for (const [kind, body, w, h, widths] of [
      ["monograma", mark(item, blue, accent), 64, 64, [16, 32, 64, 512]],
      ["firma", horizontal(item, blue, accent), 216, 55, [120, 960]],
    ]) {
      const title = `ryali93 · ${item.name}`;
      await writeFile(join(dir, `${kind}-${mode}.svg`), svg(body, w, h, title) + "\n");
      for (const size of widths) {
        await sharp(Buffer.from(svg(body, w, h, title, size, Math.round(size * h / w)))).png()
          .toFile(join(dir, `${kind}-${mode}-${size}.png`));
      }
    }
  }
}

const css = `
*{box-sizing:border-box}body{margin:0;font:16px/1.45 "Segoe UI",system-ui,sans-serif;background:#f7f7fb;color:#100d26}
main{width:min(1080px,calc(100% - 28px));margin:22px auto}h1{margin:0;font-size:2rem}h2{margin:0;font-size:1.2rem}p{margin:4px 0 0;color:#504b66}header{margin-bottom:12px}
.toolbar{display:flex;gap:8px 20px;flex-wrap:wrap;align-items:center;margin:16px 0}select{min-height:42px;max-width:100%;font:inherit;color:inherit;background:white;border:1px solid #aaa4bd;border-radius:4px;padding:5px 8px}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(310px,100%),1fr));gap:13px}.grid article{border:1px solid #d9d6e5;border-radius:6px;background:white;padding:12px;min-width:0}
.grid p{font-size:.9rem}.demo{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px;margin:10px 0}.tile{display:grid;place-items:center;gap:6px;min-height:119px;border-radius:3px;background:#f0eff8;padding:5px}.tile svg{display:block;max-width:100%;height:auto}.tile.dark{background:#151027;color:#fff}.tests{display:flex;align-items:end;gap:5px}.test{font-size:.7rem;text-align:center}.test svg{margin:0 auto 3px}
.color-key{display:flex;flex-wrap:wrap;gap:5px 10px;color:#504b66;font-size:.88rem}.color-key i{display:inline-block;width:12px;height:12px;margin-right:4px;vertical-align:baseline;border-radius:2px;border:1px solid #100d2630}.asset-links{display:flex;gap:10px;margin-top:6px}.asset-links a{font-size:.87rem;color:#2000d8}
`;
const preview = `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>ryali93 · Estudios de ligadura</title><style>${css}</style>
<main><header><h1>ryali93 · Estudios de ligadura</h1><p>Cinco formas de dibujar las iniciales.</p></header><div class="toolbar"><label for="palette">Paleta</label><select id="palette"><option value="">Original de cada diseño</option>${palettes.map((p, i) => `<option value="${i}">${p.name}</option>`).join("")}<option value="mono">Monocromo</option></select></div>
<div class="grid">${marks.map((item, i) => `<article><h2>0${i + 1} / ${item.name}</h2><p>${item.note}</p><div class="demo" id="${item.id}"></div><div class="color-key" id="${item.id}-colors"></div><div class="asset-links"><a href="exports/${item.id}/monograma-color.svg" download>Monograma SVG</a><a href="exports/${item.id}/firma-color.svg" download>Firma SVG</a></div></article>`).join("")}</div></main>
<script>
const marks = ${JSON.stringify(marks)}, palettes = ${JSON.stringify(palettes)}, word = ${JSON.stringify(word)};
const mark = ${mark.toString()}, horizontal = ${horizontal.toString()}, svg = ${svg.toString()};
const selector = document.getElementById("palette");
function render() {
  const selected = selector.value;
  for (const [i, item] of marks.entries()) {
    const p = selected === "" || selected === "mono" ? palettes[i] : palettes[Number(selected)];
    const inks = selected === "mono" ? [["#100D26","#100D26"],["#FFFFFF","#FFFFFF"]] : [[p.blue,p.accent],[p.night,p.accent]];
    document.getElementById(item.id).innerHTML = inks.map(([blue, accent], side) => '<div class="tile' + (side ? ' dark' : '') + '">' + svg(horizontal(item, blue, accent),216,55,"ryali93",120,31) + '<div class="tests">' + [16,32,64].map(n => '<div class="test">' + svg(mark(item,blue,accent),64,64,item.name,n,n) + n + ' px</div>').join("") + '</div></div>').join("");
    document.getElementById(item.id+"-colors").innerHTML = [...new Set(inks[0])].map(c => '<span><i style="background:'+c+'"></i>'+c+'</span>').join("");
  }
}
selector.addEventListener("change",render);render();
</script></html>`;
await writeFile(join(root, "comparar.html"), preview);

const label = (x, y, content, size = 15, fill = "#4D4861", weight = 400) =>
  `<text x="${x}" y="${y}" font-family="Segoe UI,sans-serif" font-size="${size}" font-weight="${weight}" fill="${fill}">${content}</text>`;
const background = `<rect width="1050" height="831" fill="#FFFFFF"/>`;
const rows = marks.map((item, i) => {
  const top = 125 + i * 135, p = palettes[i];
  return label(35, top + 27, `0${i + 1} / ${item.name}`, 21, "#17112A", 700)
    + label(35, top + 51, p.name)
    + [p.blue,p.accent].map((c, i) => `<rect x="${35 + i * 105}" y="${top+62}" width="15" height="15" rx="2" fill="${c}"/>` + label(57 + i * 105,top + 75,c,13)).join("")
    + [p.blue,p.night].map((blue, side) => {
      const x = 273 + side * 376;
      return `<rect x="${x}" y="${top}" width="366" height="111" rx="3" fill="${side ? "#151027" : "#F0EFF8"}"/><g transform="translate(${x + 11} ${top + 15}) scale(.94)">${horizontal(item, blue,p.accent)}</g><g transform="translate(${x + 20} ${top + 72}) scale(${120/216})">${horizontal(item,blue,p.accent)}</g>`
        + [16,32,64].map((size,j) => `<g transform="translate(${x+[225,269,322][j]-size/2} ${top+56-size/2}) scale(${size/64})">${mark(item,blue,p.accent)}</g>`
        + label(x+[225,269,322][j]-8,top+100,`${size}`,11,side ? "#D9D2EE" : "#504B66")).join("");
    }).join("");
}).join("");
const sheet = svg(background + label(35, 49, "ryali93 · Estudios de ligadura",32,"#17112A",700)
  + label(35, 76, "Cinco monogramas, cinco paletas") + label(273,106,"Fondo claro") + label(649,106,"Fondo oscuro") + rows,1050,831,"ryali93 · Cinco ligaduras");
await sharp(Buffer.from(sheet)).png().toFile(join(root, "comparativa.png"));
