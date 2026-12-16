// Milestone check: meta, heading tags, content (text, links, images), colours and text styles of the
// published branch preview against the live page, per width and per block (header, sections, footer).
// Read-only: loads both pages in Playwright, writes one JSON file. No Framer, no screenshots.
// Usage: node docs/atomic-reuse/scripts/check-page.mjs <preview url> [widths, default 1440,390]
// Live: https://www.zeppelin-cat.nl/nl (override with LIVE_URL), loaded fresh at the same width; the cookie
// banner is dismissed with dismissConsent and settle from scripts/generic-extractor/browser.js.
// Colour tolerance: every channel within 6 and alpha within 0.05; a palette fails on a colour with 1 % or more
// of the block on one side only, or a shared colour whose share moves by more than 10 points.
// Blocks: programs/12-page.js DATA.blocks ([name, capture id]). Live root = the capture node's selector,
// preview root = the layer named "<capture id> <name>" (as in measure-page.mjs).
import fs from "node:fs"
import { chromium } from "playwright"
import { openPreview } from "../../../scripts/framer/preview.mjs"
import { loadCapture, OUT, rgba, key, mapWeight } from "./capture-lib.mjs"

const url = process.argv[2]
if (!url) { console.error("usage: node docs/atomic-reuse/scripts/check-page.mjs <preview url> [widths]"); process.exit(2) }
const widths = (process.argv[3] || "1440,390").split(",").map(Number)
const LIVE = process.env.LIVE_URL || "https://www.zeppelin-cat.nl/nl"
const BROWSER_SRC = fs.readFileSync("scripts/generic-extractor/browser.js", "utf8")
const callBrowser = (page, fn, arg = null) => page.evaluate(`(${BROWSER_SRC}).${fn}(${JSON.stringify(arg)})`)
const prog = fs.readFileSync(`${OUT}/programs/12-page.js`, "utf8")
const blocks = JSON.parse(prog.match(/const DATA = (.*)\n/)[1]).blocks
const capFor = w => loadCapture(w >= 1200 ? 1200 : w >= 810 ? 810 : 390)

// ---------- in the page: one collector for both sides ----------
function collect(roots) {
  const r1 = v => Math.round(v * 100) / 100
  const skip = e => e.closest("[id*='cookiebot' i], [id*='CybotCookiebot'], #__framer-badge-container, [id*='onetrust' i]")
  const vis = e => {
    if (!e || skip(e)) return false
    if (e.checkVisibility && !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false
    const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return false
    const cs = getComputedStyle(e)
    if (cs.clipPath === "inset(50%)" || (cs.position === "absolute" && cs.clip && cs.clip.startsWith("rect(0"))) return false
    return true
  }
  const els = roots.map(s => {
    if (s.css) return document.querySelector(s.css)
    return [...document.querySelectorAll("[data-framer-name]")].find(x => x.getAttribute("data-framer-name") === s.name && x.getBoundingClientRect().height > 0) || null
  })
  const blockOf = n => { const i = els.findIndex(e => e && e.contains(n)); return i }
  const norm = s => s.replace(/\s+/g, " ").trim()
  // Visible text nodes, each with the element that holds its line box (nearest non-inline ancestor).
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  const runs = new Map(), colour = [], visCache = new Map()
  const isVis = e => { if (!visCache.has(e)) visCache.set(e, vis(e)); return visCache.get(e) }
  for (let t; (t = walker.nextNode());) {
    const p = t.parentElement
    if (!t.data.trim() || !p || /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|svg|title)$/i.test(p.tagName) || !isVis(p)) continue
    let host = p
    while (host.parentElement && getComputedStyle(host).display === "inline") host = host.parentElement
    const pre = t.previousSibling && t.previousSibling.nodeName === "BR" ? " " : ""
    const r = runs.get(host) || { host, text: "", longest: null }
    r.text += pre + t.data
    if (!r.longest || t.data.trim().length > r.longest.data.trim().length) r.longest = t
    runs.set(host, r)
    colour.push({ b: blockOf(p), c: getComputedStyle(p).color, w: t.data.trim().length })
  }
  const out = { runs: [], headings: [], links: [], images: [], colour, bg: [] }
  for (const r of runs.values()) {
    const text = norm(r.text); if (!text) continue
    const cs = getComputedStyle(r.longest.parentElement)
    out.runs.push({ b: blockOf(r.host), text, tag: r.host.tagName.toLowerCase(), fontFamily: cs.fontFamily.split(",")[0].replace(/["']/g, "").trim(), fontSize: parseFloat(cs.fontSize), fontWeight: Number(cs.fontWeight), lineHeight: cs.lineHeight === "normal" ? "normal" : parseFloat(cs.lineHeight), letterSpacing: cs.letterSpacing === "normal" ? 0 : parseFloat(cs.letterSpacing), textTransform: cs.textTransform })
  }
  const textIn = e => { let s = ""; const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); for (let t; (t = w.nextNode());) if (t.parentElement && isVis(t.parentElement)) s += (t.previousSibling && t.previousSibling.nodeName === "BR" ? " " : "") + t.data; return norm(s) }
  for (const h of document.querySelectorAll("h1,h2,h3,h4,h5,h6")) if (isVis(h)) out.headings.push({ b: blockOf(h), tag: h.tagName.toLowerCase(), text: textIn(h) })
  const here = location.host
  for (const a of document.querySelectorAll("a[href]")) {
    if (!isVis(a)) continue
    let href = a.getAttribute("href")
    // Same-page fragment links (accordion toggles such as /nl#collapse-7627) are not navigation: skipped.
    if (href.startsWith("#")) continue
    try { const u = new URL(href, location.href); if (u.hash && u.host === location.host && u.pathname === location.pathname && u.search === location.search) continue } catch {}
    try { const u = new URL(href, location.href); href = (u.host === here || /zeppelin-cat\.nl$/.test(u.host)) && /^https?:$/.test(u.protocol) ? (u.pathname.replace(/\/$/, "") || "/") + u.search + u.hash : u.href } catch {}
    out.links.push({ b: blockOf(a), href })
  }
  for (const e of document.body.querySelectorAll("*")) {
    if (e.closest("svg") && e.tagName.toLowerCase() !== "svg") continue
    const cs = getComputedStyle(e)
    const isImg = e.tagName === "IMG" || e.tagName === "PICTURE" ? e.tagName === "IMG" : /url\(/.test(cs.backgroundImage)
    const hasBg = cs.backgroundColor !== "rgba(0, 0, 0, 0)" && cs.backgroundColor !== "transparent"
    if (!isImg && !hasBg) continue
    if (!isVis(e)) continue
    const b = blockOf(e); const r = e.getBoundingClientRect()
    if (isImg && r.width >= 4 && r.height >= 4) out.images.push({ b, src: (e.currentSrc || e.src || cs.backgroundImage).slice(0, 160), w: Math.round(r.width), h: Math.round(r.height) })
    if (hasBg) out.bg.push({ b, c: cs.backgroundColor, w: r1(Math.min(r.width, innerWidth) * r.height) })
  }
  const meta = q => document.querySelector(q)?.getAttribute("content") ?? null
  out.meta = { title: document.title, description: meta("meta[name='description']"), ogImage: meta("meta[property='og:image']"), lang: document.documentElement.lang || null, canonical: (h => { if (h == null) return null; try { return new URL(h, location.href).pathname.replace(/\/$/, "") || "/" } catch { return h } })(document.querySelector("link[rel='canonical']")?.getAttribute("href")) }
  out.found = els.map(e => !!e)
  return out
}

async function openLive(browser, w) {
  const page = await browser.newPage({ viewport: { width: w, height: 900 } })
  await page.goto(LIVE, { waitUntil: "load", timeout: 60000 })
  let consent = await callBrowser(page, "dismissConsent")
  await callBrowser(page, "settle", 8000)
  if ((await callBrowser(page, "waitUntilUncovered", 2000)).blocked) consent = await callBrowser(page, "dismissConsent")
  await page.evaluate(async () => { await document.fonts.ready; scrollTo(0, 0) })
  await page.waitForTimeout(500)
  return { page, consent: { dismissed: consent.dismissed, reason: consent.reason, control: consent.control || null } }
}

// ---------- comparison helpers ----------
const low = s => s.toLowerCase()
const tokens = s => s.split(/\s+/).filter(Boolean)
function lcs(a, b) {
  if (!a.length || !b.length) return 0
  let prev = new Uint16Array(b.length + 1), cur = new Uint16Array(b.length + 1)
  for (let i = 1; i <= a.length; i++) { for (let j = 1; j <= b.length; j++) cur[j] = a[i - 1] === b[j - 1] ? prev[j - 1] + 1 : Math.max(prev[j], cur[j - 1]); [prev, cur] = [cur, prev] }
  return prev[b.length]
}
const diffList = (a, b) => { const B = new Map(); for (const x of b) B.set(x, (B.get(x) || 0) + 1); const out = []; for (const x of a) { if (B.get(x)) B.set(x, B.get(x) - 1); else out.push(x) } return out }
const near = (a, b) => Math.max(Math.abs(a.r - b.r), Math.abs(a.g - b.g), Math.abs(a.b - b.b)) <= 6 && Math.abs(a.a - b.a) <= 0.05
function palette(list) {
  const m = []; let total = 0
  for (const { c, w } of list) { const k = rgba(c); if (!k || k.a === 0) continue; total += w; const hit = m.find(x => near(x.rgb, k)); if (hit) hit.w += w; else m.push({ rgb: k, w }) }
  return m.map(x => ({ colour: key(x.rgb), rgb: x.rgb, share: total ? +(x.w / total).toFixed(4) : 0 })).sort((a, b) => b.share - a.share)
}
function comparePalettes(L, F, minShare = 0.01) {
  const pl = palette(L), pf = palette(F)
  const missing = pl.filter(x => x.share >= minShare && !pf.some(y => near(x.rgb, y.rgb))).map(({ colour, share }) => ({ colour, share }))
  const extra = pf.filter(x => x.share >= minShare && !pl.some(y => near(x.rgb, y.rgb))).map(({ colour, share }) => ({ colour, share }))
  // Colours present on both sides whose share of the block moves by more than 10 points.
  const shift = pl.map(x => { const y = pf.find(z => near(x.rgb, z.rgb)); return y && Math.abs(x.share - y.share) > 0.1 ? { colour: x.colour, live: x.share, framer: y.share } : null }).filter(Boolean)
  const strip = p => p.slice(0, 8).map(({ colour, share }) => ({ colour, share }))
  return { pass: !missing.length && !extra.length && !shift.length, live: strip(pl), framer: strip(pf), missing, extra, shift }
}
const lhPx = r => r.lineHeight === "normal" ? Math.round(r.fontSize * 1.2 * 100) / 100 : r.lineHeight

function compareBlock(L, F, b) {
  const sel = x => b === "all" ? true : x.b === b
  const lr = L.runs.filter(sel), fr = F.runs.filter(sel)
  // Content: token LCS ratio over the whole text sequence, case kept.
  const lt = tokens(lr.map(r => r.text).join(" ")), ft = tokens(fr.map(r => r.text).join(" "))
  const sim = lt.length + ft.length ? +(2 * lcs(lt, ft) / (lt.length + ft.length)).toFixed(3) : 1
  const missingText = diffList(lr.map(r => r.text), fr.map(r => r.text)).filter(t => !fr.some(r => low(r.text) === low(t)))
  const extraText = diffList(fr.map(r => r.text), lr.map(r => r.text)).filter(t => !lr.some(r => low(r.text) === low(t)))
  const caseOnly = lr.filter(r => !fr.some(f => f.text === r.text) && fr.some(f => low(f.text) === low(r.text))).length
  const ll = [...new Set(L.links.filter(sel).map(x => x.href))], fl = [...new Set(F.links.filter(sel).map(x => x.href))]
  const links = { live: ll.length, framer: fl.length, missing: ll.filter(h => !fl.includes(h)), extra: fl.filter(h => !ll.includes(h)) }
  links.pass = !links.missing.length && !links.extra.length
  const images = { live: L.images.filter(sel).length, framer: F.images.filter(sel).length }
  images.pass = images.live === images.framer
  // Headings: match by text (case-insensitive), then compare the tag.
  const lh = L.headings.filter(sel), fh = F.headings.filter(sel), used = new Set(), mism = [], missH = []
  for (const h of lh) {
    const i = fh.findIndex((f, k) => !used.has(k) && low(f.text) === low(h.text))
    if (i < 0) { missH.push(`${h.tag} ${h.text}`); continue }
    used.add(i); if (fh[i].tag !== h.tag) mism.push({ text: h.text, live: h.tag, framer: fh[i].tag })
  }
  const extraH = fh.filter((_, k) => !used.has(k)).map(h => `${h.tag} ${h.text}`)
  const h1 = { live: lh.filter(h => h.tag === "h1").length, framer: fh.filter(h => h.tag === "h1").length }
  const headings = { pass: !mism.length && !missH.length && !extraH.length && h1.live === h1.framer, live: lh.map(h => `${h.tag} ${h.text}`), framer: fh.map(h => `${h.tag} ${h.text}`), missing: missH, extra: extraH, tagMismatch: mism, h1 }
  // Text styles: runs matched by text (case-insensitive, first unused). Weight: the live variable-font weight
  // rounded to the nearest 100 (mapWeight, as the build does) against the Framer weight; raw share kept too.
  const usedF = new Set(), pairs = []
  for (const r of lr) { const i = fr.findIndex((f, k) => !usedF.has(k) && low(f.text) === low(r.text)); if (i >= 0) { usedF.add(i); pairs.push([r, fr[i]]) } }
  const share = f => pairs.length ? +(pairs.filter(f).length / pairs.length).toFixed(3) : null
  const styleDiffs = pairs.map(([a, f]) => ({
    text: a.text.slice(0, 50), tag: `${a.tag}/${f.tag}`, family: `${a.fontFamily} -> ${f.fontFamily}`,
    size: [a.fontSize, f.fontSize], weight: [a.fontWeight, f.fontWeight], lineHeight: [lhPx(a), lhPx(f)], letterSpacing: [a.letterSpacing, f.letterSpacing], transform: [a.textTransform, f.textTransform],
    bad: [Math.abs(a.fontSize - f.fontSize) > 1 && "size", mapWeight(a.fontWeight) !== f.fontWeight && "weight", Math.abs(lhPx(a) - lhPx(f)) > 1 && "lineHeight", Math.abs(a.letterSpacing - f.letterSpacing) > 0.2 && "letterSpacing", a.textTransform !== f.textTransform && "transform"].filter(Boolean),
  })).filter(d => d.bad.length)
  const styles = {
    matched: pairs.length, liveRuns: lr.length, framerRuns: fr.length,
    sizeWithin1px: share(([a, f]) => Math.abs(a.fontSize - f.fontSize) <= 1), sameWeight: share(([a, f]) => mapWeight(a.fontWeight) === f.fontWeight), sameWeightRaw: share(([a, f]) => a.fontWeight === f.fontWeight),
    lineHeightWithin1px: share(([a, f]) => Math.abs(lhPx(a) - lhPx(f)) <= 1), letterSpacingWithin02: share(([a, f]) => Math.abs(a.letterSpacing - f.letterSpacing) <= 0.2), sameTransform: share(([a, f]) => a.textTransform === f.textTransform),
    families: [...new Set(pairs.map(([a, f]) => `${a.fontFamily} -> ${f.fontFamily}`))], diffs: styleDiffs.slice(0, 15),
  }
  styles.pass = pairs.length > 0 && styles.sizeWithin1px >= 0.9 && styles.sameWeight >= 0.9
  return {
    content: { pass: sim >= 0.95, similarity: sim, liveTokens: lt.length, framerTokens: ft.length, caseOnly, missing: missingText.slice(0, 8), extra: extraText.slice(0, 8), missingCount: missingText.length, extraCount: extraText.length },
    links, images, headings,
    textColour: comparePalettes(L.colour.filter(sel), F.colour.filter(sel)),
    bgColour: comparePalettes(L.bg.filter(sel), F.bg.filter(sel)),
    styles,
  }
}

// ---------- run ----------
const t0 = Date.now()
const browser = await chromium.launch()
const results = []
try {
  for (const w of widths) {
    const cap = capFor(w)
    const { page: lp, consent } = await openLive(browser, w)
    const L = await lp.evaluate(collect, blocks.map(([, id]) => ({ css: cap.N[id].selector })))
    await lp.close()
    const fp = await openPreview(browser, url, w)
    const F = await fp.evaluate(collect, blocks.map(([name, id]) => ({ name: `${id} ${name}` })))
    await fp.close()
    const metaRows = Object.fromEntries(Object.keys(L.meta).map(k => [k, { pass: L.meta[k] === F.meta[k], live: L.meta[k], framer: F.meta[k] }]))
    const perBlock = blocks.map(([name], i) => ({ block: name, foundLive: L.found[i], foundFramer: F.found[i], ...compareBlock(L, F, i) }))
    const outside = { live: L.runs.filter(r => r.b < 0).map(r => r.text).slice(0, 10), framer: F.runs.filter(r => r.b < 0).map(r => r.text).slice(0, 10) }
    results.push({ width: w, consent, meta: { pass: Object.values(metaRows).every(x => x.pass), fields: metaRows }, overall: compareBlock(L, F, "all"), blocks: perBlock, textOutsideBlocks: outside })
  }
} finally { await browser.close() }

const day = new Date().toISOString().slice(0, 10)
let out = `${OUT}/check-${day}.json`
for (let c = 98; fs.existsSync(out); c++) out = `${OUT}/check-${day}-${String.fromCharCode(c)}.json`
const runtimeS = +((Date.now() - t0) / 1000).toFixed(1)
fs.writeFileSync(out, JSON.stringify({ url, live: LIVE, generated: new Date().toISOString(), runtimeS, widths, results }, null, 1))

// ---------- console table ----------
const P = ok => ok ? "ok  " : "FAIL"
const pct = v => v == null ? "  - " : String(Math.round(v * 100)).padStart(3) + "%"
for (const r of results) {
  console.log(`\n${r.width}px  meta ${P(r.meta.pass)} ${Object.entries(r.meta.fields).filter(([, v]) => !v.pass).map(([k]) => k).join(",") || ""}  consent: ${r.consent.reason}`)
  console.log("  block                                 text  sim   links m/e  img L/F  head  h1 L/F  txtCol bgCol  size  weight")
  for (const b of [{ block: "(page)", ...r.overall }, ...r.blocks]) {
    console.log(`  ${b.block.slice(0, 36).padEnd(36)}  ${P(b.content.pass)} ${b.content.similarity.toFixed(2)}  ${P(b.links.pass)} ${String(b.links.missing.length).padStart(2)}/${String(b.links.extra.length).padEnd(2)} ${P(b.images.pass)}${String(b.images.live).padStart(2)}/${String(b.images.framer).padEnd(2)} ${P(b.headings.pass)} ${b.headings.h1.live}/${b.headings.h1.framer}    ${P(b.textColour.pass)}  ${P(b.bgColour.pass)}  ${pct(b.styles.sizeWithin1px)}  ${pct(b.styles.sameWeight)}`)
  }
}
console.log(`\n${out}  (${runtimeS} s)`)
