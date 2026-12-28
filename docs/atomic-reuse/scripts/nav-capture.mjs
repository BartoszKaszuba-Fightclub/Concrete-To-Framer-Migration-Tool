// Nav and head capture (plan, work order items 11 and 12; content check item b).
// The extractor leaves out the offcanvas that holds the main navigation (.navigation-offcanvas ul.navbar-nav),
// so the header capture has no nav items. This script reads them from the live page at each capture width,
// together with the page's <head> metadata, without touching the extractor.
// Usage: node docs/atomic-reuse/scripts/nav-capture.mjs [widths, default 1920,1440,810,390]
// Output: Database/digest/nesting/<site>/<w>/default/nav.json
//   nav.inline   true where the list shows in the header row (wide screens), false where the toggler opens it
//   nav.items    top-level items: label, href (null for a toggle without a page), box, typography
//   nav.gaps     horizontal distance between consecutive items (px)
//   nav.list     box of the list; nav.row the header row (nav > .container); nav.before / nav.after the boxes
//                of the row children left and right of the list (logo, toggler wrapper)
//   head         title, description, og:image, html lang
import fs from "node:fs"
import { chromium } from "playwright"
import { SITE, CAPTURE_WIDTHS } from "./capture-lib.mjs"
import { dismissConsentInPage, settleInPage } from "./page-lib.mjs"

const widths = (process.argv[2] || CAPTURE_WIDTHS.join(",")).split(",").map(Number)
const HEIGHT = 900 // same viewport height as the capture

// ---------- runs in the page ----------
function readNav() {
  const box = el => { if (!el) return null; const r = el.getBoundingClientRect(); return { x: Math.round(r.x * 100) / 100, y: Math.round(r.y * 100) / 100, width: Math.round(r.width * 100) / 100, height: Math.round(r.height * 100) / 100 } }
  const meta = sel => document.querySelector(sel)?.getAttribute("content") || null
  const head = {
    title: document.title || null,
    description: meta("meta[name='description']"),
    ogTitle: meta("meta[property='og:title']"),
    ogDescription: meta("meta[property='og:description']"),
    ogImage: meta("meta[property='og:image']"),
    lang: document.documentElement.getAttribute("lang") || null
  }
  const ul = document.querySelector(".navigation-offcanvas ul.navbar-nav")
  if (!ul) return { head, nav: null }
  const shown = el => { const s = getComputedStyle(el); if (s.display === "none" || s.visibility === "hidden") return false; const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 }
  // inline: the list sits inside the viewport in the header row; otherwise it is the closed offcanvas panel
  const lb = ul.getBoundingClientRect()
  const inline = shown(ul) && lb.left >= 0 && lb.right <= innerWidth + 1 && lb.top < 200
  const items = []
  for (const li of ul.children) {
    if (!shown(li)) continue
    const a = li.querySelector(":scope > a, :scope > button, :scope > .nav-link") || li.firstElementChild
    if (!a) continue
    // the label is the element's own text, without the text of a dropdown menu inside it
    const label = [...a.childNodes].filter(n => n.nodeType === 3 || (n.nodeType === 1 && !n.matches("ul, .dropdown-menu"))).map(n => n.textContent).join(" ").replace(/\s+/g, " ").trim()
    const raw = a.getAttribute("href")
    const href = raw && !raw.startsWith("#") && !raw.startsWith("javascript:") ? a.href : null
    const c = getComputedStyle(a)
    items.push({
      label, href, dropdown: !!li.querySelector(".dropdown-menu"), box: box(a),
      font: { family: c.fontFamily.split(",")[0].replace(/["']/g, "").trim(), size: c.fontSize, weight: c.fontWeight, lineHeight: c.lineHeight, letterSpacing: c.letterSpacing, transform: c.textTransform, color: c.color },
      padding: [c.paddingTop, c.paddingRight, c.paddingBottom, c.paddingLeft].join(" ")
    })
  }
  const gaps = items.slice(1).map((it, i) => Math.round((it.box.x - (items[i].box.x + items[i].box.width)) * 100) / 100)
  const nav = ul.closest("nav"), row = nav?.querySelector(":scope > .container, :scope > div")
  const kids = row ? [...row.children].filter(shown) : []
  const before = kids.filter(k => k.getBoundingClientRect().right <= lb.left + 1).map(k => ({ cls: k.className, box: box(k) }))
  const after = kids.filter(k => k.getBoundingClientRect().left >= lb.right - 1 || k.contains(ul)).map(k => ({ cls: k.className, box: box(k) }))
  const us = getComputedStyle(ul)
  return {
    head,
    nav: { inline, position: us.position, display: us.display, list: box(ul), row: box(row), header: box(nav), before, after, gaps, items }
  }
}

// ---------- driver ----------
const browser = await chromium.launch()
const summary = []
for (const w of widths) {
  const dir = `Database/digest/nesting/${SITE}/${w}/default/`
  const url = JSON.parse(fs.readFileSync(dir + "structure.json")).url
  const page = await browser.newPage({ viewport: { width: w, height: HEIGHT } })
  await page.goto(url, { waitUntil: "load", timeout: 60000 })
  let consent = await page.evaluate(dismissConsentInPage)
  await page.evaluate(settleInPage)
  const again = await page.evaluate(dismissConsentInPage)
  if (again !== "no-overlay") consent += " / " + again
  const r = await page.evaluate(readNav)
  fs.writeFileSync(dir + "nav.json", JSON.stringify({ url, width: w, height: HEIGHT, generated: new Date().toISOString(), consent, ...r }, null, 1))
  summary.push(`${w}: ${r.nav ? `${r.nav.items.length} items, ${r.nav.inline ? "inline in the header row" : "in the offcanvas panel (toggler)"}` : "no nav list"}, title "${r.head.title}", lang ${r.head.lang}`)
  await page.close()
}
await browser.close()
console.log("nav-capture:\n" + summary.join("\n"))
