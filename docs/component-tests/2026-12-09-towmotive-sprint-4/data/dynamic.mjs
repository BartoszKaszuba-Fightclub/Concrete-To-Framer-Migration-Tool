// Loads the live page 6 times and lists capture ids whose text, link or image changes between loads.
import { readFileSync, writeFileSync } from "node:fs";
import { chromium } from "playwright";
const S = JSON.parse(readFileSync("Database/digest/nesting/home/1200/default/structure.json", "utf8"));
const sel = Object.fromEntries(Object.entries(S.nodes).map(([id, n]) => [id, n.selector.replace("html > body > div:nth-of-type(3)", "html > body > div.ccm-page")]));
const b = await chromium.launch(); const seen = {};
for (let i = 0; i < 6; i++) {
  const p = await b.newPage({ viewport: { width: 1200, height: 900 } });
  await p.goto("https://towmotive.com/", { waitUntil: "networkidle" });
  const v = await p.evaluate((sel) => { const o = {}; for (const [id, s] of Object.entries(sel)) { const e = document.querySelector(s); if (!e) continue; const img = e.tagName === "IMG" ? e : null; o[id] = [(e.innerText || "").trim().slice(0, 80), e.closest("a") && e.closest("a").getAttribute("href"), img && (img.getAttribute("src") || "").split("/").pop(), img && img.alt].join("|"); } return o; }, sel);
  for (const [k, x] of Object.entries(v)) (seen[k] ||= new Set()).add(x);
  await p.close();
}
await b.close();
const dyn = Object.keys(seen).filter((k) => seen[k].size > 1);
writeFileSync(".scratch/towmotive-sprint4/dynamic.json", JSON.stringify(dyn));
console.log(dyn.length, dyn.slice(0, 80).join(" "));
