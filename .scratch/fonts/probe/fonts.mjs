import { createRequire } from "node:module"
const R = "/Users/bartosz/Documents/Concrete-To-Framer-Migration-Tool/"
const require = createRequire(R + "package.json")
const { chromium } = require("playwright")
const { dismissConsentInPage, settleInPage } = await import(R + "docs/atomic-reuse/scripts/page-lib.mjs")
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 900 } })
const fontReqs = []
p.on("response", r => { const u = r.url(); if (/\.(woff2?|ttf|otf)(\?|$)/i.test(u) || /font/i.test(r.headers()["content-type"] || "")) fontReqs.push({ url: u, status: r.status(), type: r.headers()["content-type"], size: r.headers()["content-length"] }) })
await p.goto("https://www.zeppelin-cat.nl/nl", { waitUntil: "networkidle" })
console.log(await p.evaluate(dismissConsentInPage)); await p.evaluate(settleInPage); await p.waitForTimeout(1500)
const res = await p.evaluate(async () => {
  const faces = []
  for (const ss of document.styleSheets) {
    let rules; try { rules = ss.cssRules } catch (e) { faces.push({ sheet: ss.href, error: "cross-origin" }); continue }
    const walk = rs => { for (const r of rs) { if (r.type === 5) faces.push({ sheet: ss.href, css: r.cssText }); else if (r.cssRules) walk(r.cssRules) } }
    walk(rules)
  }
  const loaded = [...document.fonts].map(f => ({ family: f.family, weight: f.weight, style: f.style, stretch: f.stretch, status: f.status, variationSettings: f.variationSettings }))
  const used = {}; for (const el of document.querySelectorAll("body *")) { const s = getComputedStyle(el); if (!el.childNodes.length) continue; const k = s.fontFamily + " | " + s.fontWeight + " | " + s.fontStyle + " | " + s.fontStretch + " | " + s.fontVariationSettings; used[k] = (used[k] || 0) + 1 }
  const comments = []; for (const ss of document.styleSheets) if (ss.href) comments.push(ss.href)
  return { faces, loaded, used, sheets: comments }
})
console.log(JSON.stringify({ ...res, fontReqs }, null, 1))
await b.close()
