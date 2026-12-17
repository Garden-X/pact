// Minimal Markdown readers for SPARC live contracts.
import { lines } from './util.mjs';

/** Returns [{ level, title, line }] for ATX headings outside fenced code. */
export function headings(text) {
  const out = [];
  let fence = null;
  lines(text).forEach((l, i) => {
    const f = l.match(/^\s*(```+|~~~+)/);
    if (f) { if (!fence) fence = f[1][0]; else if (f[1][0] === fence) fence = null; return; }
    if (fence) return;
    const m = l.match(/^(#{1,6})\s+(.*?)\s*#*\s*$/);
    if (m) out.push({ level: m[1].length, title: m[2], line: i + 1 });
  });
  return out;
}

/** Body lines of a `## NAME` section: { start (1-based line of heading), body: [{text,line}] }. */
export function section(text, name) {
  const ls = lines(text);
  const hs = headings(text);
  const h = hs.find((x) => x.level === 2 && x.title.trim().toUpperCase() === name.toUpperCase());
  if (!h) return null;
  const next = hs.find((x) => x.line > h.line && x.level <= 2);
  const end = next ? next.line - 1 : ls.length;
  const body = [];
  for (let i = h.line; i < end; i++) body.push({ text: ls[i], line: i + 1 });
  return { start: h.line, body };
}

/** `key: value` pairs of the META section (first occurrence of each key). */
export function meta(text) {
  const s = section(text, 'META');
  const out = {};
  if (!s) return null;
  for (const { text: l, line } of s.body) {
    const m = l.match(/^\s*(?:[-*]\s+)?([A-Za-z_][\w-]*)\s*:\s*(.*?)\s*$/);
    if (m && !(m[1] in out)) out[m[1]] = { value: m[2], line };
  }
  return out;
}

/** META-like `key: value` pairs from YAML front matter (DESIGN.md). */
export function frontMatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) return {};
  const out = {};
  for (const l of lines(m[1])) {
    const k = l.match(/^([A-Za-z_][\w-]*)\s*:\s*(.*?)\s*$/);
    if (k && !(k[1] in out)) out[k[1]] = { value: k[2].replace(/^["']|["']$/g, ''), line: 0 };
  }
  return out;
}

/** Backtick spans with line numbers, outside fenced blocks. */
export function codeSpans(text) {
  const out = [];
  let fence = null;
  lines(text).forEach((l, i) => {
    const f = l.match(/^\s*(```+|~~~+)/);
    if (f) { if (!fence) fence = f[1][0]; else if (f[1][0] === fence) fence = null; return; }
    if (fence) return;
    for (const m of l.matchAll(/`([^`\n]+)`/g)) out.push({ text: m[1], line: i + 1, raw: l });
  });
  return out;
}
