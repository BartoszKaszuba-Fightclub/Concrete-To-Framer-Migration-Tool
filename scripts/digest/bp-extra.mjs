#!/usr/bin/env node
// Extra layers: what 1920, 810 or 390 shows in a section that the 1440 build does not have.
//
// A replica cannot add a layer. Framer's answer is a layer in the primary with visible: false,
// shown on the replica (Framer docs, "Replicas and Breakpoints", "Efficient Replica Use").
// The page has the same DOM at every width, so such a layer is usually in the 1440 capture
// too, display none at 1440 or simply left out of the build roots: it has a 1440 capture id.
//
// Per section this module finds the section scope (the lowest element holding all its build
// roots and no other section's root), compares it at each width with what the 1440 build has,
// and returns one entry per extra layer:
//   { id, anchor, after, build, show: { <width>: { <capture id>: patch } } }
// build: a layer tree for the run program to insert into the 1440 primary, hidden.
// show:  per width, the patches that show and size it on that width's replica.
//
// Also: a wrapper around built layers that paints a background (which a replica cannot add as a
// wrapper) becomes a background layer behind the content ("background": true).
//
// Used by breakpoints.mjs: each run program builds these layers into the 1440 primary, hidden, once.

import { readFileSync, mkdirSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const repo = join(here, "..", "..");
const load = (f) => JSON.parse(readFileSync(f, "utf8"));
// A ::before or ::after layer: its id is its host's id and the ending (n-000302::before).
const LAYER = /::(before|after)$/;
export const planOf = (file) => JSON.parse(execFileSync("node", [join(here, "layout-plan.mjs"), file], { encoding: "utf8", maxBuffer: 1 << 28 })).plans;

// A digest for any element of a capture, by node id. Cached in dir.
export function adhocDigest(nestDir, nodeId, dir, type = "section") {
  const out = join(dir, `adhoc-${nodeId}.json`);
  if (existsSync(out)) return out;
  mkdirSync(dir, { recursive: true });
  execFileSync("node", ["--import", "tsx", join(repo, "scripts/digest/cli.ts"), "--structure", join(nestDir, "structure.json"), "--computed", join(nestDir, "computed.json"),
    "--component-id", `adhoc-${nodeId}`, "--component-type", type, "--root", nodeId, "--out", out], { cwd: repo, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  return out;
}

const r2 = (v) => Math.round(v * 100) / 100;
// A text that is one line on the live page hugs its words (width auto) instead of taking the live px
// width: Framer's font is often wider (Inter for ZType), and a px width then wraps the label onto a
// second line (zeppelin-cat footer at 810: "RENTA / L", 24 px per heading, 120 px in all). The 1440
// build does the same for labels that wrapped inside the source glyph widths.
const oneLine = (N, tid) => {
  const n = N[tid], g = n && n.geometry, ty = n && n.styles && n.styles.typography && n.styles.typography.value;
  const lh = ty && parseFloat(val(ty.lineHeight)), fs = ty && parseFloat(val(ty.fontSize));
  const line = lh || (fs ? fs * 1.3 : null);
  return !!(g && line && g.height > 0 && g.height < line * 1.5);
};
const val = (f) => (f && (f.status === "value" || f.status === "zero") ? f.value : null);
const transparent = (c) => !c || /rgba\([^)]*,\s*0\)$/.test(c.replace(/\s+/g, " ")) || c === "transparent";

// The lowest common ancestor of the roots, or null when it also holds another section's root.
export function sectionScope(nodes, rootIds, otherRootIds) {
  const chain = (id) => { const c = []; for (let x = id; x; x = nodes[x] && nodes[x].parentId) c.push(x); return c; };
  if (!rootIds.length) return null;
  let common = chain(rootIds[0]);
  for (const r of rootIds.slice(1)) { const c = new Set(chain(r)); common = common.filter((x) => c.has(x)); }
  const lca = common[0];
  if (!lca) return null;
  const inside = (id) => chain(id).includes(lca);
  return otherRootIds.some(inside) ? null : lca;
}

// One layer tree from a target-width plan and digest. Names are 1440 capture ids, so the run
// program finds each layer by name, as it does for the rest of the build.
function layerSpec(tid, P, N, nameOf) {
  const p = P[tid], n = N[tid];
  if (p && p.kind === "layer") {
    // A drawn ::before or ::after: a frame with its colour, placed by its host (the caller sets position).
    const name = nameOf(tid);
    if (!name) return null;
    const attrs = { name, width: p.width, height: p.height };
    if (p.fill) attrs.fill = p.fill;
    if (p.opacity != null) attrs.opacity = p.opacity;
    if (p.radius) attrs.radius = p.radius;
    return { type: "FrameNode", attrs };
  }
  if (!p || p.kind === "skip" || !n) return null;
  const name = nameOf(tid);
  if (!name) return null;
  const st = n.styles || {}, g = n.geometry || {};
  const a = { name };
  const bg = val(st.fill && st.fill.backgroundColor);
  if (bg && !transparent(bg)) a.fill = bg;
  const b = st.border && st.border.value;
  if (b) {
    // Framer takes whole pixels for a radius.
    const rad = ["TopLeft", "TopRight", "BottomRight", "BottomLeft"].map((c) => `${Math.round(parseFloat(val(b[`border${c}Radius`])) || 0)}px`);
    if (rad.some((x) => parseFloat(x) > 0)) a.radius = rad.join(" ");
    const bw = parseFloat(val(b.borderTopWidth)) || 0;
    if (bw > 0 && val(b.borderTopStyle) && val(b.borderTopStyle) !== "none") { a.borderWidth = `${bw}px`; a.borderStyle = val(b.borderTopStyle); a.borderColor = val(b.borderTopColor); }
  }
  const op = val(n.layout && n.layout.opacity);
  if (op != null && Number(op) < 1) a.opacity = Number(op);
  const ty = st.typography && st.typography.value;
  const textAttrs = () => {
    const t = {};
    if (ty) {
      for (const k of ["fontSize", "lineHeight"]) if (val(ty[k])) t[k] = val(ty[k]);
      if (val(ty.fontWeight)) t.fontWeight = Number(val(ty.fontWeight));
      if (val(ty.color)) t.textColor = val(ty.color);
      if (val(ty.textTransform) && val(ty.textTransform) !== "none") t.textTransform = val(ty.textTransform);
    }
    return t;
  };
  const size = { width: p.width && !/fills/.test(p.width) ? p.width.replace(/ .*/, "") : `${r2(g.width || 0)}px`, height: p.height || `${r2(g.height || 0)}px` };
  if (p.kind === "text") {
    const text = (val(n.text && n.text.exact) || ((n.text && n.text.runs) || []).map((r) => r.text).join("")).replace(/\s+/g, " ").trim();
    const tnode = { type: "RichTextNode", attrs: { name, text, ...textAttrs(), width: oneLine(N, tid) ? "auto" : size.width } };
    if (!p.wrapper) return tnode;
    tnode.attrs.name = `${name}-text`;
    return { type: "FrameNode", attrs: { ...a, layout: "stack", padding: p.wrapper.padding, width: size.width === "auto" ? "auto" : size.width, height: "auto" }, children: [tnode] };
  }
  if (p.kind === "leaf") {
    const mk = n.boundary && n.boundary.kind === "svg" && val(n.boundary.markup);
    if (mk) {
      const color = (ty && val(ty.color)) || "rgb(0, 0, 0)";
      return { type: "SVGNode", attrs: { name, svg: mk.replace(/currentColor/g, color), width: size.width, height: size.height } };
    }
    return { type: "FrameNode", attrs: { ...a, width: size.width, height: size.height }, image: n.tag === "img" ? n.assetUrl || null : null };
  }
  // frame
  const kids = [];
  const childIds = p.rowFrames && p.rowFrames.length ? null : p.order || [];
  const frameAttrs = { ...a, layout: p.layout === "grid" ? "grid" : "stack", width: size.width, height: size.height, padding: p.padding || "0px" };
  if (p.layout === "grid") { frameAttrs.gridColumnCount = p.gridColumnCount; frameAttrs.gap = p.gap; }
  else {
    frameAttrs.stackDirection = p.direction || "vertical";
    if (p.distribution) frameAttrs.stackDistribution = p.distribution;
    if (p.alignment) frameAttrs.stackAlignment = p.alignment;
    // Spacers are not built for extra layers: the median spacer is the gap.
    const z = (p.spacers || []).map((s) => parseFloat(s.size)).sort((x, y) => x - y);
    frameAttrs.gap = z.length ? `${z[Math.floor(z.length / 2)]}px` : p.gap || "0px";
    // Framer refuses a gap on a space-between/around/evenly stack.
    if (/space/.test(p.distribution || "")) delete frameAttrs.gap;
  }
  if (p.ownText) {
    const own = ((n.text && n.text.runs) || []).filter((r) => r.nodeId === tid || !N[r.nodeId] || !P[r.nodeId]).map((r) => r.text).join("").trim();
    if (own) kids.push({ type: "RichTextNode", attrs: { name: `${name}-text`, text: own, ...textAttrs() } });
  }
  if (childIds) for (const c of childIds) { const s = layerSpec(c, P, N, nameOf); if (s) kids.push(s); }
  else for (const r of p.rowFrames) {
    const rs = { type: "FrameNode", attrs: { name: `${name}/${r.id.split("/")[1]}`, layout: "stack", stackDirection: "horizontal", gap: r.gap, width: "1fr", height: "auto", padding: r.padding || "0px" }, children: [] };
    for (const c of r.order || []) { const s = layerSpec(c, P, N, nameOf); if (s) rs.children.push(s); }
    kids.push(rs);
  }
  for (const ac of p.absoluteChildren || []) {
    const s = layerSpec(ac.id, P, N, nameOf);
    if (s) { Object.assign(s.attrs, { position: "absolute", left: ac.left, top: ac.top, width: ac.width, height: ac.height }); kids.push(s); }
  }
  // A layer goes where its order says (the first child is the lowest): above the listed pictures and
  // below the rest (the pictures move down to make room), at the bottom, or at the top.
  for (const ac of (p.absoluteChildren || []).filter((x) => LAYER.test(x.id) && x.order)) {
    const at = kids.findIndex((k) => k.attrs.name === nameOf(ac.id));
    if (at < 0) continue;
    const [item] = kids.splice(at, 1);
    if (ac.order === "below every other layer") kids.unshift(item);
    else if (ac.order === "above every other layer") kids.push(item);
    else {
      const picks = ac.order.replace(/^above /, "").replace(/, below everything else$/, "").split(", ").map((x) => nameOf(x));
      const low = kids.filter((k) => picks.includes(k.attrs.name)), high = kids.filter((k) => !picks.includes(k.attrs.name));
      kids.splice(0, kids.length, ...low, item, ...high);
    }
  }
  return { type: "FrameNode", attrs: frameAttrs, children: kids };
}

// The patches that size every layer of an extra tree at one width (the program builds it once, hidden).
function showPatches(tid, P, N, nameOf, out = {}) {
  const p = P[tid];
  if (!p || p.kind === "skip") return out;
  const name = nameOf(tid);
  if (!name) return out;
  const s = {};
  const ty = N[tid] && N[tid].styles && N[tid].styles.typography && N[tid].styles.typography.value;
  if (p.width && !/fills/.test(p.width)) s.width = p.kind === "text" && oneLine(N, tid) ? "auto" : p.width.replace(/ .*/, "");
  if (p.kind !== "text" && p.height) s.height = p.height;
  if (p.kind === "frame") {
    if (p.padding) s.padding = p.padding;
    if (p.layout === "stack") { s.stackDirection = p.direction; if (!/space/.test(p.distribution || "")) s.gap = p.gap || "0px"; }
    if (ty && p.ownText) { if (val(ty.fontSize)) s.fontSize = val(ty.fontSize); if (val(ty.lineHeight)) s.lineHeight = val(ty.lineHeight); }
  }
  if (p.kind === "text" && ty) { if (val(ty.fontSize)) s.fontSize = val(ty.fontSize); if (val(ty.lineHeight)) s.lineHeight = val(ty.lineHeight); }
  if (Object.keys(s).length) out[name] = s;
  const kids = p.rowFrames && p.rowFrames.length ? p.rowFrames.flatMap((r) => r.order || []) : p.order || [];
  for (const c of kids) showPatches(c, P, N, nameOf, out);
  // Layers are not in p.order: size, place, colour and opacity at this width, from this frame's absoluteChildren.
  for (const ac of p.absoluteChildren || []) {
    const L = LAYER.test(ac.id) && P[ac.id], ln = L && nameOf(ac.id);
    if (ln) out[ln] = { width: ac.width, height: ac.height, left: ac.left, top: ac.top, fill: L.fill || "transparent", opacity: L.opacity ?? 1 };
  }
  return out;
}

// The names of the layers in one built tree.
function layerNames(spec, out = []) {
  if (LAYER.test((spec.attrs && spec.attrs.name) || "")) out.push(spec.attrs.name);
  for (const c of spec.children || []) layerNames(c, out);
  return out;
}

// sections: [{ num, roots: [root ids] }]; digestOf(root) gives the root's 1440 digest file.
// Returns { [num]: { scope, extras: [...], uncovered: [...] , sectionBox: { <w>: {y, height} } } }.
export function extraLayers({ nest, slug, widths, sections, digestOf, cacheDir }) {
  const baseDir = nest(1440);
  const bs = load(join(baseDir, "structure.json")).nodes;
  const rootOf = (d) => load(digestOf(d)).component.rootIds[0];
  const secRoots = Object.fromEntries(sections.map((s) => [s.num, s.roots.map(rootOf)]));
  const T = {}, bySel = {};
  for (const w of widths) { T[w] = load(join(nest(w), "structure.json")).nodes; bySel[w] = {}; for (const [k, n] of Object.entries(T[w])) (bySel[w][n.selector] ||= []).push(k); }
  const baseSel = {}; for (const [k, n] of Object.entries(bs)) (baseSel[n.selector] ||= []).push(k);
  const b2t = (w, bid) => { const h = bs[bid] ? bySel[w][bs[bid].selector] || [] : []; return h.length === 1 ? h[0] : null; };
  const t2b = (w, tid) => { const h = T[w][tid] ? baseSel[T[w][tid].selector] || [] : []; return h.length === 1 ? h[0] : null; };
  const ancestors = (id) => { const c = []; for (let x = bs[id] && bs[id].parentId; x; x = bs[x] && bs[x].parentId) c.push(x); return c; };
  // Document order, for "insert after this built sibling".
  const order = {}; { let i = 0; const roots = Object.keys(bs).filter((k) => !bs[k].parentId || !bs[bs[k].parentId]); const walk = (id) => { order[id] = i++; for (const c of bs[id].children || []) if (bs[c]) walk(c); }; roots.forEach(walk); }
  const result = {};
  for (const s of sections) {
    const roots = secRoots[s.num];
    const others = Object.entries(secRoots).filter(([k]) => k !== s.num).flatMap(([, r]) => r);
    const scope = sectionScope(bs, roots, others);
    // Layers the 1440 build has: every non-skip plan id of the section's digests.
    const built = new Set();
    for (const d of s.roots) for (const p of planOf(digestOf(d))) if (p.kind !== "skip" && !p.synthetic) built.add(p.id);
    const wrapsBuilt = new Set(); for (const b of built) for (const a of ancestors(b)) wrapsBuilt.add(a);
    const extras = {}, sectionBox = {};
    for (const w of widths) {
      const scopes = scope ? [scope] : roots;
      for (const sc of scopes) {
        const tsc = b2t(w, sc);
        if (!tsc) continue;
        if (scope) { const g = T[w][tsc].box; sectionBox[w] = { y: g.y, height: g.height, x: g.x }; }
        const file = adhocDigest(nest(w), tsc, join(cacheDir, String(w)));
        const D = load(file), N = D.nodes;
        for (const a of D.assets || []) if (N[a.nodeId] && a.originalUrl) N[a.nodeId].assetUrl = a.originalUrl;
        const P = Object.fromEntries(planOf(file).map((p) => [p.id, p]));
        // A layer is named by its host's 1440 id and the ending: n-000302::before.
        const nameOf = (tid) => { const h = tid.replace(LAYER, ""), hb = t2b(w, h); return h === tid ? t2b(w, tid) : hb && hb + tid.slice(h.length); };
        const realParent = {}; for (const p of Object.values(P)) if (!p.synthetic && p.kind === "frame") for (const c of (p.rowFrames && p.rowFrames.length ? p.rowFrames.flatMap((r) => r.order || []) : p.order || [])) realParent[c] = p.id;
        for (const p of Object.values(P)) for (const ac of p.absoluteChildren || []) realParent[ac.id] = p.id;
        for (const [tid, p] of Object.entries(P)) {
          if (p.synthetic || p.kind === "skip") continue;
          const bid = t2b(w, tid);
          if (bid && !built.has(bid) && (wrapsBuilt.has(bid) || tid === tsc)) {
            // A wrapper around built layers that paints a background (a dark top bar, a coloured band).
            // A replica cannot add the wrapper, but a background layer behind the content needs no re-parenting.
            const g = N[tid] && N[tid].geometry, fillC = val(N[tid].styles && N[tid].styles.fill && N[tid].styles.fill.backgroundColor);
            if (!g || g.status !== "value" || g.width <= 1 || g.height <= 1 || !fillC || transparent(fillC)) continue;
            const anchor = ancestors(bid).find((x) => built.has(x)) || "primary";
            const anchorT = anchor === "primary" ? (scope ? tsc : null) : b2t(w, anchor);
            const ab = anchorT && T[w][anchorT] ? T[w][anchorT].box : null;
            const e = extras[bid] ||= { id: bid, tag: bs[bid].tag, classes: (bs[bid].classes || []).join("."), anchor, after: null, background: true, build: null, buildWidth: null, show: {} };
            if (!e.build) { e.build = { type: "FrameNode", attrs: { name: bid, fill: fillC, width: `${r2(g.width)}px`, height: `${r2(g.height)}px` } }; e.buildWidth = w; }
            e.show[w] = { [bid]: { visible: true, width: `${r2(g.width)}px`, height: `${r2(g.height)}px`, ...(ab ? { $left: `${r2(g.x - ab.x)}px`, $top: `${r2(g.y - ab.y)}px` } : {}) } };
            continue;
          }
          if (!bid || built.has(bid) || wrapsBuilt.has(bid)) continue;
          // Topmost only: its parent is built, wraps built layers, or is the scope.
          const par = realParent[tid], pb = par && t2b(w, par);
          if (par && pb && !built.has(pb) && !wrapsBuilt.has(pb)) continue;
          if (!par && tsc !== tid) continue;
          const g = N[tid] && N[tid].geometry;
          if (!g || g.status !== "value" || g.width <= 1 || g.height <= 1) continue;
          const anchor = ancestors(bid).find((x) => built.has(x)) || "primary";
          const anchorT = anchor === "primary" ? (scope ? tsc : null) : b2t(w, anchor);
          const ab = anchorT && T[w][anchorT] ? T[w][anchorT].box : null;
          // The built sibling it follows in the document, inside the same anchor.
          const sibs = [...built].filter((x) => (anchor === "primary" ? roots.includes(x) : ancestors(x)[0] === anchor) && order[x] < order[bid]).sort((x, y) => order[y] - order[x]);
          const e = extras[bid] ||= { id: bid, tag: bs[bid].tag, classes: (bs[bid].classes || []).join("."), anchor, after: sibs[0] || null, build: null, buildWidth: null, show: {} };
          if (!e.build) { e.build = layerSpec(tid, P, N, nameOf); e.buildWidth = w; }
          const sp = showPatches(tid, P, N, nameOf);
          sp[bid] = { ...(sp[bid] || {}), visible: true, ...(ab ? { $left: `${r2(g.x - ab.x)}px`, $top: `${r2(g.y - ab.y)}px` } : {}) };
          e.show[w] = sp;
        }
      }
    }
    // A layer the built tree has but a width lacks: hidden there, where the extra's host shows.
    for (const e of Object.values(extras)) if (e.build) for (const w of Object.keys(e.show)) for (const ln of layerNames(e.build)) e.show[w][ln] ||= { visible: false };
    result[s.num] = { scope, extras: Object.values(extras).filter((e) => e.build), sectionBox };
  }
  return result;
}
