#!/usr/bin/env node
// Breakpoint check: measures a replica from its Framer screenshots and compares it with the live page.
//
//   node scripts/digest/bp-check.mjs --slug home --width 810 --section 06 [--result <file>] [--out <dir>] [--verify]
//   node scripts/digest/bp-check.mjs --slug home --page [--result <file>] [--out <dir>]   (page breakpoints, bp-page-check.mjs)
//
// <file> is the result of NN-<w>-run.js, saved as text (default <out>/<w>/NN-<w>-result.json).
// --verify is the independent check in the close phase: default result file NN-<w>-verify.json,
// outputs NN-<w>-verify-check.json and NN-<w>-verify-compare.png, and sets "verified" in state.json.
// Without --verify the verdict goes to the row's "check" in state.json.
// Framer screenshots are 1x, so an image's pixel height is the rendered height of that layer.
// Prints one line per block: live size, Framer size, difference. Writes:
//   <out>/<w>/NN-<w>-check.json   the numbers and the verdict
//   <out>/<w>/NN-<w>-compare.png  live crop (left) next to the Framer replica (right), for the visual check
// Exit code 0 = height check passed, 1 = failed, 2 = bad input.

import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, join } from "node:path";
import { updateRow } from "./bp-state.mjs";

const a = process.argv.slice(2);
const arg = (k, d = null) => { const i = a.indexOf(`--${k}`); return i >= 0 ? a[i + 1] : d; };
const slug = arg("slug"), width = arg("width"), section = arg("section");
const repo = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const out = arg("out") || join(repo, "Database/breakpoints", slug);
// --page: check the page breakpoints instead of one row (see bp-page-check.mjs).
if (slug && a.includes("--page")) {
  const { pageCheck } = await import("./bp-page-check.mjs");
  process.exit(await pageCheck({ repo, slug, out, tol: Number(arg("tolerance", "4")), resultFile: arg("result") }));
}
if (!slug || !width || !section) { console.error("need --slug, --width, --section (or --slug and --page)"); process.exit(2); }
const wd = join(out, width);
const TOL = Number(arg("tolerance", "4"));
const verify = a.includes("--verify"), tag = verify ? "-verify" : "";

const entryFile = join(wd, `${section}.json`);
if (!existsSync(entryFile)) { console.error(`missing ${entryFile}. Run breakpoints.mjs first.`); process.exit(2); }
const entry = JSON.parse(readFileSync(entryFile, "utf8"));
const resultFile = arg("result") || join(wd, `${section}-${width}${verify ? "-verify" : "-result"}.json`);
if (!existsSync(resultFile)) { console.error(`missing ${resultFile}. Save the run program's result there.`); process.exit(2); }

// Accept the result as JSON, as escaped JSON, or pasted inside other text.
const raw = readFileSync(resultFile, "utf8").replace(/\\"/g, '"');
const shots = {};
// A shot is an https URL (Framer exec tool) or a local image path (a Node script that saved the image).
for (const m of raw.matchAll(/"(root|n-\d+)"\s*:\s*"((?:https:\/\/|\/|\.{1,2}\/)[^"\s]+)"/g)) shots[m[1]] = m[2];
if (!shots.root) { console.error(`no "root" screenshot URL in ${resultFile}. Run the program again (run 1 only creates the replica).`); process.exit(2); }

const live = Object.assign({}, ...entry.roots.map((r) => r.liveBoxes || {}));
const top = Math.min(...entry.roots.filter((r) => r.live).map((r) => r.live.y));

// Image size from the file header: PNG IHDR or JPEG SOF marker.
function size(b) {
  if (b[0] === 0x89 && b[1] === 0x50) return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
  let i = 2;
  while (i < b.length) {
    if (b[i] !== 0xff) { i++; continue; }
    const m = b[i + 1], len = b.readUInt16BE(i + 2);
    if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return { h: b.readUInt16BE(i + 5), w: b.readUInt16BE(i + 7) };
    i += 2 + len;
  }
  return null;
}
const fetchImg = async (url) => { if (!/^https:/.test(url)) return readFileSync(url); const r = await fetch(url); if (!r.ok) throw new Error(`${r.status} for ${url}`); return Buffer.from(await r.arrayBuffer()); };

const rows = [];
let rootBuf = null;
for (const [pid, url] of Object.entries(shots)) {
  let s;
  try { const b = await fetchImg(url); if (pid === "root") rootBuf = b; s = size(b); } catch (e) { rows.push({ pid, error: String(e.message || e) }); continue; }
  const L = pid === "root" ? [Number(width), entry.liveHeight] : live[pid];
  if (!L || !s) { rows.push({ pid, framer: s && [s.w, s.h], error: "no live box" }); continue; }
  rows.push({ pid, live: L, framer: [s.w, s.h], dh: Math.round((s.h - L[1]) * 100) / 100, dw: Math.round((s.w - L[0]) * 100) / 100 });
}
const root = rows.find((r) => r.pid === "root");
const bad = rows.filter((r) => r.pid !== "root" && r.dh != null && Math.abs(r.dh) > TOL);
// Narrower than live fails only for a block at least a quarter of the section wide: a small control
// (pager dots, an icon row) may differ in width without changing the layout.
const big = (r) => r.live && r.live[0] >= Number(width) / 4;
const offW = (r) => r.dw != null && (r.dw > TOL || (r.dw < -TOL && big(r)));
const wide = rows.filter(offW);
const pass = root && root.dh != null && Math.abs(root.dh) <= TOL && !bad.length && !wide.length;

// The block to fix first: a failing block with no failing block inside it.
const plan = Object.assign({}, ...entry.roots.map((r) => r.plan || {}));
const under = (a, b) => { const st = [...((plan[a] && plan[a].o) || [])]; while (st.length) { const x = st.pop(); if (x === b) return true; st.push(...((plan[x] && plan[x].o) || [])); } return false; };
const failing = rows.filter((r) => r.pid !== "root" && r.dh != null && (Math.abs(r.dh) > TOL || offW(r)));
const first = failing.filter((r) => !failing.some((o) => o !== r && under(r.pid, o.pid))).map((r) => r.pid);
const hint = (r) => r.dw < -TOL && big(r) ? "narrower than live: width or the parent's layout"
  : r.dw > TOL ? "wider than live: a fixed width, or a child pushes it out"
  : r.dh > TOL ? "taller: text wraps more (font size, width), or padding, gap or a fixed height too big"
  : r.dh < -TOL ? "shorter: padding, gap, spacer or a fixed height too small, or a hidden layer" : "";
const fmt = (v) => (v == null ? "-" : `${v[0]}x${v[1]}`);
console.log(`Section ${section} at ${width}: live ${entry.liveHeight}, Framer ${root && root.framer ? root.framer[1] : "?"}, difference ${root ? root.dh : "?"} (limit ${TOL})`);
console.log("block      live          framer        dh       dw");
for (const r of [root, ...rows.filter((x) => x !== root).sort((x, y) => Math.abs(y.dh || 0) - Math.abs(x.dh || 0))].filter(Boolean)) {
  const flag = r.error ? `  ${r.error}` : (first.includes(r.pid) ? "  FIX FIRST: " : (hint(r) ? "  " : "")) + hint(r);
  console.log(`${r.pid.padEnd(10)} ${fmt(r.live).padEnd(13)} ${fmt(r.framer).padEnd(13)} ${String(r.dh ?? "-").padEnd(8)} ${String(r.dw ?? "-").padEnd(8)}${flag}`);
}

// Side-by-side image: live crop left, Framer right.
const liveShot = join(repo, "Database/Screenshots", slug, width, "default/screenshot.png");
const compare = join(wd, `${section}-${width}${tag}-compare.png`);
let compareMade = false;
if (rootBuf && existsSync(liveShot) && Number.isFinite(top)) {
  try {
    const { chromium } = await import("playwright");
    const w = Number(width), h = Math.ceil(Math.max(entry.liveHeight, root.framer[1]));
    const html = `<body style="margin:0;display:flex;gap:20px;background:#f0f;font:12px sans-serif">
<div><div style="height:16px">live ${entry.liveHeight}</div><div style="width:${w}px;height:${entry.liveHeight}px;background:url('${pathToFileURL(liveShot)}') 0 -${top}px no-repeat"></div></div>
<div><div style="height:16px">framer ${root.framer[1]}</div><img src="data:${rootBuf[0] === 0x89 ? "image/png" : "image/jpeg"};base64,${rootBuf.toString("base64")}" style="display:block"></div></body>`;
    const tmp = join(wd, `.${section}-${width}${tag}-compare.html`);
    writeFileSync(tmp, html);
    const browser = await chromium.launch();
    const page = await browser.newPage({ viewport: { width: w * 2 + 20, height: h + 16 } });
    await page.goto(pathToFileURL(tmp).href);
    await page.screenshot({ path: compare, fullPage: true });
    await browser.close();
    compareMade = true;
  } catch (e) { console.error(`compare image not made: ${e.message}`); }
}

writeFileSync(join(wd, `${section}-${width}${tag}-check.json`), JSON.stringify({ section, width: Number(width), at: new Date().toISOString(), pass, tolerance: TOL, fixFirst: first, rows, compare: compareMade ? compare : null }, null, 1));
console.log(`\nHeight check: ${pass ? "PASS" : "FAIL"}${bad.length ? `. Blocks off by more than ${TOL}px: ${bad.map((r) => r.pid).join(", ")}` : ""}${wide.length ? `. Width off by more than ${TOL}px: ${wide.map((r) => r.pid).join(", ")}` : ""}`);
if (compareMade) console.log(`Compare image: ${compare}`);
// Record the verdict in <out>/state.json when the run has one.
if (existsSync(join(out, "state.json"))) {
  try {
    const key = `${section}-${width}`;
    if (verify) updateRow(out, key, { verified: pass ? "pass" : "fail", verifiedAt: new Date().toISOString() });
    else updateRow(out, key, { check: { pass: !!pass, live: entry.liveHeight, framer: root && root.framer ? root.framer[1] : null, dh: root ? root.dh : null, fixFirst: first, at: new Date().toISOString() } });
  } catch (e) { console.error(`state.json not updated: ${e.message}`); }
}
process.exit(pass ? 0 : 1);
