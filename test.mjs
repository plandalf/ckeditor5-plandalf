import "./dom.mjs";
import "./checks.mjs";
import assert from "node:assert/strict";
import {
  ClassicEditor,
  Essentials,
  Paragraph,
  ClipboardPipeline,
} from "ckeditor5";
import { Plandalf } from "ckeditor5-plandalf";
import { render } from "ckeditor5-plandalf/server";
import { pages, settings, markup } from "./pages.mjs";
const editor = await ClassicEditor.create({
  attachTo: document.querySelector("#editorjs"),
  licenseKey: "GPL",
  plugins: [Essentials, Paragraph, Plandalf],
  toolbar: ["plandalf"],
});
const data = Object.values(pages).map(markup).join("");
editor.setData(data);
assert.equal(document.querySelectorAll(".plandalf-block").length, 3);
const saved = editor.getData();
assert(!saved.includes("data-plandalf-"));
const html = render(saved, settings);
assert.equal(html.split("plandalf-sdk").length, 2);
assert.match(html, /present=/);
assert.match(html, /mount=/);
assert.match(html, /promo=/);
assert.throws(() => render("<custom></custom>"), /custom.*converter/);
assert.throws(
  () => render(markup({ type: "plandalf-buy", options: {} })),
  /page.html.*Checkout link/,
);
editor.setData("");
editor.plugins.get(ClipboardPipeline).fire("inputTransformation", {
  content: editor.data.processor.toView(data),
  method: "paste",
});
assert(!editor.getData().includes("plandalf-"));

for (const command of ["delete", "deleteForward"]) {
  editor.setData("");
  editor.plugins.get("Plandalf").open("buy");
  const link = document.querySelector("[name=link]");
  const form = link.form;
  form.elements.label.value = "Keep this";
  link.value = "bad link";
  form.requestSubmit();
  assert.match(form.textContent, /Invalid Checkout link/);
  assert.equal(form.elements.label.value, "Keep this");
  link.value = "course";
  form.requestSubmit();
  assert.match(render(editor.getData()), /Keep this/);
  editor.plugins.get("Plandalf").open("buy");
  const input = document.querySelector("[name=link]");
  assert.equal(input.value, "course");
  input.value = "updated";
  input.form.requestSubmit();
  assert.match(render(editor.getData()), /present="updated"/);
  editor.execute(command);
  assert(!editor.getData().includes("plandalf-"));
}
assert.throws(
  () => render('<div data-plandalf-mount="unsafe"></div>'),
  /converter/,
);
assert(
  !render('<p>&lt;hr title="plandalf-buy:abc"&gt;</p>').includes(
    "plandalf-sdk",
  ),
);
assert.match(render("", { loadOnEveryPage: true }), /plandalf-sdk/);
editor.setData('<hr title="plandalf-buy:%">');
assert.throws(() => render(editor.getData()), /page.html.*Invalid Plandalf/);
await editor.destroy();
console.log("CKEditor passed");
