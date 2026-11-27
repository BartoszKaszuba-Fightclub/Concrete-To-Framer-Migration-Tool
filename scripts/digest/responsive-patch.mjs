#!/usr/bin/env node
// Responsive patch: what changes in one section between the desktop build and a narrower width.
//
// Matches nodes by selector (stable across widths), compares the layout plan and the
// font size and line height at the two widths, and writes a patch list for the
// Framer replica variant. A section that needs structure changes a replica cannot
// make (wrapper frames, moved children, nodes at one width only) is marked
// "needs-worker". Nothing here talks to Framer.
//
// Usage: node scripts/digest/responsive-patch.mjs
//   --base-structure <1200 structure.json> --base-digest <1200 digest.json>
//   --target-structure <w structure.json>  --target-digest <w digest.json>
//   --organism <name> --width <w> [--out patch.json]

import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const a = process.argv.slice(2);
const arg = (k) => { const i = a.indexOf(`--${k}`); return i >= 0 ? a[i + 1] : null; };
const need = ["base-structure", "base-digest", "target-structure", "target-digest", "organism", "width"];
for (const k of need) if (!arg(k)) { console.error(`missing --${k}`); process.exit(2); }

const load = (f) => JSON.parse(readFileSync(f, "utf8"));
const here = dirname(fileURLToPath(import.meta.url));
const plan = (digestFile) =>
  JSON.parse(execFileSync("node", [join(here, "layout-plan.mjs"), digestFile], { encoding: "utf8", maxBuffer: 1 << 26 })).plans;

const bs = load(arg("base-structure")).nodes, ts = load(arg("target-structure")).nodes;
const bd = load(arg("base-digest")).nodes, td = load(arg("target-digest")).nodes;
const bp = Object.fromEntries(plan(arg("base-digest")).map((p) => [p.id, p]));
const tp = Object.fromEntries(plan(arg("target-digest")).map((p) => [p.id, p]));

const bySelector = {};
for (const [id, n] of Object.entries(ts)) (bySelector[n.selector] ||= []).push(id);

const type = (d, id) => {
  const v = d[id] && d[id].styles && d[id].styles.typography && d[id].styles.typography.value;
  if (!v) return null;
  const g = (k) => (v[k] && v[k].value) || null;
  return { fontSize: g("fontSize"), lineHeight: g("lineHeight") };
};
const px = (v) => (v == null ? null : /px$/.test(String(v)) ? String(v) : `${v}px`);
const MAP = { width: "width", height: "height", padding: "padding", gap: "gap", direction: "stackDirection", alignment: "stackAlignment", distribution: "stackDistribution" };

// Parent of each target plan node, for the fill rule below.
const tParent = {};
for (const t of Object.values(tp)) for (const c of t.order || []) tParent[c] = t;
const num = (v) => (/px$/.test(String(v)) ? parseFloat(v) : null);
const pad = (v) => { const s = String(v || "0px").split(/\s+/).map((x) => parseFloat(x) || 0); return { top: s[0], right: s[1] ?? s[0], bottom: s[2] ?? s[0], left: s[3] ?? s[1] ?? s[0] }; };
// A px width copied from the live page breaks when Framer's text metrics differ by a pixel.
// When the live child fills its parent's inner width, write "1fr" (fill) instead.
const fills = (t, tid) => {
  const par = tParent[tid], w = num(t.width);
  if (!par || par.layout !== "stack" || w == null || num(par.width) == null) return false;
  const pp = pad(par.padding), inner = num(par.width) - pp.left - pp.right;
  if (par.direction !== "horizontal") return Math.abs(w - inner) <= 1;
  const sib = (par.order || []).map((c) => tp[c]).filter(Boolean), ws = sib.map((s) => num(s.width));
  if (ws.some((x) => x == null) || Math.max(...ws) - Math.min(...ws) > 1) return false;
  return Math.abs(ws.reduce((a, b) => a + b, 0) + (num(par.gap) || 0) * (ws.length - 1) - inner) <= 2;
};

const patches = [], blockers = [], listed = new Set(), live = {};
for (const [id, p] of Object.entries(bp)) {
  const sel = bs[id] && bs[id].selector;
  const hits = sel ? bySelector[sel] || [] : [];
  if (hits.length !== 1 || !tp[hits[0]]) { blockers.push({ node: id, why: "no single match at target width" }); continue; }
  const tid = hits[0]; listed.add(tid);
  const t = tp[tid];
  const g = td[tid] && td[tid].geometry;
  if (g && g.status === "value") live[id] = [Math.round(g.width * 100) / 100, Math.round(g.height * 100) / 100];
  // A frame may switch between stack and grid: a replica can set "layout" on an existing layer
  // (tested on the Framer branch fix-test-sweep). Any other kind change still needs a worker.
  const layoutSwitch = p.kind === "frame" && t.kind === "frame" && p.layout !== t.layout
    && ["stack", "grid"].includes(p.layout) && ["stack", "grid"].includes(t.layout)
    && (p.order || []).length === (t.order || []).length;
  // Structure differences a replica cannot follow are blockers. Sizes, padding and type still get
  // patched for such a node, so the replica comes as close as it can; only the layout fields are skipped.
  if (p.kind !== t.kind) { blockers.push({ node: id, why: `kind changes: ${p.kind} -> ${t.kind}` }); continue; }
  let keepLayout = true;
  if (!layoutSwitch && p.layout !== t.layout) { blockers.push({ node: id, why: `layout changes: ${p.layout} -> ${t.layout}` }); keepLayout = false; }
  if ((p.rowFrames || []).length !== (t.rowFrames || []).length) { blockers.push({ node: id, why: "wrapper row frames differ" }); keepLayout = false; }
  if ((p.order || []).length !== (t.order || []).length) { blockers.push({ node: id, why: "child count differs" }); keepLayout = false; }
  const set = {}, from = {};
  if (layoutSwitch && keepLayout) {
    set.layout = t.layout; from.layout = p.layout;
    if (t.layout === "grid") { set.gridColumnCount = t.gridColumnCount; set.gap = t.gap; from.gap = p.gap; }
    else { set.stackDirection = t.direction; from.stackDirection = p.direction; }
  }
  const LAYOUT_FIELDS = ["direction", "alignment", "distribution", "gap"];
  for (const [k, fk] of Object.entries(MAP)) if (p[k] !== t[k] && t[k] !== undefined && (keepLayout || !LAYOUT_FIELDS.includes(k))) { set[fk] = t[k]; from[fk] = p[k]; }
  if (fills(t, tid) && p.width !== "1fr") { set.width = "1fr"; from.width = p.width; }
  // A frame with its own glyphs (a link or button with text and an icon): the plan's padding leaves
  // room for the text, but in Framer the text is a layer inside the padding. Keep the base padding.
  if (t.ownText && set.padding) { delete set.padding; delete from.padding; }
  // Spacers are extra empty frames in the desktop build, one right before each `before` child.
  // A replica cannot add or remove one, so only a resize works. Same children and same axis required.
  const bsp = p.spacers || [], tsp = t.spacers || [];
  if (bsp.length || tsp.length) {
    const toTarget = (bid) => { const [head, ...rest] = bid.split("/"); const h = bs[head] && bySelector[bs[head].selector]; return h && h.length === 1 ? [h[0], ...rest].join("/") : null; };
    const tmap = Object.fromEntries(tsp.map((s) => [s.before, s.size]));
    const axis = t.direction === "horizontal" ? "width" : "height";
    let bad = null;
    if (tsp.length !== bsp.length) bad = `spacer count differs: ${bsp.length} -> ${tsp.length}`;
    else if (bsp.length && (t.layout !== "stack" || p.direction !== t.direction)) bad = "spacer axis or layout changes";
    else for (const s of bsp) { const tb = toTarget(s.before); if (!tb || !(tb in tmap)) { bad = "spacer before a child that has none at target width"; break; } }
    if (bad) {
      blockers.push({ node: id, why: bad });
      // No spacers at 1200 but spacers at this width: the gaps became uneven. Use the median spacer as the gap.
      if (!bsp.length && keepLayout && t.layout === "stack") { const z = tsp.map((x) => num(x.size)).filter((x) => x != null).sort((a, b) => a - b); if (z.length) { set.gap = `${z[Math.floor(z.length / 2)]}px`; from.gap = p.gap; } }
    }
    else for (const s of bsp) {
      const size = tmap[toTarget(s.before)];
      if (size !== s.size) patches.push({ node: s.before, selector: bs[s.before.split("/")[0]] && bs[s.before.split("/")[0]].selector, tag: "spacer", kind: "spacer-before", parent: id, set: { [axis]: size }, from: { [axis]: s.size } });
    }
  }
  const bt = type(bd, id), tt = type(td, tid);
  if (bt && tt) for (const k of ["fontSize", "lineHeight"]) if (bt[k] !== tt[k] && tt[k]) { set[k] = px(tt[k]); from[k] = px(bt[k]); }
  if (JSON.stringify(p.absoluteChildren || []) !== JSON.stringify(t.absoluteChildren || [])) {
    patches.push({ node: id, selector: sel, tag: p.tag, kind: "absolute-children", set: {}, absoluteChildren: t.absoluteChildren || [], from: { absoluteChildren: p.absoluteChildren || [] } });
  }
  if (Object.keys(set).length) patches.push({ node: id, selector: sel, tag: p.tag, set, from });
}
for (const tid of Object.keys(tp)) if (!listed.has(tid) && tp[tid].kind !== "skip") blockers.push({ node: tid, why: "only at target width" });

// absoluteChildren entries become left/top/width/height on the child itself.
for (const pt of patches.filter((x) => x.kind === "absolute-children")) {
  for (const c of pt.absoluteChildren) {
    const csel = ts[c.id] && ts[c.id].selector;
    const bid = Object.keys(bs).find((k) => bs[k].selector === csel);
    if (bid) patches.push({ node: bid, selector: csel, tag: bs[bid].tag, set: { left: c.left, top: c.top, width: c.width, height: c.height }, from: {}, note: "absolute child" });
  }
}
const merged = {};
for (const pt of patches.filter((x) => x.kind !== "absolute-children")) {
  const key = pt.kind === "spacer-before" ? `spacer:${pt.node}` : pt.node;
  merged[key] = merged[key] ? { ...merged[key], set: { ...merged[key].set, ...pt.set } } : pt;
}
const out = {
  organism: arg("organism"), width: Number(arg("width")),
  status: blockers.length ? "needs-worker" : "patchable",
  patches: Object.values(merged), blockers, live,
};
const text = JSON.stringify(out, null, 1);
if (arg("out")) writeFileSync(arg("out"), text); else console.log(text);
console.error(`${out.organism} @${out.width}: ${out.status}, ${out.patches.length} patches, ${out.blockers.length} blockers`);
