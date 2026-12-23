import { createServer } from "node:http";
import { existsSync, readFileSync } from "node:fs";
import { buildSync } from "esbuild";
import { settings, pages, markup } from "./pages.mjs";
const installed = existsSync("node_modules/ckeditor5-plandalf");
const plugin = installed ? await import("ckeditor5-plandalf/server") : null;
function visitor(blocks, file) {
  return plugin.render(markup(blocks[0]), settings, file);
}
const files = new Map();
for (const [key, item] of Object.entries(pages)) {
  const blocks = item ? [item] : [];
  files.set(
    "/" + key,
    "<p>Photography course · $249</p>" +
      (plugin ? visitor(blocks, "pages.mjs /" + key) : ""),
  );
}
files.set(
  "/comment",
  "<p>&lt;button data-plandalf-present=&quot;comment&quot;&gt;</p>",
);
if (installed) {
  files.set(
    "/editor.css",
    readFileSync("node_modules/ckeditor5/dist/ckeditor5.css", "utf8"),
  );
  files.set(
    "/editor",
    '<link rel="stylesheet" href="/editor.css"><style>.ck.ck-list .ck-button .ck-button__label{white-space:normal;overflow:visible}.ck-widget_selected{outline:2px solid teal}.plandalf-block{cursor:pointer;padding:1em}body{max-width:36em;margin:2em auto;padding:1em;font:16px/1.5 system-ui}button{font:inherit;padding:.5em}pre{white-space:pre-wrap;overflow-wrap:anywhere}article{padding:1em;background:#edf6f6;margin:1em 0}small{color:#526264}button{margin:.25em}</style><form id="shop"></form><pre></pre><article></article><script src="/editor.js"></script>',
  );
  files.set(
    "/editor.js",
    buildSync({ entryPoints: ["form.mjs"], bundle: true, write: false })
      .outputFiles[0].text,
  );
}
createServer((req, res) => {
  const js = req.url === "/editor.css" || req.url === "/editor.js";
  res.writeHead(files.has(req.url) ? 200 : 404, {
    "Content-Type":
      req.url === "/editor.css"
        ? "text/css"
        : js
          ? "application/javascript"
          : "text/html;charset=utf-8",
    "Cache-Control": "no-store",
  });
  res.end(
    (js
      ? ""
      : '<!doctype html><html lang="en"><meta name="viewport" content="width=device-width"><h1>Aperture School</h1>') +
      (files.get(req.url) || "Missing"),
  );
}).listen(19053, "127.0.0.1");
