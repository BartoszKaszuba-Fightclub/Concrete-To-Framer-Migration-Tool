#!/usr/bin/env node
// The only way agents in this repo take a picture or a size of Framer work.
//
// Why: the Framer exec tool attaches every screenshot a program takes (tree.screenshot, api.screenshot)
// to the agent's context as an image. An image with extreme dimensions ends the chat ("Invalid Image":
// zeppelin-cat section 10, a 672 x 1 px line), and tall images cost a lot of context. This script
// opens the published branch preview in Playwright, measures layers in the page's HTML, and saves
// pictures to files. No image reaches a model unless an agent opens a file, and then only the
// compare parts, each at most 1600 px tall.
//
// Before you run it, publish the branch preview: run scripts/framer/publish-preview.js with the
// Framer exec tool (it refuses unless the target is the branch preview), or use a run program that
// publishes at its end. The preview URL is in that result.
//
//   node scripts/framer/preview.mjs --url <preview url> [--path /page] --width 1200
//        (--layer "<exact layer name>" | --cap n-000346 | --page)
//        [--out <file.png>] [--boxes <file.json>]
//        [--live <live screenshot.png> --live-top <y> [--live-height <h>]] [--compare <file.png>]
//
//   --layer   the layer with this exact name (data-framer-name), for example the instance "preview 04".
//   --cap     the layer named after this capture id ("n-000346" or "n-000346 footer"); its section
//             is the component instance that holds it. Several ids, comma-separated: the first found.
//   --page    the whole page.
//   --out     picture of the target (a file; never open a tall one, open the compare parts).
//   --boxes   JSON: the target's size, and every named layer inside it with its box (relative to
//             the target), and for text its line count (height / line height).
//   --compare live crop (left) next to the Framer target (right), plus -part1.png ... when taller
//             than 1600 px. Open the parts, top to bottom.
// Prints the target size and the files written. Exit 0 = found, 1 = not found, 2 = bad input.

import { writeFileSync, existsSync, readFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";
import { writeParts } from "../digest/bp-parts.mjs";
import { BROWSER_ARGS } from "../browser-args.mjs";

// Opens the preview at this width and waits until it is drawn: fonts, hydration, and the
// effects that only appear when scrolled into view.
export async function openPreview(browser, url, width) {
  const page = await browser.newPage({ viewport: { width: Number(width), height: 900 } });
  const res = await page.goto(url, { waitUntil: "networkidle", timeout: 60000 });
  if (!res || res.status() >= 400) throw new Error(`preview ${url} answered ${res ? res.status() : "nothing"}`);
  await page.evaluate(async () => {
    await document.fonts.ready;
    for (let y = 0; y < document.documentElement.scrollHeight; y += 600) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); }
    scrollTo(0, 0);
  });
  await page.waitForTimeout(800);
  return page;
}

// In the page: the target element and the boxes of every named layer inside it.
// A capture id names a layer when the name is the id, or the id and a label ("n-000350 Modellen"),
// not "n-000350-text". Two nested layers with one id (a wrapper): the outer one.
export async function measure(page, { layer, cap, whole }) {
  return page.evaluate(({ layer, cap, whole }) => {
    // A ::before or ::after layer keeps its ending: "Overlay n-000302::before" is "n-000302::before".
    const capOf = (n) => { const m = /(?:^|\s)(n-\d+(?:\/row\d+)?(?:::(?:before|after))?)(?:([-\s])(.*))?$/.exec(n || ""); return m ? { cap: m[1], sep: m[2] } : null; };
    const shown = (e) => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return (r.width > 0 || r.height > 0) && s.display !== "none" && s.visibility !== "hidden"; };
    const named = [...document.querySelectorAll("[data-framer-name]")].filter(shown);
    const isCap = (e, c) => { const x = capOf(e.getAttribute("data-framer-name")); return x && x.cap === c && (!x.sep || x.sep === " "); };
    let el = null, section = null;
    if (whole) el = document.documentElement;
    else if (layer) el = named.find((e) => e.getAttribute("data-framer-name") === layer) || null;
    else if (cap) {
      // cap may be a list: the first one with a layer on the page wins. A section's root capture id is
      // the component's own root, which the page names after its variant ("810"), so the next ids find it.
      for (const c of [].concat(cap)) {
        const hits = named.filter((e) => isCap(e, c));
        el = hits.find((e) => !hits.some((o) => o !== e && o.contains(e))) || null;
        if (el) break;
      }
      // The section: the outermost component instance container that holds the layer.
      if (el) { for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) if (/-container\b/.test(p.className || "")) section = p; }
    }
    if (!el) return null;
    const box = (e) => { const r = e.getBoundingClientRect(); return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height }; };
    const base = whole ? { x: 0, y: 0, w: document.documentElement.scrollWidth, h: document.documentElement.scrollHeight } : box(section || el);
    const r2 = (v) => Math.round(v * 100) / 100;
    const layers = named.filter((e) => whole || (section || el).contains(e)).map((e) => {
      const b = box(e), name = e.getAttribute("data-framer-name"), c = capOf(name);
      const text = !e.querySelector("[data-framer-name]") && (e.innerText || "").trim();
      let lines = null;
      if (text) { const t = e.querySelector("p, h1, h2, h3, h4, h5, h6, span") || e; const lh = parseFloat(getComputedStyle(t).lineHeight); if (lh > 0) lines = Math.round(b.h / lh); }
      return { name, cap: c && (!c.sep || c.sep === " ") ? c.cap : null, x: r2(b.x - base.x), y: r2(b.y - base.y), w: r2(b.w), h: r2(b.h), ...(text ? { text: text.slice(0, 60), lines } : {}) };
    });
    // The variant the section shows: the component root inside the instance container is named after it ("810").
    const variant = section && section.firstElementChild ? section.firstElementChild.getAttribute("data-framer-name") : null;
    return { variant, target: { name: whole ? "page" : (section || el).getAttribute("data-framer-name"), x: r2(base.x), y: r2(base.y), w: r2(base.w), h: r2(base.h) }, layer: el && !whole ? { name: el.getAttribute("data-framer-name"), ...Object.fromEntries(Object.entries(box(el)).map(([k, v]) => [k, r2(v)])) } : null, layers };
  }, { layer, cap, whole });
}

// Picture of a box of the page, at 1x. Playwright's clip works on the full page.
export async function shoot(page, box, file) {
  mkdirSync(dirname(file), { recursive: true });
  await page.screenshot({ path: file, fullPage: true, clip: { x: box.x, y: box.y, width: Math.max(1, box.w), height: Math.max(1, box.h) } });
  return file;
}

// Live crop left, Framer picture right, in parts no taller than 1600 px.
export async function compare(browser, { live, liveTop, liveHeight, width, framer, framerLabel, liveLabel, file }) {
  const w = Number(width), fb = readFileSync(framer);
  const html = `<body style="margin:0;display:flex;gap:20px;background:#f0f;font:12px sans-serif">
<div><div style="height:16px">${liveLabel}</div><div style="width:${w}px;height:${liveHeight}px;background:url('${pathToFileURL(live)}') 0 -${liveTop}px no-repeat"></div></div>
<div><div style="height:16px">${framerLabel}</div><img src="data:image/png;base64,${fb.toString("base64")}" style="display:block"></div></body>`;
  const tmp = join(dirname(file), `.${file.split("/").pop()}.html`);
  writeFileSync(tmp, html);
  const page = await browser.newPage({ viewport: { width: w * 2 + 20, height: 900 } });
  await page.goto(pathToFileURL(tmp).href);
  await page.screenshot({ path: file, fullPage: true });
  const parts = await writeParts(page, file);
  await page.close();
  return parts;
}

// CLI
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const a = process.argv.slice(2);
  const arg = (k, d = null) => { const i = a.indexOf(`--${k}`); return i >= 0 ? a[i + 1] : d; };
  const base = arg("url"), width = arg("width");
  if (!base || !width || !(arg("layer") || arg("cap") || a.includes("--page"))) { console.error("need --url, --width and one of --layer, --cap, --page"); process.exit(2); }
  const url = base.replace(/\/$/, "") + (arg("path") || "/");
  const { chromium } = await import("playwright");
  const browser = await chromium.launch({ args: BROWSER_ARGS });
  try {
    const page = await openPreview(browser, url, width);
    const m = await measure(page, { layer: arg("layer"), cap: arg("cap") && arg("cap").split(","), whole: a.includes("--page") });
    if (!m) { console.error(`not found on ${url} at ${width}: ${arg("layer") || arg("cap")}. Publish the branch preview again, and check the layer name.`); process.exit(1); }
    console.log(`${m.target.name}: ${m.target.w} x ${m.target.h} at y ${m.target.y} (${url}, width ${width})`);
    if (arg("boxes")) { writeFileSync(arg("boxes"), JSON.stringify({ url, width: Number(width), at: new Date().toISOString(), ...m }, null, 1)); console.log(`Boxes: ${arg("boxes")}`); }
    const out = arg("out");
    if (out) { await shoot(page, m.target, out); console.log(`Picture: ${out} (do not open it when it is taller than 1600 px; open the compare parts)`); }
    if (arg("live") && out) {
      const file = arg("compare") || out.replace(/\.png$/, "-compare.png");
      const lh = Number(arg("live-height", m.target.h));
      const parts = await compare(browser, { live: arg("live"), liveTop: Number(arg("live-top", "0")), liveHeight: lh, width, framer: out, framerLabel: `framer ${m.target.h}`, liveLabel: `live ${lh}`, file });
      console.log(`Compare: ${file}${parts.length ? `\nIn parts (open these, top to bottom): ${parts.join(", ")}` : ""}`);
    }
  } finally { await browser.close(); }
}
