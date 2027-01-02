#!/usr/bin/env node
// What a card or button does at other widths, read from the saved pages, for the agent that builds it.
// It measures only: the agent decides whether a variant is needed and makes it.
//
//   node scripts/digest/card-facts.mjs --slug <slug> --signature <sig-id>[,<sig-id>]   full table
//   node scripts/digest/card-facts.mjs --slug <slug> --summary                         one line per component
//
// A component is a "look" of the capture's own list (components.json), so it needs no layer names and
// holds no website's names. --widths defaults to 1920,810,390.

import { readFileSync, mkdtempSync, rmSync } from "node:fs";
import { join, dirname, basename } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { adhocDigest } from "./bp-extra.mjs";

const repo = join(dirname(fileURLToPath(import.meta.url)), "../..");
const a = process.argv.slice(2);
const arg = (k, d = null) => { const i = a.indexOf(`--${k}`); return i >= 0 ? a[i + 1] : d; };
const slug = arg("slug"), summary = a.includes("--summary"), wanted = (arg("signature", "") || "").split(",").filter(Boolean);
if (!slug || (!summary && !wanted.length)) { console.error("usage: card-facts.mjs --slug <slug> (--signature <sig-id>[,…] | --summary) [--widths 1920,810,390]"); process.exit(2); }
const widths = [1440, ...arg("widths", "1920,810,390").split(",").map(Number)];
const nest = (w) => join(repo, "Database/digest/nesting", slug, String(w), "default");
const load = (f) => JSON.parse(readFileSync(f, "utf8"));
const cache = mkdtempSync(join(tmpdir(), "card-facts-"));
const pages = Object.fromEntries(widths.map((w) => {
  const nodes = load(join(nest(w), "structure.json")).nodes, bySelector = {};
  for (const [id, n] of Object.entries(nodes)) (bySelector[n.selector] ||= []).push(id);
  return [w, { nodes, bySelector }];
}));
const val = (f) => (f && (f.status === "value" || f.status === "zero") ? f.value : null);
const words = (n) => String(val(n.text && n.text.exact) || "").replace(/\s+/g, " ").trim();
const clip = (s, n = 32) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

// The same element at width w: the one element with the same CSS selector, or none.
const at = (w, id) => {
  if (w === 1440) return id;
  const hits = pages[w].bySelector[pages[1440].nodes[id].selector] || [];
  return hits.length === 1 ? hits[0] : null;
};

// The card at one width: its size and every part with its place inside the card.
function card(w, id) {
  const root = at(w, id);
  if (!root) return null;
  const d = load(adhocDigest(nest(w), root, join(cache, String(w))));
  const N = d.nodes, g0 = N[root].geometry || {};
  const parts = {};
  for (const [nid, n] of Object.entries(N)) {
    const g = n.geometry || {}, page = pages[w].nodes[nid] || {};
    const text = words(n), kids = (n.children || []).filter((c) => N[c] && words(N[c]));
    const media = (page.media || [])[0], tag = String(n.tag || "").toLowerCase();
    const fill = val(n.styles && n.styles.fill && n.styles.fill.backgroundColor);
    const b = n.styles && n.styles.border && n.styles.border.value;
    const painted = (fill && !/,\s*0\)$/.test(fill) && fill !== "transparent") || (b && parseFloat(val(b.borderTopWidth)) > 0);
    // Text belongs to the lowest block that holds it: a bold or linked run inside it is part of it.
    const isText = text && kids.every((c) => (N[c].layout || {}).display === "inline") && (n.layout || {}).display !== "inline";
    let name = null;
    if (media) name = `image "${clip(media.alt || basename(String(media.url || "").split("?")[0]))}"`;
    else if (tag === "svg") name = "icon";
    else if (isText) name = `text "${clip(text)}" (${tag})`;
    else if (painted && nid !== root) name = `box ${fill && !/,\s*0\)$/.test(fill) ? fill.replace(/\s+/g, "") : "with border"}`;
    if (!name) continue;
    const ty = n.styles && n.styles.typography && n.styles.typography.value;
    const l = n.layout || {};
    parts[page.selector || nid] = {
      name, x: g.x - g0.x, y: g.y - g0.y, w: g.width, h: g.height,
      font: isText && ty ? `${parseFloat(val(ty.fontSize))}/${parseFloat(val(ty.lineHeight)) || "normal"}` : "",
      hidden: l.visibility === "hidden" || l.display === "none" || !(g.width > 0 && g.height > 0),
    };
  }
  return { w: g0.width, h: g0.height, words: words(N[root]).toLowerCase(), parts };
}

// A part keeps its place when, on each axis, it stays the same distance from the start, end or middle of
// the card and keeps its size or its margins: then stretching the card is enough.
const near = (p, q) => Math.abs(p - q) <= 2;
const axis = (p, s, P, q, t, Q) => (near(p, q) || near(P - p - s, Q - q - t) || near(p + s / 2 - P / 2, q + t / 2 - Q / 2)) && (near(s, t) || near(P - s, Q - t));
const same = (c, p, base, q) => p.hidden === q.hidden && (p.hidden || (p.font === q.font && axis(p.x, p.w, c.w, q.x, q.w, base.w) && axis(p.y, p.h, c.h, q.y, q.h, base.h)));
const r = (v) => Math.round(v);
const shown = (c) => !!c && c.w > 0 && c.h > 0;
const size = (c) => (!c ? "not found" : shown(c) ? `${r(c.w)}×${r(c.h)}` : "hidden");
const place = (c, p) => {
  if (!p || p.hidden) return "hidden";
  const fills = near(p.x, 0) && near(p.y, 0) && near(p.w, c.w) && near(p.h, c.h);
  return `${fills ? "fills the card" : `${r(p.x)},${r(p.y)} ${r(p.w)}×${r(p.h)}`}${p.font ? ` · ${p.font}` : ""}`;
};

const records = load(join(nest(1440), "components.json")).records.filter((c) => c.signatureId);
// A look can come in two sizes (a wide card in the same grid): those are two components in Framer,
// so each width gets its own row, "sig-017" and then "sig-017b".
const widthOf = (c) => { const n = pages[1440].nodes[c.nodeId]; return Math.round((n && n.box && n.box.width) || 0); };
const looks = {}, byWidth = {};
for (const c of records) {
  const seen = (byWidth[c.signatureId] ||= []);
  let i = seen.findIndex((w) => Math.abs(w - widthOf(c)) <= 2);
  if (i < 0) i = seen.push(widthOf(c)) - 1;
  (looks[c.signatureId + (i ? String.fromCharCode(97 + i) : "")] ||= []).push(c);
}
const ids = summary ? Object.keys(looks) : wanted;
const lines = summary ? ["| Component | Copies | " + widths.join(" | ") + " |", "| --- | ---: |" + " --- |".repeat(widths.length)] : [];
for (const sig of ids) {
  const copies = looks[sig];
  if (!copies) { console.error(`no component ${sig} in the capture of ${slug}`); process.exitCode = 1; continue; }
  const first = copies[0], at1440 = Object.fromEntries(widths.map((w) => [w, card(w, first.nodeId)]));
  const base = at1440[1440];
  if (!(base.w > 0 && base.h > 0)) continue; // hidden on the desktop page
  const changed = {};
  for (const w of widths.slice(1)) {
    const c = at1440[w];
    changed[w] = c ? Object.entries(base.parts).filter(([k, q]) => !c.parts[k] || !same(c, c.parts[k], base, q)).map(([k]) => k) : [];
    if (c) changed[w].push(...Object.keys(c.parts).filter((k) => !base.parts[k] && !c.parts[k].hidden));
  }
  // A width needs a variant when the card's width differs or a part sits differently inside it. A height
  // that only follows the text needs none.
  const needsVariant = (w) => w !== 1440 && shown(at1440[w]) && (Math.abs(at1440[w].w - base.w) > 2 || changed[w].length > 0);
  const title = `${clip(String(first.label || first.kind).replace(/\s+/g, " "), 40)} (${sig})`;
  if (summary) {
    lines.push(`| ${title.replace(/\|/g, "/")} | ${copies.length} | ${widths.map((w) => `${size(at1440[w])}${needsVariant(w) ? " variant" : ""}`).join(" | ")} |`);
    continue;
  }
  lines.push(`## ${title}, ${copies.length} cop${copies.length === 1 ? "y" : "ies"}`, "",
    `Card size: ${widths.map((w) => `${w}: ${size(at1440[w])}`).join(" · ")}`);
  const odd = [];
  for (const other of copies.slice(1)) for (const w of widths) {
    const c = card(w, other.nodeId), f = at1440[w];
    if (size(c) !== size(f)) odd.push(`"${clip(String(other.label || other.nodeId), 24)}" at ${w}: ${size(c)}`);
  }
  const other = widths.slice(1).filter((w) => at1440[w] && at1440[w].words !== base.words);
  lines.push(`Copies with another size: ${odd.join("; ") || "none"}`, ...(other.length ? [`Text differs from 1440 at ${other.join(", ")}: check it is the same element.`] : []), "",
    "Each cell is the part's real place at that width: `x,y width×height` inside the card in px, then text size/line height.", "",
    `| Part | ${widths.join(" | ")} |`, `| --- |${" --- |".repeat(widths.length)}`);
  const keys = [...new Set(widths.flatMap((w) => Object.keys((at1440[w] || { parts: {} }).parts)))];
  for (const k of keys) {
    const name = (base.parts[k] || widths.map((w) => at1440[w] && at1440[w].parts[k]).find(Boolean)).name;
    lines.push(`| ${name.replace(/\|/g, "/")} | ${widths.map((w) => {
      const c = at1440[w];
      if (!c) return "not found";
      return place(c, c.parts[k]);
    }).join(" | ")} |`);
  }
  const moving = widths.slice(1).filter((w) => changed[w].length), lost = widths.slice(1).filter((w) => !at1440[w]);
  const still = widths.slice(1).filter((w) => at1440[w] && !changed[w].length);
  lines.push("", ...(still.length ? [`At ${still.join(", ")} only the card's size changes: its parts stretch with it, as the numbers show.`] : []),
    ...(moving.length ? [`At ${moving.join(", ")} parts move or change inside the card.`] : []), ...(lost.length ? [`Not found at ${lost.join(", ")}: look at the saved page there.`] : []), "");
}
rmSync(cache, { recursive: true, force: true });
console.log(lines.join("\n"));
