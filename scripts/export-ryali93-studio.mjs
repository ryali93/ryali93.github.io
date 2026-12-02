import { spawnSync } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = fileURLToPath(new URL("../brand/ryali93-studio/", import.meta.url));
const outlined = spawnSync("python", [fileURLToPath(new URL("outline-ryali93-signatures.py", import.meta.url))], { encoding: "utf8" });
if (outlined.error || outlined.status !== 0) throw new Error(outlined.stderr || outlined.error);
const fonts = JSON.parse(outlined.stdout).map((font, i) => ({
  ...font,
  name: ["Compacta", "Editorial", "Itálica", "Humanista", "Monoespaciada", "Humanista de corte"][i],
}));

const angled = "M12 13H22L20.7 17.9C24.7 14.1 29.6 12.2 35 13.2L39.3 32L49.8 13H60L43.7 43C39.1 51.5 31.7 55.5 22 55.4L24.1 46.7Q32.8 46.2 35.6 40L29.4 22.2Q21.7 23 18 32L13.7 42H3Z";
const marks = [
  { id: "sello-sesgado", name: "Sello sesgado", note: "El gesto de Sesgo recortado dentro de un cuadrado.", form: "seal",
    edge: "M4 4H60V60H4Z", shape: angled, transform: "translate(8 6) scale(.78)", extra: "M46 47H54V54H46Z" },
  { id: "folio", name: "Folio", note: "Sello con una esquina recortada y una y más caligráfica.", form: "seal",
    edge: "M4 4H60V46L46 60H4Z", shape: "M11 13H20V18Q24 12 33 13L38 32L48 13H58L45 42C40 52 32 56 22 55L24 46Q34 46 36 40L29 22Q22 22 20 30L17 42H7Z", transform: "translate(5 7) scale(.80)", extra: "M48 45H54L48 51Z" },
  { id: "sesgo-libre", name: "Sesgo libre", note: "Inclinada y sin marco. El color entra solo por la cola.", form: "free",
    shape: angled, extra: "M6 46.7H20L17.7 55.4H3Z" },
  { id: "cinta", name: "Cinta", note: "Dos letras enlazadas por un trazo redondeado.", form: "stroke",
    shape: "M10 41V19M10 29Q17 17 28 19L37.5 39M53 18L38 44Q32 53 23 53", end: "M12 53H23" },
  { id: "nodo", name: "Nodo", note: "Rasgos rectos y un acento cuadrado de cartografía ráster.", form: "free",
    shape: "M6 16H15V21L21 16H31V25H24L15 33V45H6ZM34 24H43V33H47L53 16H62L53.5 43Q50 55 39 55H32V46H38Q43 46 44.3 42H34Z", extra: "M34 11H43V20H34Z" },
  { id: "interlinea", name: "Interlínea", note: "Un marco abierto y una diagonal que no toca el borde.", form: "framed",
    edge: "M3 7H48V12H8V56H54V20H59V61H3Z", shape: angled, transform: "translate(12 13) scale(.61)", extra: "M51 7H59V15H51Z" },
];

const palettes = [
  { name: "Índigo + hielo", base: "#2111D8", accent: "#78E7FF" },
  { name: "Imperial + jade frío", base: "#2615E8", accent: "#68E8C0" },
  { name: "Ultramar + plata", base: "#18128F", accent: "#BFCBDF" },
  { name: "Índigo solo", base: "#2111D8", accent: "" },
];
const modes = ["claro", "oscuro", "tinta", "blanco"];
const defaultPair = [0, 2, 1, 1, 0, 3];

function inks(palette, mode) {
  const dark = mode === "oscuro" || mode === "blanco";
  const mono = mode === "tinta" || mode === "blanco";
  const text = dark ? "#F7F9FF" : mono ? "#111527" : palette.base;
  return {
    text,
    badge: mono ? text : palette.base,
    cut: mode === "oscuro" ? "#F7F9FF" : "",
    accent: mono ? "" : palette.accent,
  };
}

function symbol(item, tint) {
  const path = (d, color) => `<path fill="${color}" d="${d}"/>`;
  const shape = path(item.shape, tint.text);
  const accent = tint.accent && item.extra ? path(item.extra, tint.accent) : "";
  if (item.form === "seal") {
    if (tint.cut) return path(item.edge, tint.badge) + `<g transform="${item.transform}">${path(item.shape, tint.cut)}</g>`;
    const knockout = `<g transform="${item.transform}"><path d="${item.shape}" fill="#000"/></g>`;
    const base = `<mask id="ry-cut" maskUnits="userSpaceOnUse" x="0" y="0" width="64" height="64">${path(item.edge, "#fff")}${knockout}</mask><path d="${item.edge}" fill="${tint.badge}" mask="url(#ry-cut)"/>`;
    return base + accent;
  }
  if (item.form === "stroke") {
    return `<g fill="none" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="${item.shape}" stroke="${tint.text}"/><path d="${item.end}" stroke="${tint.accent || tint.text}"/></g>`;
  }
  if (item.form === "framed") return path(item.edge, tint.text) + `<g transform="${item.transform}">${shape}</g>` + accent;
  return shape + (accent || path(item.extra, tint.text));
}

function lockup(item, font, tint) {
  const digits = font.accent && tint.accent && tint.cut && item.form !== "seal" ? tint.accent : tint.text;
  return `<g transform="translate(2 1) scale(.78)">${symbol(item, tint)}</g><g transform="translate(59 3)"><path fill="${tint.text}" d="${font.main}"/><path fill="${digits}" d="${font.index}"/></g>`;
}
function svg(body, w, h, label, outWidth = w, outHeight = h) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${outWidth}" height="${outHeight}" role="img"><title>${label}</title>${body}</svg>`;
}

for (const [i, item] of marks.entries()) {
  const target = join(root, "exports", item.id);
  const font = fonts[i], width = Math.ceil(64 + font.width);
  await mkdir(target, { recursive: true });
  for (const mode of modes) {
    const tint = inks(palettes[defaultPair[i]], mode);
    for (const [type, body, w, h, sizes] of [
      ["monograma", symbol(item, tint), 64, 64, [16, 32, 64, 512]],
      ["firma", lockup(item, font, tint), width, 54, [120, 960]],
    ]) {
      const stem = join(target, `${type}-${mode}`);
      const name = `ryali93 · ${item.name}`;
      await writeFile(`${stem}.svg`, svg(body, w, h, name) + "\n");
      for (const size of sizes) await sharp(Buffer.from(svg(body, w, h, name, size, Math.round(size * h / w)))).png().toFile(`${stem}-${size}.png`);
    }
  }
}

const html = `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>ryali93 · Sello y firma</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#f7f8fc;color:#111527;font:16px/1.45 "Segoe UI",system-ui,sans-serif}main{width:min(1100px,calc(100% - 28px));margin:24px auto}h1{margin:0;font-size:2rem}h2{margin:0;font-size:1.15rem}p{margin:4px 0;color:#4d556a;font-size:.93rem}
.tools{display:flex;gap:8px 16px;flex-wrap:wrap;margin:18px 0}label{font-size:.86rem}select{display:block;min-height:40px;max-width:100%;font:inherit;color:inherit;background:white;border:1px solid #a6afc2;border-radius:4px;padding:4px 8px}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(330px,100%),1fr));gap:12px}article{min-width:0;background:#fff;border:1px solid #dce0ed;border-radius:6px;padding:12px}
.tile{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:8px;background:#edf0f8;border-radius:3px;padding:9px;color:#566078;margin-top:6px}.tile.dark{background:#0c1222;color:#cfdaed}.tile svg{display:block;max-width:100%;height:auto}.sizes{display:flex;align-items:end;gap:4px}.size{font-size:.68rem;text-align:center}.size svg{margin:0 auto 2px}
.links{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}.links a{font-size:.84rem;color:#2111d8}
</style><main><h1>ryali93 · Sello y firma</h1><p>Seis monogramas. Seis tratamientos tipográficos.</p><div class="tools">
<label>Tipografía<select id="type"><option value="">Original de cada propuesta</option>${fonts.map((f,i) => `<option value="${i}">${f.name}</option>`).join("")}</select></label>
<label>Paleta<select id="palette"><option value="">Original de cada propuesta</option>${palettes.map((p,i) => `<option value="${i}">${p.name}</option>`).join("")}</select></label>
<label>Fondo<select id="view"><option value="">Ambos</option><option value="claro">Claro</option><option value="oscuro">Oscuro</option></select></label>
</div><div class="grid">${marks.map((item, i) => `<article aria-labelledby="${item.id}-title"><h2 id="${item.id}-title">0${i+1} / ${item.name}</h2><p>${item.note}</p><p id="${item.id}-meta"></p><div id="${item.id}"></div><div class="links" id="${item.id}-links"></div></article>`).join("")}</div></main>
<script>
const marks = ${JSON.stringify(marks)}, fonts = ${JSON.stringify(fonts)}, palettes = ${JSON.stringify(palettes)}, pairs = ${JSON.stringify(defaultPair)};
const inks = ${inks.toString()}, symbol = ${symbol.toString()}, lockup = ${lockup.toString()}, svg = ${svg.toString()};
const type = document.getElementById("type"), palette = document.getElementById("palette"), view = document.getElementById("view");
const href = (source) => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(source);
function render() {
  const views = view.value ? [view.value] : ["claro","oscuro"];
  marks.forEach((item,i) => {
    const font=fonts[type.value===""?i:Number(type.value)], p=palettes[palette.value===""?pairs[i]:Number(palette.value)], w=Math.ceil(64+font.width);
    document.getElementById(item.id+"-meta").textContent = font.name+" · "+p.name+" · "+p.base;
    document.getElementById(item.id).innerHTML = views.map(mode => {
      const tint=inks(p,mode), sig=lockup(item,font,tint).replaceAll("ry-cut","ry-cut-"+item.id+"-"+mode+"-word");
      return '<div class="tile '+(mode==="oscuro"?'dark':'')+'">'+svg(sig,w,54,"ryali93",120,Math.round(120*54/w))+'<div class="sizes">'+[16,32,64].map(n => '<div class="size">'+svg(symbol(item,tint).replaceAll("ry-cut","ry-cut-"+item.id+"-"+mode+"-"+n),64,64,item.name,n,n)+n+' px</div>').join("")+'</div></div>';
    }).join("");
    document.getElementById(item.id+"-links").innerHTML = views.map(mode => {
      const tint=inks(p,mode), base="ryali93-"+item.id+"-"+mode;
      return [["Firma",svg(lockup(item,font,tint),w,54,"ryali93")],["ry",svg(symbol(item,tint),64,64,item.name)]].map(([kind,source]) => '<a href="'+href(source)+'" download="'+base+'-'+kind+'.svg">'+kind+' SVG · '+mode+'</a>').join("");
    }).join("");
  });
}
[type,palette,view].forEach(input=>input.addEventListener("change",render));render();
</script></html>`;
await writeFile(join(root, "comparar.html"), html);

const label = (x, y, str, size, color = "#43516A", weight = 400) =>
  `<text x="${x}" y="${y}" fill="${color}" font-family="Segoe UI,sans-serif" font-size="${size}" font-weight="${weight}">${str}</text>`;
const rows = marks.map((item,i) => {
  const top=114+i*118, palette=palettes[defaultPair[i]], font=fonts[i], width=Math.ceil(64+font.width);
  return label(32,top+25,`0${i+1} / ${item.name}`,19,"#111527",600)+label(32,top+49,font.name,14)
    +label(32,top+72,palette.name,14)
    +["claro","oscuro"].map((mode,side) => {
      const x=245+side*388, dark=side===1, tint=inks(palette,mode);
      const lock=(tx,ty,s,key) => `<g transform="translate(${tx} ${ty}) scale(${s})">${lockup(item,font,tint).replaceAll("ry-cut",`proof-${i}-${side}-${key}`)}</g>`;
      return `<rect x="${x}" y="${top}" width="376" height="105" rx="4" fill="${dark?"#0c1222":"#edf0f8"}"/>`
        +lock(x+10,top+13,Math.min(1,196/width),"large")+lock(x+10,top+70,120/width,"small")
        +[16,32,64].map((n,j) => {
          const center=[227,266,325][j];
          return `<g transform="translate(${x+center-n/2} ${top+54-n/2}) scale(${n/64})">${symbol(item,tint).replaceAll("ry-cut",`proof-${i}-${side}-${n}`)}</g>`
            +label(x+center-7,top+96,String(n),11,dark?"#cfdaed":"#566078");
        }).join("");
    }).join("");
}).join("");
const sheet=svg('<rect width="1040" height="836" fill="#fff"/>'
  +label(32,49,"ryali93 · Sello y firma",32,"#111527",700)
  +label(32,76,"Seis monogramas y seis firmas · 120 px / 16, 32 y 64 px",15)
  +label(245,104,"Claro",14)+label(633,104,"Oscuro",14)+rows,1040,836,"Comparativa de Sello y firma");
await sharp(Buffer.from(sheet)).png().toFile(join(root,"comparativa.png"));
