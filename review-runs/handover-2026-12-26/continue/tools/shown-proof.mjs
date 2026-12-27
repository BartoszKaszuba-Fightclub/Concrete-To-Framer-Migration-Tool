// node shown-proof.mjs <lib folder> <copies folder> <site>   For every listed thing: hide it, and look if the pixels change.
// "called hidden but visible" must be empty. "called visible but nothing changes" shows things that nobody can see.
import { createRequire } from "node:module";
const { readFileSync } = await import("node:fs");
const [L, copies, site] = process.argv.slice(2);
const { launch } = await import(L + "/browser.mjs"); const { openFrozen, readNodes } = await import(L + "/frozen.mjs"); const { collect } = await import(L + "/collect.mjs");
const dir = `${copies}/${site}/1440`;
const browser = await launch();
const { page } = await openFrozen(browser, dir);
await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; animation: none !important; caret-color: transparent !important; }" });
const got = await page.evaluate(collect, { ids: readNodes(dir), mark: true });
// The whole page in one tall window, so one picture shows everything; fixed things keep their place at the top.
const W = got.page.width, H = got.page.height;
const cdp = await page.context().newCDPSession(page);
const shot = async (box) => {
  const x = Math.max(0, Math.floor(box[0]) - 2), y = Math.max(0, Math.floor(box[1]) - 2);
  const w = Math.min(W - x, Math.ceil(box[2]) + 6), h = Math.min(H - y, Math.ceil(box[3]) + 6);
  if (w <= 0 || h <= 0) return null;
  const r = await cdp.send("Page.captureScreenshot", { format: "png", clip: { x, y, width: w, height: h, scale: 1 }, captureBeyondViewport: true });
  return r.data;
};
const hide = (a) => {
  const sel = a.kind === "text" ? "data-rv-text" : a.kind === "graphic" ? "data-rv-graphic" : a.kind === "field" ? "data-rv-field" : "data-rv-box";
  const st = document.createElement("style"); st.id = "proof";
  const p = [`[data-rv-before="${a.i}"]::before`, `[data-rv-after="${a.i}"]::after`].join(",");
  const own = `[${sel}="${a.i}"]`;
  const css = a.kind === "box" ? `background-color: transparent !important; background-image: none !important; border-color: transparent !important; box-shadow: none !important;`
    : a.kind === "text" ? `color: transparent !important; -webkit-text-fill-color: transparent !important; text-decoration-color: transparent !important;`
    : `opacity: 0 !important;`;
  st.textContent = `${own}, ${a.kind === "text" ? own + " *," : ""} ${p} { ${css} }`;
  document.head.appendChild(st);
};
const wrong = [], idle = [];
let n = 0;
for (const it of got.items) {
  const [x, y, w, h] = it.box;
  if (x + w <= 0 || y + h <= 0 || x >= W || y >= H || w <= 0 || h <= 0) continue;
  const a = await shot(it.box);
  await page.evaluate(hide, { i: it.i, kind: it.kind });
  const b = await shot(it.box);
  await page.evaluate(() => document.getElementById("proof").remove());
  n++;
  const changed = a !== b;
  const line = `${it.i} ${it.kind}${it.sub ? ":" + it.sub : ""} ${JSON.stringify(String(it.text ?? it.name ?? JSON.stringify(it.fill ?? null)).slice(0, 26))} [${it.box.map(Math.round)}] shown ${it.shown}`;
  if (it.shown < 0.02 && changed) wrong.push(line);
  if (it.shown >= 0.02 && !changed) idle.push(line);
}
console.log(`\n## ${site}: ${n} things tested\n called hidden but visible: ${wrong.length}\n   ${wrong.join("\n   ")}\n called visible but nothing changes: ${idle.length}\n   ${idle.join("\n   ")}`);
await browser.close();
