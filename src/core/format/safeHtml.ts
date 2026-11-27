// Piped returns descriptions and comments as HTML. Render only a safe subset
// (text, line breaks, links, emphasis) — never scripts, styles or handlers.
const ALLOWED = new Set(['A', 'B', 'STRONG', 'I', 'EM', 'BR', 'P', 'UL', 'OL', 'LI', 'SPAN']);

export function sanitizeHtml(html: string): string {
  const doc = new DOMParser().parseFromString(`<div>${html}</div>`, 'text/html');
  const root = doc.body.firstElementChild;
  if (!root) return '';
  walk(root);
  return root.innerHTML;
}

const isSafeHref = (el: Element, attr: Attr): boolean =>
  el.tagName === 'A' && attr.name === 'href' && /^https?:\/\//i.test(attr.value);

/** Drops every attribute except an http(s) href on a link. */
function scrubAttributes(el: Element): void {
  for (const attr of [...el.attributes]) if (!isSafeHref(el, attr)) el.removeAttribute(attr.name);
}

/** Links open in a new tab without a referrer or an opener. */
function hardenLink(el: Element): void {
  if (el.tagName !== 'A') return;
  el.setAttribute('target', '_blank');
  el.setAttribute('rel', 'noopener noreferrer');
}

/** Unwraps disallowed elements (keeping their text) and cleans the allowed ones, depth first. */
function walk(node: Element): void {
  for (const child of [...node.children]) {
    if (!ALLOWED.has(child.tagName)) {
      child.replaceWith(...child.childNodes);
      continue;
    }
    scrubAttributes(child);
    hardenLink(child);
    walk(child);
  }
}

/** Plain text (newlines preserved) → safe HTML with clickable links. */
export function textToHtml(text: string): string {
  const escaped = text.replace(
    /[&<>"]/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] ?? c,
  );
  return escaped
    .replace(/https?:\/\/[^\s<]+/g, (url) => `<a href="${url}">${url}</a>`)
    .replace(/\n/g, '<br>');
}

/** The readable text of Piped markup: tags dropped, entities decoded, <br> and </p> as line breaks. */
export function htmlToText(html: string): string {
  const withBreaks = html.replace(/<br\s*\/?>/gi, '\n').replace(/<\/p>/gi, '\n');
  const doc = new DOMParser().parseFromString(`<div>${withBreaks}</div>`, 'text/html');
  return (doc.body.textContent ?? '').replace(/\n{3,}/g, '\n\n').trim();
}
