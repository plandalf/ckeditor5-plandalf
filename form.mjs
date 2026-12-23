import { ClassicEditor, Essentials, Paragraph } from "ckeditor5";
import { Plandalf } from "ckeditor5-plandalf";
import { render } from "ckeditor5-plandalf/server";
import { shopForm } from "ckeditor5-plandalf/settings";
import { pages, settings, markup } from "./pages.mjs";
ClassicEditor.create({
  attachTo: document.querySelector("article"),
  licenseKey: "GPL",
  plugins: [Essentials, Paragraph, Plandalf],
  toolbar: ["plandalf", "undo", "redo"],
  initialData: markup(pages.buy),
}).then((editor) => {
  shopForm(settings, (opts) => render(editor.getData(), opts));
});
