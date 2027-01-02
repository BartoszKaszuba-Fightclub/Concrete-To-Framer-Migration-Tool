#!/usr/bin/env node
// Page breakpoints: writes one Framer program that puts the atomic page breakpoints on the page.
// Desktop 1920 (primary), Laptop 1440, Tablet 810, Phone 390. At 1920 a section uses Wide when that
// replica was built, else Desktop. At 1440 every section uses Desktop.
//
//   node scripts/digest/bp-page.mjs --slug home --branch <run branch id> [--out <out>] [--build <build folder>]
//
// Reads <out>/state.json (status and replica id per section and width) and the 1440 build
// (NN-*.result.md for the component id per section; run.md for the branch when --branch is not given).
// Writes two Framer programs:
//   <out>/page-run.js      writes: breakpoints, variants, heights, widths. Result -> <out>/page-result.json.
//   <out>/page-measure.js  reads only: per breakpoint and section the variant, size attributes and
//                          rect of the instance and its band frame. No screenshot. Result -> <out>/page-measure.json.
// Run page-measure.js in its own exec, after page-run.js. A program that patches and then measures reads
// the layout from before its own patches (zeppelin-cat, 1 December: every section read its 1440 height).
// Then run bp-check.mjs --page. Nothing here talks to Framer.
//
// The program:
// 1. stops unless the active branch is the run branch;
// 2. finds the page that holds the placed section instances, and its primary (Desktop) breakpoint;
// 3. sets Desktop to 1920, and creates Laptop (1440), Tablet (810) and Phone (390) from Desktop when missing;
// 4. sets height "auto" on those breakpoints (Desktop keeps its fixed height), and on every section
//    instance there and the band frame around it, so each section takes its replica's height;
// 5. per section and width: a `built` row switches the instance to its replica variant
//    ($control__variant = replica id); a `same` 1920 row and every 1440 row keep Desktop; any other
//    row keeps Desktop and is listed;
// 6. a direct child of the breakpoint with a fixed px width wider than the breakpoint gets width 100%;
// 7. publishes the branch preview (never staging or production) and returns its URL and the chosen variants.
//    It measures nothing and takes no screenshot: bp-check.mjs --page measures the preview with Playwright.
// Safe to run again: it finds the breakpoints it made and sets the same values.

import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, relative } from "node:path";

const a = process.argv.slice(2);
const arg = (k, d = null) => { const i = a.indexOf(`--${k}`); return i >= 0 ? a[i + 1] : d; };
const slug = arg("slug");
if (!slug) { console.error("missing --slug"); process.exit(2); }
const repo = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const out = arg("out") || join(repo, "Database/breakpoints", slug);
const build = arg("build") || join(repo, "Database/digest/nesting", slug, "1440/default/build");

const stateFile = join(out, "state.json");
if (!existsSync(stateFile)) { console.error(`missing ${stateFile}. Run breakpoints.mjs first.`); process.exit(2); }
const state = JSON.parse(readFileSync(stateFile, "utf8"));
const runMd = join(build, "run.md");
if (!existsSync(runMd)) { console.error(`missing ${runMd}`); process.exit(2); }
// The breakpoint run may use another branch than the 1440 build (a branch made from it): --branch wins.
const branch = arg("branch") || (readFileSync(runMd, "utf8").match(/^Branch: .*\((\w+)\)\s*$/m) || [])[1];
if (!branch) { console.error(`no --branch and no "Branch: <name> (<id>)" line in ${runMd}`); process.exit(2); }

const names = { 1920: "Desktop", 1440: "Laptop", 810: "Tablet", 390: "Phone" };
const replicaNames = { 1920: "Wide", 810: "Tablet", 390: "Phone" };
const replicaWidths = (state.widths || [1920, 810, 390]).map(Number);
const widths = [1920, 1440, 810, 390];
const sections = [];
for (const f of readdirSync(build).filter((f) => /^\d+-.*\.result\.md$/.test(f)).sort()) {
  const num = f.slice(0, 2), txt = readFileSync(join(build, f), "utf8");
  const component = (txt.match(/^Component:.*?\(([\w-]{9})\)/m) || [])[1];
  const primary = (txt.match(/^Primary variant: (\w+)/m) || [])[1];
  if (!component || !primary) { console.error(`section ${num}: no Component or Primary variant line, skipped`); continue; }
  const rows = {};
  for (const w of widths) {
    if (w === 1440) { rows[w] = { status: "built", replica: primary }; continue; }
    const r = state.rows[`${num}-${w}`];
    rows[w] = r ? { status: r.status, replica: r.replica || null } : { status: replicaWidths.includes(w) ? "none" : "same", replica: null };
  }
  sections.push({ num, component, primary, rows });
}
if (!sections.length) { console.error(`no section result files in ${build}`); process.exit(2); }

const data = { branch, widths, names, replicaNames, sections };
const resultPath = relative(repo, join(out, "page-result.json"));
const program = `// Page breakpoints for ${slug}. Run with the Framer exec tool (parameter "program"). Safe to run again.
// Save the whole result text to ${resultPath}. Then run page-measure.js in a separate exec, then:
//   node scripts/digest/bp-check.mjs --slug ${slug} --page${arg("out") ? " --out " + relative(repo, out) : ""}
// Do not edit this file. Run bp-page.mjs again after a row changes.
const DATA = ${JSON.stringify(data)}
const { tree } = api
const id = n => typeof n === "string" ? n : n.id
// A result file may name the component itself as its primary variant. Its primary variant is meant then.
const primaryOf = i => { const n = tree.get(i); return n && n.type === "ComponentNode" ? id((n.children || []).map(c => tree.get(id(c))).find(v => v && v.$isPrimary)) : i }
for (const s of DATA.sections) { s.primary = primaryOf(s.primary); for (const r of Object.values(s.rows)) if (r.replica) r.replica = primaryOf(r.replica) }
const active = tree.getActiveBranch()
if (active.id !== DATA.branch) throw new Error("Active branch is " + active.id + ", run branch is " + DATA.branch + ". Nothing was written.")

// 1. placed instances of the section components, and the page that holds them
const comps = new Set(DATA.sections.map(s => s.component))
const placed = tree.getNodesOfTypes("ComponentInstanceNode").filter(n => comps.has(n.component))
const pages = new Set(), desks = new Set(), byComp = {}
for (const n of placed) {
  const anc = await tree.getAncestorsFor(n)
  const pi = anc.findIndex(x => x.type === "WebPageNode")
  if (pi < 1) continue
  pages.add(anc[pi].id); desks.add(anc[pi - 1].id)
  ;(byComp[n.component] ||= []).push(n.id)
}
if (pages.size !== 1 || desks.size !== 1) throw new Error("Section instances must sit in one breakpoint of one page. Pages: " + [...pages].join(", ") + ". Breakpoints: " + [...desks].join(", "))
const PAGE = [...pages][0], DESK = [...desks][0]
const desk = tree.get(DESK)

// 2. Desktop is the 1920 primary. Laptop, Tablet and Phone: reuse one at that width, else create it from Desktop
const bps = {}, created = [], errors = []
try { tree.patch(DESK, { name: "Desktop", width: "1920px" }) } catch (e) { errors.push("desktop 1920: " + String(e && e.message || e)) }
bps[1920] = DESK
const kids = () => (tree.get(PAGE).children || []).map(c => tree.get(id(c))).filter(Boolean)
for (const w of DATA.widths) {
  if (w === 1920) continue
  const have = kids().find(k => k.id !== DESK && (k.width === w + "px" || k.name === DATA.names[w]))
  if (have) { bps[w] = have.id; try { tree.patch(have.id, { name: DATA.names[w], width: w + "px" }) } catch (e) { errors.push("breakpoint " + w + ": " + String(e && e.message || e)) } continue }
  // To the right of every breakpoint, read from the attributes (getRect of a node made in this exec is stale).
  let right = 0
  for (const k of kids()) { const l = parseFloat(k.left), kw = parseFloat(k.width); if (Number.isFinite(l) && Number.isFinite(kw)) right = Math.max(right, l + kw) }
  const v = tree.createVariant(DESK, "bp-page-" + w, { gesture: null, name: DATA.names[w] || (w + ""), width: w + "px", left: (right + 200) + "px" })
  bps[w] = v.id; created.push(w)
}
for (const w of DATA.widths) { if (w === 1920) continue; try { tree.patch(bps[w], { height: "auto" }) } catch (e) { errors.push("breakpoint height " + w + ": " + String(e && e.message || e)) } }
// Two breakpoints on the same spot make the linter report "Ground nodes overlap": move a later one to the right.
{
  const placed = []
  for (const k of kids()) {
    let l = parseFloat(k.left); const kw = parseFloat(k.width); if (!Number.isFinite(l) || !Number.isFinite(kw)) continue
    if (k.id !== DESK && placed.some(p => l < p[1] && l + kw > p[0])) { l = Math.max(...placed.map(p => p[1])) + 200; try { tree.patch(k.id, { left: l + "px" }) } catch (e) { errors.push("move " + k.id + ": " + String(e && e.message || e)) } }
    placed.push([l, l + kw])
  }
}

// 3. switch each section instance to its replica variant
const replicaOf = (s, w) => {
  const comp = tree.get(s.component); if (!comp) return { error: "component " + s.component + " not found" }
  const vs = (comp.children || []).map(c => tree.get(id(c))).filter(v => v && v.id !== s.primary && !v.$gesture && !v.gesture)
  const want = s.rows[w].replica
  if (want && vs.some(v => v.id === want)) return { id: want }
  const nm = (DATA.replicaNames && DATA.replicaNames[w]) || (w + "")
  const named = vs.filter(v => v.name === nm || v.name === w + "")
  if (named.length === 1) return { id: named[0].id, note: "found by name" }
  const sized = vs.filter(v => v.width === w + "px")
  if (sized.length === 1) return { id: sized[0].id, note: "found by width" }
  return { error: sized.length + " replicas at " + w + "px and no unique one named " + nm }
}
const sections = [], kept = []
for (const s of DATA.sections) {
  const inst = byComp[s.component] || []
  if (inst.length !== 1) { errors.push(s.num + ": " + inst.length + " placed instances of " + s.component); continue }
  const row = { num: s.num, instance: inst[0], primary: s.primary }
  for (const w of DATA.widths) {
    const node = w === 1920 ? inst[0] : bps[w] + inst[0]
    let variant = s.primary, why = "row " + ((s.rows[w] && s.rows[w].status) || "none")
    if (w === 1440) why = "Desktop"
    else if (s.rows[w] && s.rows[w].status === "same") why = "same as Desktop"
    // A narrow screen shows every layout that exists, also one that failed its check: the 1440 layout is cut off there.
    else if (s.rows[w] && (s.rows[w].status === "built" || w < 1440)) { const r = replicaOf(s, w); if (r.id) { variant = r.id; why = r.note || s.rows[w].status } else why = r.error }
    try { tree.patch(node, { "$control__variant": variant, width: "100%" }) } catch (e) { errors.push(s.num + "-" + w + ": " + String(e && e.message || e)) }
    // The section and its band frame keep the fixed 1440 height otherwise (zeppelin-cat, 1 December:
    // 06 kept 1142px around a 617px replica). Hug the variant instead.
    try {
      tree.patch(node, { height: "auto" })
      const par = await tree.getParentNodeFor(node)
      if (par && par.id !== bps[w] && par.type === "FrameNode") tree.patch(par.id, { height: "auto" })
    } catch (e) { errors.push("height " + s.num + "-" + w + ": " + String(e && e.message || e)) }
    if (variant === s.primary && w !== 1440 && !(s.rows[w] && s.rows[w].status === "same")) kept.push(s.num + "-" + w + " (" + why + ")")
    row[w] = { node, want: variant, why }
  }
  sections.push(row)
}

// 4. a direct child wider than the breakpoint (for example an absolute navigation at 1440px) fills it instead
const px = v => /px$/.test(String(v)) ? parseFloat(v) : null
const widened = []
for (const w of DATA.widths) for (const c of desk.children || []) {
  const n = tree.get(w === 1920 ? id(c) : bps[w] + id(c)); const cw = n && px(n.width)
  if (cw != null && cw > w) { try { tree.patch(n.id, { width: "100%" }); widened.push(w + ": " + (n.name || n.id)) } catch (e) { errors.push("width " + n.id + ": " + String(e && e.message || e)) } }
}

// 5. read back the variants (attributes are current; layout is not, so no getRect here)
const read = await tree.serializeNodes(sections.flatMap(r => DATA.widths.map(w => r[w].node)), { depth: 0, attributeFilter: ["$control__variant"] })
const got = Object.fromEntries(read.map(n => [n.id, n["$control__variant"] || null]))
for (const r of sections) for (const w of DATA.widths) r[w].variant = got[r[w].node] || r.primary // no value read back means the 1440 variant
// 6. Publish the branch preview, never staging or production. No screenshot: every screenshot a Framer
// program takes reaches the agent as an image. bp-check.mjs --page measures and pictures the preview with Playwright.
const preview = {}
{
  const st = await api.publishing.status()
  if (!active.baseId) preview.error = "on main: nothing published"
  else if (st.target !== "branch") preview.error = "publish target is " + st.target + ", not the branch preview: nothing published"
  else if (st.status !== "ready") preview.error = "publishing is " + st.status + ": " + (st.errors || []).map(e => e.title).join("; ")
  else { try { const r = await api.publishing.publish(); preview.url = r.urls.branch; preview.version = r.version.id; preview.page = tree.get(PAGE).path || "/" } catch (e) { preview.error = "publish: " + String(e && e.message || e) } }
}
return { page: PAGE, desktop: DESK, breakpoints: bps, created, sections, kept, widened, errors, preview }
`;
writeFileSync(join(out, "page-run.js"), program);
console.log(`Page program: ${join(out, "page-run.js")}`);

// The read-only measure. Same lookup as page-run.js, no patch, no create.
const mdata = { branch, widths, sections: sections.map((s) => ({ num: s.num, component: s.component, primary: s.primary })) };
const measure = `// Page measure for ${slug}. Reads only: run it with the Framer exec tool after page-run.js, in its own exec.
// Save the whole result text to ${relative(repo, join(out, "page-measure.json"))}, then run bp-check.mjs --page.
// Safe to run at any time. Do not edit this file.
const DATA = ${JSON.stringify(mdata)}
const { tree } = api
const id = n => typeof n === "string" ? n : n.id
// A result file may name the component itself as its primary variant. Its primary variant is meant then.
const primaryOf = i => { const n = tree.get(i); return n && n.type === "ComponentNode" ? id((n.children || []).map(c => tree.get(id(c))).find(v => v && v.$isPrimary)) : i }
for (const s of DATA.sections) s.primary = primaryOf(s.primary)
const active = tree.getActiveBranch()
if (active.id !== DATA.branch) throw new Error("Active branch is " + active.id + ", run branch is " + DATA.branch + ". Nothing was measured.")
const comps = new Set(DATA.sections.map(s => s.component))
const placed = tree.getNodesOfTypes("ComponentInstanceNode").filter(n => comps.has(n.component))
const pages = new Set(), desks = new Set(), byComp = {}
for (const n of placed) {
  const anc = await tree.getAncestorsFor(n)
  const pi = anc.findIndex(x => x.type === "WebPageNode")
  if (pi < 1) continue
  pages.add(anc[pi].id); desks.add(anc[pi - 1].id)
  ;(byComp[n.component] ||= []).push(n.id)
}
if (pages.size !== 1 || desks.size !== 1) throw new Error("Section instances must sit in one breakpoint of one page.")
const PAGE = [...pages][0], DESK = [...desks][0]
const kids = (tree.get(PAGE).children || []).map(c => tree.get(id(c))).filter(Boolean)
const bps = { 1920: DESK }, errors = []
for (const w of DATA.widths) { if (w === 1920) continue; const k = kids.find(k => k.id !== DESK && k.width === w + "px"); if (k) bps[w] = k.id; else errors.push("no breakpoint at " + w) }
const ATTRS = ["$control__variant", "width", "height", "minHeight", "maxHeight", "position", "padding", "gap", "fill", "visible", "top", "left"]
const rectOf = async nid => { const r = await tree.getRect(nid); return r && !(r.x === -100 && r.y === -100 && r.width === 200) ? { x: r.x, y: r.y, width: r.width, height: r.height } : null }
const widths = {}
for (const w of Object.keys(bps)) {
  const bp = bps[w], bpRect = await rectOf(bp), rows = []
  for (const s of DATA.sections) {
    const inst = byComp[s.component] || []
    if (inst.length !== 1) { errors.push(s.num + ": " + inst.length + " placed instances"); continue }
    const node = w === "1920" ? inst[0] : bp + inst[0]
    const par = await tree.getParentNodeFor(node)
    const band = par && par.id !== bp && par.type === "FrameNode" ? par.id : null
    const ser = await tree.serializeNodes(band ? [node, band] : [node], { depth: 0, attributeFilter: ATTRS })
    const at = Object.fromEntries(ser.map(n => [n.id, Object.fromEntries(ATTRS.filter(k => n[k] !== undefined).map(k => [k, n[k]]))]))
    // getRect of a node in a breakpoint is relative to its parent (zeppelin-cat: 07 in its band frame read top 0).
    // So a section in a band frame is placed by adding the band's top, which is relative to the breakpoint.
    const rel = (r, base) => r ? { top: Math.round((r.y + (base ? base.top : 0)) * 100) / 100, left: Math.round((r.x + (base ? base.left : 0)) * 100) / 100, width: r.width, height: r.height } : null
    const bandRect = band ? rel(await rectOf(band)) : null
    rows.push({ num: s.num, node, band, variant: (at[node] || {})["$control__variant"] || s.primary, attrs: at[node] || {}, bandAttrs: band ? at[band] || {} : null, rect: rel(await rectOf(node), bandRect), bandRect })
  }
  widths[w] = { breakpoint: bp, rect: bpRect, sections: rows }
}
return { measure: true, page: PAGE, desktop: DESK, breakpoints: bps, widths, errors }
`;
writeFileSync(join(out, "page-measure.js"), measure);
console.log(`Page measure (read-only, run after page-run.js in its own exec): ${join(out, "page-measure.js")}`);
for (const s of sections) console.log(`${s.num}  ${replicaWidths.map((w) => `${w}: ${s.rows[w].status}${s.rows[w].replica ? " " + s.rows[w].replica : ""}`).join("   ")}`);
