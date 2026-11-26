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

const patches = [], blockers = [], listed = new Set();
for (const [id, p] of Object.entries(bp)) {
  const sel = bs[id] && bs[id].selector;
  const hits = sel ? bySelector[sel] || [] : [];
  if (hits.length !== 1 || !tp[hits[0]]) { blockers.push({ node: id, why: "no single match at target width" }); continue; }
  const tid = hits[0]; listed.add(tid);
  const t = tp[tid];
  // A frame may switch between stack and grid: a replica can set "layout" on an existing layer
  // (tested on the Framer branch fix-test-sweep). Any other kind change still needs a worker.
  const layoutSwitch = p.kind === "frame" && t.kind === "frame" && p.layout !== t.layout
    && ["stack", "grid"].includes(p.layout) && ["stack", "grid"].includes(t.layout)
    && (p.order || []).length === (t.order || []).length;
  if (!layoutSwitch && (p.kind !== t.kind || p.layout !== t.layout)) { blockers.push({ node: id, why: `kind or layout changes: ${p.kind}/${p.layout} -> ${t.kind}/${t.layout}` }); continue; }
  if (JSON.stringify((p.rowFrames || []).length) !== JSON.stringify((t.rowFrames || []).length)) { blockers.push({ node: id, why: "wrapper row frames differ" }); continue; }
  if (JSON.stringify(p.order || []) !== JSON.stringify(t.order || []) && (p.order || []).length !== (t.order || []).length) { blockers.push({ node: id, why: "child count differs" }); continue; }
  const set = {}, from = {};
  if (layoutSwitch) {
    set.layout = t.layout; from.layout = p.layout;
    if (t.layout === "grid") { set.gridColumnCount = t.gridColumnCount; set.gap = t.gap; from.gap = p.gap; }
    else { set.stackDirection = t.direction; from.stackDirection = p.direction; }
  }
  for (const [k, fk] of Object.entries(MAP)) if (p[k] !== t[k] && t[k] !== undefined) { set[fk] = t[k]; from[fk] = p[k]; }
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
    if (bad) { blockers.push({ node: id, why: bad }); continue; }
    for (const s of bsp) {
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
  patches: Object.values(merged), blockers,
};
const text = JSON.stringify(out, null, 1);
if (arg("out")) writeFileSync(arg("out"), text); else console.log(text);
console.error(`${out.organism} @${out.width}: ${out.status}, ${out.patches.length} patches, ${out.blockers.length} blockers`);
