#!/usr/bin/env node
// Breakpoint driver: everything for a 810/390 run that does not need Framer.
//
//   node scripts/digest/breakpoints.mjs --slug home [--widths 810,390] [--capture] [--url <url>]
//
// 1. --capture: for each width without a capture, run the collector, token and digest commands.
// 2. Per section of the finished 1200 build (build/NN-*.md and NN-*.result.md) and width:
//    run responsive-patch on each build root, write the patch list and the plan tree.
// 3. Write one Framer program per section and width (<out>/<w>/NN-<w>-run.js). The agent runs it
//    through the Framer exec tool. A FIX object already in an existing run file is kept.
// 4. Write <out>/summary.md, summary.json and state.json (bp-state.mjs): status per section and width.
//
// Nothing here talks to Framer. Default <out>: Database/breakpoints/<slug>.

import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join, relative } from "node:path";
import { initState } from "./bp-state.mjs";

const a = process.argv.slice(2);
const arg = (k, d = null) => { const i = a.indexOf(`--${k}`); return i >= 0 ? a[i + 1] : d; };
const slug = arg("slug");
if (!slug) { console.error("missing --slug"); process.exit(2); }
const widths = (arg("widths", "810,390")).split(",").map(Number);
const here = dirname(fileURLToPath(import.meta.url));
const repo = join(here, "..", "..");
const R = (...p) => join(repo, ...p);
const nestRoot = arg("nesting") || R("Database/digest/nesting");
const nest = (w) => join(nestRoot, slug, String(w), "default");
const out = arg("out") || R("Database/breakpoints", slug);
const sh = (cmd, args) => execFileSync(cmd, args, { cwd: repo, encoding: "utf8", stdio: ["ignore", "pipe", "inherit"], maxBuffer: 1 << 28 });

// 1. captures
for (const w of widths) {
  if (existsSync(join(nest(w), "structure.json"))) continue;
  if (!a.includes("--capture")) { console.error(`no capture at ${w}. Run with --capture --url <url>.`); process.exit(2); }
  const url = arg("url"); if (!url) { console.error("--capture needs --url"); process.exit(2); }
  console.error(`capture ${w} ...`);
  sh("npm", ["run", "extract:generic", "--", url, "--widths", String(w), "--height", "900", "--components", "all", "--slug", slug]);
  sh("node", ["--import", "tsx", "scripts/design-tokens/cli.ts", "--structure", join(nest(w), "structure.json"), "--computed", join(nest(w), "computed.json")]);
  sh("node", ["--import", "tsx", "scripts/digest/cli.ts", "--structure", join(nest(w), "structure.json"), "--computed", join(nest(w), "computed.json"), "--all",
    "--tokens", R("Database/digest/tokens", slug, String(w), "tokens.json"), "--screenshot", R("Database/Screenshots", slug, String(w), "default/screenshot.png")]);
}

// 2. sections of the 1200 build
const base = join(R("Database/digest/nesting"), slug, "1200", "default"), buildDir = join(base, "build");
const sections = readdirSync(buildDir).filter((f) => /^\d+-.*\.md$/.test(f) && !f.endsWith(".result.md")).sort().map((f) => {
  const num = f.slice(0, 2), brief = readFileSync(join(buildDir, f), "utf8");
  const resultFile = f.replace(/\.md$/, ".result.md");
  const result = existsSync(join(buildDir, resultFile)) ? readFileSync(join(buildDir, resultFile), "utf8") : "";
  const line = (brief.match(/^Build roots, in order: (.*)$/m) || [])[1] || "";
  return {
    num, title: (brief.match(/^# Brief \d+: (.*)$/m) || [])[1] || f,
    roots: [...line.matchAll(/((?:cmp|clip)-\d+) \(/g)].map((m) => m[1]),
    component: (result.match(/^Component: .*\((\w+)\)$/m) || [])[1] || null,
    primary: (result.match(/^Primary variant: (\w+)/m) || [])[1] || null,
  };
});

const planOf = (file) => JSON.parse(sh("node", [join(here, "layout-plan.mjs"), file])).plans;
const lines = [], summary = [];
const left = {};
const MAX_SHOTS = 8; // block screenshots per run: each one is an image in the agent context
// the left of a replica: first replica -(w+100), the next one further left, as in run 1 (810 -> -910, 390 -> -1400)
{ let l = -910; left[widths[0]] = l; for (const w of widths.slice(1)) { l -= w + 100; left[w] = l; } }

const baseStruct = join(base, "structure.json");
const baseNodes = JSON.parse(readFileSync(baseStruct, "utf8")).nodes;
// Component ids (cmp-NNN) are renumbered on every capture. Pair a 1200 root with the target digest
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
for (const w of widths) {
  const wd = join(out, String(w)); mkdirSync(wd, { recursive: true });
  const tStruct = join(nest(w), "structure.json");
  const bySel = digestBySelector(w);
  for (const s of sections) {
    const rows = [];
    for (const root of s.roots) {
      const bDigest = join(base, "digests", `${root}.json`);
      const bRootId = JSON.parse(readFileSync(bDigest, "utf8")).component.rootIds[0], bSel = baseNodes[bRootId] && baseNodes[bRootId].selector;
      const hit = bySel[bSel] || [];
      if (hit.length !== 1) { rows.push({ root, status: "no-target-digest", patches: [], blockers: [{ node: root, why: `${hit.length} digests at ${w} have the root selector of ${root}` }] }); continue; }
      const tDigest = join(nest(w), "digests", hit[0]);
      const patchFile = join(wd, `${s.num}-${root}.patch.json`);
      execFileSync("node", [join(here, "responsive-patch.mjs"), "--base-structure", baseStruct, "--base-digest", bDigest, "--target-structure", tStruct, "--target-digest", tDigest, "--organism", root, "--width", String(w), "--out", patchFile], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
      const p = JSON.parse(readFileSync(patchFile, "utf8"));
      const plan = Object.fromEntries(planOf(bDigest).filter((x) => x.kind !== "skip").map((x) => [x.id, { k: x.kind, o: x.order || [] }]));
      const t = JSON.parse(readFileSync(tDigest, "utf8"));
      const rid = t.component.rootIds[0], g = t.nodes[rid] && t.nodes[rid].geometry;
      rows.push({ root, targetDigest: hit[0], status: p.status, patches: p.patches, blockers: p.blockers, plan, baseRoot: JSON.parse(readFileSync(bDigest, "utf8")).component.rootIds[0], live: g ? { y: g.y, height: g.height } : null, liveBoxes: p.live || {} });
    }
    const live = rows.every((r) => r.live) ? Math.round((Math.max(...rows.map((r) => r.live.y + r.live.height)) - Math.min(...rows.map((r) => r.live.y))) * 100) / 100 : null;
    const status = rows.every((r) => r.status === "patchable") ? "patchable" : "needs-worker";
    const entry = { section: s.num, title: s.title, width: w, component: s.component, primary: s.primary, status, liveHeight: live,
      patches: rows.reduce((n, r) => n + r.patches.length, 0), blockers: rows.flatMap((r) => r.blockers.map((b) => ({ root: r.root, ...b }))) };
    summary.push(entry);
    writeFileSync(join(wd, `${s.num}.json`), JSON.stringify({ ...entry, roots: rows }, null, 1));
    if (s.primary) {
      // Keep the FIX of an earlier run: a second driver run must not lose an agent's fixes.
      const runFile = join(wd, `${s.num}-${w}-run.js`);
      const old = existsSync(runFile) ? (readFileSync(runFile, "utf8").match(/\nconst FIX = \{\n([\s\S]*?)\n?\}\nconst DATA/) || [])[1] || "" : "";
      writeFileSync(runFile, program(s, w, rows).replace("const FIX = {\n}", `const FIX = {\n${old ? old + "\n" : ""}}`));
    }
  }
}

// Blocks to screenshot, breadth first: skip single-child wrappers (same height as their parent),
// take the blocks of the first levels until MAX_SHOTS. Each block has a live box, so the check
// can name the block whose height is wrong. Every screenshot costs an image in the agent's context.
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

function program(s, w, rows) {
  const live = Object.assign({}, ...rows.map((r) => r.liveBoxes || {}));
  const data = {
    primary: s.primary, width: `${w}px`, left: `${left[w]}px`,
    roots: rows.filter((r) => r.plan).map((r) => ({ capture: r.baseRoot, plan: r.plan })),
    patch: Object.assign({}, ...rows.map((r) => Object.fromEntries(r.patches.map((p) => [p.kind === "spacer-before" ? `spacer:${p.node}` : p.node, p.set])))),
    shots: shotList(rows, live),
  };
  return `// Section ${s.num} at ${w}px. Run with the Framer exec tool (parameter "program"). Safe to run again.
// Run 1 creates the ${w}px replica and returns { created: true }. Run it again: it patches and returns screenshots.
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
const comp = await tree.getParentNodeFor(DATA.primary)
const variants = (comp.children || []).map(c => tree.get(id(c))).filter(Boolean)
// The replica is named "${w}". The page step (bp-page.mjs) links the page to its id, so the id must stay: never delete it.
const others = variants.filter(v => v.id !== DATA.primary && !v.gesture)
const rep = others.find(v => v.name === "${w}") || others.find(v => v.width === DATA.width)
if (!rep) {
  tree.createVariant(DATA.primary, "bp-${w}-${s.num}", { gesture: null, name: "${w}", left: DATA.left, width: DATA.width })
  return { created: true, next: "Run this same program again." }
}
const REPLICA = rep.id
const kindOf = n => n.type === "RichTextNode" ? "text" : (n.type === "FrameNode" ? "frame" : "leaf")
// 1. plan id -> primary layer id. First by layer name ("n-000123 Title"), then by walking the plan order.
const map = {}, labelOf = {}, spacerOf = {}, parentOf = {}
for (const n of tree.walk(DATA.primary)) {
  for (const c of n.children || []) parentOf[id(c)] = n.id
  const m = /^(n-\\d+)(?:([-\\s])(.*))?$/.exec(n.name || ""); if (!m) continue
  if (!m[2]) map[m[1]] = n.id
  else if (m[2] === " " && /^spacer$/i.test(m[3])) spacerOf[m[1]] = n.id
  else if (m[2] === " ") map[m[1]] ||= n.id
  else if (m[3] === "text" || m[3] === "label") labelOf[m[1]] = n.id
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
  if (set.$order) { const order = set.$order; delete set.$order; const par = target(pid); order.forEach((c, i) => { const t = target(c); if (!t || !par) return missing.push(key + ":$order:" + c); try { tree.move(t, par, i); applied.push(key + ":$order") } catch (e) { refused.push({ key, set: { $order: c }, error: String(e && e.message || e) }) } }); if (!Object.keys(set).length) return }
  if (set.width) { const w = key in FIX ? set.width : fill(pid, set.width); if (w == null) delete set.width; else set.width = w }
  const font = {}; for (const f of ["fontSize", "lineHeight", "letterSpacing"]) if (f in set) { font[f] = set[f]; delete set[f] }
  if (Object.keys(font).length && "fontSize" in font) font.textStylePreset = null
  const tgt = target(pid); if (!tgt) return missing.push(key)
  const textId = labelOf[pid] ? REPLICA + labelOf[pid] : tgt
  if (label) { if (!labelOf[pid]) return missing.push(key); return put(key, textId, { ...set, ...font }) }
  if (Object.keys(font).length) put(key + ":font", textId, font)
  if (Object.keys(set).length) put(key, tgt, set)
}
for (const [k, v] of Object.entries(DATA.patch)) apply(k, v)
for (const [k, v] of Object.entries(FIX)) apply(k, v)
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
// 5. screenshots: the whole replica, then each block in DATA.shots
const ids = ["root", ...DATA.shots.filter(p => map[p] && map[p] !== DATA.primary)]
const got = await Promise.allSettled(ids.map(p => tree.screenshot(p === "root" ? REPLICA : REPLICA + map[p])))
const shots = {}; ids.forEach((p, i) => { if (got[i].status === "fulfilled") shots[p] = got[i].value })
const total = new Set(DATA.roots.flatMap(r => Object.keys(r.plan))).size
return { replica: REPLICA, matched: Object.keys(map).length + "/" + total, byName, reset, applied: applied.length, refused, missing, swept, shots }
`;
}

// 4. summary
const md = ["# Breakpoint run summary", "", `Slug: ${slug}. Widths: ${widths.join(", ")}.`, "",
  "| Section | Width | Script status | Patches | Blockers | Live height |", "| --- | ---: | --- | ---: | ---: | ---: |",
  ...summary.map((e) => `| ${e.section} ${e.title} | ${e.width} | ${e.status} | ${e.patches} | ${e.blockers.length} | ${e.liveHeight ?? "n/a"} |`),
  "", "Blockers per section are in `<width>/NN.json`."];
mkdirSync(out, { recursive: true });
writeFileSync(join(out, "summary.md"), md.join("\n"));
writeFileSync(join(out, "summary.json"), JSON.stringify(summary, null, 1));
initState(out, { slug, widths, rows: summary.filter((e) => sections.find((s) => s.num === e.section).primary)
  .map((e) => ({ section: e.section, width: e.width, name: e.title, script: e.status, liveHeight: e.liveHeight })) });
console.log(md.join("\n"));
console.error(`written to ${out}`);
