// Page check for the breakpoint run. Called by bp-check.mjs --page.
//
//   node scripts/digest/bp-check.mjs --slug home --page [--out <out>] [--result <file>] [--measure <file>]
//
// A section that passes its own check can still be wrong on the page: the instance can show the
// wrong variant, keep a fixed size, lose the space between sections, or sit in a band frame that adds
// space. This check compares every section on the page with its slot on the live page, at each width.
//
// Inputs:
//   <out>/page-result.json   result of page-run.js (variants chosen, kept rows, the published branch preview URL)
//   <out>/page-measure.json  result of page-measure.js, run in its own exec after page-run.js (optional:
//                            variants and size attributes for the causes)
//   <out>/state.json, <out>/<w>/NN.json, the live screenshot per width, the 1440 build briefs (Bounds)
//
// Live slot of a section: its content box plus the space above and below it that it owns on the live
// page (breakpoints.mjs, slotPads: padTop, padBottom). Older NN.json files have no padding: their
// slot is the content box, and the space between sections shows up as a step (see below).
//
// Framer size of a section, per width:
//   measured  the section's box in the published branch preview, measured with Playwright
//             (scripts/framer/preview.mjs): the component instance that holds the section's first
//             build root. When the sections do not add up to the page height, the measured sizes are
//             still used and the page fails: a band frame or another layer adds space no section owns.
//             The page picture (<out>/page-W-framer.png) comes from the same preview. No Framer screenshot.
//   ledger    only when the preview could not be measured (not published, or a section not found): a
//             built row counts at its checked replica height, a kept row at its
//             1440 height, stacked in page order. The ledger repeats the section checks, so it cannot
//             pass a page: it is printed to help, and the page fails as "not measured".
//
// Per flow section (sections that overlap the one above on the live page, such as a contact bar, are
// out of the flow and only checked for their variant):
//   dH    Framer height - live slot height
//   step  how much further the section starts from the end of the one above than on the live page.
//         A lost gap shows once, on the section below it, instead of on every section further down.
//   cause the first that applies: wrong variant; unbuilt (kept on 1440, an expected miss);
//         fixed height on the instance or on its band frame; width not the breakpoint width;
//         renders differently on the page than in its section check; slot space not built (the
//         replica was checked against the content box only); height differs; space before differs.
// Pass: measured, every built flow section within the tolerance for dH and step, every variant as
// chosen, the owned space of a built section in the live colour, no section shown that the live page
// does not have at that width, the page height as live (allowing for unbuilt rows), and no program
// error. Unbuilt rows are listed, and do not fail the other sections.
//
// Writes <out>/page-check.json, <out>/page-<w>-compare.png (live left, Framer right, a line and label
// at every slot top on both sides) and <out>/page-<w>-NN-compare.png for every failing built section
// (live slot crop next to the Framer crop at its place on the page). Records the verdict as "page" in
// state.json. Exit code 0 = pass, 1 = fail, 2 = bad input.

import { readFileSync, writeFileSync, existsSync, statSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { setPage } from "./bp-state.mjs";
import { writeParts } from "./bp-parts.mjs";
import { BROWSER_ARGS } from "../browser-args.mjs";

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
const r2 = (v) => (v == null ? null : Math.round(v * 100) / 100);
const px = (v) => (/^-?[\d.]+px$/.test(String(v)) ? parseFloat(v) : null);

// The saved text can be the bare result, the whole tool response, or escaped JSON.
function findResult(raw, test) {
  const tries = [raw, raw.replace(/\\"/g, '"')];
  const dig = (o) => {
    if (!o || typeof o !== "object") return null;
    if (test(o)) return o;
    for (const v of Object.values(o)) { const r = dig(typeof v === "string" && v.startsWith("{") ? (() => { try { return JSON.parse(v); } catch { return null; } })() : v); if (r) return r; }
    return null;
  };
  for (const t of tries) { try { const r = dig(JSON.parse(t)); if (r) return r; } catch {} }
  return null;
}

// 1440 height per section, from the Bounds line of its build brief.
function heights1440(repo, slug, buildDir) {
  const dir = buildDir || join(repo, "Database/digest/nesting", slug, "1440/default/build"), out = {};
  if (!existsSync(dir)) return out;
  for (const f of readdirSync(dir).filter((f) => /^\d+-.*\.md$/.test(f) && !f.endsWith(".result.md"))) {
    const m = readFileSync(join(dir, f), "utf8").match(/^Bounds: x [\d.]+ to [\d.]+, y ([\d.]+) to ([\d.]+)/m);
    if (m) out[f.slice(0, 2)] = r2(+m[2] - +m[1]);
  }
  return out;
}

// Live slots at width w, in page order. Sections that overlap the one above are out of the flow.
function liveSlots(out, w, nums) {
  const all = [];
  for (const num of nums) {
    const f = join(out, String(w), `${num}.json`);
    if (!existsSync(f)) continue;
    const e = JSON.parse(readFileSync(f, "utf8"));
    const vis = (e.roots || []).filter((r) => r.live);
    const top = e.liveTop != null ? e.liveTop : vis.length ? Math.min(...vis.map((r) => r.live.y)) : null;
    if (top == null || e.liveHeight == null) continue;
    all.push({ num, top, h: e.liveHeight, content: e.contentHeight ?? e.liveHeight, padTop: e.padTop || 0, padBottom: e.padBottom || 0, hasPads: "padTop" in e, absolute: e.absolute === true });
  }
  all.sort((a, b) => a.top - b.top || b.h - a.h);
  const flow = [];
  for (const s of all) {
    if (s.absolute) continue;
    const prev = flow[flow.length - 1];
    if (prev && s.top < prev.top + prev.h - 1) {
      const small = s.h <= prev.h ? s : prev;
      small.absolute = true;
      if (small === s) continue;
      flow.pop();
    }
    flow.push(s);
  }
  return { all, flow };
}

export async function pageCheck({ repo, slug, out, tol, resultFile, measureFile, buildDir }) {
  const file = resultFile || join(out, "page-result.json");
  if (!existsSync(file)) { console.error(`missing ${file}. Save the result of page-run.js there.`); return 2; }
  const res = findResult(readFileSync(file, "utf8"), (o) => o.breakpoints && Array.isArray(o.sections));
  if (!res) { console.error(`no page result (an object with "breakpoints" and "sections") in ${file}`); return 2; }
  const state = JSON.parse(readFileSync(join(out, "state.json"), "utf8"));
  const widths = [1920, 1440, 810, 390].filter((w) => res.breakpoints[w] || res.breakpoints[String(w)]);
  const h1440 = heights1440(repo, slug, buildDir);
  const fails = [], notes = [], perWidth = {}, records = [];

  // page-measure.json (optional): the variant and size attributes of each instance and band frame,
  // for the causes. It counts only when it was taken after the page program ran.
  const mFile = measureFile || join(out, "page-measure.json");
  let meas = null;
  if (existsSync(mFile)) {
    meas = findResult(readFileSync(mFile, "utf8"), (o) => o.measure === true && o.widths);
    const newer = [statSync(file).mtimeMs, ...Object.values(state.rows).map((r) => (r.check && r.check.at ? Date.parse(r.check.at) : 0)),
      ...(state.widths || []).flatMap((w) => { const d = join(out, String(w)); return existsSync(d) ? readdirSync(d).filter((f) => /^\d+\.json$/.test(f)).map((f) => statSync(join(d, f)).mtimeMs) : []; })];
    if (meas && statSync(mFile).mtimeMs < Math.max(...newer)) { notes.push(`page-measure.json is older than the page program, a row check or a section file: its attributes are not used. Run page-measure.js again for the causes`); meas = null; }
    if (meas) for (const e of meas.errors || []) notes.push(`measure: ${e}`);
  } else notes.push("no page-measure.json: variants and size attributes are not read, so causes are shorter. Run page-measure.js in its own exec after page-run.js");

  console.log(`Page ${res.page}, Desktop ${res.desktop}, ${widths.map((w) => `${w}: ${res.breakpoints[w]}`).join(", ")}${res.created && res.created.length ? ` (created ${res.created.join(", ")})` : ""}`);
  for (const e of res.errors || []) fails.push(`program error: ${e}`);
  const nums = res.sections.map((s) => s.num);

  // Sizes and pictures come from the published branch preview (page-run.js publishes it), measured with
  // Playwright: scripts/framer/preview.mjs. A section is the component instance that holds its first
  // build root (named after its capture id). No Framer screenshot is used.
  const pv = res.preview || {};
  if (!pv.url) fails.push(`page-run.js did not publish the branch preview: ${pv.error || "no preview in page-result.json"}. Run page-run.js again; nothing was measured`);
  // Capture ids of the section, roots first: the first one with a layer on the page finds the instance.
  const capOfSection = (num, w) => { const f = join(out, String(w), `${num}.json`); if (!existsSync(f)) return null; const e = JSON.parse(readFileSync(f, "utf8")); return [...new Set((e.roots || []).flatMap((r) => [r.baseRoot, ...Object.keys(r.plan || {})]).filter((c) => /^n-\d/.test(c || "")))]; };
  let browser = null;
  const pw = pv.url ? await import("../framer/preview.mjs") : null;
  if (pv.url) { const { chromium } = await import("playwright"); browser = await chromium.launch({ args: BROWSER_ARGS }); }

  for (const w of widths) {
    const { all, flow } = liveSlots(out, w, nums);
    let img = null, shot = null, dom = null;
    if (browser) {
      try {
        const page = await pw.openPreview(browser, pv.url.replace(/\/$/, "") + (pv.page || "/"), w);
        const whole = await pw.measure(page, { whole: true });
        dom = { height: whole.target.h, sections: {} };
        for (const num of nums) { const cap = capOfSection(num, w); const mm = cap && await pw.measure(page, { cap }); if (mm) dom.sections[num] = { top: mm.target.y, height: mm.target.h, width: mm.target.w, shows: mm.variant }; }
        const picture = await pw.shoot(page, { x: 0, y: 0, w, h: whole.target.h }, join(out, `page-${w}-framer.png`));
        img = readFileSync(picture); shot = size(img);
        await page.close();
      } catch (e) { fails.push(`preview at ${w} not measured: ${e.message.split("\n")[0]}`); }
    }
    const liveShot = join(repo, "Database/Screenshots", slug, String(w), "default/screenshot.png");
    const live = existsSync(liveShot) ? size(readFileSync(liveShot)) : null;

    // Framer size per section: measured in the preview, or the ledger when the preview could not be read.
    const pm = meas && meas.widths && meas.widths[w];
    const m = dom ? { rect: { height: dom.height, width: w }, sections: nums.map((num) => { const old = pm && pm.sections.find((r) => r.num === num); const d = dom.sections[num]; return { ...(old || {}), num, rect: d ? { top: d.top, height: d.height, width: d.width } : null, shows: d && d.shows }; }) } : null;
    const mRow = (num) => m && m.sections.find((r) => r.num === num);
    const expected = (num) => {
      const row = state.rows[`${num}-${w}`] || {}, s = res.sections.find((x) => x.num === num);
      return s && s[w] && s[w].variant !== s.primary && row.check && row.check.framer != null ? row.check.framer : (h1440[num] ?? null);
    };
    let mode = "ledger";
    if (m && flow.every((s) => mRow(s.num) && mRow(s.num).rect)) {
      mode = "measured";
      const sum = flow.reduce((n, s) => n + mRow(s.num).rect.height, 0);
      if (Math.abs(sum - m.rect.height) > flow.length + tol) fails.push(`page ${w}: the sections add up to ${r2(sum)}, the page is ${r2(m.rect.height)}. A band frame, another layer or a section with no live box adds ${r2(m.rect.height - sum)} px`);
    } else if (m) fails.push(`not measured at ${w}: the preview has no layer for every section (${flow.filter((s) => !(mRow(s.num) && mRow(s.num).rect)).map((s) => s.num).join(", ")}). The table below is the ledger`);
    let cum = 0;
    const fr = {};
    for (const s of flow) {
      if (mode === "measured") { const r = mRow(s.num).rect; fr[s.num] = { top: r.top, h: r.height, w: r.width }; }
      else { const h = expected(s.num); fr[s.num] = { top: cum, h, w: null }; cum += h || 0; }
    }

    console.log(`\nWidth ${w} (${mode}, preview). Live page ${live ? live.h : "?"}, Framer page ${m ? r2(m.rect.height) : "?"}`);
    console.log("section row          variant      live top  live h    framer top  framer h  dH       step     cause");
    let prevEnd = null;
    for (const sl of all) {
      const s = res.sections.find((x) => x.num === sl.num);
      if (!s || !s[w]) continue;
      const row = w === 1440 ? { status: "built" } : (state.rows[`${sl.num}-${w}`] || {}), mr = mRow(sl.num);
      const variant = (mr && mr.variant) || s[w].variant, want = s[w].want;
      const built = row.status === "built" || row.status === "same";
      const expectName = w === 1440 || row.status === "same" ? null : ({ 1920: "Wide", 810: "Tablet", 390: "Phone" }[w] || String(w));
      const rec = { num: sl.num, w, row: row.status || "none", variant, want, flow: !sl.absolute,
        live: { top: r2(sl.top), h: r2(sl.h), content: r2(sl.content), padTop: sl.padTop, padBottom: sl.padBottom }, framer: null, dH: null, step: null, cause: null, mode };
      const causes = [];
      if (variant !== want) causes.push(`wrong variant: shows ${variant}, chosen ${want}`);
      if (built && expectName && mr && mr.shows && mr.shows !== expectName && mr.shows !== String(w)) causes.push(`the published page shows the variant named "${mr.shows}", not the ${expectName} replica`);
      if (built && row.status !== "same" && /replicas at|not found/.test(s[w].why || "")) causes.push(`built but kept on Desktop (${s[w].why})`);
      if (!built) causes.push(`unbuilt: row ${row.status || "none"}, kept on the Desktop variant (expected miss)`);
      if (!sl.absolute) {
        const f = fr[sl.num];
        rec.framer = { top: r2(f.top), h: r2(f.h), w: f.w };
        rec.dH = r2(f.h - sl.h);
        // step: space between the end of the section above and this one, Framer minus live.
        if (prevEnd) rec.step = r2((f.top - prevEnd.f) - (sl.top - prevEnd.l));
        else rec.step = r2(f.top - sl.top);
        prevEnd = { f: f.top + f.h, l: sl.top + sl.h };
        if (built) {
          const ia = (mr && mr.attrs) || {}, ba = (mr && mr.bandAttrs) || {};
          const off = Math.abs(rec.dH) > tol;
          if (off && px(ia.height) != null) causes.push(`fixed height ${ia.height} on the instance`);
          if (off && px(ba.height) != null) causes.push(`fixed height ${ba.height} on the band frame ${mr.band}`);
          if (f.w != null && Math.abs(f.w - w) > tol) causes.push(`width ${r2(f.w)}, not ${w}${px(ia.width) != null ? ` (instance width ${ia.width})` : ""}`);
          const chk = row.check && row.check.framer;
          if (off && mode === "measured" && chk != null && Math.abs(f.h - chk) > tol) causes.push(`renders ${r2(f.h)} on the page, ${chk} in its section check`);
          if (off && chk != null && Math.abs(chk - sl.content) <= tol && (sl.padTop || sl.padBottom)) causes.push(`slot space not built: the replica was checked at its content height ${chk}; the slot adds ${sl.padTop} above and ${sl.padBottom} below. Run breakpoints.mjs again and re-run this row`);
          if (off && !causes.length) causes.push(`height differs from the live slot by ${rec.dH}`);
        }
        if (rec.step != null && Math.abs(rec.step) > tol) {
          const nz = (v) => v && !/^(0(px)?\s*)+$/.test(String(v));
          const band = mr && mr.bandAttrs && (nz(mr.bandAttrs.padding) || nz(mr.bandAttrs.gap)) ? ` The band frame has${nz(mr.bandAttrs.padding) ? ` padding ${mr.bandAttrs.padding}` : ""}${nz(mr.bandAttrs.gap) ? ` gap ${mr.bandAttrs.gap}` : ""}.` : "";
          const why = rec.step < 0 && !sl.hasPads ? " The live space there belongs to no section: run breakpoints.mjs again so a section owns it, and re-run that row." : "";
          causes.push(`space before differs by ${rec.step} px.${band}${why}`);
        }
      }
      rec.cause = causes.join("; ") || null;
      const bad = causes.filter((c) => !/^unbuilt/.test(c));
      // An unbuilt row is an expected miss. Its wrong height moves every section below it; the page height check allows for it.
      if (bad.length && (built || variant !== want)) fails.push(`${sl.num}-${w}: ${bad.join("; ")}`);
      else if (bad.length) notes.push(`${sl.num}-${w} (unbuilt): ${bad.join("; ")}`);
      records.push(rec);
      const f = rec.framer;
      console.log(`${sl.num.padEnd(7)} ${String(rec.row).padEnd(12)} ${String(variant).padEnd(12)} ${String(rec.live.top).padEnd(9)} ${String(rec.live.h).padEnd(9)} ${String(f ? f.top : "-").padEnd(11)} ${String(f ? f.h : "-").padEnd(9)} ${String(rec.dH ?? "-").padEnd(8)} ${String(rec.step ?? "-").padEnd(8)} ${sl.absolute ? "(out of the flow) " : ""}${rec.cause || "ok"}`);
    }
    // A section with no live box at this width must not show on Framer.
    for (const s of res.sections.filter((x) => !all.some((a) => a.num === x.num))) {
      const mr = mRow(s.num), h = mr && mr.rect ? mr.rect.height : null;
      const rec = { num: s.num, w, row: w === 1440 ? "built" : ((state.rows[`${s.num}-${w}`] || {}).status || "none"), variant: mr ? mr.variant : s[w] && s[w].variant, want: s[w] && s[w].want, flow: false, live: null, framer: h != null ? { h } : null, dH: null, step: null, mode };
      if (h != null && h > tol && !(mr.attrs && mr.attrs.visible === false)) { rec.cause = `no live box at ${w}, but Framer shows it ${r2(h)} px tall`; fails.push(`${s.num}-${w}: ${rec.cause}`); }
      else rec.cause = h == null ? `no live box at ${w}; not measured on Framer` : null;
      records.push(rec);
      console.log(`${s.num.padEnd(7)} ${String(rec.row).padEnd(12)} ${String(rec.variant).padEnd(12)} ${"-".padEnd(9)} ${"-".padEnd(9)} ${"-".padEnd(11)} ${String(h ?? "-").padEnd(9)} ${"-".padEnd(8)} ${"-".padEnd(8)} ${rec.cause || "no live box, hidden on Framer"}`);
    }
    const flowSum = r2(flow.reduce((n, s) => n + (fr[s.num].h || 0), 0)), liveSum = r2(flow.reduce((n, s) => n + s.h, 0));
    // The page as a whole: Framer height = live height + what the unbuilt rows are off by.
    if (shot && live) {
      const owed = records.filter((r) => r.w === w && r.flow && r.row !== "built" && r.row !== "same" && r.dH != null).reduce((n, r) => n + r.dH, 0);
      const diff = r2(shot.h - live.h - owed);
      if (Math.abs(diff) > flow.length + tol) fails.push(`page ${w}: Framer ${shot.h}, live ${live.h}${owed ? `, unbuilt rows ${r2(owed)}` : ""}: ${diff} px no section explains`);
    }
    perWidth[w] = { breakpoint: res.breakpoints[w], mode, framerHeight: shot ? shot.h : null, breakpointHeight: m && m.rect ? r2(m.rect.height) : null, framerSections: flowSum,
      liveHeight: live ? live.h : null, liveSlots: liveSum, unbuilt: records.filter((r) => r.w === w && r.row !== "built" && r.row !== "same").map((r) => r.num), compare: null, sectionCompares: [] };
    console.log(`Framer sections add up to ${flowSum}${shot ? ` (screenshot ${shot.h})` : ""}. Live slots add up to ${liveSum}${live ? ` (screenshot ${live.h})` : ""}.`);
    if (live && Math.abs(live.h - liveSum) > flow.length + tol) notes.push(`live slots at ${w} add up to ${liveSum}, the live page is ${live.h}: some space on the live page belongs to no section`);

    if (img && live) {
      try {
        const { chromium } = await import("playwright");
        const browser = await chromium.launch({ args: BROWSER_ARGS });
        const mime = img[0] === 0x89 ? "image/png" : "image/jpeg", fsrc = `data:${mime};base64,${img.toString("base64")}`;
        const mark = (side) => flow.map((s) => { const t = side === "l" ? s.top : fr[s.num].top; return `<div style="position:absolute;left:0;right:0;top:${t}px;border-top:2px solid #f0f"><span style="background:#f0f;color:#fff;padding:0 4px">${s.num}${side === "l" && (s.padTop || s.padBottom) ? ` +${s.padTop}/${s.padBottom}` : ""}</span></div>`; }).join("");
        const h = Math.max(live.h, shot.h);
        const html = `<body style="margin:0;display:flex;gap:20px;background:#f0f;font:12px sans-serif">
<div><div style="height:16px">live ${live.h}</div><div style="position:relative"><img src="${pathToFileURL(liveShot)}" style="display:block;width:${w}px">${mark("l")}</div></div>
<div><div style="height:16px">framer ${shot.h} (${mode})</div><div style="position:relative"><img src="${fsrc}" style="display:block;width:${w}px">${mark("f")}</div></div></body>`;
        const tmp = join(out, `.page-${w}-compare.html`), compare = join(out, `page-${w}-compare.png`);
        writeFileSync(tmp, html);
        const page = await browser.newPage({ viewport: { width: w * 2 + 20, height: h + 16 } });
        await page.goto(pathToFileURL(tmp).href);
        await page.screenshot({ path: compare, fullPage: true });
        perWidth[w].compare = compare;
        perWidth[w].compareParts = await writeParts(page, compare);
        // Colour of the space a section owns: catches a white band where live is dark (03 of zeppelin-cat).
        const strips = flow.filter((s) => s.padTop >= 8 || s.padBottom >= 8).flatMap((s) => [
          ...(s.padTop >= 8 ? [{ num: s.num, where: "above", l: s.top, f: fr[s.num].top, h: Math.min(s.padTop, 40) }] : []),
          ...(s.padBottom >= 8 ? [{ num: s.num, where: "below", l: s.top + s.h - Math.min(s.padBottom, 40), f: fr[s.num].top + fr[s.num].h - Math.min(s.padBottom, 40), h: Math.min(s.padBottom, 40) }] : [])]);
        // Both images as data URLs: a file:// image taints the canvas and getImageData throws.
        if (strips.length) try {
          const lsrc = `data:image/png;base64,${readFileSync(liveShot).toString("base64")}`;
          const cols = await page.evaluate(async ({ strips, w, lsrc, fsrc }) => {
            const load = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
            const [li, fi] = await Promise.all([load(lsrc), load(fsrc)]);
            const avg = (im, y, h) => { const c = document.createElement("canvas"); c.width = w; c.height = Math.max(1, Math.round(h)); const x = c.getContext("2d"); x.drawImage(im, 0, -Math.round(y)); const d = x.getImageData(0, 0, c.width, c.height).data; let r = 0, g = 0, b = 0, n = 0; for (let i = 0; i < d.length; i += 16) { r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; } return [r / n, g / n, b / n].map(Math.round); };
            return strips.map((s) => ({ ...s, live: avg(li, s.l, s.h), framer: avg(fi, s.f, s.h) }));
          }, { strips, w, lsrc, fsrc });
          for (const c of cols) {
            const d = Math.max(...c.live.map((v, i) => Math.abs(v - c.framer[i])));
            const rec = records.find((r) => r.w === w && r.num === c.num);
            if (rec) (rec.colour ||= []).push({ where: c.where, live: c.live, framer: c.framer });
            if (d > 48) {
              const msg = `${c.num}-${w}: the space ${c.where} is rgb(${c.framer.join(",")}) on Framer, rgb(${c.live.join(",")}) live. Set the fill of the replica's primary (FIX "$primary"), or of the 1440 primary when 1440 is wrong too`;
              if (rec && rec.row === "built") { fails.push(msg); rec.cause = [rec.cause, "owned space has the wrong colour"].filter(Boolean).join("; "); } else notes.push(msg);
            }
          }
        } catch (e) { notes.push(`colour of the owned space at ${w} not read: ${e.message.split("\n")[0]}`); }
        // A crop pair per failing built section, cut from the two page screenshots.
        for (const rec of records.filter((r) => r.w === w && r.flow && r.row === "built" && r.cause)) {
          const sl = flow.find((s) => s.num === rec.num), f = fr[rec.num], hh = Math.ceil(Math.max(sl.h, f.h));
          const crop = (src, top, hgt, lab) => `<div><div style="height:16px">${lab}</div><div style="width:${w}px;height:${hgt}px;background:url('${src}') 0 -${top}px no-repeat"></div></div>`;
          const t2 = join(out, `.page-${w}-${rec.num}-compare.html`), c2 = join(out, `page-${w}-${rec.num}-compare.png`);
          writeFileSync(t2, `<body style="margin:0;display:flex;gap:20px;background:#f0f;font:12px sans-serif">${crop(pathToFileURL(liveShot), sl.top, sl.h, `live ${rec.num} ${r2(sl.h)}`)}${crop(fsrc, f.top, f.h, `framer ${rec.num} ${r2(f.h)}: ${rec.cause.slice(0, 80)}`)}</body>`);
          await page.setViewportSize({ width: w * 2 + 20, height: hh + 16 });
          await page.goto(pathToFileURL(t2).href);
          await page.screenshot({ path: c2, fullPage: true });
          perWidth[w].sectionCompares.push(c2, ...(await writeParts(page, c2)));
        }
        await browser.close();
      } catch (e) { console.error(`compare images at ${w} not made: ${e.message}`); }
    }
  }
  if (browser) await browser.close();
  if (res.widened && res.widened.length) console.log(`\nSet to width 100%: ${res.widened.join(", ")}`);
  if (res.kept && res.kept.length) console.log(`Kept on the Desktop variant: ${res.kept.join(", ")}`);
  for (const w of widths) { if (perWidth[w].compare) console.log(`Compare image: ${perWidth[w].compare}${(perWidth[w].compareParts || []).length ? `\nIn parts (open these, top to bottom): ${perWidth[w].compareParts.join(", ")}` : ""}`); for (const c of perWidth[w].sectionCompares) console.log(`Section compare: ${c}`); }
  for (const n of notes) console.log(`Note: ${n}`);
  const pass = !fails.length;
  const complete = widths.every((w) => !perWidth[w].unbuilt.length);
  console.log(`\nPage check: ${pass ? "PASS" : "FAIL"}${complete ? "" : ` (built sections only; unbuilt: ${widths.map((w) => `${w}: ${perWidth[w].unbuilt.join(", ") || "none"}`).join(", ")})`}${fails.length ? `\n- ${fails.join("\n- ")}` : ""}`);
  const verdict = { pass, complete, at: new Date().toISOString(), page: res.page, breakpoints: res.breakpoints, tolerance: tol, widths: perWidth, sections: records, kept: res.kept || [], widened: res.widened || [], fails, notes };
  writeFileSync(join(out, "page-check.json"), JSON.stringify(verdict, null, 1));
  try { setPage(out, verdict); } catch (e) { console.error(`state.json not updated: ${e.message}`); }
  return pass ? 0 : 1;
}
