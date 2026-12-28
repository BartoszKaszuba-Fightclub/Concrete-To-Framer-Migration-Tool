// Layout capture (plan, Pipeline changes: Collector; work order item 10).
// The extractor's computed.json stores no display, justify, align, width or max-width. This script loads
// the live page at each capture width, finds every node of that width's structure.json by its selector,
// and reads the layout properties a Framer stack or grid needs. It also derives the sizing of each node
// relative to its parent (fill, fit, fixed, pct:N), because computed widths are always px.
// Usage: node docs/atomic-reuse/scripts/layout-capture.mjs [widths, default 1920,1440,810,390]
// Output: Database/digest/nesting/<site>/<w>/default/layout.json
// The cookie banner is dismissed the way scripts/generic-extractor/browser.js dismissConsent does it
// (reject or "necessary only" button inside the consent roots); that file is not imported or changed.
import fs from "node:fs"
import { chromium } from "playwright"
import { SITE, CAPTURE_WIDTHS } from "./capture-lib.mjs"
import { dismissConsentInPage, settleInPage } from "./page-lib.mjs"

const widths = (process.argv[2] || CAPTURE_WIDTHS.join(",")).split(",").map(Number)
const HEIGHT = 900 // same viewport height as the capture

// ---------- runs in the page ----------
// Consent and settle are shared with nav-capture.mjs (page-lib.mjs).
function readLayout(list) {
  // Specified (cascaded) width, max-width, min-width, height, min-height and flex-basis from the style sheets:
  // the computed value is px, but a percentage or "auto" in the rule decides Fill versus fixed.
  const PROPS = ["width", "max-width", "min-width", "height", "min-height", "flex-basis"]
  const rules = []
  const collect = (list, media) => {
    for (const r of list) {
      if (r.type === 1) rules.push({ r, media })
      else if (r.type === 4) { if (matchMedia(r.media.mediaText).matches) collect(r.cssRules, r.media.mediaText) }
      else if (r.type === 12) { try { if (CSS.supports(r.conditionText)) collect(r.cssRules, media) } catch (e) {} }
      else if (r.cssRules) collect(r.cssRules, media)
    }
  }
  let blocked = 0
  for (const sh of document.styleSheets) { try { if (!sh.media.mediaText || matchMedia(sh.media.mediaText).matches) collect(sh.cssRules, null) } catch (e) { blocked++ } }
  // specificity of one simple selector, enough to order Bootstrap rules
  const spec = s => { const a = (s.match(/#[\w-]+/g) || []).length, b = (s.match(/\.[\w-]+|\[[^\]]+\]|:(?!:)[\w-]+/g) || []).length, c = (s.replace(/#[\w-]+|\.[\w-]+|\[[^\]]+\]|::?[\w-]+(\([^)]*\))?/g, " ").match(/[a-z][\w-]*/gi) || []).length; return a * 10000 + b * 100 + c }
  const specified = el => {
    const out = {}
    rules.forEach(({ r }, order) => {
      const st = r.style
      if (!PROPS.some(p => st.getPropertyValue(p))) return
      let best = -1
      for (const s of r.selectorText.split(",")) { try { if (el.matches(s.trim())) best = Math.max(best, spec(s)) } catch (e) {} }
      if (best < 0) return
      for (const p of PROPS) {
        const v = st.getPropertyValue(p); if (!v) continue
        const imp = st.getPropertyPriority(p) === "important"
        const cur = out[p]
        if (!cur || (imp && !cur.imp) || (imp === cur.imp && best >= cur.spec)) out[p] = { v: v.trim(), spec: best, imp, order }
      }
    })
    for (const p of PROPS) { const v = el.style.getPropertyValue(p); if (v) out[p] = { v: v.trim(), spec: 1e6, imp: el.style.getPropertyPriority(p) === "important" } }
    return Object.fromEntries(Object.entries(out).map(([k, x]) => [k, x.v]))
  }
  const num = v => parseFloat(v) || 0
  const res = {}
  let matched = 0, boxDiff = 0
  for (const [id, selector, capW] of list) {
    let el = null
    try { el = document.querySelector(selector) } catch (e) {}
    if (!el) continue
    matched++
    const k = getComputedStyle(el)
    const b = el.getBoundingClientRect()
    const p = el.parentElement, pk = p ? getComputedStyle(p) : null
    const sp = specified(el)
    const o = {
      display: k.display, position: k.position, boxSizing: k.boxSizing,
      flexDirection: k.flexDirection, flexWrap: k.flexWrap, justifyContent: k.justifyContent, alignItems: k.alignItems, alignContent: k.alignContent,
      alignSelf: k.alignSelf, flexGrow: num(k.flexGrow), flexShrink: num(k.flexShrink), flexBasis: k.flexBasis,
      rowGap: k.rowGap, columnGap: k.columnGap,
      gridTemplateColumns: k.gridTemplateColumns, gridAutoFlow: k.gridAutoFlow,
      width: k.width, maxWidth: k.maxWidth, minWidth: k.minWidth, height: k.height, minHeight: k.minHeight,
      marginLeft: k.marginLeft, marginRight: k.marginRight, textAlign: k.textAlign,
      specified: sp, w: Math.round(b.width * 100) / 100, h: Math.round(b.height * 100) / 100
    }
    if (capW != null && Math.abs(b.width - capW) > 1) { boxDiff++; o.captureWidth = capW }
    // ---- sizing relative to the parent (R5: Fill, Fit or fixed) ----
    if (p && pk) {
      const pcw = p.clientWidth - num(pk.paddingLeft) - num(pk.paddingRight)
      const outer = b.width + num(k.marginLeft) + num(k.marginRight)
      const pFlex = /flex/.test(pk.display), pGrid = /grid/.test(pk.display), pRow = pFlex && /row/.test(pk.flexDirection)
      o.parent = { display: pk.display, flexDirection: pFlex ? pk.flexDirection : undefined, contentWidth: Math.round(pcw * 100) / 100 }
      const pctOf = v => { const m = /^(-?[\d.]+)%$/.exec(v || ""); return m ? Number(m[1]) : null }
      const wPct = pctOf(sp.width), fbPct = pctOf(sp["flex-basis"]) ?? (/%$/.test(k.flexBasis) ? pctOf(k.flexBasis) : null), mwPct = pctOf(sp["max-width"])
      const pxRule = v => /^[\d.]+(px|rem|em)$/.test(v || "")
      const absolute = k.position === "absolute" || k.position === "fixed"
      let size
      // the specified width decides first (100% is Fill, N% a share, px fixed); geometry only for "auto"
      if (absolute) size = pxRule(sp.width) ? "fixed" : wPct === 100 ? "fill" : wPct != null ? `pct:${wPct}` : "fit"
      else if (pRow) {
        // a row flex item: a percentage basis or width is a column share, grow fills the free space, else fit or fixed
        const share = fbPct ?? (wPct != null ? wPct : null) ?? (mwPct != null && mwPct < 100 && !sp.width ? mwPct : null)
        size = share != null ? (share >= 99.9 ? "fill" : `pct:${share}`) : num(k.flexGrow) > 0 ? "fill" : pxRule(sp.width) || pxRule(sp["flex-basis"]) ? "fixed" : Math.abs(outer - pcw) <= 1 && pcw > 0 ? "fill" : "fit"
      } else if (pGrid) size = Math.abs(outer - pcw) <= 1 ? "fill" : "cell"
      else {
        // block flow or a column flex: a block that spans the content width fills it, unless a px rule fixes it
        const inline = /^inline/.test(k.display)
        const stretch = pFlex && (k.alignSelf === "stretch" || (k.alignSelf === "auto" && /normal|stretch/.test(pk.alignItems)))
        size = wPct === 100 ? "fill" : wPct != null ? `pct:${wPct}`
          : pxRule(sp.width) ? (Math.abs(outer - pcw) <= 1 ? "fixed-full" : "fixed")
          : inline ? "fit"
          : (!pFlex || stretch) && Math.abs(outer - pcw) <= 1.5 ? "fill"
          : pFlex && !stretch ? "fit"
          : Math.abs(outer - pcw) <= 1.5 ? "fill" : "fit"
      }
      o.wSize = size
      // a capped block: a max-width in px that the element reaches (Bootstrap .container at a breakpoint)
      if (pxRule(sp["max-width"]) || (k.maxWidth !== "none" && /px$/.test(k.maxWidth))) o.capped = Math.abs(b.width - num(k.maxWidth)) <= 1
      o.hSize = pxRule(sp.height) ? "fixed" : sp.height === "100%" ? "fill" : num(k.minHeight) > 0 && Math.abs(b.height - num(k.minHeight)) <= 1 ? "min" : "fit"
      // centred in the parent's content box (auto margins read as 0 px in getComputedStyle, so geometry decides)
      const pr = p.getBoundingClientRect(), offL = b.left - pr.left - p.clientLeft - num(pk.paddingLeft), offR = pr.left + p.clientLeft + p.clientWidth - num(pk.paddingRight) - b.right
      o.centered = !absolute && offL > 1 && Math.abs(offL - offR) <= 1
    }
    res[id] = o
  }
  return { nodes: res, matched, boxDiff, blockedSheets: blocked, scrollbar: innerWidth - document.documentElement.clientWidth }
}

// ---------- driver ----------
const browser = await chromium.launch()
const summary = []
for (const w of widths) {
  const dir = `Database/digest/nesting/${SITE}/${w}/default/`
  const s = JSON.parse(fs.readFileSync(dir + "structure.json"))
  const url = s.url
  const page = await browser.newPage({ viewport: { width: w, height: HEIGHT } })
  await page.goto(url, { waitUntil: "load", timeout: 60000 })
  let consent = await page.evaluate(dismissConsentInPage)
  await page.evaluate(settleInPage)
  const again = await page.evaluate(dismissConsentInPage)
  if (again !== "no-overlay") consent += " / " + again
  const list = Object.entries(s.nodes).map(([id, n]) => [id, n.selector, n.render?.display === "none" ? null : n.box?.width ?? null])
  const r = await page.evaluate(readLayout, list)
  const out = { url, width: w, height: HEIGHT, generated: new Date().toISOString(), consent, total: list.length, matched: r.matched, missing: list.filter(([id]) => !r.nodes[id]).map(([id]) => id), boxWidthDiffs: r.boxDiff, blockedSheets: r.blockedSheets, scrollbar: r.scrollbar, nodes: r.nodes }
  fs.writeFileSync(dir + "layout.json", JSON.stringify(out, null, 1))
  summary.push(`${w}: ${r.matched}/${list.length} nodes matched by selector, ${r.boxDiff} with a width differing from the capture by more than 1 px, scrollbar ${r.scrollbar} px, consent ${consent}`)
  await page.close()
}
await browser.close()
console.log("layout-capture:\n" + summary.join("\n"))
