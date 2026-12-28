// Font capture, step F0 of the font gate (research/custom-fonts.md section 3; author directive 2026-12-10: the
// client's real fonts always win). Opens the captured page at every capture width and reads:
//   - every @font-face rule (family, weight or weight range, style, first source URL),
//   - the computed font (first family, weight, style) of every element with own text, counted per width.
// For each used family + weight it picks the face the browser draws (font-lib matchFace) and records whether the
// browser fakes the weight (synthetic bold). The used faces, and for a synthetic weight the static bold face of the
// sibling family (ZTypeVar -> ZType 700, needed only for syntheticBold "static-bold"), are fetched by the browser
// and written to a temporary folder outside the repository; their name, OS/2 and fvar tables are read there.
// Font files never go into the repository (licence: the files are the font owner's property).
// Usage: node docs/atomic-reuse/scripts/font-capture.mjs [widths, default 1920,1440,810,390]
// Env:   FONT_DIR  folder for the downloaded files (default $TMPDIR/font-capture/<site>)
// Output: Database/atomic/<site>/fonts.json
//   used[]    per source family, weight and style: count, real or synthetic, the face (file URL, self-hosted or
//             third-party, internal family, full name, weight class, axes), pattern (name pattern for 00-fonts),
//             needsUpload (self-hosted: Framer does not have it until a person uploads it)
//   upload[]  the WOFF2 files a person uploads in Workspace Settings -> Fonts (one row per file)
//   licence   copyright, trademark and licence text of each file
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { chromium } from "playwright"
import { SITE, OUT, CAPTURE_WIDTHS, BASE } from "./capture-lib.mjs"
import { dismissConsentInPage, settleInPage } from "./page-lib.mjs"
import { fontInfo, summariseFonts } from "./font-lib.mjs"

const widths = (process.argv[2] || CAPTURE_WIDTHS.join(",")).split(",").map(Number)
const FONT_DIR = process.env.FONT_DIR || path.join(os.tmpdir(), "font-capture", SITE)
const HEIGHT = 900 // same viewport height as the capture
const url = JSON.parse(fs.readFileSync(`Database/digest/nesting/${SITE}/${BASE}/default/structure.json`)).url

// ---------- in the page ----------
function readFonts() {
  const faces = []
  const walk = (rules, sheet) => { for (const r of rules) { if (r.type === 5) faces.push({ sheet, family: r.style.getPropertyValue("font-family"), weight: r.style.getPropertyValue("font-weight"), style: r.style.getPropertyValue("font-style"), src: r.style.getPropertyValue("src") }); else if (r.cssRules) walk(r.cssRules, sheet) } }
  for (const ss of document.styleSheets) { try { walk(ss.cssRules, ss.href || location.href) } catch (e) { faces.push({ sheet: ss.href, error: "cross-origin" }) } }
  const used = {}
  for (const el of document.querySelectorAll("body *")) {
    if (![...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue
    const r = el.getBoundingClientRect(); if (!r.width || !r.height) continue
    const s = getComputedStyle(el)
    const k = [s.fontFamily.split(",")[0].replace(/["']/g, "").trim(), s.fontWeight, s.fontStyle].join("|")
    used[k] = (used[k] || 0) + 1
  }
  return { faces, used }
}

// ---------- driver ----------
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: BASE, height: HEIGHT } })
await page.goto(url, { waitUntil: "load", timeout: 60000 })
let consent = await page.evaluate(dismissConsentInPage)
await page.evaluate(settleInPage)
const used = {}
let faces = []
for (const w of widths) {
  await page.setViewportSize({ width: w, height: HEIGHT })
  await page.evaluate(settleInPage)
  const r = await page.evaluate(readFonts)
  faces = r.faces
  for (const [k, n] of Object.entries(r.used)) used[k] = { ...(used[k] || {}), [w]: n }
}

// faces: family, weight range, style, first URL (WOFF2 first, the format Framer advises)
const range = w => { const p = String(w || "400").replace("normal", "400").replace("bold", "700").split(/\s+/).map(Number).filter(Boolean); return { lo: p[0] || 400, hi: p[1] || p[0] || 400 } }
const srcOf = (src, sheet) => { const urls = [...String(src).matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)].map(m => m[1]); const u = urls.find(x => /\.woff2(\?|$)/i.test(x)) || urls[0]; try { return u ? new URL(u, sheet).href : null } catch { return null } }
const F = faces.filter(f => !f.error && f.family).map(f => ({ family: f.family.replace(/["']/g, "").trim(), ...range(f.weight), style: f.style || "normal", url: srcOf(f.src, f.sheet) }))
  .filter(f => f.url && !f.url.startsWith("data:"))

fs.mkdirSync(FONT_DIR, { recursive: true })
const info = {}
async function fetchFace(face) {
  if (info[face.url]) return info[face.url]
  const res = await page.request.get(face.url, { headers: { referer: url } })
  if (!res.ok()) return (info[face.url] = { error: "HTTP " + res.status() })
  const buf = await res.body()
  const file = path.join(FONT_DIR, decodeURIComponent(new URL(face.url).pathname.split("/").pop()))
  fs.writeFileSync(file, buf)
  try { info[face.url] = { file, bytes: buf.length, ...fontInfo(buf) } } catch (e) { info[face.url] = { file, bytes: buf.length, error: String(e.message || e) } }
  return info[face.url]
}
const { used: out, upload } = await summariseFonts(F, used, fetchFace)
await browser.close()

const licence = Object.fromEntries(Object.entries(info).map(([u, i]) => [path.basename(i.file || u), i.licence || null]))
const result = { site: SITE, url, widths, generated: new Date().toISOString(), consent, fontDir: FONT_DIR, used: out, upload, licence }
fs.mkdirSync(OUT, { recursive: true })
fs.writeFileSync(`${OUT}/fonts.json`, JSON.stringify(result, null, 1))
console.log("font-capture:\n" + out.map(u => `${u.family} ${u.weight} ${u.style}: ${u.status || u.rendering}${u.face ? ` -> ${u.face.internalFamily || "?"} (${u.face.weightClass || "?"})${u.needsUpload ? ", upload" : ""}` : ""}`).join("\n") + `\nfiles in ${FONT_DIR}; wrote ${OUT}/fonts.json`)
