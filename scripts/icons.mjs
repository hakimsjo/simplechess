import sharp from "sharp";
import { writeFileSync } from "node:fs";
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512"><rect width="512" height="512" rx="96" fill="#203d36"/><g fill="#f5f2df" stroke="#f5f2df" stroke-linejoin="round" stroke-width="12"><path d="m185 340 22-99-55 22-17-40 86-106 80 20 57 102-40 101zM167 366h167l20 30H148z"/><path d="m222 120-6-33 42 46"/></g><circle cx="234" cy="183" r="9" fill="#203d36"/></svg>`;
writeFileSync("public/icon.svg", svg);
for (const [name, size] of [
  ["icon-192", 192],
  ["icon-512", 512],
  ["maskable-512", 512],
  ["apple-touch-icon", 180],
])
  await sharp(Buffer.from(svg))
    .resize(size, size)
    .png()
    .toFile(`public/${name}.png`);
