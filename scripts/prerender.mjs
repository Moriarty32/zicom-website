import { createServer } from "vite";
import { renderToString } from "react-dom/server";
import { createElement } from "react";
import { readFile, writeFile, mkdir, cp } from "node:fs/promises";
// Render the same React tree once at build time; hydrate it in the browser.
const server = await createServer({
  server: { middlewareMode: true },
  appType: "custom",
});
try {
  const { App } = await server.ssrLoadModule("/src/main.jsx");
  const html = await readFile("dist/index.html", "utf8");
  if (!html.includes("noindex"))
    throw new Error("Demo build must retain noindex");
  await writeFile(
    "dist/index.html",
    html.replace(
      '<div id="root"></div>',
      `<div id="root">${renderToString(createElement(App))}</div>`,
    ),
  );
  await mkdir("dist/review", { recursive: true });
  await cp("docs/audit-2026-12-11/comparison.html", "dist/review/index.html");
  await cp("docs/audit-2026-12-11/evidence", "dist/review/evidence", { recursive: true });
  console.log("Prerendered homepage and exported review gallery; demo noindex retained.");
} finally {
  await server.close();
}
