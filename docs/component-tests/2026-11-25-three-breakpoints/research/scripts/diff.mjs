import { chromium } from "/Users/bartosz/Documents/Concrete-To-Framer-Migration-Tool/node_modules/@playwright/test/index.mjs"
const b = await chromium.launch()
const p = await b.newPage({ viewport: { width: 1200, height: 900 } })
await p.goto("https://towmotive.com/", { waitUntil: "load", timeout: 60000 })
await p.waitForTimeout(1500)
const sig = () => p.evaluate(() => [...document.querySelectorAll("*")].map((e,i)=>i+":"+e.tagName+"."+(e.className&&e.className.baseVal===undefined?String(e.className).slice(0,40):"")))
const a = await sig()
const out = {}
for (const w of [810, 390]) { await p.setViewportSize({ width: w, height: 900 }); await p.waitForTimeout(1000); out[w] = await sig() }
for (const w of [810,390]) {
  const s = new Set(a.map(x=>x.split(":").slice(1).join(":")))
  const strip = out[w].map(x=>x.split(":").slice(1).join(":"))
  let i=0; while(i<a.length && a[i].split(":").slice(1).join(":")===strip[i]) i++
  console.log(w, "len", out[w].length, "vs", a.length, "first divergence idx", i, "of", a.length, a[i], "|", out[w][i])
}
await b.close()
