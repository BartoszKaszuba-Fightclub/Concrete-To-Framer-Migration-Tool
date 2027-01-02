#!/usr/bin/env node
// Responsive patch: what changes in one section between the desktop build and a narrower width.
//
// Matches nodes by selector (stable across widths), compares the layout plan and the
// font size and line height at the two widths, and writes a patch list for the
// Framer replica variant. The narrow width is planned with the frames of the desktop plan,
// because a replica can only change the layers the desktop build has: a row that reads as one
// column on a phone is then the same frames, turned vertical. A structure difference a replica
// cannot follow (a moved child, a new wrapper, a text that becomes a frame) blocks only the layers it touches:
// the section is "partial" and the rest of the edit list still applies. Layers hidden
// at 1440 that show at this width are listed in "shown" (bp-extra.mjs builds them).
// Nothing here talks to Framer.
//
// Usage: node scripts/digest/responsive-patch.mjs
//   --base-structure <1440 structure.json> --base-digest <1440 digest.json>
//   --target-structure <w structure.json>  --target-digest <w digest.json>
//   --organism <name> --width <w> [--out patch.json]

import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { tmpdir } from "node:os";

const a = process.argv.slice(2);
const arg = (k) => { const i = a.indexOf(`--${k}`); return i >= 0 ? a[i + 1] : null; };
const need = ["base-structure", "base-digest", "target-structure", "target-digest", "organism", "width"];
for (const k of need) if (!arg(k)) { console.error(`missing --${k}`); process.exit(2); }

const load = (f) => JSON.parse(readFileSync(f, "utf8"));
const here = dirname(fileURLToPath(import.meta.url));
const plan = (digestFile, ...more) =>
  JSON.parse(execFileSync("node", [join(here, "layout-plan.mjs"), digestFile, ...more], { encoding: "utf8", maxBuffer: 1 << 26 })).plans;

const bs = load(arg("base-structure")).nodes, ts = load(arg("target-structure")).nodes;
const bd = load(arg("base-digest")).nodes, td = load(arg("target-digest")).nodes;
const bp = Object.fromEntries(plan(arg("base-digest")).map((p) => [p.id, p]));

// The planner drops wrappers that add nothing at the width it reads. Which ones add nothing differs
// per width (a text column in a desktop row is just a margin once the row is a column), so a narrow
// plan of its own would not have the desktop's frames, and the layers would look moved. Plan the
// narrow width with the desktop's decisions instead: lift the wrappers the desktop plan dropped, keep
// the ones it kept, and measure every frame from this width's boxes.
const DROPPED = new Set(["pass-through wrapper", "folded into parent", "text column", "text shell", "absolute holder", "unpainted component root"]);
const keptAs = new Map(), droppedSel = new Set();
for (const p of Object.values(bp)) {
  const sel = !p.synthetic && bs[p.id] && bs[p.id].selector;
  if (!sel) continue;
  if (p.kind !== "skip") keptAs.set(sel, p.kind === "instance" ? p.component : null);
  else if (DROPPED.has(p.reason)) droppedSel.add(sel);
}
const digest = load(arg("target-digest"));
// A wrapper the 1440 digest left out, around elements it has, was never built either.
const inBase = new Set(Object.keys(bd).map((id) => bs[id] && bs[id].selector).filter(Boolean));
const onPage = new Set(Object.values(bs).map((n) => n.selector));
const holdsBase = (id) => ((digest.nodes[id] && digest.nodes[id].children) || []).some((c) => (ts[c] && inBase.has(ts[c].selector)) || holdsBase(c));
const dropped = (id) => ts[id] && (droppedSel.has(ts[id].selector) || (onPage.has(ts[id].selector) && !inBase.has(ts[id].selector) && holdsBase(id)));
const lift = (id) => (dropped(id) && digest.nodes[id] ? (digest.nodes[id].children || []).flatMap(lift) : [id]);
for (const n of Object.values(digest.nodes)) if (n.children) n.children = n.children.flatMap(lift);
digest.component.rootIds = digest.component.rootIds.flatMap(lift);
const bySelector = {};
for (const [id, n] of Object.entries(ts)) (bySelector[n.selector] ||= []).push(id);

// A desktop frame that wraps its content holds row frames in Framer. The narrow digest gets the same
// rows, so each one is laid out from its own members at this width.
const targetOf = (bid) => { const h = (bs[bid] && bySelector[bs[bid].selector]) || []; return h.length === 1 && digest.nodes[h[0]] ? h[0] : null; };
const rect = (id) => { const g = digest.nodes[id] && digest.nodes[id].geometry; return g && g.status === "value" && g.width > 0 && g.height > 0 ? g : null; };
const addRow = (rid) => {
  const members = ((bp[rid] && bp[rid].order) || []).map((c) => (c.includes("/") ? addRow(c) : targetOf(c))).filter((c) => c && rect(c));
  if (!members.length) return null;
  const r = members.map(rect);
  const x = Math.min(...r.map((g) => g.x)), y = Math.min(...r.map((g) => g.y));
  const geometry = { status: "value", x, y, width: Math.max(...r.map((g) => g.x + g.width)) - x, height: Math.max(...r.map((g) => g.y + g.height)) - y };
  digest.nodes[rid] = { id: rid, tag: "div", role: "node", children: members, geometry, layout: { display: "flex", position: "static", visibility: "visible" }, styles: {} };
  return rid;
};
const inside = (id) => (id.includes("/") ? digest.nodes[id].children.flatMap((c) => [c, ...inside(c)]) : []);
for (const p of Object.values(bp)) {
  const fid = !p.synthetic && p.kind === "frame" && (p.order || []).some((c) => c.includes("/")) && targetOf(p.id);
  if (!fid) continue;
  const rows = p.order.filter((c) => c.includes("/")).map(addRow).filter(Boolean);
  if (!rows.length) continue;
  const used = new Set(rows.flatMap(inside));
  digest.nodes[fid].children = [...rows, ...(digest.nodes[fid].children || []).filter((c) => !used.has(c))];
  // Rows that sit under each other span their parent's inner width, as the desktop rows do.
  const g = rows.map(rect), outer = rect(fid);
  const under = g.every((a, i) => g.every((b, j) => i === j || a.y >= b.y + b.height - 1 || b.y >= a.y + a.height - 1));
  if (!under || !outer) continue;
  const left = Math.max(outer.x, Math.min(...g.map((r) => r.x)));
  const width = outer.x + outer.width - (left - outer.x) - left;
  for (const r of rows) digest.nodes[r].geometry = { ...digest.nodes[r].geometry, x: left, width };
}
const kinds = Object.fromEntries(Object.keys(digest.nodes).filter((id) => id.includes("/") || (ts[id] && keptAs.has(ts[id].selector)))
  .map((id) => [id, id.includes("/") ? null : keptAs.get(ts[id].selector)]));
const stem = (arg("out") || join(tmpdir(), `bp-${process.pid}.json`)).replace(/\.json$/, "");
writeFileSync(`${stem}.frames.json`, JSON.stringify(digest));
writeFileSync(`${stem}.kinds.json`, JSON.stringify(kinds));
const tp = Object.fromEntries(plan(`${stem}.frames.json`, "--fixed", `${stem}.kinds.json`).map((p) => [p.id, p]));

const type = (d, id) => {
  const v = d[id] && d[id].styles && d[id].styles.typography && d[id].styles.typography.value;
  if (!v) return null;
  const g = (k) => (v[k] && v[k].value) || null;
  return { fontSize: g("fontSize"), lineHeight: g("lineHeight") };
};
const px = (v) => (v == null ? null : /px$/.test(String(v)) ? String(v) : `${v}px`);
const MAP = { width: "width", height: "height", padding: "padding", gap: "gap", direction: "stackDirection", alignment: "stackAlignment", distribution: "stackDistribution", wrap: "stackWrapEnabled" };

// Parent of each target plan node, for the fill rule below.
const tParent = {};
for (const t of Object.values(tp)) for (const c of t.order || []) tParent[c] = t;
const num = (v) => (/px$/.test(String(v)) ? parseFloat(v) : null);
const pad = (v) => { const s = String(v || "0px").split(/\s+/).map((x) => parseFloat(x) || 0); return { top: s[0], right: s[1] ?? s[0], bottom: s[2] ?? s[0], left: s[3] ?? s[1] ?? s[0] }; };
// A px width copied from the live page breaks when Framer's text metrics differ by a pixel.
// When the live child fills its parent's inner width, write "1fr" (fill) instead.
const fills = (t, tid) => {
  const par = tParent[tid], w = num(t.width);
  // A row frame beside another row hugs its content, so a child cannot fill it.
  if (par && par.id.includes("/") && tParent[par.id] && tParent[par.id].direction === "horizontal") return false;
  if (!par || par.layout !== "stack" || w == null || num(par.width) == null) return false;
  const pp = pad(par.padding), inner = num(par.width) - pp.left - pp.right;
  if (par.direction !== "horizontal") return Math.abs(w - inner) <= 1;
  const sib = (par.order || []).map((c) => tp[c]).filter(Boolean), ws = sib.map((s) => num(s.width));
  if (ws.some((x) => x == null) || Math.max(...ws) - Math.min(...ws) > 1) return false;
  return Math.abs(ws.reduce((a, b) => a + b, 0) + (num(par.gap) || 0) * (ws.length - 1) - inner) <= 2;
};

// Selector maps both ways, the parent of each base node (row frames see through to the real parent),
// and which base nodes still show at the target width.
const baseBySelector = {};
for (const [id, n] of Object.entries(bs)) (baseBySelector[n.selector] ||= []).push(id);
const b2t = (bid) => { if (bid.includes("/")) return tp[bid] ? bid : null; const s = bs[bid] && bs[bid].selector, h = s ? bySelector[s] || [] : []; return h.length === 1 ? h[0] : h.length > 1 ? "ambiguous" : null; };
const t2b = (tid) => { if (tid.includes("/")) return bp[tid] ? tid : null; const s = ts[tid] && ts[tid].selector, h = s ? baseBySelector[s] || [] : []; return h.length === 1 ? h[0] : null; };
const flat = (p) => p.order || [];
const known = (bid) => bid.includes("/") || !!bs[bid];
const bParent = {}, tReal = {};
for (const p of Object.values(bp)) if (p.kind === "frame") for (const c of flat(p)) bParent[c] = p.id;
for (const t of Object.values(tp)) if (t.kind === "frame") for (const c of flat(t)) tReal[c] = t.id;
const shows = (bid) => { const t = b2t(bid); return !!(t && t !== "ambiguous" && tp[t] && tp[t].kind !== "skip"); };
const same = (x, y) => x.length === y.length && x.every((v, i) => v === y[i]);
// A ::before or ::after layer is named by its host's id and its ending. The host decides whether it shows.
const LAYER = /::(before|after)$/;
const isLayer = (id) => LAYER.test(id);
const hostOfLayer = (id) => id.replace(LAYER, "");
// A layer's left and top sit in its host's absoluteChildren (a text host keeps them on its wrapper).
const absOf = (pl) => { const h = pl && pl.kind === "text" && pl.wrapper ? pl.wrapper : pl; return (h && h.absoluteChildren) || []; };
// A wrapper that the target does not have can still hold layers that show there (that capture drops or
// folds it). Hiding it would hide them too.
const holds = (bid) => flat(bp[bid] || {}).some((c) => shows(c) || holds(c));

// A structure difference blocks only the layers it touches (blocker.layers). The rest of the edit list
// is still written and applied. Differences a replica can follow become edits:
//   a layer that is gone or hidden at the target width        -> visible: false
//   a layer hidden at 1440 that shows at the target width     -> listed in "shown"; bp-extra.mjs builds it hidden
//   spacers that do not fit the target spacing                -> spacers hidden, the target gap
//   row frames (wrapped rows at 1440)                         -> each row laid out like any other frame
//   the same children in another order                        -> $order
const patches = [], blockers = [], listed = new Set(), live = {}, shown = [], notes = [];
const block = (node, why, layers = [node]) => blockers.push({ node, why, layers });
for (const [id, p] of Object.entries(bp)) {
  if (isLayer(id)) continue; // layers: see the layer loop below
  const row = !!p.synthetic;
  const sel = bs[id.split("/")[0]] && bs[id.split("/")[0]].selector;
  const tid = b2t(id);
  if (p.kind === "skip") { if (shows(id)) shown.push(id); continue; }
  if (tid === "ambiguous") { block(id, "more than one element at target width has this selector"); continue; }
  const t = tid && tp[tid];
  if (!t || t.kind === "skip") {
    // Gone at this width. Hide only the topmost hidden layer: its children go with it.
    const par = bParent[id];
    if (holds(id)) notes.push(`${id}: not found at target width, kept because layers inside it show there`);
    else if (!(par && !shows(par) && !holds(par))) patches.push({ node: id, selector: sel, tag: p.tag, kind: "hide", set: { visible: false }, from: {} });
    continue;
  }
  listed.add(tid);
  const g = td[tid] && td[tid].geometry;
  if (g && g.status === "value") live[id] = [Math.round(g.width * 100) / 100, Math.round(g.height * 100) / 100];
  const set = {}, from = {};
  if (p.kind !== t.kind) {
    // A text that becomes a frame (or the reverse) needs another layer. Sizes still follow.
    block(id, `kind changes: ${p.kind} -> ${t.kind}`);
    for (const k of ["width", "height"]) if (p[k] !== t[k] && t[k] !== undefined) { set[k] = t[k]; from[k] = p[k]; }
    if (Object.keys(set).length) patches.push({ node: id, selector: sel, tag: p.tag, set, from });
    continue;
  }
  // A frame may switch between stack and grid: a replica can set "layout" on an existing layer
  // (tested on the Framer branch fix-test-sweep).
  const layoutSwitch = p.kind === "frame" && p.layout !== t.layout
    && ["stack", "grid"].includes(p.layout) && ["stack", "grid"].includes(t.layout);
  let keepLayout = true;
  if (!layoutSwitch && p.layout !== t.layout) { block(id, `layout changes: ${p.layout} -> ${t.layout}`); keepLayout = false; }
  if (p.kind === "frame") {
    // Children: the visible 1440 children against the target children, both as 1440 ids.
    const bVis = flat(p).filter(shows);
    const tKids = [];
    for (const tc of flat(t)) {
      const bc = t2b(tc);
      if (!bc || !known(bc)) continue; // only at this width: reported below, and no reason to keep the desktop layout
      if (!bp[bc] || bp[bc].kind === "skip") continue; // hidden at 1440: an extra layer (bp-extra.mjs)
      if (bParent[bc] !== id) { block(bc, `moves from ${bParent[bc] || "outside this digest"} into ${id} at target width`, [bc, id]); keepLayout = false; continue; }
      tKids.push(bc);
    }
    for (const c of bVis) if (!tKids.includes(c) && bp[c] && (() => { const x = b2t(c); return x && tp[x] && tReal[x] && t2b(tReal[x]) !== id; })()) {
      block(c, `moves out of ${id} at target width`, [c, id]); keepLayout = false;
    }
    const bOrder = bVis.filter((c) => tKids.includes(c)), tOrder = tKids.filter((c) => bOrder.includes(c));
    if (keepLayout && !same(bOrder, tOrder) && bOrder.length === tOrder.length) {
      set.$order = tOrder; from.$order = bOrder;
    }
  }
  if (layoutSwitch && keepLayout) {
    set.layout = t.layout; from.layout = p.layout;
    if (t.layout === "grid") { set.gridColumnCount = t.gridColumnCount; set.gap = t.gap; from.gap = p.gap; }
    else { set.stackDirection = t.direction; from.stackDirection = p.direction; }
  }
  const LAYOUT_FIELDS = ["direction", "alignment", "distribution", "gap", "wrap"];
  for (const [k, fk] of Object.entries(MAP)) if (p[k] !== t[k] && t[k] !== undefined && (keepLayout || !LAYOUT_FIELDS.includes(k))) { set[fk] = t[k]; from[fk] = p[k]; }
  if (fills(t, tid) && p.width !== "1fr") { set.width = "1fr"; from.width = p.width; }
  // The desktop build may hold a frame's side padding inside its width ("1132 with 12px padding" built as
  // 1108 without). The pixels match at 1440; once the width changes, the padding has to be set too.
  if (set.width !== undefined && set.padding === undefined && t.kind === "frame" && t.padding && (pad(t.padding).left || pad(t.padding).right)) { set.padding = t.padding; from.padding = p.padding; }
  // A frame with its own glyphs (a link or button with text and an icon): the plan's padding leaves
  // room for the text, but in Framer the text is a layer inside the padding. Keep the base padding.
  if (t.ownText && set.padding) { delete set.padding; delete from.padding; }
  // Spacers are extra empty frames in the desktop build, one right before each `before` child.
  // Same children and same axis: resize them. Otherwise hide them and use the target spacing as the gap.
  const bsp = p.spacers || [], tsp = t.spacers || [];
  if (bsp.length || tsp.length) {
    const toTarget = (bid) => { const [head, ...rest] = bid.split("/"); const h = b2t(head); return h && h !== "ambiguous" ? [h, ...rest].join("/") : null; };
    const tmap = Object.fromEntries(tsp.map((s) => [s.before, s.size]));
    const axis = t.direction === "horizontal" ? "width" : "height";
    let fits = tsp.length === bsp.length && t.layout === "stack" && p.direction === t.direction;
    if (fits) for (const s of bsp) { const tb = toTarget(s.before); if (!tb || !(tb in tmap)) { fits = false; break; } }
    const spKey = (s) => ({ node: s.before, selector: bs[s.before.split("/")[0]] && bs[s.before.split("/")[0]].selector, tag: "spacer", kind: "spacer-before", parent: id });
    if (fits) for (const s of bsp) {
      const size = tmap[toTarget(s.before)];
      if (size !== s.size) patches.push({ ...spKey(s), set: { [axis]: size }, from: { [axis]: s.size } });
    }
    else {
      for (const s of bsp) patches.push({ ...spKey(s), set: { visible: false }, from: {} });
      if (keepLayout && t.layout === "stack" && tsp.length) {
        // Uneven spacing at the target width: the median spacer as the gap is the closest a replica gets.
        const z = tsp.map((x) => num(x.size)).filter((x) => x != null).sort((a, b) => a - b);
        set.gap = `${z[Math.floor(z.length / 2)]}px`; from.gap = p.gap;
        notes.push(`${id}: spacing differs per child at target width; gap set to the median spacer (${set.gap})`);
      } else notes.push(`${id}: 1440 spacers hidden, target gap used`);
    }
  }
  // Opacity can change per width (a decoration that fades on narrow screens).
  const op = (d, x) => { const o = d[x] && d[x].layout && d[x].layout.opacity; return o && o.status === "value" ? Number(o.value) : 1; };
  if (op(bd, id) !== op(td, tid)) { set.opacity = op(td, tid); from.opacity = op(bd, id); }
  const bt = type(bd, id), tt = type(td, tid);
  if (bt && tt) for (const k of ["fontSize", "lineHeight"]) if (bt[k] !== tt[k] && tt[k]) { set[k] = px(tt[k]); from[k] = px(bt[k]); }
  if (JSON.stringify(p.absoluteChildren || []) !== JSON.stringify(t.absoluteChildren || [])) {
    patches.push({ node: id, selector: sel, tag: p.tag, kind: "absolute-children", set: {}, absoluteChildren: t.absoluteChildren || [], from: { absoluteChildren: p.absoluteChildren || [] } });
  }
  // A row fills its parent as it does at 1440. Beside another row it hugs its content instead.
  if (row) {
    delete set.width; delete set.height; delete from.width; delete from.height;
    const par = tp[tReal[tid]];
    if (par && par.direction === "horizontal") set.width = "auto";
  }
  if (Object.keys(set).length) patches.push({ node: id, selector: sel, tag: row ? "row" : p.tag, ...(row ? { kind: "row" } : {}), set, from });
}
// Layers (::before, ::after). Each 1440 layer is compared with its entry at this width; a layer missing at
// this width is hidden when its host shows there. A host that is gone or hidden takes its layers with it.
for (const [id, p] of Object.entries(bp)) {
  if (!isLayer(id)) continue;
  const host = hostOfLayer(id), end = id.slice(host.length);
  if (!shows(host)) continue;
  const th = b2t(host), tl = th + end, t = tp[tl];
  if (!t) { patches.push({ node: id, tag: p.tag, kind: "hide", set: { visible: false }, from: {} }); continue; }
  listed.add(tl);
  const bA = absOf(bp[host]).find((c) => c.id === id) || {}, tA = absOf(tp[th]).find((c) => c.id === tl) || {};
  const have = { width: p.width, height: p.height, fill: p.fill ?? "transparent", opacity: p.opacity ?? 1, radius: p.radius ?? "0px", left: bA.left, top: bA.top };
  const want = { width: t.width, height: t.height, fill: t.fill ?? "transparent", opacity: t.opacity ?? 1, radius: t.radius ?? "0px", left: tA.left, top: tA.top };
  const set = {}, from = {};
  for (const k of Object.keys(want)) if (want[k] != null && want[k] !== have[k]) { set[k] = want[k]; from[k] = have[k]; }
  if (Object.keys(set).length) patches.push({ node: id, tag: p.tag, kind: "layer", set, from });
}
// A layer at this width with no 1440 entry: a replica cannot add it. Only a host of the 1440 build is blocked here;
// a host that only this width shows is built with its layers by bp-extra.mjs.
for (const [tid, t] of Object.entries(tp)) {
  if (!isLayer(tid) || t.kind === "skip" || listed.has(tid)) continue;
  const bh = t2b(hostOfLayer(tid)), bid = bh && bh + tid.slice(hostOfLayer(tid).length);
  if (bh && bp[bh] && bp[bh].kind !== "skip" && !bp[bid]) block(bid, `${bid} is drawn only at target width; a replica cannot add a layer`, []);
}

// Target layers with no 1440 element at all: content that only this width has. Only an extra layer
// in the 1440 build can carry them, and it has no capture id to be found by. Layers hidden at 1440 are not here.
for (const tid of Object.keys(tp)) {
  if (listed.has(tid) || isLayer(tid) || tid.includes("/") || tp[tid].kind === "skip") continue;
  const bc = t2b(tid), top = !tReal[tid] || listed.has(tReal[tid]);
  if (bc && bs[bc]) {
    // In the 1440 page but not built there (display none at 1440, so the digest left it out): an extra layer.
    if (top && !(bp[bc] && bp[bc].kind !== "skip") && !shown.includes(bc)) shown.push(bc);
    continue;
  }
  if (tReal[tid] && !t2b(tReal[tid])) continue; // report only the topmost one
  block(tid, "only at target width, no element at 1440", []);
}

// absoluteChildren entries become left/top/width/height on the child itself.
for (const pt of patches.filter((x) => x.kind === "absolute-children")) {
  for (const c of pt.absoluteChildren) {
    // A layer's left, top, width and height came from its own compare above (same source): no second patch.
    if (isLayer(c.id)) continue;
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
// patchable: the edit list covers every layer. partial: some layers are blocked (blockers[].layers),
// the rest of the edit list still applies.
const out = {
  organism: arg("organism"), width: Number(arg("width")),
  status: blockers.length ? "partial" : "patchable",
  patches: Object.values(merged), blockers, shown, notes, live,
};
const text = JSON.stringify(out, null, 1);
if (arg("out")) writeFileSync(arg("out"), text); else console.log(text);
console.error(`${out.organism} @${out.width}: ${out.status}, ${out.patches.length} patches, ${out.blockers.length} blockers, ${out.shown.length} shown`);
