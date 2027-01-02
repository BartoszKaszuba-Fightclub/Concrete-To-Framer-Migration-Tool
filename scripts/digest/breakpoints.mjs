#!/usr/bin/env node
// Breakpoint driver: everything for a 1920/810/390 run that does not need Framer.
//
//   node scripts/digest/breakpoints.mjs --slug home [--widths 1920,810,390] [--capture] [--url <url>]
//
// 1. --capture: for each width without a capture, run the collector, token and digest commands.
// 2. Per section of the finished 1440 build (build/NN-*.md and NN-*.result.md) and width:
//    run responsive-patch on each build root, write the patch list and the plan tree.
// 3. Write one Framer program per section and width (<out>/<w>/NN-<w>-run.js). The agent runs it
//    through the Framer exec tool. A FIX object already in an existing run file is kept.
//    A 1920 row whose capture matches 1440 (ignoring the root width and height) is `same`: no Wide
//    replica and no run program. The page uses the Desktop variant at 1920 for that section.
// 4. Write <out>/summary.md, summary.json and state.json (bp-state.mjs): status per section and width.
//    Also write <out>/1440/NN.json live slots, so the page check can measure the Laptop breakpoint.
//
// Status per section and width: patchable (every layer covered), partial (a structure difference blocks
// some layers; the rest of the edit list still applies), needs-worker (a build root has no match),
// same (1920 matches 1440, Desktop is used).
// Layers that 1920, 810 or 390 shows and 1440 lacks are built into the 1440 primary, hidden (bp-extra.mjs).
//
// Nothing here talks to Framer. Default <out>: Database/breakpoints/<slug>.

import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join, relative } from "node:path";
import { initState } from "./bp-state.mjs";
import { extraLayers, adhocDigest } from "./bp-extra.mjs";

const a = process.argv.slice(2);
const arg = (k, d = null) => { const i = a.indexOf(`--${k}`); return i >= 0 ? a[i + 1] : d; };
const slug = arg("slug");
if (!slug) { console.error("missing --slug"); process.exit(2); }
const BASE = 1440, WIDE = 1920;
const NAMES = { 1920: "Wide", 810: "Tablet", 390: "Phone" };
const widths = (arg("widths", "1920,810,390")).split(",").map(Number);
const here = dirname(fileURLToPath(import.meta.url));
const repo = join(here, "..", "..");
const R = (...p) => join(repo, ...p);
const nestRoot = arg("nesting") || R("Database/digest/nesting");
const nest = (w) => join(nestRoot, slug, String(w), "default");
const out = arg("out") || R("Database/breakpoints", slug);
const sh = (cmd, args) => execFileSync(cmd, args, { cwd: repo, encoding: "utf8", stdio: ["ignore", "pipe", "inherit"], maxBuffer: 1 << 28 });

// 1. captures. 1440 is the Desktop build; 1920, 810 and 390 are the replica widths.
for (const w of [BASE, ...widths]) {
  if (existsSync(join(nest(w), "structure.json"))) continue;
  if (!a.includes("--capture")) { console.error(`no capture at ${w}. Run with --capture --url <url>.`); process.exit(2); }
  const url = arg("url"); if (!url) { console.error("--capture needs --url"); process.exit(2); }
  console.error(`capture ${w} ...`);
  sh("npm", ["run", "extract:generic", "--", url, "--widths", String(w), "--height", "900", "--components", "all", "--slug", slug]);
  sh("node", ["--import", "tsx", "scripts/design-tokens/cli.ts", "--structure", join(nest(w), "structure.json"), "--computed", join(nest(w), "computed.json")]);
  sh("node", ["--import", "tsx", "scripts/digest/cli.ts", "--structure", join(nest(w), "structure.json"), "--computed", join(nest(w), "computed.json"), "--all",
    "--tokens", R("Database/digest/tokens", slug, String(w), "tokens.json"), "--screenshot", R("Database/Screenshots", slug, String(w), "default/screenshot.png")]);
}

// 2. sections of the 1440 build
const base = join(R("Database/digest/nesting"), slug, String(BASE), "default"), buildDir = arg("build") || join(base, "build");
if (!existsSync(buildDir)) { console.error(`missing ${buildDir}. Finish the 1440 build first.`); process.exit(2); }
const sections = readdirSync(buildDir).filter((f) => /^\d+-.*\.md$/.test(f) && !f.endsWith(".result.md")).sort().map((f) => {
  const num = f.slice(0, 2), brief = readFileSync(join(buildDir, f), "utf8");
  const resultFile = f.replace(/\.md$/, ".result.md");
  const result = existsSync(join(buildDir, resultFile)) ? readFileSync(join(buildDir, resultFile), "utf8") : "";
  const line = (brief.match(/^Build roots, in order: (.*)$/m) || [])[1] || "";
  const bnd = brief.match(/^Bounds: x ([\d.]+) to ([\d.]+), y ([\d.]+) to ([\d.]+)/m);
  return {
    num, title: (brief.match(/^# Brief \d+: (.*)$/m) || [])[1] || f,
    overlay: /^Role: overlay\s*$/m.test(brief),
    bounds: bnd ? { x0: +bnd[1], x1: +bnd[2], y0: +bnd[3], y1: +bnd[4] } : null,
    // A root is a digest, "cmp-033 (file)", or one node: "n-000395 in clip-02" or "n-000133 (band-03.json)".
    // A model writes the brief, so these are the wordings it has used; a new one stops the run below.
    roots: [...line.matchAll(/\b(n-\d+) (?:in (?:clip digest |the )?clip-\d+|\((?:digests\/)?band-\d+\.json\))|\b((?:cmp|clip)-\d+)(?:\.json)? \(/g)].map((m) => m[1] || m[2]),
    component: (result.match(/^Component:.*?\(([\w-]{9})\)/m) || [])[1] || null,
    primary: (result.match(/^Primary variant: (\w+)/m) || [])[1] || null,
    // The 1440 worker placed the build roots absolute inside the section frame (its result file says so).
    absoluteRoots: (result.match(/^Plan:.*absolute.*$/gim) || []).some((l) => /build roots/i.test(l) || /^Plan: n-\d+, n-\d+/i.test(l)),
  };
});
// A section without a root has no height at any width: its neighbour would take its space as padding.
const rootless = sections.filter((s) => !s.roots.length).map((s) => s.num);
if (rootless.length) { console.error(`no build root read from the brief of section ${rootless.join(", ")}. "Build roots, in order:" needs "cmp-NNN (file)" or "n-NNNNNN in clip-NN".`); process.exit(2); }

const planOf = (file) => JSON.parse(sh("node", [join(here, "layout-plan.mjs"), file])).plans;
// The 1440 digest of a build root. A node root is not the clip digest that holds it (that is the whole
// page body), so it gets a digest of its own.
const baseDigest = (root) => root.startsWith("n-") ? adhocDigest(base, root, join(out, "adhoc", String(BASE))) : join(base, "digests", `${root}.json`);
const lines = [], summary = [];
const left = {};
const MAX_SHOTS = 8; // blocks the check compares by name, besides the section root
// the left of a replica: first replica -(w+100), the next one further left, as in run 1 (810 -> -910, 390 -> -1400)
{ let l = -((widths[0] || 1920) + 100); left[widths[0]] = l; for (const w of widths.slice(1)) { l -= w + 100; left[w] = l; } }

const baseStruct = join(base, "structure.json");
const baseNodes = JSON.parse(readFileSync(baseStruct, "utf8")).nodes;
// Component ids (cmp-NNN) are renumbered on every capture. Pair a 1440 root with the target digest
// whose root has the same selector, never by file name.
const digestBySelector = (w) => {
  const nodes = JSON.parse(readFileSync(join(nest(w), "structure.json"), "utf8")).nodes, dir = join(nest(w), "digests"), map = {};
  for (const f of readdirSync(dir)) {
    if (!/^(cmp|clip)-\d+\.json$/.test(f)) continue;
    const rid = JSON.parse(readFileSync(join(dir, f), "utf8")).component.rootIds[0], sel = nodes[rid] && nodes[rid].selector;
    if (sel) (map[sel] ||= []).push(f);
  }
  return map;
};
// Layers that 1920, 810 or 390 shows and the 1440 build lacks. The run program builds them into the
// 1440 primary with visible: false, and the replica shows them (bp-extra.mjs).
const extra = extraLayers({ nest, slug, widths, sections, digestOf: baseDigest, cacheDir: join(out, "adhoc") });
const baseLive = {};

// The band of a section with several build roots. The 1440 build placed those roots absolute inside a
// frame as big as the brief's Bounds. At another width the band is found the way the 1440 bands were
// cut: it starts at the page top or keeps its inset above the content, and it ends where the next
// band's content starts (same inset as at 1440), or keeps its inset below its own content.
const structOf = {}; const structAt = (w) => (structOf[w] ||= JSON.parse(readFileSync(w === 1440 ? join(base, "structure.json") : join(nest(w), "structure.json"), "utf8")).nodes);
const selAt = {}; const toW = (w, bid) => { if (w === 1440) return bid; const m = (selAt[w] ||= (() => { const o = {}; for (const [k, n] of Object.entries(structAt(w))) (o[n.selector] ||= []).push(k); return o; })())[baseNodes[bid] && baseNodes[bid].selector] || []; return m.length === 1 ? m[0] : null; };
const contentBox = (s, w) => {
  const sc = extra[s.num] && extra[s.num].scope, N = structAt(w);
  const ids = sc ? [sc] : s.roots.map((d) => JSON.parse(readFileSync(baseDigest(d), "utf8")).component.rootIds[0]);
  const bx = ids.map((i) => toW(w, i)).filter((i) => i && N[i] && N[i].box && N[i].box.height > 0).map((i) => N[i].box);
  if (!bx.length) return null;
  const y = Math.min(...bx.map((b) => b.y)), x = Math.min(...bx.map((b) => b.x));
  return { x, y, bottom: Math.max(...bx.map((b) => b.y + b.height)) };
};
const band = (s, w) => {
  const b = s.bounds, c0 = contentBox(s, 1440), c = contentBox(s, w);
  if (!b || !c0 || !c) return null;
  const top = b.y0 <= 0 ? 0 : c.y - (c0.y - b.y0);
  const next = sections.find((o) => o !== s && o.bounds && Math.abs(o.bounds.y0 - b.y1) < 1);
  const n0 = next && contentBox(next, 1440), n = next && contentBox(next, w);
  const bottom = n0 && n ? n.y - (n0.y - b.y1) : c.bottom + (b.y1 - c0.bottom);
  return { x: 0, y: Math.round(top * 100) / 100, height: Math.round((bottom - top) * 100) / 100 };
};
// Live slots at 1440, for the Laptop page check. No replica and no run program: Desktop is the 1440 build.
{
  const w = BASE, wd = join(out, String(w)); mkdirSync(wd, { recursive: true });
  const items = [];
  for (const s of sections) {
    const rows = [];
    for (const root of s.roots) {
      const bDigest = baseDigest(root);
      const d = JSON.parse(readFileSync(bDigest, "utf8"));
      const rid = d.component.rootIds[0], g = d.nodes[rid] && d.nodes[rid].geometry;
      const plan = Object.fromEntries(planOf(bDigest).filter((x) => x.kind !== "skip").map((x) => [x.id, { k: x.kind, o: x.order || [] }]));
      rows.push({ root, status: "base", patches: [], blockers: [], shown: [], notes: [], plan, baseRoot: rid, live: g && g.height > 0 ? { y: g.y, height: g.height, x: g.x, width: g.width } : null, liveBoxes: {} });
    }
    const box = rows.length > 1 && s.absoluteRoots ? band(s, w) : null;
    const vis = rows.filter((r) => r.live);
    const live = box && box.height > 0 ? box.height
      : vis.length ? Math.round((Math.max(...vis.map((r) => r.live.y + r.live.height)) - Math.min(...vis.map((r) => r.live.y))) * 100) / 100 : null;
    const top = box ? box.y : vis.length ? Math.min(...vis.map((r) => r.live.y)) : null;
    baseLive[s.num] = live;
    items.push({ s, rows, box, top, content: live, entry: { section: s.num, title: s.title, width: w, component: s.component, primary: s.primary, status: "base", liveHeight: live, liveTop: top, patches: 0, extraLayers: [], blockers: [], blocked: [], notes: [] } });
  }
  const pads = slotPads(items, w);
  for (const it of items) {
    const { s, rows, entry } = it, p = pads[s.num] || { top: 0, bottom: 0 };
    if (entry.liveHeight != null) {
      entry.contentTop = entry.liveTop; entry.contentHeight = entry.liveHeight;
      entry.padTop = p.top; entry.padBottom = p.bottom;
      if (p.flow === false) entry.absolute = true;
      if (p.note) entry.notes.push(p.note);
      entry.liveTop = Math.round((entry.liveTop - p.top) * 100) / 100;
      entry.liveHeight = Math.round((entry.liveHeight + p.top + p.bottom) * 100) / 100;
    }
    writeFileSync(join(wd, `${s.num}.json`), JSON.stringify({ ...entry, roots: rows }, null, 1));
  }
}
for (const w of widths) {
  const wd = join(out, String(w)); mkdirSync(wd, { recursive: true });
  const tStruct = join(nest(w), "structure.json");
  const tNodes = JSON.parse(readFileSync(tStruct, "utf8")).nodes;
  const tBySel = {}; for (const [k, n] of Object.entries(tNodes)) (tBySel[n.selector] ||= []).push(k);
  const bySel = digestBySelector(w);
  const items = [];
  for (const s of sections) {
    const rows = [];
    for (const root of s.roots) {
      const bDigest = baseDigest(root);
      const bRootId = JSON.parse(readFileSync(bDigest, "utf8")).component.rootIds[0], bSel = baseNodes[bRootId] && baseNodes[bRootId].selector;
      // The target digest with the same root selector. Two digests of one root (one element found as two
      // components) are the same nodes: take the first. None (the element is not a component at this width,
      // for example because it is hidden there): make a digest of that element at this width.
      const hit = bySel[bSel] || [];
      let tDigest = hit.length ? join(nest(w), "digests", hit[0]) : null;
      if (!tDigest && (tBySel[bSel] || []).length === 1) {
        try { tDigest = adhocDigest(nest(w), tBySel[bSel][0], join(out, "adhoc", String(w))); } catch (e) { tDigest = null; }
      }
      if (!tDigest) { rows.push({ root, status: "no-target-digest", patches: [], blockers: [{ node: root, why: `no element at ${w} has the root selector of ${root}`, layers: [root] }], shown: [] }); continue; }
      const patchFile = join(wd, `${s.num}-${root}.patch.json`);
      execFileSync("node", [join(here, "responsive-patch.mjs"), "--base-structure", baseStruct, "--base-digest", bDigest, "--target-structure", tStruct, "--target-digest", tDigest, "--organism", root, "--width", String(w), "--out", patchFile], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
      const p = JSON.parse(readFileSync(patchFile, "utf8"));
      const plan = Object.fromEntries(planOf(bDigest).filter((x) => x.kind !== "skip").map((x) => [x.id, { k: x.kind, o: x.order || [] }]));
      const t = JSON.parse(readFileSync(tDigest, "utf8"));
      const rid = t.component.rootIds[0];
      let g = t.nodes[rid] && t.nodes[rid].geometry;
      // A row with negative side margins (grids do this) is wider than its parent, by the same amount on both
      // sides. Framer has no negative margin, so the root takes the row's box, and the side padding follows it.
      const wide = g && Object.values(t.nodes).map((n) => n.parentId === rid && n.geometry).find((k) => k && k.width > g.width + 1 && k.x >= 0 && k.x + k.width <= w && Math.abs(2 * g.x + g.width - 2 * k.x - k.width) < 2);
      if (wide) {
        for (const q of p.patches) if (q.node === rid && q.set && q.set.width === `${g.width}px`) q.set.width = `${wide.width}px`;
        g = { ...g, x: wide.x, width: wide.width };
      }
      rows.push({ root, targetDigest: relative(out, tDigest), status: p.status, patches: p.patches, blockers: p.blockers, shown: p.shown || [], notes: p.notes || [], plan, baseRoot: JSON.parse(readFileSync(bDigest, "utf8")).component.rootIds[0], live: g && g.height > 0 ? { y: g.y, height: g.height, x: g.x, width: g.width } : null, liveBoxes: p.live || {} });
    }
    // Layers hidden at 1440 that show here must be an extra layer (or inside one), or they block.
    const ex = (extra[s.num] || { extras: [] }), exIds = new Set(ex.extras.map((e) => e.id));
    const covered = (id) => { for (let x = id; x; x = baseNodes[x] && baseNodes[x].parentId) if (exIds.has(x)) return true; return false; };
    for (const r of rows) for (const id of r.shown || []) if (!covered(id)) r.blockers.push({ node: id, why: "hidden at 1440, shown here, and no extra layer could be built for it", layers: [id] });
    const box = rows.length > 1 && s.absoluteRoots ? band(s, w) : null;
    const vis = rows.filter((r) => r.live);
    const live = box && box.height > 0 ? box.height
      : vis.length ? Math.round((Math.max(...vis.map((r) => r.live.y + r.live.height)) - Math.min(...vis.map((r) => r.live.y))) * 100) / 100 : null;
    // patchable: the edit list covers every layer. partial: some layers are blocked, the rest is patched.
    // needs-worker: a build root has nothing to compare with.
    const blockers = rows.flatMap((r) => r.blockers.map((b) => ({ root: r.root, ...b })));
    let status = rows.some((r) => r.status === "no-target-digest") ? "needs-worker" : blockers.length ? "partial" : "patchable";
    // Wide only where 1920 differs from 1440, ignoring the root's own width and height (atomic Breakpoints).
    if (w === WIDE && status === "patchable" && !ex.extras.some((e) => e.show[w])) {
      const rootOnly = (r) => (r.patches || []).every((p) => {
        const keys = Object.keys(p.set || {});
        return p.node === r.baseRoot && keys.every((k) => k === "width" || k === "height");
      });
      const sameH = live != null && baseLive[s.num] != null && Math.abs(live - baseLive[s.num]) <= 4;
      if (rows.every(rootOnly) && sameH) status = "same";
    }
    const blocked = [...new Set(blockers.flatMap((b) => b.layers || [b.node]))];
    const top = box ? box.y : vis.length ? Math.min(...vis.map((r) => r.live.y)) : null;
    items.push({ s, rows, ex, box, top, content: live, entry: { section: s.num, title: s.title, width: w, component: s.component, primary: s.primary, status, liveHeight: live, liveTop: top,
      patches: rows.reduce((n, r) => n + r.patches.length, 0), extraLayers: ex.extras.filter((e) => e.show[w]).map((e) => e.id), blockers, blocked,
      notes: rows.flatMap((r) => r.notes || []) } });
  }
  // Slots: the space between two sections on the live page belongs to one of them, as top or bottom
  // padding of its primary. Without it every section matches on its own and the page loses the gaps
  // (zeppelin-cat, 1 December: 528 px at 810 and at 390). See slotPads.
  const pads = slotPads(items, w);
  for (const it of items) {
    const { s, rows, ex, entry } = it, p = pads[s.num] || { top: 0, bottom: 0 };
    let box = it.box;
    if (entry.liveHeight != null) {
      entry.contentTop = entry.liveTop; entry.contentHeight = entry.liveHeight;
      entry.padTop = p.top; entry.padBottom = p.bottom;
      if (p.flow === false) entry.absolute = true;
      if (p.note) entry.notes.push(p.note);
      entry.liveTop = Math.round((entry.liveTop - p.top) * 100) / 100;
      entry.liveHeight = Math.round((entry.liveHeight + p.top + p.bottom) * 100) / 100;
      // A band section (fixed height, roots absolute) takes the space by growing its band.
      if (box && (p.top || p.bottom)) box = { ...box, y: entry.liveTop, height: entry.liveHeight };
    }
    summary.push(entry);
    writeFileSync(join(wd, `${s.num}.json`), JSON.stringify({ ...entry, roots: rows }, null, 1));
    if (s.primary && entry.status !== "same") {
      // Keep the FIX of an earlier run: a second driver run must not lose an agent's fixes.
      const runFile = join(wd, `${s.num}-${w}-run.js`);
      const prevText = existsSync(runFile) ? readFileSync(runFile, "utf8") : null;
      const old = prevText ? (prevText.match(/\nconst FIX = \{\n([\s\S]*?)\n?\}\nconst DATA/) || [])[1] || "" : "";
      const text = program(s, w, rows, ex, box, p).replace("const FIX = {\n}", `const FIX = {\n${old ? old + "\n" : ""}}`);
      // A row whose program now does something else is open again (bp-state.mjs initState): its old
      // check and verification were made with the old program. The DATA line decides, without the
      // "owns" flag when it is false (added for every row on 1 December, it changes nothing then).
      const dataOf = (t) => { const m = t && t.match(/\nconst DATA = (.*)\n/); return m ? JSON.parse(m[1]) : null; };
      const sig = (d) => { if (!d) return null; d = { ...d }; if (!d.owns) delete d.owns; return JSON.stringify(d); };
      const strip = (t) => t && t.replace(/\nconst FIX = \{[\s\S]*?\n\}\nconst DATA/, "\nconst DATA");
      if (prevText && sig(dataOf(prevText)) !== sig(dataOf(text))) entry.programChanged = true;
      // Any other change of the program text (the scripts changed) reopens only a needs-worker row: the new
      // program may get it through (zeppelin-cat section 10: its workers ended on a Framer screenshot).
      else if (prevText && strip(prevText) !== strip(text)) entry.codeChanged = true;
      writeFileSync(runFile, text);
    }
  }
}

// The live space around each section at width w, split between neighbours. Sections run top to
// bottom in 1440 order. A section whose live box starts inside the one above (an absolute bar such
// as a contact strip over the hero) is not in the flow and gets no space. For each gap between two
// flow sections A and B (live content, or the band of a band section):
// - B takes up to the space it kept above its content at 1440 (its Bounds top to its content top),
// - A takes the rest. A band section's band already ends at the next content minus that inset,
//   so the rule gives the same split the 1440 bands had.
// The gap is measured at w, never copied from 1440 (zeppelin-cat: 160 px at 1440, 80 px at 810 and 390).
// Space above the first flow section goes to it; the page bottom is not checked here.
function slotPads(items, w) {
  const out = {};
  const inset = (s) => { const c0 = contentBox(s, 1440); return s.bounds && c0 ? Math.max(0, c0.y - s.bounds.y0) : 0; };
  const flow = [];
  for (const it of [...items].filter((i) => i.top != null && i.content != null).sort((a, b) => (a.s.bounds ? a.s.bounds.y0 : a.top) - (b.s.bounds ? b.s.bounds.y0 : b.top) || a.top - b.top)) {
    // A fixed or sticky header lies on top of the page (Role: overlay) and takes no space in the flow, also
    // when its box only touches the content under it. The section below then keeps the header's height.
    if (it.s.overlay) { out[it.s.num] = { top: 0, bottom: 0, flow: false }; continue; }
    const prev = flow[flow.length - 1];
    // Two sections that overlap on the live page: the shorter one sits on top of the other, out of the flow.
    if (prev && it.top < prev.top + prev.content - 1) {
      const small = it.content <= prev.content ? it : prev;
      out[small.s.num] = { top: 0, bottom: 0, flow: false };
      if (small === it) continue;
      flow.pop();
    }
    flow.push(it);
    out[it.s.num] = { top: 0, bottom: 0 };
  }
  const r2 = (v) => Math.round(v * 100) / 100;
  if (flow.length && flow[0].top > 0.5 && !flow[0].box) out[flow[0].s.num].top = r2(flow[0].top);
  for (let i = 1; i < flow.length; i++) {
    const A = flow[i - 1], B = flow[i];
    const gap = r2(B.top - (A.top + A.content));
    if (gap < 0.5) continue;
    const bIn = B.box ? 0 : inset(B.s);
    const toB = bIn >= 1 ? Math.min(gap, bIn) : 0;
    out[B.s.num].top = r2(out[B.s.num].top + toB);
    out[A.s.num].bottom = r2(out[A.s.num].bottom + gap - toB);
    const aIn = A.s.bounds ? (() => { const c0 = contentBox(A.s, 1440); return c0 ? A.s.bounds.y1 - c0.bottom : 0; })() : 0;
    if (bIn < 1 && aIn < 1 && !A.box) out[A.s.num].note = `space below at ${w} (${r2(gap)} px) given to this section by guess: neither it nor ${B.s.num} kept space there at 1440`;
  }
  return out;
}

// Blocks the check measures, breadth first: skip single-child wrappers (same height as their parent),
// take the blocks of the first levels until MAX_SHOTS. Each block has a live box, so the check
// can name the block whose height is wrong. The check measures them in the published preview
// (scripts/framer/preview.mjs); no Framer program takes a screenshot.
function shotList(rows, live) {
  const out = [];
  let level = [];
  const down = (plan, id) => { while (plan[id]) { const k = (plan[id].o || []).filter((c) => plan[c]); if (k.length !== 1) return id; id = k[0]; } return id; };
  for (const r of rows) if (r.plan) { const top = down(r.plan, r.baseRoot); level.push([r.plan, top]); }
  // the section root itself is the "root" shot; start with its branching descendant only when it is not the root
  for (let depth = 0; depth < 4 && level.length && out.length < MAX_SHOTS; depth++) {
    const next = [];
    for (const [plan, id] of level) {
      if (out.length >= MAX_SHOTS) break;
      if (live[id] && plan[id].k !== "text" && !rows.some((r) => r.baseRoot === id)) out.push(id);
      for (const c of (plan[id].o || []).filter((c) => plan[c] && plan[c].k !== "text")) next.push([plan, down(plan, c)]);
    }
    level = next;
  }
  return out;
}

// Build roots in a stack primary: the stack that places them as on the live page at this width
// (direction, gap, side padding), with a hugging height. The 1440 primary keeps its fixed 1440 height otherwise.
function stackOf(rows, w, pad = { top: 0, bottom: 0 }) {
  const b = rows.filter((r) => r.live && r.live.width > 0).map((r) => r.live);
  const r2 = (v) => `${Math.max(0, Math.round(v * 100) / 100)}px`;
  if (!b.length) return null;
  // One build root: the primary hugs it, with the live side offsets (without this, section 07 of
  // zeppelin-cat kept its 1440 padding of 160 px above and below and a fixed 944 px height).
  // The top and bottom padding are the section's share of the space between sections (slotPads).
  const tb = [r2(pad.top || 0), r2(pad.bottom || 0)];
  if (b.length === 1) return { padding: `${tb[0]} ${r2(w - b[0].x - b[0].width)} ${tb[1]} ${r2(b[0].x)}`, height: "auto" };
  const byY = [...b].sort((p, q) => p.y - q.y), byX = [...b].sort((p, q) => p.x - q.x);
  const vertical = byY.every((p, i) => !i || p.y >= byY[i - 1].y + byY[i - 1].height - 1);
  const horizontal = !vertical && byX.every((p, i) => !i || p.x >= byX[i - 1].x + byX[i - 1].width - 1);
  if (!vertical && !horizontal) return null;
  const gaps = vertical ? byY.slice(1).map((p, i) => p.y - (byY[i].y + byY[i].height)) : byX.slice(1).map((p, i) => p.x - (byX[i].x + byX[i].width));
  const g = [...gaps].sort((p, q) => p - q)[Math.floor(gaps.length / 2)];
  const left = Math.min(...b.map((p) => p.x)), right = w - Math.max(...b.map((p) => p.x + p.width));
  return { stackDirection: vertical ? "vertical" : "horizontal", gap: r2(g), padding: `${tb[0]} ${r2(right)} ${tb[1]} ${r2(left)}`, height: "auto" };
}

function program(s, w, rows, ex, box, pad = { top: 0, bottom: 0 }) {
  const live = Object.assign({}, ...rows.map((r) => r.liveBoxes || {}));
  const patch = Object.assign({}, ...rows.map((r) => Object.fromEntries(r.patches.map((p) => [p.kind === "spacer-before" ? `spacer:${p.node}` : p.node, p.set]))));
  const extras = (ex ? ex.extras : []).filter((e) => e.show[w]);
  // Extra layers anchored on the primary were placed against the section scope; the primary is the band.
  const sc = ex && ex.sectionBox && ex.sectionBox[w];
  for (const e of extras) for (const [k, v0] of Object.entries(e.show[w])) {
    const v = { ...v0 };
    if (e.anchor === "primary" && k === e.id && box && sc && "$left" in v) { v.$left = `${Math.round((parseFloat(v.$left) + sc.x - box.x) * 100) / 100}px`; v.$top = `${Math.round((parseFloat(v.$top) + sc.y - box.y) * 100) / 100}px`; }
    // An absolute layer ignores the primary's padding: move it down by the space the section owns above.
    else if (e.anchor === "primary" && k === e.id && !box && pad.top && "$top" in v) v.$top = `${Math.round((parseFloat(v.$top) + pad.top) * 100) / 100}px`;
    patch[k] = { ...(patch[k] || {}), ...v };
  }
  // Several build roots placed absolute in the primary: each root's place inside the section at this width.
  const pos = {};
  if (box && rows.length > 1) for (const r of rows) if (r.live) pos[r.baseRoot] = { $left: `${Math.round((r.live.x - box.x) * 100) / 100}px`, $top: `${Math.round((r.live.y - box.y) * 100) / 100}px` };
  for (const [k, v] of Object.entries(pos)) patch[k] = { ...(patch[k] || {}), ...v };
  // One build root is mapped onto the primary itself, so a padding patch on that root lands on the same
  // node as the slot padding and replaces it. Add the section's owned space to that padding instead.
  const own = !box && (pad.top || pad.bottom);
  if (own && rows.length === 1 && rows[0].baseRoot && patch[rows[0].baseRoot] && patch[rows[0].baseRoot].padding) {
    const v = String(patch[rows[0].baseRoot].padding).trim().split(/\s+/).map(parseFloat);
    const [t, r, b, l] = v.length === 1 ? [v[0], v[0], v[0], v[0]] : v.length === 2 ? [v[0], v[1], v[0], v[1]] : v.length === 3 ? [v[0], v[1], v[2], v[1]] : v;
    const f = (x) => `${Math.round(x * 100) / 100}px`;
    patch[rows[0].baseRoot] = { ...patch[rows[0].baseRoot], padding: `${f(t + (pad.top || 0))} ${f(r)} ${f(b + (pad.bottom || 0))} ${f(l)}` };
  }
  const data = {
    primary: s.primary, width: `${w}px`, left: `${left[w]}px`, name: NAMES[w] || String(w),
    roots: rows.filter((r) => r.plan).map((r) => ({ capture: r.baseRoot, plan: r.plan })),
    patch,
    // Layers the 1440 build lacks: built once into the primary, hidden. Each run program checks by name first.
    extra: (ex ? ex.extras : []).map((e) => ({ id: e.id, anchor: e.anchor, after: e.after, ...(e.background ? { background: true } : {}), build: e.build })),
    height: box && rows.length > 1 ? `${Math.round(box.height * 100) / 100}px` : null,
    primaryStack: !box ? stackOf(rows, w, pad) : null,
    owns: !!(pad.top || pad.bottom),
    shots: shotList(rows, live),
  };
  return `// Section ${s.num} at ${w}px. Run with the Framer exec tool (parameter "program"). Safe to run again.
// Run 1 creates the ${w}px replica and returns { created: true }. Run it again: it patches, shows the replica on the page
// at ${w}px and publishes the branch preview. It takes no screenshot: bp-check.mjs measures the preview with Playwright.
// Save the result text to ${relative(repo, join(out, String(w)))}/${s.num}-${w}-result.json, then run:
//   node scripts/digest/bp-check.mjs --slug ${slug} --width ${w} --section ${s.num}${arg("out") ? " --out " + relative(repo, out) : ""}
// Your own fixes go in FIX, keyed by plan id (the n-000000 at the start of the layer name). Then run again.
//   FIX = { "n-000293": { width: "1fr" }, "n-000301": { height: "320px" }, "n-000400": { visible: false } }
//   Keys "n-000123:text" patch the text label inside a button frame. Keys "name:Background" patch a layer that has no plan id, by its layer name.
//   { $order: ["n-000069", "n-000070"] } puts the children of that layer in this order (a replica may reorder, never move to another parent).
const FIX = {
}
const DATA = ${JSON.stringify(data)}
const { tree } = api
const id = n => typeof n === "string" ? n : n.id
// A result file may name the component itself as its primary variant. Its primary variant is meant then.
const primaryOf = i => { const n = tree.get(i); return n && n.type === "ComponentNode" ? id((n.children || []).map(c => tree.get(id(c))).find(v => v && v.$isPrimary)) : i }
DATA.primary = primaryOf(DATA.primary)
// The capture id in a layer name: "n-000123 Title", "cmp-030 n-000041", "n-000252/row1", "n-000123-text".
// A ::before or ::after layer keeps its ending: "Overlay n-000302::before" is "n-000302::before", never "n-000302".
// A builder may shorten a capture id in a layer name: "Card n-402" is the layer of n-000402.
const sixDigits = cap => cap.replace(/^n-(\\d+)/, (_, d) => "n-" + d.padStart(6, "0"))
const capOf = name => { const m = /(?:^|\\s)(n-\\d+(?:\\/row\\d+)?(?:::(?:before|after))?)(?:([-\\s])(.*))?$/.exec(name || ""); return m ? { cap: sixDigits(m[1]), sep: m[2], rest: m[3] } : null }
// 0. Extra layers: what this width shows and the 1440 build lacks. Built once into the primary with
// visible: false (Framer: content needed only in a replica goes into the primary, hidden).
const extraBuilt = [], extraMissing = [], extraRefused = []
{
  // A layer "is" a capture id when its name is the id, or the id and a label ("n-000350 Modellen"), not "n-000350-text" or a spacer.
  const isLayer = c => c && (!c.sep || (c.sep === " " && !/^spacer/i.test(c.rest || "")))
  const have = new Set(); for (const n of tree.walk(DATA.primary)) { const c = capOf(n.name); if (isLayer(c)) have.add(c.cap) }
  const byCap = cap => { for (const n of tree.walk(DATA.primary)) { const c = capOf(n.name); if (isLayer(c) && c.cap === cap) return n } return null }
  let k = 0
  const build = async (spec, parent) => {
    const attrs = { ...spec.attrs, parent }
    if (spec.image) { try { attrs.fill = await tree.assetReference(spec.image) } catch (e) { extraRefused.push({ key: spec.attrs.name, error: "image: " + String(e && e.message || e) }) } }
    let node
    try { node = tree.insert(spec.type, "bp-extra-" + spec.attrs.name.replace(/[^a-z0-9]+/gi, "-") + "-" + (k++), attrs) }
    catch (e) { extraRefused.push({ key: spec.attrs.name, error: String(e && e.message || e) }); return null }
    for (const c of spec.children || []) await build(c, node.id)
    return node
  }
  for (const e of DATA.extra) {
    if (have.has(e.id)) continue
    const anchor = e.anchor === "primary" ? tree.get(DATA.primary) : byCap(e.anchor)
    if (!anchor) { extraMissing.push(e.id); continue }
    // A card's own layers belong to its component: Framer refuses a child in an instance.
    if (anchor.type === "ComponentInstanceNode") { extraMissing.push(e.id + " (inside a component)"); continue }
    const kids = (anchor.children || []).map(c => tree.get(id(c))).filter(Boolean)
    // A background layer always sits behind the content, absolute, as the first child.
    const flow = !e.background && (anchor.layout === "stack" || anchor.layout === "grid") && !(kids.length && kids.every(c => c.position === "absolute"))
    const spec = { ...e.build, attrs: { ...e.build.attrs, visible: false, ...(flow ? {} : { position: "absolute", left: "0px", top: "0px", ...(/fr$/.test(e.build.attrs.width || "") ? { width: "auto" } : {}) }) } }
    const node = await build(spec, anchor.id)
    if (!node) continue
    const at = e.after && !e.background ? kids.findIndex(c => (capOf(c.name) || {}).cap === e.after) + 1 : 0
    try { tree.move(node.id, anchor.id, Math.max(0, at)) } catch (err) {}
    extraBuilt.push(e.id)
  }
}
const comp = await tree.getParentNodeFor(DATA.primary)
const variants = (comp.children || []).map(c => tree.get(id(c))).filter(Boolean)
// The replica is named DATA.name (Wide, Tablet or Phone). The page step (bp-page.mjs) links the page to its id, so the id must stay: never delete it.
const others = variants.filter(v => v.id !== DATA.primary && !v.gesture)
const rep = others.find(v => v.name === DATA.name) || others.find(v => v.name === String(parseFloat(DATA.width))) || others.find(v => v.width === DATA.width)
if (!rep) {
  tree.createVariant(DATA.primary, "bp-${w}-${s.num}", { gesture: null, name: DATA.name, left: DATA.left, width: DATA.width })
  return { created: true, next: "Run this same program again." }
}
const REPLICA = rep.id
const kindOf = n => n.type === "RichTextNode" ? "text" : (n.type === "FrameNode" ? "frame" : "leaf")
// 1. plan id -> primary layer id. First by layer name ("n-000123 Title"), then by walking the plan order.
const map = {}, labelOf = {}, spacerOf = {}, parentOf = {}, twins = {}
for (const n of tree.walk(DATA.primary)) {
  for (const c of n.children || []) parentOf[id(c)] = n.id
  const m = capOf(n.name); if (!m) continue
  if (!m.sep) map[m.cap] = n.id
  else if (m.sep === " " && /^spacer$/i.test(m.rest)) spacerOf[m.cap] = n.id
  else if (m.sep === " " && /^spacer (before )?n-\\d+$/i.test(m.rest)) spacerOf[sixDigits(m.rest.replace(/^spacer (before )?/i, ""))] ||= n.id
  else if (m.sep === " ") { if (map[m.cap]) (twins[m.cap] ||= []).push(n.id); else map[m.cap] = n.id }
  else if (m.rest === "text" || m.rest === "label") labelOf[m.cap] = n.id
}
const byName = Object.keys(map).length
const kidsOf = n => (n.children || []).map(c => tree.get(id(c))).filter(Boolean)
const walk = (fid, pid, PLAN) => {
  const n = tree.get(fid); if (!n || !PLAN[pid]) return
  map[pid] ||= fid
  const all = kidsOf(n), want = PLAN[pid].o
  if (PLAN[pid].k === "text" && kindOf(n) === "frame") { const t = all.filter(c => kindOf(c) === "text"); if (t.length === 1) labelOf[pid] ||= t[0].id }
  let spare = all.length - want.length, pending = null, kept = []
  for (const k of all) { if (spare > 0 && kindOf(k) === "frame" && !(k.children || []).length) { pending = k.id; spare-- } else { kept.push({ k, sp: pending }); pending = null } }
  if (kept.length !== want.length) return
  kept.forEach(({ k, sp }, i) => { if (sp) spacerOf[want[i]] ||= sp; walk(k.id, want[i], PLAN) })
}
if (DATA.roots.length === 1) walk(DATA.primary, DATA.roots[0].capture, DATA.roots[0].plan)
else { const kids = kidsOf(tree.get(DATA.primary)); if (kids.length === DATA.roots.length) kids.forEach((k, i) => walk(k.id, DATA.roots[i].capture, DATA.roots[i].plan)) }
if (DATA.roots.length === 1) map[DATA.roots[0].capture] ||= DATA.primary
const target = pid => { const p = map[pid]; return p == null ? null : (p === DATA.primary ? REPLICA : REPLICA + p) }
// "1fr" fills only inside a stack or grid. Elsewhere fill is "100%".
// A fill width inside a parent that hugs its content collapses the text to one letter per line: skip it.
const fill = (pid, v) => {
  if (v !== "1fr") return v
  const pp = parentOf[map[pid]]; if (!pp) return v
  const par = tree.get(REPLICA + pp) || tree.get(pp)
  if (!par || par.width === "auto") return null
  return par.layout === "stack" || par.layout === "grid" ? v : "100%"
}
// FIX keys can also name a layer that has no plan id: "name:Background"
const byLayerName = name => { for (const n of tree.walk(DATA.primary)) if (n.name === name) return n.id; return null }
// 2. reset every layer inside the replica, so the result is always the patch list plus FIX, nothing older
let reset = 0
for (const n of [...tree.walk(REPLICA)]) if (n.id !== REPLICA) { try { tree.resetOverrides(n.id); reset++ } catch (e) {} }
// 3. patch list, then FIX
const applied = [], refused = [], missing = []
const put = (key, nid, set) => { try { tree.patch(nid, set); applied.push(key) } catch (e) { refused.push({ key, set, error: String(e && e.message || e) }) } }
const apply = (key, set0) => {
  const set = { ...set0 }
  let pid = key, label = false
  if (key.startsWith("spacer:")) { const sp = spacerOf[key.slice(7)]; if (!sp) return missing.push(key); return put(key, REPLICA + sp, set) }
  if (key.startsWith("name:")) { const nid = byLayerName(key.slice(5)); if (!nid) return missing.push(key); return put(key, nid === DATA.primary ? REPLICA : REPLICA + nid, set) }
  if (key.endsWith(":text")) { pid = key.slice(0, -5); label = true }
  // $order: the children of this layer in the new order (plan ids). A replica may reorder, never re-parent.
  // The listed children take the slots they already hold, in the new order; spacers and other layers stay put.
  if (set.$order) {
    const order = set.$order; delete set.$order; const par = target(pid)
    const kids = par ? (tree.get(par).children || []).map(id) : []
    const ts = order.map(target), slots = ts.map(t => kids.indexOf(t)).sort((a, b) => a - b)
    if (!par || ts.some(t => !t) || slots.some(x => x < 0)) missing.push(key + ":$order")
    else ts.forEach((t, i) => { try { tree.move(t, par, slots[i]); applied.push(key + ":$order") } catch (e) { refused.push({ key, set: { $order: order }, error: String(e && e.message || e) }) } })
    if (!Object.keys(set).length) return
  }
  // $left/$top: the place inside the section at this width, for a layer placed absolute in the primary.
  if ("$left" in set || "$top" in set) {
    const L = set.$left, T = set.$top; delete set.$left; delete set.$top
    const pn = map[pid] && tree.get(map[pid])
    if (pn && pn.position === "absolute") { if (L != null) set.left = L; if (T != null) set.top = T; if (/fr$/.test(set.width || "")) set.width = "auto" }
    if (!Object.keys(set).length) return
  }
  if (set.width) { const w = key in FIX ? set.width : fill(pid, set.width); if (w == null) delete set.width; else set.width = w }
  const font = {}; for (const f of ["fontSize", "lineHeight", "letterSpacing"]) if (f in set) { font[f] = set[f]; delete set[f] }
  if (Object.keys(font).length && "fontSize" in font) font.textStylePreset = null
  const tgt = target(pid); if (!tgt) return missing.push(key)
  const textId = labelOf[pid] ? REPLICA + labelOf[pid] : tgt
  if (label) { if (!labelOf[pid]) return missing.push(key); return put(key, textId, { ...set, ...font }) }
  if (Object.keys(font).length) put(key + ":font", textId, font)
  if (Object.keys(set).length) put(key, tgt, set)
  // Two nested layers with one capture id (a wrapper the 1440 worker added, "n-000181" and "n-000181 div"):
  // the stack settings go to both, so the inner row turns as well.
  const stack = {}; for (const f of ["stackDirection", "gap", "stackAlignment", "stackDistribution"]) if (f in set) stack[f] = set[f]
  if (Object.keys(stack).length) for (const t of twins[pid] || []) put(key + ":twin", REPLICA + t, stack)
}
// Several roots placed absolute: the section keeps a fixed height, the live height at this width.
if (DATA.height && /px$/.test(String(tree.get(DATA.primary).height))) put("$height", REPLICA, { height: DATA.height })
if (DATA.primaryStack && tree.get(DATA.primary).layout === "stack") put("$primary", REPLICA, DATA.primaryStack)
else if (DATA.owns && !DATA.height) refused.push({ key: "$primary", error: DATA.primaryStack ? "the primary is not a stack, so the space this section owns above or below (" + DATA.primaryStack.padding + ") is not set" : "the build roots overlap or have no live box, so no stack places them and the space this section owns above or below is not set" })
for (const [k, v] of Object.entries(DATA.patch)) apply(k, v)
for (const [k, v] of Object.entries(FIX)) apply(k, v)
// A component in the section uses its own variant for this width, where the variant step made one. An
// instance on another variant takes "<variant> <width>". This comes after the reset, which drops it.
for (const n of tree.walk(DATA.primary)) {
  if (n.type !== "ComponentInstanceNode" || n.id === DATA.primary) continue
  const vs = (tree.get(n.component).children || []).map(c => tree.get(id(c))).filter(Boolean)
  const cur = vs.find(v => v.id === tree.get(n.id)["$control__variant"])
  const v = vs.find(x => x.name === (cur && !cur.$isPrimary ? cur.name + " " + DATA.name : DATA.name))
  if (v) put("variant:" + n.name, REPLICA + n.id, { "$control__variant": v.id })
}
// 4. sweep: a child wider than its parent's inner width gets the fill width
const px = v => /px$/.test(String(v)) ? parseFloat(v) : null
const swept = []
const sweep = (nid, inner, parentLayout) => {
  const n = tree.get(nid); if (!n || n.visible === false) return
  let w = px(n.width)
  if (n.position !== "absolute" && inner != null && w != null && w > inner + 0.5) { const v = parentLayout === "stack" || parentLayout === "grid" ? "1fr" : "100%"; try { tree.patch(nid, { width: v }); swept.push(n.name) } catch (e) { refused.push({ key: n.name, set: { width: v }, error: String(e) }) } w = inner }
  const nin = w != null ? w - (px(n.paddingLeft) || 0) - (px(n.paddingRight) || 0) : (n.width === "auto" ? null : inner)
  for (const c of n.children || []) sweep(id(c), nin, n.layout)
}
const root = tree.get(REPLICA)
for (const c of root.children || []) sweep(id(c), px(root.width) - (px(root.paddingLeft) || 0) - (px(root.paddingRight) || 0), root.layout)
// 5. No screenshot here. Every screenshot a Framer program takes reaches the agent as an image, and an
// image with extreme dimensions ends the chat ("Invalid Image"). Instead this replica is shown on the
// page at its width, and the branch preview is published; bp-check.mjs measures it there with Playwright.
const preview = { width: DATA.width }
{
  const bpW = parseFloat(DATA.width)
  const insts = tree.getNodesOfTypes("ComponentInstanceNode").filter(n => n.component === comp.id)
  for (const inst of insts) {
    const anc = await tree.getAncestorsFor(inst)
    const pi = anc.findIndex(x => x.type === "WebPageNode")
    if (pi < 1) continue
    const desk = anc[pi - 1]
    // Desktop is 1920: the Wide replica is shown on Desktop itself, not on a sibling breakpoint.
    const bp = parseFloat(desk.width) === bpW ? desk : (anc[pi].children || []).map(c => tree.get(id(c))).find(k => k && k.id !== desk.id && parseFloat(k.width) === bpW)
    if (!bp) { preview.error = "the page has no " + DATA.width + " breakpoint: run page-run.js once (BREAKPOINTS.md, setup), then this program again"; continue }
    const node = bp.id === desk.id ? inst.id : bp.id + inst.id
    try { tree.patch(node, { "$control__variant": REPLICA }); preview.page = anc[pi].path || "/"; preview.instance = node } catch (e) { preview.error = "variant on the page: " + String(e && e.message || e) }
  }
  if (!insts.length) preview.error = "the component is not placed on a page"
  // Publish only the branch preview. On main, or with staging or production as the target, publish nothing.
  if (!preview.error) {
    const branch = tree.getActiveBranch(), st = await api.publishing.status()
    if (!branch.baseId) preview.error = "on main: nothing published"
    else if (st.target !== "branch") preview.error = "publish target is " + st.target + ", not the branch preview: nothing published"
    else if (st.status !== "ready") preview.error = "publishing is " + st.status + ": " + (st.errors || []).map(e => e.title).join("; ")
    else { try { const r = await api.publishing.publish(); preview.url = r.urls.branch; preview.version = r.version.id } catch (e) { preview.error = "publish: " + String(e && e.message || e) } }
  }
}
const total = new Set(DATA.roots.flatMap(r => Object.keys(r.plan))).size
return { replica: REPLICA, matched: Object.keys(map).length + "/" + total, byName, reset, applied: applied.length, refused, missing, swept, extra: { built: extraBuilt, missing: extraMissing, refused: extraRefused }, preview, capture: DATA.roots[0].capture, blocks: DATA.shots }
`;
}

// 4. summary
const md = ["# Breakpoint run summary", "", `Slug: ${slug}. Widths: ${widths.join(", ")}.`, "",
  "| Section | Width | Script status | Patches | Extra layers | Blocked layers | Live height |", "| --- | ---: | --- | ---: | ---: | ---: | ---: |",
  ...summary.map((e) => `| ${e.section} ${e.title} | ${e.width} | ${e.status} | ${e.patches} | ${e.extraLayers.length} | ${e.blocked.length} | ${e.liveHeight ?? "n/a"} |`),
  "", "patchable: the edit list covers every layer. partial: the blocked layers need a fix, the rest is patched. needs-worker: a build root has nothing to compare with. same: 1920 matches 1440, the page uses Desktop.",
  "Extra layers are built into the 1440 primary with visible: false by the run program, and shown at this width.",
  "Blockers, blocked layers and extra layers per section are in `<width>/NN.json`."];
mkdirSync(out, { recursive: true });
writeFileSync(join(out, "summary.md"), md.join("\n"));
writeFileSync(join(out, "summary.json"), JSON.stringify(summary, null, 1));
initState(out, { slug, widths, rows: summary.filter((e) => sections.find((s) => s.num === e.section).primary)
  .map((e) => ({ section: e.section, width: e.width, name: e.title, script: e.status, liveHeight: e.liveHeight, programChanged: !!e.programChanged, codeChanged: !!e.codeChanged })) });
console.log(md.join("\n"));
console.error(`written to ${out}`);
