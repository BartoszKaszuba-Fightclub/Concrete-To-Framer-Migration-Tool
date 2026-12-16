// Measures the live page and the Framer branch preview at one width, pairing elements by capture id.
// node .scratch/towmotive-sprint4/measure.mjs <width> <preview url> <out.json>
import { readFileSync, writeFileSync } from "node:fs";
import { chromium } from "playwright";

const [width, previewUrl, outFile] = process.argv.slice(2);
const S = JSON.parse(readFileSync("Database/digest/nesting/home/1200/default/structure.json", "utf8"));
const sel = Object.fromEntries(Object.entries(S.nodes).map(([id, n]) => [id, n.selector.replace("html > body > div:nth-of-type(3)", "html > body > div.ccm-page")]));
const parentOf = Object.fromEntries(Object.entries(S.nodes).map(([id, n]) => [id, n.parentId]));
const tagOf = Object.fromEntries(Object.entries(S.nodes).map(([id, n]) => [id, n.tag]));
const sectionOf = {};
S.sectionCandidates.forEach((c, i) => c.memberIds.forEach((m) => (sectionOf[m] = String(i + 1).padStart(2, "0"))));

async function open(browser, url) {
  const page = await browser.newPage({ viewport: { width: Number(width), height: 900 } });
  await page.goto(url, { waitUntil: "networkidle", timeout: 90000 });
  await page.addStyleTag({ content: "#CybotCookiebotDialog,#CookiebotWidget{display:none!important}" }).catch(() => {});
  await page.evaluate(async () => {
    await document.fonts.ready;
    for (let y = 0; y < document.documentElement.scrollHeight; y += 500) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 80)); }
    scrollTo(0, 0);
  });
  await page.waitForTimeout(1500);
  return page;
}

// Shared in-page reader: computed style, box, text and line count for one element.
const READER = `
window.__read = (el) => {
  if (!el) return null;
  const cs = getComputedStyle(el), r = el.getBoundingClientRect();
  const r2 = (v) => Math.round(v * 100) / 100;
  const ownText = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
  const text = (el.innerText || "").replace(/\\s+/g, " ").trim();
  // Text style source: the deepest element holding text (Framer puts styles on the inner p/h*).
  let t = el;
  if (!ownText) { const c = [...el.querySelectorAll("*")].find((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())); if (c) t = c; }
  const ts = getComputedStyle(t);
  let lines = 0;
  if (text) { const tops = []; const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { if (!n.textContent.trim()) continue; const rg = document.createRange(); rg.selectNodeContents(n); for (const q of rg.getClientRects()) if (q.width > 0.5 && q.height > 0.5) tops.push(q.top + q.height / 2); } tops.sort((a, b) => a - b); for (let i = 0; i < tops.length; i++) if (i === 0 || tops[i] - tops[i - 1] > 3) lines++; }
  // Clipping: is the box cut by an ancestor with overflow other than visible?
  let clipped = false;
  for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
    const ps = getComputedStyle(p);
    if (ps.overflowX !== "visible" || ps.overflowY !== "visible") { const pr = p.getBoundingClientRect(); if (r.width > 0 && (r.left < pr.left - 1 || r.right > pr.right + 1 || r.top < pr.top - 1 || r.bottom > pr.bottom + 1)) { clipped = true; break; } }
  }
  const textClip = text && (t.scrollWidth > t.clientWidth + 1 || t.scrollHeight > t.clientHeight + 1) && (ts.overflow !== "visible" || ts.textOverflow === "ellipsis" || ts.webkitLineClamp !== "none");
  return {
    shown: (r.width > 0 || r.height > 0) && cs.display !== "none" && cs.visibility !== "hidden" && cs.opacity !== "0",
    box: { x: r2(r.left + scrollX), y: r2(r.top + scrollY), w: r2(r.width), h: r2(r.height) },
    tag: t.tagName.toLowerCase(), outerTag: el.tagName.toLowerCase(), head: ((t.closest("h1,h2,h3,h4,h5,h6") && el.contains(t.closest("h1,h2,h3,h4,h5,h6"))) || el.closest("h1,h2,h3,h4,h5,h6")) ? (t.closest("h1,h2,h3,h4,h5,h6") || el.closest("h1,h2,h3,h4,h5,h6")).tagName.toLowerCase() : null,
    text: text.slice(0, 120), lines,
    font: { family: ts.fontFamily, size: ts.fontSize, weight: ts.fontWeight, lineHeight: ts.lineHeight, letterSpacing: ts.letterSpacing, transform: ts.textTransform, color: ts.color },
    pad: [cs.paddingTop, cs.paddingRight, cs.paddingBottom, cs.paddingLeft],
    margin: [cs.marginTop, cs.marginRight, cs.marginBottom, cs.marginLeft],
    gap: [cs.rowGap, cs.columnGap], display: cs.display, dir: cs.flexDirection,
    bg: cs.backgroundColor, bgImage: cs.backgroundImage !== "none", isImg: el.tagName === "IMG", hasImg: el.tagName === "IMG" || !!el.querySelector("img") || cs.backgroundImage.includes("url("), imgSrc: el.tagName === "IMG" ? (el.currentSrc || el.src).split("/").pop().split("?")[0] : null,
    alt: el.tagName === "IMG" ? el.alt : (el.querySelector("img") || {}).alt ?? null,
    href: el.closest("a") ? el.closest("a").getAttribute("href") : null,
    border: (() => { const a = getComputedStyle(el, "::after"); const own = parseFloat(cs.borderTopWidth) + parseFloat(cs.borderRightWidth) + parseFloat(cs.borderBottomWidth) + parseFloat(cs.borderLeftWidth) > 0; const b = own || !(el.dataset && el.dataset.border) ? cs : a; return [b.borderTopWidth, b.borderTopStyle, b.borderTopColor, b.borderRightWidth, b.borderBottomWidth, b.borderLeftWidth, b.borderRightStyle, b.borderBottomStyle, b.borderLeftStyle]; })(),
    radius: cs.borderTopLeftRadius, overflow: cs.overflowX + "/" + cs.overflowY, clipped, textClip: !!textClip,
  };
};`;

const browser = await chromium.launch();
try {
  const live = await open(browser, "https://towmotive.com/");
  const fr = await open(browser, previewUrl);
  await live.evaluate(READER);
  await fr.evaluate(READER);

  // Framer: every layer named after a capture id. Frame "n-000018 ...", text "n-000018-text".
  const framer = await fr.evaluate(() => {
    const out = {};
    const named = [...document.querySelectorAll("[data-framer-name]")];
    for (const e of named) {
      const m = /(?:^|\s)(n-\d{6})(-text)?(?:\s.*)?$/.exec(e.getAttribute("data-framer-name"));
      if (!m) continue;
      const key = m[1] + (m[2] || "");
      const v = window.__read(e);
      if (!v.shown) continue;
      // Outermost shown layer with this name wins (Framer can repeat a name on a wrapper and its child).
      if (!out[key] || out[key].__el.contains(e) === false && e.contains(out[key].__el)) out[key] = Object.assign(v, { __el: e, name: e.getAttribute("data-framer-name") });
    }
    for (const k in out) delete out[k].__el;
    const W = innerWidth; const wide = [...document.querySelectorAll("body *")].filter((e) => { const r = e.getBoundingClientRect(); const c = getComputedStyle(e); return c.display !== "none" && c.visibility !== "hidden" && r.width > 0 && r.right > W + 1; }).filter((e, i, a) => !a.some((o) => o !== e && o.contains(e) && o.getBoundingClientRect().right > W + 1 && false)).map((e) => { const r = e.getBoundingClientRect(); const named = e.closest("[data-framer-name]"); return { name: named && named.getAttribute("data-framer-name"), tag: e.tagName.toLowerCase(), left: Math.round(r.left), right: Math.round(r.right), y: Math.round(r.top + scrollY), clippedBy: (() => { for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) { const ps = getComputedStyle(p); if (ps.overflowX !== "visible") { const pr = p.getBoundingClientRect(); if (pr.right <= W + 1) return p.getAttribute("data-framer-name") || p.tagName; } } return null; })() }; }).filter((x) => !x.clippedBy).slice(0, 40);
    const doc = { wide, scrollWidth: document.documentElement.scrollWidth, height: document.documentElement.scrollHeight, fontsLoaded: [...document.fonts].filter((f) => f.status === "loaded").map((f) => f.family + " " + f.weight) };
    // Instance containers of the 11 sections, in page order.
    const sections = [...document.querySelectorAll("[data-framer-name]")].filter((e) => /^n-\d{6}/.test(e.getAttribute("data-framer-name")) && /-container\b/.test(e.parentElement.className || ""))
      .map((e) => { const r = e.getBoundingClientRect(); return { name: e.getAttribute("data-framer-name"), y: Math.round(r.top + scrollY), h: Math.round(r.height), w: Math.round(r.width) }; });
    return { out, doc, sections };
  });

  const ids = Object.keys(sel);
  const liveVals = await live.evaluate(({ ids, sel }) => {
    const out = {};
    for (const id of ids) { try { const e = document.querySelector(sel[id]); const v = window.__read(e); if (v) out[id] = v; } catch {} }
    return { out, doc: { scrollWidth: document.documentElement.scrollWidth, height: document.documentElement.scrollHeight, fontsLoaded: [...document.fonts].filter((f) => f.status === "loaded").map((f) => f.family + " " + f.weight) } };
  }, { ids, sel });

  const childrenOf = Object.fromEntries(Object.entries(S.nodes).map(([id, n]) => [id, n.children || []]));
  writeFileSync(outFile, JSON.stringify({ childrenOf, width: Number(width), previewUrl, at: new Date().toISOString(), parentOf, tagOf, sectionOf, framer, live: liveVals }, null, 1));
  console.log(`width ${width}: framer layers ${Object.keys(framer.out).length}, live matched ${Object.keys(liveVals.out).length}, sections ${framer.sections.length}`);
} finally { await browser.close(); }
