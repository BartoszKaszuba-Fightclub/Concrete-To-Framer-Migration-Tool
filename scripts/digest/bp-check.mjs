#!/usr/bin/env node
// Breakpoint check: measures a replica from its Framer screenshots and compares it with the live page.
//
//   node scripts/digest/bp-check.mjs --slug home --width 810 --section 06 [--result <file>] [--out <dir>] [--verify]
//   node scripts/digest/bp-check.mjs --slug home --page [--result <file>] [--measure <file>] [--out <dir>]   (page breakpoints, bp-page-check.mjs)
//
// <file> is the result of NN-<w>-run.js, saved as text (default <out>/<w>/NN-<w>-result.json).
// --verify is the independent check in the close phase: default result file NN-<w>-verify.json,
// outputs NN-<w>-verify-check.json and NN-<w>-verify-compare.png, and sets "verified" in state.json.
// Without --verify the verdict goes to the row's "check" in state.json.
// It measures the published branch preview with Playwright (scripts/framer/preview.mjs): the run program
// shows the replica on the page at its width and publishes the preview. No Framer screenshot is used.
// Prints one line per block: live size, Framer size, difference. Writes:
//   <out>/<w>/NN-<w>-check.json   the numbers and the verdict
//   <out>/<w>/NN-<w>-compare.png  live crop (left) next to the Framer replica (right), for the visual check
// Exit code 0 = height check passed, 1 = failed, 2 = bad input.

import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, join } from "node:path";
import { updateRow } from "./bp-state.mjs";
import { BROWSER_ARGS } from "../browser-args.mjs";

const a = process.argv.slice(2);
const arg = (k, d = null) => { const i = a.indexOf(`--${k}`); return i >= 0 ? a[i + 1] : d; };
const slug = arg("slug"), width = arg("width"), section = arg("section");
const repo = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const out = arg("out") || join(repo, "Database/breakpoints", slug);
// --page: check the page breakpoints instead of one row (see bp-page-check.mjs).
if (slug && a.includes("--page")) {
  const { pageCheck } = await import("./bp-page-check.mjs");
  process.exit(await pageCheck({ repo, slug, out, tol: Number(arg("tolerance", "4")), resultFile: arg("result"), measureFile: arg("measure"), buildDir: arg("build") }));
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
const raw = readFileSync(resultFile, "utf8");
if (/framerusercontent\.com\/screenshots/.test(raw)) { console.error(`${resultFile} holds a Framer screenshot. No Framer program may take one (every screenshot reaches the agent as an image; see scripts/framer/preview.mjs). Run breakpoints.mjs again and run the new ${section}-${width}-run.js.`); process.exit(2); }
const dig = (o) => { if (!o || typeof o !== "object") return null; if (o.preview && o.replica) return o; for (const v of Object.values(o)) { const r = dig(typeof v === "string" && v.startsWith("{") ? (() => { try { return JSON.parse(v); } catch { return null; } })() : v); if (r) return r; } return null; };
let res = null;
for (const t of [raw, raw.replace(/\\"/g, '"')]) { try { res = dig(JSON.parse(t)); if (res) break; } catch {} }
if (!res) { console.error(`no run result (an object with "replica" and "preview") in ${resultFile}. Run the program again (run 1 only creates the replica).`); process.exit(2); }
if (!res.preview.url) { console.error(`the run program did not publish the branch preview: ${res.preview.error || "no URL"}. Nothing to measure.`); process.exit(2); }

const live = Object.assign({}, ...entry.roots.map((r) => r.liveBoxes || {}));
// A section with several roots has its band top (breakpoints.mjs); otherwise the highest root.
const top = entry.liveTop != null ? entry.liveTop : Math.min(...entry.roots.filter((r) => r.live).map((r) => r.live.y));

// Measure in the published preview: the section is the component instance on the page at this width,
// each block the layer named after its capture id. Sizes are the page's own, in CSS px.
const { chromium } = await import("playwright");
const { openPreview, measure, shoot, compare: makeCompare } = await import("../framer/preview.mjs");
const browser = await chromium.launch({ args: BROWSER_ARGS });
const rows = [];
let framerShot = null, shown = null;
const url = res.preview.url.replace(/\/$/, "") + (res.preview.page || "/");
try {
  const page = await openPreview(browser, url, width);
  const ids = Object.assign({}, ...entry.roots.map((r) => r.plan || {}));
  const m = await measure(page, { cap: [res.capture, ...Object.keys(ids).filter((c) => /^n-\d/.test(c))] });
  if (!m) { console.error(`${res.capture} is not on ${url} at ${width}. Run the program again; it publishes the preview.`); process.exit(2); }
  shown = m.variant;
  const r2 = (v) => Math.round(v * 100) / 100;
  rows.push({ pid: "root", live: [Number(width), entry.liveHeight], framer: [r2(m.target.w), r2(m.target.h)], dh: r2(m.target.h - entry.liveHeight), dw: r2(m.target.w - Number(width)) });
  for (const pid of res.blocks || []) {
    const l = m.layers.find((x) => x.cap === pid);
    const L = live[pid];
    if (!l) { rows.push({ pid, live: L, error: "not on the page (hidden, or no layer with this name)" }); continue; }
    if (!L) { rows.push({ pid, framer: [l.w, l.h], error: "no live box" }); continue; }
    rows.push({ pid, live: L, framer: [l.w, l.h], dh: r2(l.h - L[1]), dw: r2(l.w - L[0]) });
  }
  framerShot = await shoot(page, m.target, join(wd, `${section}-${width}${tag}-framer.png`));
  await page.close();
} catch (e) { await browser.close(); console.error(`preview not measured: ${e.message.split("\n")[0]}`); process.exit(2); }
if (shown && shown !== String(width)) console.log(`Note: the page shows variant "${shown}" here, not the ${width} replica. The variant switch in the run program failed, or the preview is older than the program.`);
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
// The live height is the section's slot: its content plus the space it owns above and below (breakpoints.mjs, slotPads).
const slotNote = entry.padTop || entry.padBottom ? ` (slot: content ${entry.contentHeight} + ${entry.padTop} above + ${entry.padBottom} below)` : "";
console.log(`Section ${section} at ${width}: live ${entry.liveHeight}${slotNote}, Framer ${root && root.framer ? root.framer[1] : "?"}, difference ${root ? root.dh : "?"} (limit ${TOL})`);
console.log("block      live          framer        dh       dw");
for (const r of [root, ...rows.filter((x) => x !== root).sort((x, y) => Math.abs(y.dh || 0) - Math.abs(x.dh || 0))].filter(Boolean)) {
  const flag = r.error ? `  ${r.error}` : (first.includes(r.pid) ? "  FIX FIRST: " : (hint(r) ? "  " : "")) + hint(r);
  console.log(`${r.pid.padEnd(10)} ${fmt(r.live).padEnd(13)} ${fmt(r.framer).padEnd(13)} ${String(r.dh ?? "-").padEnd(8)} ${String(r.dw ?? "-").padEnd(8)}${flag}`);
}

const owned = (entry.padTop || 0) + (entry.padBottom || 0);
if (owned && root && root.dh != null && Math.abs(root.dh + owned) <= TOL) console.log(`The replica is short by exactly the space this section owns (${owned} px): the primary's top and bottom padding (or, in a band section, its height) were overridden. Restore them; do not change the content.`);

// Side-by-side image: live crop left, Framer right, in parts when tall.
const liveShot = join(repo, "Database/Screenshots", slug, width, "default/screenshot.png");
const compare = join(wd, `${section}-${width}${tag}-compare.png`);
let compareMade = false, compareParts = [];
if (framerShot && existsSync(liveShot) && Number.isFinite(top)) {
  try {
    compareParts = await makeCompare(browser, { live: liveShot, liveTop: top, liveHeight: entry.liveHeight, width, framer: framerShot, framerLabel: `framer ${root.framer[1]} (preview)`, liveLabel: `live ${entry.liveHeight}`, file: compare });
    compareMade = true;
  } catch (e) { console.error(`compare image not made: ${e.message}`); }
}
await browser.close();

writeFileSync(join(wd, `${section}-${width}${tag}-check.json`), JSON.stringify({ section, width: Number(width), at: new Date().toISOString(), pass, tolerance: TOL, slot: { top: entry.liveTop, height: entry.liveHeight, content: entry.contentHeight ?? null, padTop: entry.padTop ?? 0, padBottom: entry.padBottom ?? 0 }, fixFirst: first, rows, preview: url, shown, framerImage: framerShot, compare: compareMade ? compare : null, compareParts }, null, 1));
console.log(`\nHeight check: ${pass ? "PASS" : "FAIL"}${bad.length ? `. Blocks off by more than ${TOL}px: ${bad.map((r) => r.pid).join(", ")}` : ""}${wide.length ? `. Width off by more than ${TOL}px: ${wide.map((r) => r.pid).join(", ")}` : ""}`);
if (compareMade) console.log(`Compare image: ${compare}${compareParts.length ? `\nIn parts (open these, top to bottom): ${compareParts.join(", ")}` : ""}`);
// Record the verdict in <out>/state.json when the run has one.
if (existsSync(join(out, "state.json"))) {
  try {
    const key = `${section}-${width}`;
    if (verify) updateRow(out, key, { verified: pass ? "pass" : "fail", verifiedAt: new Date().toISOString() });
    else updateRow(out, key, { check: { pass: !!pass, live: entry.liveHeight, framer: root && root.framer ? root.framer[1] : null, dh: root ? root.dh : null, fixFirst: first, at: new Date().toISOString() } });
  } catch (e) { console.error(`state.json not updated: ${e.message}`); }
}
process.exit(pass ? 0 : 1);
