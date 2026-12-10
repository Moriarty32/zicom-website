// Extract supplied visual references without redrawing the equipment or markings.
// Original product and project photos are downloaded from the source website.
import sharp from "sharp";
import { access, mkdir, writeFile } from "node:fs/promises";
await mkdir("public/images", { recursive: true });
const catalog = "Каталог оборудования с обновлённой ссылкой-7.png";
const directions = "Главный экран ZICOM с промышленной техникой-8.png";
const crops = [
  ["hero", catalog, 23, 228, 456, 422],
  ["screw", catalog, 23, 228, 456, 422],
  ["oilfree", catalog, 500, 228, 267, 137],
  ["piston", catalog, 500, 502, 267, 153],
  ["diesel", catalog, 24, 806, 244, 186],
  ["booster", catalog, 286, 806, 227, 186],
  ["dryer", catalog, 532, 806, 235, 186],
  ["receiver", catalog, 24, 1152, 244, 204],
  ["filters", catalog, 286, 1152, 227, 204],
  ["parts", catalog, 532, 1152, 235, 204],
  ["direction-equipment", directions, 20, 1289, 237, 364],
  ["direction-parts", directions, 277, 1289, 238, 364],
  ["direction-service", directions, 535, 1289, 237, 364],
  ["gauge", "Статьи, ответы и контакты ZICOM-6.png", 282, 176, 230, 222],
];
await Promise.all(
  crops.map(async ([name, file, left, top, width, height]) => {
    // Keep the new high-resolution generated assets when rerunning legacy setup.
    try {
      await access(`public/images/${name}.webp`);
      return;
    } catch {}
    await sharp(file)
      .extract({ left, top, width, height })
      .webp({ quality: 88 })
      .toFile(`public/images/${name}.webp`);
  }),
);
const sources = {
  "logo.png": "/img/logo.png",
  "tidy20.webp": "/sysfiles/117_8291.png",
  "tidy50.webp": "/sysfiles/117_8297.png",
  "dpr132.webp": "/sysfiles/117_8260.jpg",
  "case-install.webp": "/sysfiles/43_396.jpg",
  "case-atlas.webp": "/sysfiles/117_401.jpg",
  "case-b40.webp": "/sysfiles/117_405.jpg",
  "brand-dalgakiran.webp": "/sysfiles/284_10.jpg",
  "brand-ultratech.webp": "/sysfiles/284_20.png",
  "brand-berg.webp": "/sysfiles/284_15.jpg",
  "brand-compair.webp": "/sysfiles/284_1.jpg",
  "brand-mark.webp": "/sysfiles/284_8.jpg",
  "brand-ekomak.webp": "/sysfiles/284_14.png",
};
await Promise.all(
  Object.entries(sources).map(async ([name, path]) => {
    const response = await fetch(`https://zicom.ru${path}`);
    if (!response.ok) throw new Error(`Asset ${path}: ${response.status}`);
    const bytes = Buffer.from(await response.arrayBuffer());
    if (name.endsWith(".webp"))
      await sharp(bytes)
        .resize({ width: 1000, withoutEnlargement: true })
        .webp({ quality: 85 })
        .toFile(`public/images/${name}`);
    else await writeFile(`public/images/${name}`, bytes);
  }),
);
console.log(
  `Prepared ${crops.length + Object.keys(sources).length} visual assets`,
);
