#!/usr/bin/env node
// Breakpoint driver: everything for a 810/390 run that does not need Framer.
//
//   node scripts/digest/breakpoints.mjs --slug home [--widths 810,390] [--capture] [--url <url>]
//
// 1. --capture: for each width without a capture, run the collector, token and digest commands.
// 2. Per section of the finished 1200 build (build/NN-*.md and NN-*.result.md) and width:
//    run responsive-patch on each build root, write the patch list and the plan tree.
// 3. Write one Framer program pair per section and width (<out>/<w>/NN-1-create.js, NN-2-patch.js).
//    The agent runs them through the Framer exec tool. Program 2 needs the real replica id.
// 4. Write <out>/summary.md and summary.json: status per section and width, live height.
//
// Nothing here talks to Framer. Default <out>: Database/breakpoints/<slug>.

import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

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
// the left of a replica: first replica -(w+100), the next one further left, as in run 1 (810 -> -910, 390 -> -1400)
{ let l = -910; left[widths[0]] = l; for (const w of widths.slice(1)) { l -= w + 100; left[w] = l; } }

const baseStruct = join(base, "structure.json");
for (const w of widths) {
  const wd = join(out, String(w)); mkdirSync(wd, { recursive: true });
  const tStruct = join(nest(w), "structure.json");
  for (const s of sections) {
    const rows = [];
    for (const root of s.roots) {
      const bDigest = join(base, "digests", `${root}.json`), tDigest = join(nest(w), "digests", `${root}.json`);
      if (!existsSync(tDigest)) { rows.push({ root, status: "no-target-digest", patches: [], blockers: [{ node: root, why: `no digest ${root} at ${w}` }] }); continue; }
      const patchFile = join(wd, `${s.num}-${root}.patch.json`);
      execFileSync("node", [join(here, "responsive-patch.mjs"), "--base-structure", baseStruct, "--base-digest", bDigest, "--target-structure", tStruct, "--target-digest", tDigest, "--organism", root, "--width", String(w), "--out", patchFile], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
      const p = JSON.parse(readFileSync(patchFile, "utf8"));
      const plan = Object.fromEntries(planOf(bDigest).filter((x) => x.kind !== "skip").map((x) => [x.id, { k: x.kind, o: x.order || [] }]));
      const t = JSON.parse(readFileSync(tDigest, "utf8"));
      const rid = t.component.rootIds[0], g = t.nodes[rid] && t.nodes[rid].geometry;
      rows.push({ root, status: p.status, patches: p.patches, blockers: p.blockers, plan, baseRoot: JSON.parse(readFileSync(bDigest, "utf8")).component.rootIds[0], live: g ? { y: g.y, height: g.height } : null });
    }
    const live = rows.every((r) => r.live) ? Math.round((Math.max(...rows.map((r) => r.live.y + r.live.height)) - Math.min(...rows.map((r) => r.live.y))) * 100) / 100 : null;
    const status = rows.every((r) => r.status === "patchable") ? "patchable" : "needs-worker";
    const entry = { section: s.num, title: s.title, width: w, component: s.component, primary: s.primary, status, liveHeight: live,
      patches: rows.reduce((n, r) => n + r.patches.length, 0), blockers: rows.flatMap((r) => r.blockers.map((b) => ({ root: r.root, ...b }))) };
    summary.push(entry);
    writeFileSync(join(wd, `${s.num}.json`), JSON.stringify({ ...entry, roots: rows }, null, 1));
    if (s.primary) {
      writeFileSync(join(wd, `${s.num}-1-create.js`), program1(s, w));
      writeFileSync(join(wd, `${s.num}-2-patch.js`), program2(s, w, rows));
    }
  }
}

function program1(s, w) {
  return `// Section ${s.num} at ${w}: create the replica variant. Run once through Framer exec.
// Framer renames the new variant after the program ends: read the real id with the check in program 2.
const { tree } = api
const v = await tree.createVariant(${JSON.stringify(s.primary)}, ${JSON.stringify(`bp-${w}-${s.num}`)}, { gesture: null, left: ${left[w]}, width: ${w} })
return v
`;
}

function program2(s, w, rows) {
  const data = { primary: s.primary, roots: rows.map((r) => ({ root: r.root, capture: r.baseRoot, plan: r.plan })), patch: Object.assign({}, ...rows.map((r) => Object.fromEntries(r.patches.map((p) => [p.kind === "spacer-before" ? `spacer:${p.node}` : p.node, p.set])))) };
  return `// Section ${s.num} at ${w}: apply the patch list to the replica, then sweep overflow.
// Set REPLICA to the real replica id (the variant program 1 made, after Framer renamed it).
// Status from the script: ${rows.every((r) => r.status === "patchable") ? "patchable" : "needs-worker, blockers listed in " + s.num + ".json. Patch what is listed, the worker handles the rest."}
const REPLICA = "__REPLICA__"
const DATA = ${JSON.stringify(data)}
const { tree } = api
const px = v => /px$/.test(String(v)) ? parseFloat(v) : null
const kindOf = n => n.type === "RichTextNode" ? "text" : (n.type === "FrameNode" ? "frame" : "leaf")
const map = {}, spacerOf = {}
const kidsOf = async n => { const k = []; for (const c of n.children || []) k.push(await tree.get(typeof c === "string" ? c : c.id)); return k }
const walk = async (fid, pid, PLAN) => {
  const n = await tree.get(fid); map[pid] = fid
  const all = await kidsOf(n), want = PLAN[pid].o
  let kids = all, spare = all.length - want.length, pending = null, kept = []
  if (spare > 0) { kept = []; for (const k of all) { if (spare > 0 && kindOf(k) === "frame" && !(k.children || []).length) { pending = k.id; spare--; } else { kept.push({ k, sp: pending }); pending = null } } } else kept = all.map(k => ({ k, sp: null }))
  if (kept.length !== want.length) return
  for (let i = 0; i < kept.length; i++) {
    const { k, sp } = kept[i], pk = PLAN[want[i]] && PLAN[want[i]].k
    if (sp) spacerOf[want[i]] = sp
    if (pk === kindOf(k) || (pk === "text" && kindOf(k) === "frame")) await walk(k.id, want[i], PLAN)
  }
}
const prim = await tree.get(DATA.primary)
if (DATA.roots.length === 1) await walk(DATA.primary, DATA.roots[0].capture, DATA.roots[0].plan)
else { const kids = await kidsOf(prim); if (kids.length === DATA.roots.length) for (let i = 0; i < kids.length; i++) await walk(kids[i].id, DATA.roots[i].capture, DATA.roots[i].plan) }
const rootCapture = DATA.roots[0].capture
const missing = []; let applied = 0
for (const [key, set] of Object.entries(DATA.patch)) {
  const s = { ...set }
  if (s.fontSize) s.textStylePreset = null
  let target
  if (key.startsWith("spacer:")) { const sp = spacerOf[key.slice(7)]; target = sp && REPLICA + sp }
  else if (key === rootCapture && DATA.roots.length === 1 && map[key] === DATA.primary) target = REPLICA
  else target = map[key] && REPLICA + map[key]
  if (!target) { missing.push(key); continue }
  tree.patch(target, s); applied++
}
const changes = []
const sweep = async (nid, parentInner) => {
  const n = await tree.get(nid); if (!n) return
  let w = px(n.width)
  if (n.position !== "absolute" && parentInner != null && w != null && w > parentInner + 0.5) { changes.push({ layer: n.name, old: n.width, parentInner }); tree.patch(nid, { width: "1fr" }); w = parentInner }
  const inner = w != null ? w - (px(n.paddingLeft) || 0) - (px(n.paddingRight) || 0) : parentInner
  for (const c of n.children || []) await sweep(typeof c === "string" ? c : c.id, inner)
}
const root = await tree.get(REPLICA)
const rin = px(root.width) - (px(root.paddingLeft) || 0) - (px(root.paddingRight) || 0)
for (const c of root.children || []) await sweep(typeof c === "string" ? c : c.id, rin)
return { matched: Object.keys(map).length, total: Object.keys(DATA.roots[0].plan).length, applied, missing, swept: changes.length }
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
console.log(md.join("\n"));
console.error(`written to ${out}`);
