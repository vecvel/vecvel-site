// Turns clipboard content into editor HTML for one of three paste modes:
//   original  keeps the source's formatting: text styles, structure, and the
//             font, size, colour and alignment set on it
//   styles    keeps text styles and structure only (bold, italic, underline,
//             strikethrough, links, headings, lists, quotes, tables), no
//             fonts, sizes or colours
//   plain     text only
// Scripts, event handlers, office markup and unsafe links are always removed.

export type PasteMode = "original" | "styles" | "plain";

export const PASTE_MODES: { value: PasteMode; label: string }[] = [
  { value: "original", label: "Keep original formatting" },
  { value: "styles", label: "Keep text styles only" },
  { value: "plain", label: "Plain text" },
];

const DROP = new Set([
  "SCRIPT",
  "STYLE",
  "META",
  "LINK",
  "TITLE",
  "HEAD",
  "IFRAME",
  "OBJECT",
  "EMBED",
  "NOSCRIPT",
  "SVG",
  "CANVAS",
  "VIDEO",
  "AUDIO",
  "BUTTON",
  "INPUT",
  "SELECT",
  "TEXTAREA",
  "FORM",
  "TEMPLATE",
]);

const BLOCKS = new Set([
  "P",
  "H1",
  "H2",
  "H3",
  "UL",
  "OL",
  "LI",
  "BLOCKQUOTE",
  "PRE",
  "HR",
  "TABLE",
  "THEAD",
  "TBODY",
  "TFOOT",
  "TR",
  "TH",
  "TD",
]);

const INLINES = new Set([
  "STRONG",
  "EM",
  "U",
  "S",
  "A",
  "CODE",
  "SUB",
  "SUP",
  "BR",
  "IMG",
]);

const RENAME: Record<string, string> = {
  B: "STRONG",
  I: "EM",
  STRIKE: "S",
  DEL: "S",
  INS: "U",
  H4: "H3",
  H5: "H3",
  H6: "H3",
};

/** Style properties kept in "original" mode. */
const KEPT_STYLES = new Set([
  "color",
  "background-color",
  "font-family",
  "font-size",
  "font-weight",
  "font-style",
  "text-decoration",
  "text-decoration-line",
  "text-align",
]);

const SAFE_HREF = /^(https?:|mailto:|tel:|\/|#)/i;

export function escapeHtml(text: string) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Plain text as HTML: blank lines make paragraphs, single line breaks stay. */
export function textToHtml(text: string) {
  const normalised = text.replace(/\r\n?/g, "\n").trim();
  if (!normalised) return "";
  // One line goes in where the caret is, without starting a new paragraph.
  if (!normalised.includes("\n")) return escapeHtml(normalised);
  return normalised
    .split(/\n\s*\n/)
    .map((para) => `<p>${escapeHtml(para).replace(/\n/g, "<br>")}</p>`)
    .join("");
}

function styleMap(el: HTMLElement) {
  const map = new Map<string, string>();
  for (const decl of (el.getAttribute("style") || "").split(";")) {
    const i = decl.indexOf(":");
    if (i < 0) continue;
    const prop = decl.slice(0, i).trim().toLowerCase();
    const value = decl.slice(i + 1).trim();
    if (prop && value) map.set(prop, value);
  }
  return map;
}

function rename(el: Element, tag: string) {
  const doc = el.ownerDocument;
  const next = doc.createElement(tag);
  for (const attr of Array.from(el.attributes))
    next.setAttribute(attr.name, attr.value);
  while (el.firstChild) next.appendChild(el.firstChild);
  el.replaceWith(next);
  return next;
}

function unwrap(el: Element) {
  const parent = el.parentNode;
  if (!parent) return;
  while (el.firstChild) parent.insertBefore(el.firstChild, el);
  el.remove();
}

/** Wraps an element's children in a new inline tag (e.g. a span's bold style as <strong>). */
function wrapChildren(el: Element, tag: string) {
  const wrapper = el.ownerDocument.createElement(tag);
  while (el.firstChild) wrapper.appendChild(el.firstChild);
  el.appendChild(wrapper);
}

const isBold = (w?: string) =>
  !!w && (w === "bold" || w === "bolder" || Number(w) >= 600);

/** Turns style-based bold, italic, underline and strikethrough into tags. */
function stylesToTags(el: HTMLElement, styles: Map<string, string>) {
  const tag = el.tagName;
  const decoration = `${styles.get("text-decoration") || ""} ${
    styles.get("text-decoration-line") || ""
  }`;
  if (isBold(styles.get("font-weight")) && !/^(STRONG|B|H\d|TH)$/.test(tag))
    wrapChildren(el, "strong");
  if (styles.get("font-style") === "italic" && !/^(EM|I)$/.test(tag))
    wrapChildren(el, "em");
  if (decoration.includes("underline") && tag !== "U" && tag !== "A")
    wrapChildren(el, "u");
  if (decoration.includes("line-through") && !/^(S|STRIKE|DEL)$/.test(tag))
    wrapChildren(el, "s");
}

function keptStyle(styles: Map<string, string>) {
  return Array.from(styles)
    .filter(
      ([prop, value]) =>
        KEPT_STYLES.has(prop) &&
        !/windowtext|inherit|initial|expression|url\(/i.test(value),
    )
    .map(([prop, value]) => `${prop}: ${value}`)
    .join("; ");
}

function cleanElement(el: HTMLElement, mode: Exclude<PasteMode, "plain">) {
  const tag = el.tagName;

  // Office and other namespaced tags (o:p, w:sdt...): keep their text only.
  if (tag.includes(":")) return unwrap(el);
  if (DROP.has(tag)) return el.remove();

  const styles = styleMap(el);

  // Google Docs wraps the whole copy in <b style="font-weight:normal">.
  if (tag === "B" && styles.get("font-weight") === "normal") return unwrap(el);

  stylesToTags(el, styles);

  let node: HTMLElement = el;
  if (RENAME[tag]) node = rename(el, RENAME[tag]) as HTMLElement;

  if (node.tagName === "FONT") {
    if (mode === "styles") return unwrap(node);
    const color = node.getAttribute("color");
    const face = node.getAttribute("face");
    if (color) styles.set("color", color);
    if (face) styles.set("font-family", face);
    node = rename(node, "SPAN") as HTMLElement;
  }

  if (node.tagName === "DIV" || node.tagName === "SECTION") {
    const hasBlock = Array.from(node.children).some(
      (child) => BLOCKS.has(child.tagName) || child.tagName === "DIV",
    );
    if (hasBlock) return unwrap(node);
    node = rename(node, "P") as HTMLElement;
  }

  const name = node.tagName;
  const keep =
    BLOCKS.has(name) ||
    INLINES.has(name) ||
    (name === "SPAN" && mode === "original");
  if (!keep) return unwrap(node);

  // Attributes: only what each element needs.
  const href = node.getAttribute("href");
  const src = node.getAttribute("src");
  const alt = node.getAttribute("alt");
  const colspan = node.getAttribute("colspan");
  const rowspan = node.getAttribute("rowspan");
  for (const attr of Array.from(node.attributes))
    node.removeAttribute(attr.name);

  if (name === "A") {
    if (href && SAFE_HREF.test(href.trim()))
      node.setAttribute("href", href.trim());
    else return unwrap(node);
  }
  if (name === "IMG") {
    // Pasted images embedded as data would bloat the page; keep hosted ones.
    if (!src || !/^https?:/i.test(src)) return node.remove();
    node.setAttribute("src", src);
    if (alt) node.setAttribute("alt", alt);
  }
  if (colspan) node.setAttribute("colspan", colspan);
  if (rowspan) node.setAttribute("rowspan", rowspan);

  if (mode === "original") {
    const style = keptStyle(styles);
    if (style) node.setAttribute("style", style);
    else if (name === "SPAN") return unwrap(node);
  }
}

function walk(parent: Node, mode: Exclude<PasteMode, "plain">) {
  for (const child of Array.from(parent.childNodes)) {
    if (child.nodeType === Node.COMMENT_NODE) {
      child.remove();
      continue;
    }
    if (child.nodeType !== Node.ELEMENT_NODE) continue;
    // Children first, so unwrapping a parent keeps already-cleaned content.
    walk(child, mode);
    cleanElement(child as HTMLElement, mode);
  }
}

function removeEmpty(root: HTMLElement) {
  for (const el of Array.from(root.querySelectorAll("*")).reverse()) {
    if (/^(BR|IMG|HR|TD|TH)$/.test(el.tagName)) continue;
    if (
      !el.textContent?.replace(/ /g, " ").trim() &&
      !el.querySelector("img,br,hr")
    )
      el.remove();
  }
}

/** Clipboard HTML as editor HTML for the given mode. */
export function cleanPastedHtml(html: string, text: string, mode: PasteMode) {
  if (mode === "plain" || !html.trim()) return textToHtml(text);

  // Windows clipboards wrap the copied part in fragment markers.
  const start = html.indexOf("<!--StartFragment-->");
  const end = html.indexOf("<!--EndFragment-->");
  const source =
    start >= 0 && end > start
      ? html.slice(start + "<!--StartFragment-->".length, end)
      : html;

  const doc = new DOMParser().parseFromString(source, "text/html");
  const root = doc.body;
  walk(root, mode);
  removeEmpty(root);

  // A single paragraph goes in where the caret is, like plain text does.
  if (
    root.children.length === 1 &&
    root.firstElementChild?.tagName === "P" &&
    !root.firstElementChild.getAttribute("style") &&
    root.childNodes.length === 1
  )
    return root.firstElementChild.innerHTML.trim();

  return root.innerHTML.trim() || textToHtml(text);
}
