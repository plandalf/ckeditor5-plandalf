import { JSDOM } from "jsdom";
const { window } = new JSDOM(
  '<!doctype html><div id="editorjs"></div><form></form>',
  {
    pretendToBeVisual: true,
    url: "http://localhost/",
  },
);
for (const key of Object.getOwnPropertyNames(window))
  if (!(key in globalThis)) globalThis[key] = window[key];
globalThis.window = window;
globalThis.matchMedia = window.matchMedia = () => ({
  matches: false,
  addListener() {},
  addEventListener() {},
});
globalThis.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};
window.document.elementFromPoint = () => null;
window.Range.prototype.getBoundingClientRect = () => ({ top: 0, left: 0 });
globalThis.Event = window.Event;
globalThis.CustomEvent = window.CustomEvent;
globalThis.AbortController = window.AbortController;
window.ResizeObserver = globalThis.ResizeObserver;
window.scrollTo = () => {};
window.Range.prototype.getClientRects = () => [];
window.CSSStyleSheet.prototype.replaceSync = () => {};
document.adoptedStyleSheets = [];
