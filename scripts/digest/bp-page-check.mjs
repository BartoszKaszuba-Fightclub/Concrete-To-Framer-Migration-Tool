// Page check for the breakpoint run. Called by bp-check.mjs --page.
//
//   node scripts/digest/bp-check.mjs --slug home --page [--out <out>] [--result <file>]
//
// Reads <out>/page-result.json (the result of page-run.js) and <out>/state.json. Checks:
// 1. Each section instance shows the variant the program chose: the replica for a `built` row,
//    the 1200 variant otherwise. A `built` row left on the 1200 variant fails.
// 2. Where Framer measured an instance (the 810 breakpoint), its height is the row's checked
//    replica height, within the tolerance.
// 3. The page screenshot height per width is the sum of the section heights, within the tolerance
//    plus 1 px per section for rounding. Checked only when every section at that width is built.
// Writes <out>/page-check.json and <out>/page-<w>-compare.png (live page left, Framer page right),
// and records the verdict as "page" in state.json. Exit code 0 = pass, 1 = fail, 2 = bad input.

import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { setPage } from "./bp-state.mjs";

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

// The saved text can be the bare result, the whole tool response, or escaped JSON.
function findResult(raw) {
  const tries = [raw, raw.replace(/\\"/g, '"')];
  const dig = (o) => {
    if (!o || typeof o !== "object") return null;
    if (o.breakpoints && Array.isArray(o.sections)) return o;
    for (const v of Object.values(o)) { const r = dig(typeof v === "string" && v.startsWith("{") ? (() => { try { return JSON.parse(v); } catch { return null; } })() : v); if (r) return r; }
    return null;
  };
  for (const t of tries) { try { const r = dig(JSON.parse(t)); if (r) return r; } catch {} }
  return null;
}

export async function pageCheck({ repo, slug, out, tol, resultFile }) {
  const file = resultFile || join(out, "page-result.json");
  if (!existsSync(file)) { console.error(`missing ${file}. Save the result of page-run.js there.`); return 2; }
  const res = findResult(readFileSync(file, "utf8"));
  if (!res) { console.error(`no page result (an object with "breakpoints" and "sections") in ${file}`); return 2; }
  const state = JSON.parse(readFileSync(join(out, "state.json"), "utf8"));
  const widths = (state.widths || Object.keys(res.breakpoints)).map(Number).filter((w) => res.breakpoints[w]);
  const fails = [], lines = [], perWidth = {};

  console.log(`Page ${res.page}, Desktop ${res.desktop}, ${widths.map((w) => `${w}: ${res.breakpoints[w]}`).join(", ")}${res.created && res.created.length ? ` (created ${res.created.join(", ")})` : ""}`);
  for (const e of res.errors || []) fails.push(`program error: ${e}`);
  console.log("section width  row                  variant      expected   framer   dh");
  for (const w of widths) {
    let sum = 0, known = true;
    for (const s of res.sections) {
      const r = s[w], row = state.rows[`${s.num}-${w}`] || {};
      const exp = row.status === "built" && row.check ? row.check.framer : null;
      if (exp == null) known = false; else sum += exp;
      let flag = "";
      if (r.variant !== r.want) { flag = "variant not applied"; fails.push(`${s.num}-${w}: variant ${r.variant} is not ${r.want}`); }
      else if (row.status === "built" && /replicas at|not found/.test(r.why)) { flag = r.why; fails.push(`${s.num}-${w}: built but kept on 1200 (${r.why})`); }
      const dh = r.height != null && exp != null ? Math.round((r.height - exp) * 100) / 100 : null;
      if (dh != null && Math.abs(dh) > tol) { flag ||= "height differs from the checked replica"; fails.push(`${s.num}-${w}: height ${r.height}, replica ${exp}`); }
      const lab = row.status === "built" ? "built" : `${row.status || "none"} (1200)`;
      console.log(`${s.num.padEnd(7)} ${String(w).padEnd(6)} ${lab.padEnd(20)} ${String(r.variant).padEnd(12)} ${String(exp ?? "-").padEnd(10)} ${String(r.height ?? "-").padEnd(8)} ${dh ?? "-"}${flag ? "  " + flag : ""}`);
    }
    const url = res.shots && res.shots[`page-${w}`];
    let img = null, shot = null;
    if (url) { try { img = await fetchImg(url); shot = size(img); } catch (e) { fails.push(`screenshot ${w}: ${e.message}`); } }
    else fails.push(`no page screenshot at ${w}`);
    const limit = tol + res.sections.length;
    const pd = shot && known ? Math.round((shot.h - sum) * 100) / 100 : null;
    if (pd != null && Math.abs(pd) > limit) fails.push(`page ${w}: height ${shot.h}, sections add up to ${sum}`);
    const liveShot = join(repo, "Database/Screenshots", slug, String(w), "default/screenshot.png");
    const live = existsSync(liveShot) ? size(readFileSync(liveShot)) : null;
    perWidth[w] = { breakpoint: res.breakpoints[w], framerHeight: shot ? shot.h : null, sectionsSum: known ? Math.round(sum * 100) / 100 : null, dh: pd, liveHeight: live ? live.h : null, compare: null };
    lines.push(`Page at ${w}: Framer ${shot ? shot.h : "?"}, sections ${known ? Math.round(sum * 100) / 100 : "not all built"}, difference ${pd ?? "not checked"} (limit ${limit}). Live page ${live ? live.h : "?"}.`);

    if (img && live) {
      try {
        const { chromium } = await import("playwright");
        const h = Math.max(live.h, shot.h);
        const html = `<body style="margin:0;display:flex;gap:20px;background:#f0f;font:12px sans-serif">
<div><div style="height:16px">live ${live.h}</div><img src="${pathToFileURL(liveShot)}" style="display:block;width:${w}px"></div>
<div><div style="height:16px">framer ${shot.h}</div><img src="data:${img[0] === 0x89 ? "image/png" : "image/jpeg"};base64,${img.toString("base64")}" style="display:block;width:${w}px"></div></body>`;
        const tmp = join(out, `.page-${w}-compare.html`), compare = join(out, `page-${w}-compare.png`);
        writeFileSync(tmp, html);
        const browser = await chromium.launch();
        const page = await browser.newPage({ viewport: { width: w * 2 + 20, height: h + 16 } });
        await page.goto(pathToFileURL(tmp).href);
        await page.screenshot({ path: compare, fullPage: true });
        await browser.close();
        perWidth[w].compare = compare;
      } catch (e) { console.error(`compare image at ${w} not made: ${e.message}`); }
    }
  }
  if (res.widened && res.widened.length) console.log(`Set to width 100%: ${res.widened.join(", ")}`);
  if (res.kept && res.kept.length) console.log(`Kept on the 1200 variant: ${res.kept.join(", ")}`);
  for (const l of lines) console.log(l);
  const pass = !fails.length;
  for (const w of widths) if (perWidth[w].compare) console.log(`Compare image: ${perWidth[w].compare}`);
  console.log(`\nPage check: ${pass ? "PASS" : "FAIL"}${fails.length ? `\n- ${fails.join("\n- ")}` : ""}`);
  const verdict = { pass, at: new Date().toISOString(), page: res.page, breakpoints: res.breakpoints, widths: perWidth, kept: res.kept || [], widened: res.widened || [], fails };
  writeFileSync(join(out, "page-check.json"), JSON.stringify(verdict, null, 1));
  try { setPage(out, verdict); } catch (e) { console.error(`state.json not updated: ${e.message}`); }
  return pass ? 0 : 1;
}
