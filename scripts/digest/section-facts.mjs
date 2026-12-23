#!/usr/bin/env node
// One file the section step reads for digest text, pictures, and band boxes.
//
//   node scripts/digest/section-facts.mjs --slug home --width 1440
//   node scripts/digest/section-facts.mjs --slug home --width 1440 --out /tmp/section-facts.json
//
// The same rules on every site: candidate boxes and member ids, pinned boxes,
// split-edge boxes, and each digest's headings, text, asset names, svg count,
// control flag, and nested digest ids.
// No site's class list, no colours, no Framer.

import { readFileSync, writeFileSync, mkdirSync, statSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const argv = process.argv.slice(2);
const arg = (k, d = null) => {
  const i = argv.indexOf(`--${k}`);
  return i >= 0 ? argv[i + 1] : d;
};

const round = (n) => Math.round(Number(n) * 10) / 10;
const boxOf = (b) => {
  if (!b || !Number.isFinite(b.x) || !Number.isFinite(b.y) || !Number.isFinite(b.width) || !Number.isFinite(b.height)) return null;
  if (b.width <= 0 || b.height <= 0) return null;
  return { x: round(b.x), y: round(b.y), w: round(b.width), h: round(b.height) };
};
const measured = (m) => (m && (m.status === "value" || m.status === "zero") && typeof m.value === "string" ? m.value : null);
const clean = (s) => String(s).replace(/\s+/g, " ").trim();
const asText = (v) => (typeof v === "string" ? v : measured(v));

function ownTexts(node) {
  const text = node.text || {};
  const runs = Array.isArray(text.runs) ? text.runs : [];
  const own = runs.filter((r) => r && r.nodeId === node.id && r.text).map((r) => r.text);
  const exact = measured(text.exact);
  if (/^h[1-6]$/.test(node.tag || "") && exact) return [exact];
  if (own.length) return own;
  if (exact && !(node.children || []).length) return [exact];
  return (node.content || []).filter((c) => typeof c === "string");
}

function assetIsSvg(asset) {
  const path = asText(asset.usablePath) || "";
  const url = asText(asset.originalUrl) || "";
  return path.endsWith(".svg") || url.includes("svg");
}

function svgCount(nodes, assets) {
  let n = 0;
  for (const node of Object.values(nodes)) {
    if ((node.tag || "") === "svg") { n += 1; continue; }
    const markup = measured(node.boundary && node.boundary.markup);
    if (typeof markup === "string" && markup.includes("<svg")) { n += 1; continue; }
    const elements = node.pseudos && node.pseudos.elements;
    if (!elements) continue;
    const hit = Object.values(elements).some((el) => {
      const bg = measured(el && el.backgroundImage);
      return typeof bg === "string" && bg.includes("svg");
    });
    if (hit) n += 1;
  }
  for (const asset of assets) if (assetIsSvg(asset)) n += 1;
  return n;
}

function assetName(asset) {
  const alt = asText(asset.alt);
  if (alt && alt.trim()) return alt.trim().slice(0, 80);
  const path = asText(asset.usablePath);
  if (path) return basename(path).slice(0, 80);
  const url = asText(asset.originalUrl);
  if (url && url.startsWith("http")) return url.split("?")[0].split("/").pop().slice(0, 80);
  if (url && url.startsWith("data:image/svg")) return "svg";
  return asset.kind || null;
}

function imageNames(digest) {
  const names = [];
  for (const asset of digest.assets || []) {
    const name = assetName(asset);
    if (!name || names.includes(name)) continue;
    names.push(name);
    if (names.length === 12) break;
  }
  return names;
}

function hasControl(nodes) {
  return Object.values(nodes).some((node) => node.role === "control" || node.tag === "button");
}

function nestedDigestIds(rootId, digestRoots, parentOf) {
  if (!rootId) return [];
  const nested = [];
  for (const [id, otherRoot] of digestRoots) {
    if (!otherRoot || otherRoot === rootId) continue;
    let cur = otherRoot;
    const seen = new Set();
    while (cur && !seen.has(cur)) {
      if (cur === rootId) { nested.push(id); break; }
      seen.add(cur);
      cur = parentOf.get(cur) || null;
    }
  }
  nested.sort();
  return nested;
}

function digestFacts(item, digest, candidateOf, digestRoots, parentOf) {
  const nodes = digest.nodes || {};
  const roots = (digest.component && digest.component.rootIds) || item.rootIds || [];
  const rootId = roots[0] || null;
  const root = rootId ? nodes[rootId] : null;
  const geo = root && root.geometry && root.geometry.status === "value" ? root.geometry : null;
  const headings = [];
  const text = [];
  const seen = new Set();
  for (const node of Object.values(nodes)) {
    const heading = /^h[1-6]$/.test(node.tag || "");
    for (const raw of ownTexts(node)) {
      const s = clean(raw);
      if (!s || seen.has(s)) continue;
      seen.add(s);
      const line = s.length > 160 ? s.slice(0, 157) + "..." : s;
      if (heading) {
        if (headings.length < 24) headings.push({ tag: node.tag, text: line });
      } else if (text.length < 40) text.push(line);
    }
  }
  const assets = digest.assets || [];
  return {
    id: item.id,
    type: item.type || null,
    root: rootId,
    candidate: rootId ? candidateOf.get(rootId) || null : null,
    box: boxOf(geo ? { x: geo.x, y: geo.y, width: geo.width, height: geo.height } : null),
    headings,
    text,
    images: imageNames(digest),
    svg: svgCount(nodes, assets),
    control: hasControl(nodes),
    nested: nestedDigestIds(rootId, digestRoots, parentOf),
  };
}

export function buildSectionFacts(capDir) {
  const structure = JSON.parse(readFileSync(join(capDir, "structure.json"), "utf8"));
  const index = JSON.parse(readFileSync(join(capDir, "digests/index.json"), "utf8"));
  const nodes = structure.nodes || {};
  const viewport = structure.viewport || {};
  const width = viewport.width || 0;
  const parentOf = new Map();
  for (const [id, node] of Object.entries(nodes)) parentOf.set(id, node.parentId || null);
  const candidateOf = new Map();
  const candidateRoots = new Set();
  const candidates = (structure.sectionCandidates || []).map((c) => {
    for (const id of c.memberIds || []) if (!candidateOf.has(id)) candidateOf.set(id, c.id);
    for (const id of c.rootIds || []) candidateRoots.add(id);
    const ev = (c.evidence || [])[0] || {};
    return {
      id: c.id,
      kind: c.kind,
      tag: ev.tag || null,
      position: ev.position || null,
      rootIds: c.rootIds || [],
      memberIds: c.memberIds || [],
      box: boxOf(ev.box),
    };
  });
  const wide = [];
  const edges = [];
  const pinned = [];
  for (const [id, node] of Object.entries(nodes)) {
    const box = boxOf(node.box);
    if (!box) continue;
    const position = node.render && node.render.position;
    if (position === "fixed" || position === "sticky") pinned.push({ id, tag: node.tag || null, position, box });
    const childOfCandidate = candidateRoots.has(node.parentId);
    if (width && box.h >= 40 && (box.w >= width * 0.9 || childOfCandidate)) {
      wide.push({ id, parentId: node.parentId || null, tag: node.tag || null, position: position || null, box });
    }
    if (width && box.h >= 40 && (box.w >= width * 0.5 || childOfCandidate)) {
      edges.push({ id, parentId: node.parentId || null, tag: node.tag || null, position: position || null, box });
    }
  }
  const byBox = (a, b) => a.box.y - b.box.y || a.box.x - b.box.x || (a.id < b.id ? -1 : 1);
  wide.sort(byBox);
  edges.sort(byBox);
  pinned.sort(byBox);
  const digestRoots = (index.digests || []).map((item) => [item.id, (item.rootIds || [])[0] || null]);
  const digests = (index.digests || []).map((item) => {
    const digest = JSON.parse(readFileSync(join(capDir, "digests", item.file), "utf8"));
    return digestFacts(item, digest, candidateOf, digestRoots, parentOf);
  });
  return {
    url: structure.url || null,
    title: structure.title || null,
    viewport: { width: viewport.width || null, height: viewport.height || null },
    candidates,
    pinned,
    wide,
    edges,
    digests,
  };
}

function main() {
  const slug = arg("slug");
  const width = arg("width", "1440");
  if (!slug) {
    console.error("usage: section-facts.mjs --slug <slug> [--width 1440] [--out file]");
    process.exit(2);
  }
  const capDir = join(repo, "Database/digest/nesting", slug, width, "default");
  try { statSync(capDir); }
  catch {
    console.error("missing capture " + capDir);
    process.exit(2);
  }
  const started = Date.now();
  const facts = buildSectionFacts(capDir);
  const json = JSON.stringify(facts, null, 1) + "\n";
  const out = arg("out", join(capDir, "section-facts.json"));
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, json);
  console.log(JSON.stringify({
    slug,
    width,
    out,
    bytes: Buffer.byteLength(json),
    ms: Date.now() - started,
    candidates: facts.candidates.length,
    pinned: facts.pinned.length,
    wide: facts.wide.length,
    edges: facts.edges.length,
    digests: facts.digests.length,
  }));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
