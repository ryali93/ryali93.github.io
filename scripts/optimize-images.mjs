import sharp from "sharp";
import { readdir, stat, writeFile } from "node:fs/promises";
import { extname, join } from "node:path";

// Baoyu Image Compressor approach: WebP, quality 80, Sharp fallback, keep originals.
// https://github.com/JimLiu/baoyu-skills/tree/main/skills/baoyu-compress-image
const roots = ["public/assets", "public/assets/projects", "public/assets/blog"];
let before = 0;
let after = 0;
for (const root of roots) {
  for (const file of await readdir(root)) {
    if (!/\.(png|jpe?g|gif)$/i.test(file)) continue;
    const input = join(root, file);
    const metadata = await sharp(input, { animated: true }).metadata();
    const buffer = await sharp(input, { animated: true })
      .webp({ quality: 80, effort: 5 })
      .toBuffer();
    const originalSize = (await stat(input)).size;
    if (buffer.length >= originalSize) {
      console.log(`${file}: keeping original (already smaller)`);
      continue;
    }
    const output = input.slice(0, -extname(input).length) + ".webp";
    await writeFile(output, buffer);
    before += originalSize;
    after += buffer.length;
    console.log(
      `${file}: ${originalSize} -> ${buffer.length} bytes${metadata.pages > 1 ? ` (${metadata.pages} frames preserved)` : ""}`,
    );
  }
}
console.log(
  `Total converted: ${before} -> ${after} bytes (${Math.round((1 - after / before) * 100)}% saved). Originals preserved.`,
);
