#!/usr/bin/env node
// Makes the frozen copy of one captured site at one width: the target the review compares builds with.
// Writes Database/review/<site>/<width>/ with page.html, files.json, files/, frozen.json, source.json,
// source.png and SITE.md. Nothing is written to the final folder unless every check passes.
//
//   node scripts/review/freeze.mjs --site <slug> [--width 1440] [--capture <dir>] [--snapshot <file>]
//        [--sections-from <dir>] [--out <dir>] [--again]
//
// A capture without sections-prompt.md (another width than 1440) takes its sections from the capture of
// --sections-from, by default Database/digest/nesting/<slug>/1440/default.
//
// Defaults: capture Database/digest/nesting/<slug>/<width>/default, snapshot
// Database/snapshots/<slug>/<width>/default/snapshot.html, out Database/review/<slug>/<width>.
// Without --again an existing copy stops the run. Exit 0 = copy written, 1 = a check failed (nothing
// final written), 2 = bad input or the copy already exists.

import { readFileSync, writeFileSync, existsSync, mkdirSync, rmSync, renameSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { join, resolve, dirname, basename, relative, isAbsolute } from "node:path";
import { fileURLToPath } from "node:url";
import { launch } from "./lib/browser.mjs";
import { recordFrozen, openFrozen, readNodes } from "./lib/frozen.mjs";
import { collect } from "./lib/collect.mjs";
import { toSite } from "./lib/profile.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(HERE, "../..");
const MIN_SAME = 0.99;

const path = (p) => (isAbsolute(p) ? p : resolve(REPO, p));
const rel = (p) => relative(REPO, p);

function parseArgs(argv) {
  const opts = { again: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--again") { opts.again = true; continue; }
    if (!a.startsWith("--")) throw new Error(`Unknown argument ${a}`);
    const value = argv[++i];
    if (value === undefined || value.startsWith("--")) throw new Error(`${a} needs a value`);
    opts[a.slice(2)] = value;
  }
  return opts;
}

function fail(code, message) {
  console.error(message);
  process.exit(code);
}

// Compares every node with a size (html and body left out) with its box in structure.json.
// Runs in the frozen copy, before anything is marked.
async function compareBoxes(page, structure) {
  const items = Object.entries(structure.nodes)
    .filter(([, n]) => n.tag !== "html" && n.tag !== "body" && (n.box.width > 0 || n.box.height > 0))
    .map(([id, n]) => ({ id, sel: n.selector, box: [n.box.x, n.box.y, n.box.width, n.box.height] }));
  return page.evaluate((items) => {
    let same = 0;
    const bad = [];
    for (const it of items) {
      const el = document.querySelector(it.sel);
      if (!el) { bad.push({ id: it.id, reason: "missing" }); continue; }
      const r = el.getBoundingClientRect();
      const got = [r.x + scrollX, r.y + scrollY, r.width, r.height];
      const diff = Math.max(...got.map((v, k) => Math.abs(v - it.box[k])));
      if (diff <= 0.6) same++;
      else bad.push({ id: it.id, diff: +diff.toFixed(2), want: it.box, got: got.map((v) => +v.toFixed(2)) });
    }
    return { checked: items.length, same, bad };
  }, items);
}

// The newest 13-digit millisecond time stamp in the snapshot that is not in the future and not older than two years.
// Else the snapshot file's modification time.
function capturedAt(html, snapshotFile) {
  const now = Date.now();
  const twoYears = 2 * 365 * 24 * 3600 * 1000;
  let best = null;
  for (const m of html.matchAll(/(?<!\d)\d{13}(?!\d)/g)) {
    const t = Number(m[0]);
    if (t <= now && t >= now - twoYears && (best === null || t > best)) best = t;
  }
  return new Date(best ?? statSync(snapshotFile).mtimeMs).toISOString();
}

// Reads the section blocks from sections-prompt.md. Templates are used when present, else Organisms.
// Each section gets id 01, 02 and so on in order. Its box is [x, y, width, height].
export function parseSections(md) {
  const groups = new Map();
  let group = null;
  let block = null;
  for (const line of md.split("\n")) {
    const h2 = /^## (.+)$/.exec(line);
    if (h2) {
      group = h2[1].trim();
      block = null;
      if (!groups.has(group)) groups.set(group, []);
      continue;
    }
    const h3 = /^### (.+)$/.exec(line);
    if (h3 && group) {
      block = { name: h3[1].trim(), role: "", bounds: null };
      groups.get(group).push(block);
      continue;
    }
    if (!block) continue;
    const role = /^Role:\s*(.*)$/.exec(line);
    if (role) block.role = role[1].trim();
    const bounds = /^Bounds:\s*x (-?[\d.]+) to (-?[\d.]+), y (-?[\d.]+) to (-?[\d.]+)/.exec(line);
    if (bounds) block.bounds = bounds.slice(1).map(Number);
  }
  const use = groups.has("Templates") ? "Templates" : groups.has("Organisms") ? "Organisms" : null;
  if (!use) throw new Error("sections-prompt.md has no ## Templates or ## Organisms heading.");
  return groups.get(use).map((b, i) => {
    if (!b.bounds) throw new Error(`Section "${b.name}" has no Bounds line.`);
    const [x0, x1, y0, y1] = b.bounds;
    return {
      id: String(i + 1).padStart(2, "0"), type: "section", name: b.name, role: b.role,
      overlay: b.role.toLowerCase() === "overlay", box: [x0, y0, x1 - x0, y1 - y0], y0, y1,
    };
  });
}

// The sections of a capture at another width. The section prompt is written once, for the 1440 capture. The page has
// the same elements at every width, so each section is found again by the elements it holds there, by their selectors.
// The space between two sections is split in the same share as in the 1440 capture.
export function sectionsAt(sections, from, structure, width) {
  const nodes = from.nodes;
  const shown = (n) => !!n && n.box.width > 0 && n.box.height > 0;
  const isFixed = (n) => {
    for (let p = n; p; p = nodes[p.parentId]) if (p.render?.position === "fixed" || p.render?.position === "sticky") return true;
    return false;
  };
  const here = new Map(Object.values(structure.nodes).map((n) => [n.selector, n]));
  const top = (list) => Math.min(...list.map((n) => n.box.y));
  const end = (list) => Math.max(...list.map((n) => n.box.y + n.box.height));

  const found = sections.map((s) => {
    const within = (n) => shown(n) && n.box.y >= s.y0 - 2 && n.box.y + n.box.height <= s.y1 + 2;
    const inside = Object.values(nodes).filter((n) => within(n) && !within(nodes[n.parentId]));
    const ofKind = inside.filter((n) => isFixed(n) === s.overlay);
    let roots = ofKind.length || !s.overlay ? ofKind : inside;
    const whole = roots.filter((n) => n.box.y <= s.y0 + 2 && n.box.y + n.box.height >= s.y1 - 2);
    if (whole.length) roots = whole;
    const there = roots.map((n) => here.get(n.selector)).filter(shown);
    return there.length ? { s, was: [top(roots), end(roots)], is: [top(there), end(there)] } : { s };
  });

  const flow = found.filter((f) => !f.s.overlay && f.is).sort((a, b) => a.s.y0 - b.s.y0);
  const edges = flow.map((f, i) => {
    const prev = flow[i - 1];
    const above = Math.max(0, f.was[0] - f.s.y0);
    if (!prev) return f.s.y0 <= 0 ? 0 : Math.max(0, f.is[0] - above);
    const below = Math.max(0, prev.s.y1 - prev.was[1]);
    return prev.is[1] + (f.is[0] - prev.is[1]) * (below + above ? below / (below + above) : 0);
  });
  const last = flow[flow.length - 1];
  if (last) edges.push(last.is[1] + Math.max(0, last.s.y1 - last.was[1]));

  const round = (v) => Math.round(v * 100) / 100;
  let floor = 0; // where a section that is hidden at this width lies
  return found.map((f) => {
    const k = flow.indexOf(f);
    let y0 = floor;
    let y1 = floor;
    if (k >= 0) [y0, y1] = [round(edges[k]), round(edges[k + 1])];
    else if (f.is) [y0, y1] = [round(Math.max(0, f.is[0])), round(f.is[1])];
    if (!f.s.overlay) floor = y1;
    return { ...f.s, box: [0, y0, width, round(y1 - y0)], y0, y1 };
  });
}

const sameRect = (a, b, tol) => Math.abs(a[0] - b[0]) <= tol && Math.abs(a[1] - b[1]) <= tol &&
  Math.abs(a[2] - b[2]) <= tol && Math.abs(a[3] - b[3]) <= tol;

// Cuts a text to at most `max` characters, after a whole word, with "..." behind it.
export function cutName(text, max = 40) {
  const t = String(text ?? "").replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const head = t.slice(0, max - 3);
  const sp = head.lastIndexOf(" ");
  const base = (sp > 0 ? head.slice(0, sp) : head).replace(/[\s,;:\-–]+$/, "");
  return base + "...";
}

// Adds the section, components, slot to every item and returns the frames (sections, then components).
// Rules (see the brief): a component that covers more than half its section is a block, so group;
// a copy that holds another copy of its family is a block too; every member of a family gets the most
// common `what` of the family (group on a tie); names come from the label, else the first visible text.
export function buildFrames({ layers, items, structure, records, sections }) {
  const nodes = structure.nodes;
  const parentOf = (id) => (nodes[id] ? nodes[id].parentId : null);
  const chainOf = (id) => {
    const out = [];
    for (let n = id; n; n = parentOf(n)) out.push(n);
    return out;
  };
  const layerNode = (it) => (it.layer >= 0 && layers[it.layer] ? layers[it.layer].node : null);

  const holds = (s, y) => y >= s.y0 && y < s.y1;
  const overlays = sections.filter((s) => s.overlay);
  const normals = sections.filter((s) => !s.overlay);
  const nearest = (y) => {
    let best = null;
    for (const s of sections) {
      const d = y < s.y0 ? s.y0 - y : y > s.y1 ? y - s.y1 : 0;
      if (!best || d < best.d) best = { s, d };
    }
    return best ? best.s : null;
  };
  // A fixed item goes to the overlay that holds its centre, else the first overlay.
  // Any other item goes to the normal section that holds its centre, else the overlay that holds it, else the nearest section.
  const sectionFor = (box, fixed) => {
    const cy = box[1] + box[3] / 2;
    if (fixed) {
      const o = overlays.find((s) => holds(s, cy));
      if (o) return o;
      if (overlays.length) return overlays[0];
    }
    const n = normals.find((s) => holds(s, cy));
    if (n) return n;
    const ov = overlays.find((s) => holds(s, cy)) ||
      overlays.find((s) => box[1] < s.y1 && box[1] + box[3] > s.y0);
    if (ov) return ov;
    return nearest(cy);
  };

  // A component belongs to the section that holds most of its items. Its own place can mislead: a fixed header lies
  // over the first section.
  const itemSection = items.map((it) => sectionFor(it.box, it.fixed));
  const sectionOfItems = (ids) => {
    const counts = new Map();
    for (const k of ids) if (!items[k].outside && itemSection[k]) counts.set(itemSection[k], (counts.get(itemSection[k]) ?? 0) + 1);
    return [...counts].sort((a, b) => b[1] - a[1] || sections.indexOf(a[0]) - sections.indexOf(b[0]))[0]?.[0] ?? null;
  };

  const kept = records
    .filter((r) => nodes[r.nodeId] && nodes[r.nodeId].box.width > 1 && nodes[r.nodeId].box.height > 1)
    .sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  const itemChain = items.map((it) => {
    const n = layerNode(it);
    return n ? chainOf(n) : [];
  });
  const keptNodes = new Set(kept.map((r) => r.nodeId));
  const insideOf = new Map(); // component node -> item indexes inside it
  itemChain.forEach((chain, k) => {
    for (const n of chain) {
      if (!keptNodes.has(n)) continue;
      if (!insideOf.has(n)) insideOf.set(n, []);
      insideOf.get(n).push(k);
    }
  });

  // First pass: the box, the section and the raw `what` of each component.
  const rows = kept.map((r) => {
    const node = r.nodeId;
    const b = nodes[node].box;
    const box = [b.x, b.y, b.width, b.height];
    const ids = insideOf.get(node) || [];
    const sub = ids.map((k) => items[k]);
    const hasText = sub.some((it) => it.kind === "text");
    const hasGraphic = sub.some((it) => it.kind === "graphic");
    const sameBox = sub.some((it) => it.kind === "box" && sameRect(it.box, box, 1));
    const sec = sectionOfItems(ids) ?? sectionFor(box, false);
    let what = r.kind === "button" ? "button"
      : r.kind === "field" ? "field"
        : (hasText && (hasGraphic || sameBox)) ? "card" : "group";
    const secArea = sec ? sec.box[2] * sec.box[3] : 0;
    if (what === "card" && secArea > 0 && box[2] * box[3] > 0.5 * secArea) what = "group";
    return { r, node, box, ids, sec, what };
  });
  // A copy that holds another copy of its family is a block: group.
  const rowByNode = new Map(rows.map((row) => [row.node, row]));
  for (const row of rows) {
    for (const a of chainOf(row.node).slice(1)) {
      const other = rowByNode.get(a);
      if (other && other.r.signatureId === row.r.signatureId) { other.what = "group"; }
    }
  }
  // Every member of a family gets the most common `what` of the family; group on a tie.
  const famRows = new Map();
  for (const row of rows) {
    const f = row.r.signatureId;
    if (!famRows.has(f)) famRows.set(f, []);
    famRows.get(f).push(row);
  }
  for (const list of famRows.values()) {
    const counts = new Map();
    for (const row of list) counts.set(row.what, (counts.get(row.what) || 0) + 1);
    const ranked = [...counts.entries()].sort((a, b) => b[1] - a[1]);
    const top = ranked.length && (ranked.length === 1 || ranked[0][1] > ranked[1][1]) ? ranked[0][0] : "group";
    for (const row of list) row.what = top;
  }

  // Second pass: names, parents and the frames.
  const components = rows.map((row) => {
    const { r, node, box, ids, sec, what } = row;
    const label = (r.label || "").replace(/\s+/g, " ").trim();
    let name;
    if (label && label.length <= 40) name = label;
    else {
      const texts = ids.map((k) => items[k])
        .filter((it) => it.kind === "text" && (it.shown ?? 1) >= 0.02 && String(it.text || "").trim())
        .sort((a, b) => ((b.heading || 0) > 0) - ((a.heading || 0) > 0) || a.i - b.i);
      name = texts.length ? cutName(texts[0].text) : `${what} ${r.id}`;
    }
    return {
      id: r.id, type: "component", what, family: r.signatureId, name, node, box,
      section: sec ? sec.id : null, parent: null,
    };
  });
  const compByNode = new Map(components.map((c) => [c.node, c]));
  for (const frame of components) {
    for (const a of chainOf(frame.node).slice(1)) {
      if (compByNode.has(a)) { frame.parent = compByNode.get(a).id; break; }
    }
  }

  // Items: section, components (outer to inner), slot.
  const counters = new Map();
  items.forEach((it, k) => {
    it.section = itemSection[k] ? itemSection[k].id : null;
    const chain = itemChain[k];
    const comps = chain.filter((n) => compByNode.has(n)).map((n) => compByNode.get(n)).reverse();
    it.components = comps.map((c) => c.id);
    const key = `${it.layer}|${it.kind}`;
    const n = (counters.get(key) || 0) + 1;
    counters.set(key, n);
    if (!comps.length || it.layer < 0) { it.slot = null; return; }
    const inner = comps[comps.length - 1];
    const seg = chain.slice(0, chain.indexOf(inner.node)).reverse(); // from the child of the component down to the layer
    const positions = seg.map((node) => nodes[parentOf(node)].children.indexOf(node));
    it.slot = `${positions.join("/")}:${it.kind}#${n}`;
  });

  // Section names. A header or navigation section is "Header", a footer is "Footer", from the role in the
  // section prompt and the tags of the elements in it. Other sections keep their heading or first text.
  // Two sections with the same name get the first words of the prompt name added: "Header: Over ons".
  const tagsOf = new Map();
  items.forEach((it) => {
    if (!it.section || it.layer < 0 || !layers[it.layer]) return;
    if (!tagsOf.has(it.section)) tagsOf.set(it.section, new Set());
    tagsOf.get(it.section).add(layers[it.layer].tag);
  });
  const baseName = (s) => {
    const tags = tagsOf.get(s.id) || new Set();
    if (s.role.toLowerCase() === "footer" || tags.has("footer")) return "Footer";
    if (s.overlay && (tags.has("header") || tags.has("nav"))) return "Header";
    return cutName(s.name);
  };
  const bases = sections.map(baseName);
  const count = new Map();
  for (const b of bases) count.set(b, (count.get(b) || 0) + 1);
  const sectionFrames = sections.map((s, i) => {
    const firstWords = s.name.trim().split(/\s+/).slice(0, 2).join(" ");
    const name = count.get(bases[i]) > 1 ? cutName(`${bases[i]}: ${firstWords}`) : bases[i];
    return { id: s.id, type: "section", name, role: s.role, overlay: s.overlay, box: s.box };
  });
  return [...sectionFrames, ...components];
}

// Hides everything the collector listed. The page background becomes white.
const HIDE_CSS = `
html, body { background: #fff !important; background-image: none !important; }
[data-rv-text] { color: transparent !important; -webkit-text-fill-color: transparent !important; text-shadow: none !important; text-decoration-color: transparent !important; caret-color: transparent !important; }
[data-rv-before]::before, [data-rv-after]::after { color: transparent !important; -webkit-text-fill-color: transparent !important; text-shadow: none !important; background: none !important; background-image: none !important; border-color: transparent !important; box-shadow: none !important; mask-image: none !important; -webkit-mask-image: none !important; }
[data-rv-graphic], [data-rv-graphic] * { visibility: hidden !important; }
[data-rv-box], [data-rv-same] { background: none !important; background-image: none !important; border-color: transparent !important; border-image: none !important; box-shadow: none !important; outline-color: transparent !important; }
[data-rv-field] { background: none !important; background-image: none !important; border-color: transparent !important; box-shadow: none !important; color: transparent !important; -webkit-text-fill-color: transparent !important; }
[data-rv-field]::placeholder { color: transparent !important; }
`;

// Runs in the page. Compares the picture before hiding with the picture after hiding, both against white.
// Pixels count as drawn when a channel differs from white by more than 24. Leftover is grouped in 16 px blocks.
async function analysePixels({ orig, left }) {
  const decode = async (b64) => {
    const bin = atob(b64);
    const u8 = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    const bmp = await createImageBitmap(new Blob([u8], { type: "image/png" }));
    const canvas = new OffscreenCanvas(bmp.width, bmp.height);
    const ctx = canvas.getContext("2d");
    ctx.drawImage(bmp, 0, 0);
    return { w: bmp.width, h: bmp.height, d: ctx.getImageData(0, 0, bmp.width, bmp.height).data };
  };
  const A = await decode(orig);
  const B = await decode(left);
  if (A.w !== B.w || A.h !== B.h) throw new Error(`picture sizes differ: ${A.w}x${A.h} and ${B.w}x${B.h}`);
  const w = A.w, h = A.h, n = w * h;
  const drawn = (d, p) => {
    const i = p * 4;
    return Math.abs(d[i] - 255) > 24 || Math.abs(d[i + 1] - 255) > 24 || Math.abs(d[i + 2] - 255) > 24;
  };
  let origCount = 0;
  let leftCount = 0;
  const leftMask = new Uint8Array(n);
  for (let p = 0; p < n; p++) {
    if (drawn(A.d, p)) origCount++;
    if (drawn(B.d, p)) { leftMask[p] = 1; leftCount++; }
  }
  const bw = Math.ceil(w / 16), bh = Math.ceil(h / 16);
  const dirty = new Uint8Array(bw * bh);
  for (let p = 0; p < n; p++) {
    if (!leftMask[p]) continue;
    const x = p % w, y = (p - x) / w;
    dirty[Math.floor(y / 16) * bw + Math.floor(x / 16)] = 1;
  }
  // Joins neighbouring dirty blocks (8 directions) into regions.
  const regionOf = new Int32Array(bw * bh).fill(-1);
  let regions = 0;
  for (let b0 = 0; b0 < bw * bh; b0++) {
    if (!dirty[b0] || regionOf[b0] >= 0) continue;
    const id = regions++;
    const stack = [b0];
    regionOf[b0] = id;
    while (stack.length) {
      const b = stack.pop();
      const bx = b % bw, by = (b - bx) / bw;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const nx = bx + dx, ny = by + dy;
        if (nx < 0 || ny < 0 || nx >= bw || ny >= bh) continue;
        const nb = ny * bw + nx;
        if (dirty[nb] && regionOf[nb] < 0) { regionOf[nb] = id; stack.push(nb); }
      }
    }
  }
  const stats = Array.from({ length: regions }, () => ({ pixels: 0, x0: Infinity, y0: Infinity, x1: -1, y1: -1 }));
  for (let p = 0; p < n; p++) {
    if (!leftMask[p]) continue;
    const x = p % w, y = (p - x) / w;
    const s = stats[regionOf[Math.floor(y / 16) * bw + Math.floor(x / 16)]];
    s.pixels++;
    if (x < s.x0) s.x0 = x;
    if (x > s.x1) s.x1 = x;
    if (y < s.y0) s.y0 = y;
    if (y > s.y1) s.y1 = y;
  }
  const leftover = stats
    .filter((s) => s.pixels > 200)
    .sort((a, b) => b.pixels - a.pixels || a.y0 - b.y0 || a.x0 - b.x0)
    .slice(0, 20)
    .map((s) => ({ box: [s.x0, s.y0, s.x1 - s.x0 + 1, s.y1 - s.y0 + 1], pixels: s.pixels }));
  return { origCount, leftCount, leftover };
}

// The sections of the capture: its own section prompt, or the one of the 1440 capture applied to this width.
function sectionsOf({ capture, sectionsFrom, structure, width }) {
  const own = join(capture, "sections-prompt.md");
  if (existsSync(own)) return { sections: parseSections(readFileSync(own, "utf8")) };
  const prompt = join(sectionsFrom, "sections-prompt.md");
  if (!existsSync(prompt)) throw new Error(`No sections-prompt.md at ${rel(capture)} or ${rel(sectionsFrom)}.`);
  const from = JSON.parse(readFileSync(join(sectionsFrom, "structure.json"), "utf8"));
  const sections = sectionsAt(parseSections(readFileSync(prompt, "utf8")), from, structure, width);
  return { sections, from: rel(sectionsFrom) };
}

// What the copy records as its capture. A path outside the repository means nothing to anybody else.
const captureName = (capture) => (rel(capture).startsWith("..") ? "a capture outside the repository, not kept" : rel(capture));

async function build({ browser, site, width, capture, snapshot, partial, structure, sectionsFrom }) {
  await recordFrozen({ browser, capture, snapshot, out: partial, width });
  const info = join(partial, "frozen.json");
  writeFileSync(info, JSON.stringify({ ...JSON.parse(readFileSync(info, "utf8")), capture: captureName(capture) }, null, 1) + "\n");
  const { page, stable } = await openFrozen(browser, partial);
  try {
    const cmp = await compareBoxes(page, structure);
    const share = cmp.checked ? cmp.same / cmp.checked : 0;
    if (share < MIN_SAME) {
      throw new Error(`only ${cmp.same} of ${cmp.checked} boxes match the capture (${(share * 100).toFixed(2)} %, need 99 %). ` +
        `First differences: ${JSON.stringify(cmp.bad.slice(0, 10))}`);
    }
    if (!stable) console.error("warning: the frozen copy did not become still within 4 s");

    const ids = readNodes(partial);
    const got = await page.evaluate(collect, { ids, mark: true });

    // Items whose node is in no section candidate (the cookie tool, for example) are outside the page's sections.
    const members = new Set(structure.sectionCandidates.flatMap((c) => c.memberIds));
    for (const it of got.items) {
      const node = it.layer >= 0 && got.layers[it.layer] ? got.layers[it.layer].node : null;
      it.outside = !(node && members.has(node));
    }

    const { sections, from: sectionsTaken } = sectionsOf({ capture, sectionsFrom, structure, width });
    const components = JSON.parse(readFileSync(join(capture, "components.json"), "utf8"));
    const frames = buildFrames({
      layers: got.layers, items: got.items, structure, records: components.records, sections,
    });

    // The picture of the whole page, taken before anything is hidden.
    const orig = await page.screenshot({ fullPage: true, animations: "disabled", scale: "css" });
    await page.addStyleTag({ content: HIDE_CSS });
    const left = await page.screenshot({ fullPage: true, animations: "disabled", scale: "css" });
    const pix = await page.evaluate(analysePixels, { orig: orig.toString("base64"), left: left.toString("base64") });
    const coverage = pix.origCount === 0 ? 1 : Math.max(0, Math.min(1, 1 - pix.leftCount / pix.origCount));

    const warnings = [];
    const broken = got.page.brokenPictures || [];
    if (broken.length) warnings.push(`${broken.length} picture(s) did not load: ${broken.slice(0, 5).join(", ")}`);
    const unloaded = [...new Set(got.items.filter((it) => it.style && it.style.loaded === false).map((it) => it.style.family))].sort();
    if (unloaded.length) warnings.push(`font file not loaded for: ${unloaded.join(", ")}`);
    if (coverage < 0.99) warnings.push(`coverage is ${(coverage * 100).toFixed(2)} %, below 99 %`);

    const copyHash = createHash("sha256");
    copyHash.update(readFileSync(join(partial, "page.html")));
    copyHash.update(readFileSync(join(partial, "files.json")));
    const meta = {
      site,
      width,
      url: structure.url,
      title: structure.title,
      copyId: copyHash.digest("hex").slice(0, 8),
      capturedAt: capturedAt(readFileSync(snapshot, "utf8"), snapshot),
      frozenAt: new Date().toISOString(),
      capture: captureName(capture),
      ...(sectionsTaken ? { sectionsFrom: sectionsTaken } : {}),
      boxesChecked: cmp.checked,
      boxesSame: cmp.same,
      coverage: Math.round(coverage * 10000) / 10000,
      leftover: pix.leftover,
      warnings,
    };
    // The letters of the fonts are measured again in each review (review.mjs), so they stay out of source.json.
    const { letters: _measuredAgain, ...sourcePage } = got.page;
    const source = { meta, page: sourcePage, layers: got.layers, items: got.items, frames };
    writeFileSync(join(partial, "source.png"), orig);
    writeFileSync(join(partial, "source.json"), JSON.stringify(source, null, 1) + "\n");
    writeFileSync(join(partial, "SITE.md"), toSite(source, basename(dirname(partial)))); // the folder name is what --site of review.mjs needs
    return { meta, boxes: cmp, pix };
  } finally {
    await page.context().close();
  }
}

async function main() {
  let opts;
  try {
    opts = parseArgs(process.argv.slice(2));
  } catch (error) {
    fail(2, error.message);
  }
  const site = opts.site;
  if (!site || !/^[a-z0-9-]+$/.test(site)) fail(2, "Need --site <slug>, the folder name of the capture, for example the one under Database/digest/nesting.");
  const width = Number(opts.width ?? 1440);
  if (!Number.isInteger(width) || width < 240) fail(2, "--width must be a whole number of pixels.");
  const capture = path(opts.capture ?? `Database/digest/nesting/${site}/${width}/default`);
  const snapshot = path(opts.snapshot ?? `Database/snapshots/${site}/${width}/default/snapshot.html`);
  const out = path(opts.out ?? `Database/review/${site}/${width}`);
  const sectionsFrom = path(opts["sections-from"] ?? `Database/digest/nesting/${site}/1440/default`);
  const partial = `${out}.partial`;
  if (!existsSync(join(capture, "structure.json"))) fail(2, `No capture at ${rel(capture)} (structure.json is missing).`);
  if (!existsSync(snapshot)) fail(2, `No snapshot at ${rel(snapshot)}.`);
  if (existsSync(join(out, "page.html")) && !opts.again) {
    fail(2, `${rel(out)} already holds a frozen copy. Pass --again to replace it.`);
  }

  const structure = JSON.parse(readFileSync(join(capture, "structure.json"), "utf8"));
  rmSync(partial, { recursive: true, force: true });
  mkdirSync(partial, { recursive: true });
  const browser = await launch();
  try {
    const started = Date.now();
    const { meta, boxes, pix } = await build({ browser, site, width, capture, snapshot, partial, structure, sectionsFrom });
    const seconds = ((Date.now() - started) / 1000).toFixed(1);
    rmSync(out, { recursive: true, force: true });
    mkdirSync(dirname(out), { recursive: true });
    renameSync(partial, out);
    console.log(`Frozen copy written to ${rel(out)}`);
    console.log(`  boxes the same as the capture: ${boxes.same} of ${boxes.checked}`);
    console.log(`  coverage: ${(meta.coverage * 100).toFixed(2)} %, leftover regions: ${pix.leftover.length}`);
    console.log(`  copy id: ${meta.copyId}, captured: ${meta.capturedAt}`);
    console.log(`  time: ${seconds} s`);
    for (const w of meta.warnings) console.log(`WARNING: ${w}`);
  } catch (error) {
    rmSync(partial, { recursive: true, force: true });
    console.error(`Frozen copy not written: ${error.message}`);
    process.exitCode = 1;
  } finally {
    await browser.close();
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
