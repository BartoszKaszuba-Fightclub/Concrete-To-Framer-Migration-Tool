import { chromium } from "/Users/bartosz/Documents/Concrete-To-Framer-Migration-Tool/node_modules/@playwright/test/index.mjs"
const b = await chromium.launch()
const p = await b.newPage({ viewport: { width: 1200, height: 900 } })
const t0 = Date.now()
await p.goto("https://towmotive.com/", { waitUntil: "load", timeout: 60000 })
console.log("load ms", Date.now() - t0)
const probe = () => p.evaluate(() => ({ iw: window.innerWidth, mq810: matchMedia("(max-width: 991px)").matches, mq576: matchMedia("(max-width: 575px)").matches, nodes: document.querySelectorAll("*").length, h: document.documentElement.scrollHeight }))
console.log(1200, await probe())
for (const w of [810, 390, 1200]) {
  const t = Date.now()
  await p.setViewportSize({ width: w, height: 900 })
  await p.waitForFunction((w) => window.innerWidth === w, w)
  await p.waitForTimeout(500)
  console.log(w, "ms", Date.now() - t, await probe())
}
await b.close()
