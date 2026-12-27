// Proof that the "hidden text is still seen" fault is in the self-test: the link has a 0.2 s transition.
import { fileURLToPath } from "node:url";
const ROOT = fileURLToPath(new URL("../../../", import.meta.url)).replace(/\/$/, "");
import { readFileSync } from "node:fs";
const R = ROOT;
const { launch } = await import(R + "/scripts/review/lib/browser.mjs");
const { openFrozen, readNodes } = await import(R + "/scripts/review/lib/frozen.mjs");
const { collect } = await import(R + "/scripts/review/lib/collect.mjs");
const b = await launch();
const dir = `${R}/Database/review/towmotive/1440`;
const ids = readNodes(dir);
const { page } = await openFrozen(b, dir);
const a = await page.evaluate(collect, { ids, mark: true });
const i = a.items.findIndex((x) => x.text === "Trekhaak Accessoires");
console.log("item", i, JSON.stringify(a.items[i].box), "shown", a.items[i].shown);
const info = await page.evaluate(() => {
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); const out = []; let n;
  while ((n = w.nextNode())) if (/Trekhaak/.test(n.data) && /Accessoires/.test((n.parentElement.closest("a,li,p,div") || n.parentElement).textContent)) {
    const e = n.parentElement, r = document.createRange(); r.selectNodeContents(n); const q = r.getBoundingClientRect(); const c = getComputedStyle(e);
    if (n.data.trim().length < 40) out.push({ tag: e.tagName, cls: String(e.className).slice(0, 60), text: n.data.trim(), box: [q.x, q.y + scrollY, q.width, q.height].map(Math.round), vis: c.visibility, mark: [...e.attributes].filter((t) => t.name.startsWith("data-rv")).map((t) => t.name + "=" + t.value).join(" "), up: [...(e.parentElement?.attributes || [])].filter((t) => t.name.startsWith("data-rv")).map((t) => t.name + "=" + t.value).join(" ") });
  }
  return out;
});
for (const x of info) console.log(JSON.stringify(x));
// Hide exactly the element that draws this text, then read the page again.
const n = await page.evaluate((box) => {
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let t, k = 0; const hit = [];
  while ((t = w.nextNode())) { const r = document.createRange(); r.selectNodeContents(t); const q = r.getBoundingClientRect(); if (/Trekhaak|Accessoires/.test(t.data) && Math.abs(q.x - box[0]) < 6 && Math.abs(q.y + scrollY - box[1]) < 30) hit.push(t.parentElement); }
  for (const e of hit) { e.style.setProperty("visibility", "hidden", "important"); k++; } return k;
}, a.items[i].box);
const say = async (label) => {
  const c = await page.evaluate(collect, { ids, mark: true });
  const left = c.items.filter((x) => x.kind === "text" && x.text === "Trekhaak Accessoires");
  console.log(label, "->", left.map((x) => "still reported, shown " + x.shown).join(" | ") || "not reported (right)");
};
console.log("transition of the link:", await page.evaluate(() => { const e = document.querySelector('[data-rv-text="245"] a'); const c = getComputedStyle(e); return c.transitionProperty + " " + c.transitionDuration + " | computed visibility now: " + c.visibility; }));
await say("directly after hiding");
await new Promise((r) => setTimeout(r, 1200));
console.log("computed visibility after 1.2 s:", await page.evaluate(() => getComputedStyle(document.querySelector('[data-rv-text="245"] a')).visibility));
await say("1.2 s later");
await b.close();
