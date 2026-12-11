import sharp from "sharp";
for (const name of ["equipment", "parts", "service"]) {
  const source = `assets/generated-images/hero-slider/${name}`;
  for (const width of [640, 1280, 1817]) {
    await sharp(`${source}.png`)
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: 87, effort: 6 })
      .toFile(`public/images/hero-${name}-${width}.webp`);
  }
  for (const width of [480, 900]) {
    await sharp(`${source}-mobile.png`)
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: 86, effort: 6 })
      .toFile(`public/images/hero-${name}-mobile-${width}.webp`);
  }
}
