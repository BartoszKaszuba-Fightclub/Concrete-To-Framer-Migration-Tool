import { createRequire } from "node:module"
const R = "/Users/bartosz/Documents/Concrete-To-Framer-Migration-Tool/"
const { chromium } = createRequire(R + "package.json")("playwright")
const { dismissConsentInPage } = await import(R + "docs/atomic-reuse/scripts/page-lib.mjs")
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 900 } })
await p.goto("https://www.zeppelin-cat.nl/nl", { waitUntil: "networkidle" }); await p.evaluate(dismissConsentInPage)
console.log(JSON.stringify(await p.evaluate(() => {
  const o = []
  for (const el of document.querySelectorAll("body *")) { const s = getComputedStyle(el); const own = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()); if (!own) continue
    if (/Univers/.test(s.fontFamily) || s.fontStyle === "italic") o.push([el.tagName, el.className.toString().slice(0, 40), s.fontFamily, s.fontWeight, s.fontStyle, el.textContent.trim().slice(0, 30)]) }
  return o.slice(0, 15).concat([["total", o.length]])
})))
await b.close()
