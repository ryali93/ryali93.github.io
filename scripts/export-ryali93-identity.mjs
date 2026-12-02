import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import sharp from "sharp";

const output = fileURLToPath(new URL("../brand/ryali93/exports/", import.meta.url));
const variants = {
  color: { primary: "#17625A", accent: "#8A412A" },
  mono: { primary: "#151D1F", accent: "#151D1F" },
  reverse: { primary: "#FFFFFF", accent: "#FFFFFF" },
};
const directions = [
  { id: "editorial", label: "01  Firma editorial", note: "El 93 se lee como índice de hoja." },
  { id: "monogram", label: "02  Monograma RY", note: "El corte entre las letras sugiere una curva de nivel." },
  { id: "geodetic", label: "03  Punto geodésico", note: "Una retícula abierta y un punto que no se pierde." },
];

const letters = [
  [0, "M0 13H5.5L6 17.2C8.5 13 12.1 11.8 16.4 12.6L15.3 18.5C9.9 17.4 6.5 20.5 6.5 25.7V38H0Z"],
  [18, "M0 13H6.9L12.5 31.2L18.6 13H25.3L15.3 40.5C12.6 47.7 8.6 50.3 2.2 49L3 43.5C6.2 44.1 8.3 42.5 10 38.2Z"],
  [46, "M2 16C5 13.7 9 12.4 13.1 12.4C20.2 12.4 23.6 16.2 23.6 23V38H18.2L17.5 35.1C15.1 37.5 12.1 38.6 8.6 38.6C3.4 38.6 0 35.6 0 31.1C0 25.4 5 22.5 17 22.4C16.8 19 15.4 17.7 12 17.7C9.2 17.7 6.5 18.6 4 20.2ZM17.1 27C9.3 27 6.5 28.4 6.5 30.8C6.5 32.5 7.8 33.5 10.1 33.5C12.8 33.5 15.4 32.1 17.1 30.1Z"],
  [76, "M0 1H6.6V38H0Z"],
  [89, "M.6 13H7.1V38H.6ZM3.9 1C6 1 7.7 2.6 7.7 4.7S6 8.5 3.9 8.5S0 6.8 0 4.7S1.7 1 3.9 1Z"],
];
const numbers = [
  [0, "M2.4 32.2C5.3 33.4 7.5 33.7 9.8 33.2C15.9 32.2 17.6 27.8 18 22.5C16 25 13.3 26.1 10 26.1C4 26.1 0 21.7 0 15.4C0 8.9 4.8 4 11.5 4C20.5 4 24.5 11.3 24.5 20.3C24.5 31.2 19.4 38.7 9.2 38.7C6.2 38.7 3.6 38.1 1.1 37ZM17.9 16.4C17.5 12 15.1 9.4 11.8 9.4C8.6 9.4 6.4 11.9 6.4 15.2C6.4 18.8 8.5 21 11.7 21C14.3 21 16.4 19.5 17.9 17.3Z"],
  [28, "M.5 8.8C3.4 5.8 7.5 4 12.2 4C18.8 4 23.1 7.7 23.1 13.1C23.1 16.4 21.2 19 18.3 20.3C22.2 21.6 24.6 24.6 24.6 28.5C24.6 34.5 19.6 38.7 12.3 38.7C7 38.7 2.9 36.7 0 33.6L3.4 29.2C5.8 31.6 8.8 33 12 33C15.6 33 17.8 31.2 17.8 28.3C17.8 25.2 15.3 23.6 11.1 23.6H7.9V18.4H10.8C14.5 18.4 16.5 16.7 16.5 14.2C16.5 11.5 14.6 9.8 11.5 9.8C8.8 9.8 6.1 10.9 3.8 13Z"],
];

function glyphs(shapes) {
  return shapes.map(([x, path]) => `<path transform="translate(${x})" d="${path}"/>`).join("");
}

function mark(id, { primary, accent }) {
  if (id === "editorial") {
    return `<g fill="${primary}" transform="translate(5.7 8)">${glyphs(numbers)}</g><path fill="${accent}" d="M6 51h52v5H6z"/>`;
  }
  if (id === "monogram") {
    return `<path fill="${primary}" d="M5 12h15c10.5 0 16 5.4 16 13.4 0 6.1-3.5 9.8-8.5 11.4l10 15.2H27.4l-9-13.5h-5V52H5zm8.4 7.5V31h6.1c5.3 0 8-1.8 8-5.8 0-3.8-2.8-5.7-8-5.7z"/><path fill="${accent}" d="M34 12h8.7l7.2 13.5L57 12h8L54 34v18h-8.5V34c-2.4 3.2-4.9 5.4-8.5 6.5l-3.9-6c4.2-1.4 6.4-3.3 8-6z" transform="translate(2) scale(.89 1)"/>`;
  }
  return `<path fill="${primary}" d="M11 6h6v9h24v6H17v4h-6zM11 40h6v4h39v6H17v8h-6z"/><circle fill="${accent}" cx="14" cy="32.5" r="5"/>`;
}

function horizontal(id, inks) {
  const offset = id === "editorial" ? 4 : 59;
  const index = id === "editorial";
  return `${index ? "" : `<g transform="translate(2 2) scale(.8)">${mark(id, inks)}</g>`}
  <g fill="${inks.primary}" transform="translate(${offset} 3)">${glyphs(letters)}</g>
  <g fill="${index ? inks.accent : inks.primary}" transform="translate(${offset + 101} ${index ? 2 : 3})${index ? " scale(.77)" : ""}">${glyphs(numbers)}</g>`;
}

const widthOf = (id) => id === "editorial" ? 150 : 218;
const svg = (body, w, h, title) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" fill-rule="evenodd" role="img"><title>${title}</title>${body}</svg>\n`;
function png(source, width, file) {
  const sized = source.replace(/width="(\d+)" height="(\d+)"/, (_, w, h) =>
    `width="${width}" height="${Math.round(width * Number(h) / Number(w))}"`,
  );
  return sharp(Buffer.from(sized)).png().toFile(file);
}

for (const { id, label } of directions) {
  const dir = join(output, id);
  await mkdir(dir, { recursive: true });
  for (const [variant, inks] of Object.entries(variants)) {
    const word = svg(horizontal(id, inks), widthOf(id), 56, "ryali93");
    const square = svg(mark(id, inks), 64, 64, `ryali93 - ${label.slice(4)}`);
    await writeFile(join(dir, `horizontal-${variant}.svg`), word);
    await writeFile(join(dir, `symbol-${variant}.svg`), square);
    await png(word, 960, join(dir, `horizontal-${variant}.png`));
    await png(word, 120, join(dir, `horizontal-${variant}-120.png`));
    for (const size of [16, 32, 64, 512]) {
      await png(square, size, join(dir, `symbol-${variant}-${size}.png`));
    }
  }
}

const label = (x, y, text, { color = "#455253", size = 14, weight = 400 } = {}) =>
  `<text x="${x}" y="${y}" fill="${color}" font-family="Segoe UI, sans-serif" font-size="${size}" font-weight="${weight}">${text}</text>`;
function proofRow(id, variant, y) {
  const dark = variant === "reverse";
  const inks = variants[variant];
  const textColor = dark ? "#CED7D8" : "#455253";
  const panels = `<rect x="44" y="${y}" width="950" height="86" rx="3" fill="${dark ? "#1C2526" : "#F0F3F1"}"/>`;
  const title = label(64, y + 27, { color: "Color", mono: "Monocromo", reverse: "Invertido" }[variant], { color: textColor, size: 13 });
  const word = `<g transform="translate(174 ${y + 13}) scale(${190 / widthOf(id)})">${horizontal(id, inks)}</g>`;
  const testWord = `<g transform="translate(408 ${y + 14}) scale(${120 / widthOf(id)})">${horizontal(id, inks)}</g>`;
  const tests = [[610, 16], [702, 32], [806, 64]].map(([x, size]) =>
    `<g transform="translate(${x - size / 2} ${y + 40 - size / 2}) scale(${size / 64})">${mark(id, inks)}</g>`
  ).join("");
  return panels + title + word + testWord + tests;
}

const proof = [
  `<rect width="1040" height="1142" fill="#FFFFFF"/>`,
  label(44, 57, "ryali93  /  Identidad visual", { size: 33, weight: 600, color: "#151D1F" }),
  label(44, 86, "Roy Yali Samaniego  ·  Tres direcciones y pruebas a tamaño real", { size: 16 }),
  label(174, 122, "Marca horizontal"),
  label(408, 122, "120 px"),
  label(592, 122, "16 px"),
  label(684, 122, "32 px"),
  label(788, 122, "64 px"),
  ...directions.map(({ id, label: heading, note }, index) => {
    const top = 160 + index * 321;
    return label(44, top, heading, { size: 20, weight: 600, color: "#151D1F" }) +
      label(408, top, note) +
      Object.keys(variants).map((variant, i) => proofRow(id, variant, top + 11 + i * 89)).join("");
  }),
  label(44, 1110, "Recomendación: punto geodésico. La retícula asimétrica y el punto se distinguen incluso sin color.", { weight: 600 }),
].join("");

const sheet = svg(proof, 1040, 1142, "ryali93 - comparación de las tres direcciones");
await sharp(Buffer.from(sheet)).png().toFile(join(output, "..", "comparativa.png"));
