import sharp from "sharp";
import { mkdir, readFile } from "node:fs/promises";

const sourceDirectory = "assets/generated-images";
const assets = JSON.parse(
  await readFile(`${sourceDirectory}/prompts.json`, "utf8"),
);
const aliases = {
  "direction-equipment": "hero",
  "direction-parts": "parts",
  "direction-service": "service",
};
const originals = assets.images.map(({ name }) => name);
const destinations = [
  ...originals.filter((name) => name !== "service"),
  ...Object.keys(aliases),
];

await mkdir("public/images", { recursive: true });
for (const name of destinations) {
  const source = `${sourceDirectory}/${aliases[name] || name}.png`;
  for (const width of [640, 960, 1536]) {
    await sharp(source)
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: width === 1536 ? 91 : 87, effort: 5 })
      .toFile(`public/images/${name}${width === 1536 ? "" : `-${width}`}.webp`);
  }
  const metadata = await sharp(source).metadata();
  console.log(
    `${name}: ${metadata.width} × ${metadata.height}, responsive WebP 640 / 960 / 1536`,
  );
}
