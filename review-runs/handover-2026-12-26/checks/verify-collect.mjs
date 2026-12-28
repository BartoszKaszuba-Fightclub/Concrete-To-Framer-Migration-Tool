//   node verify-collect.mjs <folder for the pictures> [src-tow|src-zep|fr-tow|fr-zep]
// Independent check of lib/collect.mjs: words against innerText, pictures against the DOM, and an outline picture to look at.
import { fileURLToPath } from "node:url";
const ROOT = fileURLToPath(new URL("../../../", import.meta.url)).replace(/\/$/, "");
import { createRequire } from "node:module";
import { readFileSync, writeFileSync } from "node:fs";
const R = ROOT;
const { chromium } = createRequire(R + "/package.json")("playwright");
const { collect } = await import(R + "/scripts/review/lib/collect.mjs");
const { openLive, launch } = await import(R + "/scripts/review/lib/browser.mjs");
const { openFrozen, readNodes } = await import(R + "/scripts/review/lib/frozen.mjs");
const browser = await launch();
const P = "https://enchanting-whoever-200188--";
const OUT = process.argv[2], only = process.argv[3];
const jobs = [
  ["src-tow", () => openFrozen(browser, R + "/Database/review/towmotive/1440"), "towmotive"],
  ["src-zep", () => openFrozen(browser, R + "/Database/review/zeppelin-cat/1440"), "zeppelin-cat"],
  ["fr-tow", () => openLive(browser, P + "card-properties-towmotive--qt7u83tii.framer.app/agent-preview", 1440)],
  ["fr-zep", () => openLive(browser, P + "speed-baseline-zeppelin-ca-gpnalbaq5.framer.app/", 1440)],
].filter((j) => !only || j[0] === only);
await Promise.all(jobs.map(async ([key, open, site]) => {
  const { page } = await open();
  const ids = site ? readNodes(`${R}/Database/review/${site}/1440`) : null;
  const t = Date.now(); const d = await page.evaluate(collect, { ids }); const ms = Date.now() - t;
  const dom = await page.evaluate(() => ({ inner: document.body.innerText, imgs: [...document.querySelectorAll("img")].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && getComputedStyle(e).visibility !== "hidden"; }).length }));
  const count = (words) => { const m = new Map(); for (const w of words) m.set(w, (m.get(w) || 0) + 1); return m; };
  const clean = (s) => s.replace(/[\u200b\u00ad\ufeff]/g, "").match(/\S+/g) || [];
  const a = count(clean(dom.inner)), b = count(d.items.filter((i) => i.kind === "text").flatMap((i) => clean(i.text)));
  const miss = [], extra = []; for (const [w, n] of a) if ((b.get(w) || 0) < n) miss.push(`${w}×${n - (b.get(w) || 0)}`); for (const [w, n] of b) if ((a.get(w) || 0) < n) extra.push(`${w}×${n - (a.get(w) || 0)}`);
  const kinds = {}; for (const i of d.items) { const k = i.kind + (i.sub ? ":" + i.sub : "") + (i.shown < 0.02 ? " (unseen)" : ""); kinds[k] = (kinds[k] || 0) + 1; }
  writeFileSync(`${OUT}/${key}.json`, JSON.stringify(d));
  // outlines
  const col = { text: "#e6007a", graphic: "#0077ff", box: "#00a651", field: "#ff8800" };
  await page.evaluate(({ items, col }) => { const o = document.createElement("div"); o.style.cssText = "position:absolute;left:0;top:0;z-index:2147483647;pointer-events:none"; for (const i of items) { if (i.shown < 0.02) continue; const e = document.createElement("div"); e.style.cssText = `position:absolute;box-sizing:border-box;left:${i.box[0]}px;top:${i.box[1]}px;width:${i.box[2]}px;height:${i.box[3]}px;outline:${i.kind === "box" ? 2 : 1}px solid ${col[i.kind]}`; o.append(e); } document.documentElement.append(o); }, { items: d.items, col });
  await page.screenshot({ path: `${OUT}/${key}.png`, fullPage: true });
  console.log(`## ${key} ${ms} ms, ${d.items.length} items, page ${d.page.height}\n  ${JSON.stringify(kinds)}\n  img in page ${dom.imgs}\n  words only in page: ${miss.slice(0, 40).join(" ")}\n  words only in list: ${extra.slice(0, 40).join(" ")}`);
}));
await browser.close();
