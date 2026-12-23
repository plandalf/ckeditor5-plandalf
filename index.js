import {
  Plugin,
  Widget,
  toWidget,
  Dialog,
  View,
  ClipboardPipeline,
  createDropdown,
  addListToDropdown,
  Collection,
  UIModel,
} from "ckeditor5";
import {
  fields,
  defaults,
  read,
  control,
  descriptions,
  encode,
  decode,
} from "./shared.js";
const types = Object.keys(fields);
// Keep a damaged marker editable. Publishing still validates the original payload.
function draft(node) {
  try {
    return decode(node.getAttribute("payload"));
  } catch {
    return { link: "", timer: "" };
  }
}
function protectedContent(view) {
  if (
    view.name === "hr" &&
    /^plandalf-/i.test(view.getAttribute("title")?.trim())
  )
    return true;
  if (
    view.getAttributes &&
    Array.from(view.getAttributes()).some(([key]) =>
      key.startsWith("data-plandalf-"),
    )
  )
    return true;
  return (
    view.getChildren && Array.from(view.getChildren()).some(protectedContent)
  );
}
export class Plandalf extends Plugin {
  static get requires() {
    return [Widget, Dialog, ClipboardPipeline];
  }
  static get pluginName() {
    return "Plandalf";
  }
  init() {
    const editor = this.editor;
    const { model, conversion } = editor;
    this.listenTo(
      editor.plugins.get(ClipboardPipeline),
      "inputTransformation",
      (event, data) => {
        if (protectedContent(data.content)) event.stop();
      },
      { priority: "highest" },
    );
    for (const kind of types) {
      const name = "plandalf-" + kind;
      model.schema.register(name, {
        inheritAllFrom: "$blockObject",
        allowAttributes: ["payload"],
      });
      conversion.for("upcast").elementToElement({
        view: {
          name: "hr",
          attributes: { title: new RegExp("^" + name + ":") },
        },
        model: (view, { writer }) =>
          writer.createElement(name, { payload: view.getAttribute("title") }),
        converterPriority: "high",
      });
      conversion.for("dataDowncast").elementToElement({
        model: { name, attributes: ["payload"] },
        view: (node, { writer }) =>
          writer.createEmptyElement("hr", {
            title: node.getAttribute("payload"),
          }),
      });
      conversion.for("editingDowncast").elementToElement({
        model: { name, attributes: ["payload"] },
        view: (node, { writer }) => {
          const data = draft(node);
          const label = descriptions[kind][0];
          const el = writer.createContainerElement(
            "div",
            { class: "plandalf-block" },
            [
              writer.createText(
                label + " · " + (data.link || data.timer || ""),
              ),
            ],
          );
          return toWidget(el, writer, { label });
        },
      });
    }
    editor.ui.componentFactory.add("plandalf", (locale) => {
      const dropdown = createDropdown(locale);
      dropdown.buttonView.set({ label: "Plandalf", withText: true });
      const items = new Collection();
      for (const kind of types) {
        const [label] = descriptions[kind];
        items.add({
          type: "button",
          model: new UIModel({ label, withText: true, kind }),
        });
      }
      addListToDropdown(dropdown, items);
      dropdown.bind("isEnabled").to(editor, "isReadOnly", (value) => !value);
      dropdown.on("execute", (event) => this.open(event.source.kind));
      return dropdown;
    });
  }
  open(kind) {
    const { editor } = this;
    const { model } = editor;
    if (editor.isReadOnly) return;
    const name = "plandalf-" + kind;
    const selected = model.document.selection.getSelectedElement();
    const current = selected?.name === name ? selected : null;
    const props = {
      ...defaults(kind),
      ...(current ? draft(current) : {}),
    };
    const dialog = editor.plugins.get(Dialog);
    const view = new View(editor.locale);
    view.setTemplate({
      tag: "form",
      attributes: {
        // Opt out of CKEditor's style reset, which hides field borders and stops text wrapping.
        class: "ck-reset_all-excluded",
        style:
          "width:min(26rem,75vw);max-height:65vh;overflow:auto;padding:1em;font:15px/1.4 system-ui;white-space:normal",
      },
    });
    view.render();
    const form = view.element;
    const error = document.createElement("output");
    error.setAttribute("role", "alert");
    const inputs = Object.entries(fields[kind]).map(([key, definition]) =>
      control(form, key, definition, props[key]),
    );
    form.append(error);
    if (current) {
      try {
        read(kind, props);
      } catch (e) {
        error.textContent = e.message;
      }
    }
    form.onkeydown = (e) => {
      if (e.key !== "Escape") e.stopPropagation();
    };
    function save() {
      if (editor.isReadOnly) return;
      try {
        const values = Object.fromEntries(
          inputs.map((input) => [input.name, input.value]),
        );
        read(kind, values);
        const payload = encode(kind, values);
        model.change((writer) => {
          if (current) writer.setAttribute("payload", payload, current);
          else
            model.insertObject(
              writer.createElement(name, { payload }),
              null,
              null,
              { setSelection: "on" },
            );
        });
        dialog.hide();
        editor.editing.view.focus();
      } catch (e) {
        error.textContent = e.message;
      }
    }
    form.onsubmit = (e) => {
      e.preventDefault();
      save();
    };
    dialog.show({
      id: "plandalf",
      title: descriptions[kind][0],
      content: view,
      isModal: true,
      actionButtons: [
        { label: "Cancel", withText: true, onExecute: () => dialog.hide() },
        {
          label: current ? "Update" : "Insert",
          withText: true,
          class: "ck-button-action",
          onExecute: save,
        },
      ],
    });
    inputs[0].focus();
  }
}
