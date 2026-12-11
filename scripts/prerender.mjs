import { createServer } from "vite";
import { renderToString } from "react-dom/server";
import { createElement } from "react";
import { readFile, writeFile } from "node:fs/promises";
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
  console.log("Prerendered homepage; demo noindex retained.");
} finally {
  await server.close();
}
