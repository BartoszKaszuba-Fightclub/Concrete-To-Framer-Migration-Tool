// collect.mjs: lists everything a visitor can see at rest on one page.
// It runs INSIDE the page: page.evaluate(collect, { ids, mark }).
// The frozen source (ids = [[nodeId, selector], ...]) and a published Framer
// build (ids = null) go through this same function, so the lists can be compared.
// Nothing here may refer to anything outside the function (Playwright sends only its text).
// Proof run: node scratchpad a/try.mjs (see the contract in CONTRACT.md).

export async function collect(args = {}) {
  const ids = args.ids || null;
  const mark = !!args.mark;
  const doc = document, html = doc.documentElement, body = doc.body;
  const VW = innerWidth, VH = innerHeight, SX = scrollX, SY = scrollY;
  const r2 = (v) => Math.round(v * 100) / 100;
  const r3 = (v) => Math.round(v * 1000) / 1000;
  const num = (v) => { const n = parseFloat(v); return Number.isFinite(n) ? n : 0; };
  const memo = (fn) => { const m = new WeakMap(); return (el) => { if (m.has(el)) return m.get(el); const v = fn(el); m.set(el, v); return v; }; };
  const csCache = new WeakMap();
  const C = (el, pseudo) => {
    if (pseudo) return getComputedStyle(el, pseudo);
    let v = csCache.get(el);
    if (!v) { v = getComputedStyle(el); csCache.set(el, v); }
    return v;
  };
  const rcCache = new WeakMap();
  const rectOf = (el) => {
    let v = rcCache.get(el);
    if (!v) { const q = el.getBoundingClientRect(); v = [q.left, q.top, q.width, q.height]; rcCache.set(el, v); }
    return v;
  };
  const SKIP = "script,style,noscript,template,title,link,meta";
  const PUA = /[\uE000-\uF8FF]/;
  const ZW1 = /[\u200B-\u200D\uFEFF\u00AD]/;
  const ZWG = /[\u200B-\u200D\uFEFF\u00AD]/g;
  const isInnerSvg = (el) => !!el.parentElement && !!el.parentElement.closest("svg");
  const isVar = (e) => [...e.classList].some((c) => c.startsWith("framer-v-"));
  const variantOf = (e) => [...e.classList].find((c) => c.startsWith("framer-v-")) || null;
  const scopeOf = (e) => [...e.classList].find((c) => /^framer-[A-Za-z0-9]+$/.test(c)) || null;

  // ---- colours
  let cctx = null;
  const parseColour = (s) => {
    if (!s) return null;
    const t = String(s).trim();
    const m = /^rgba?\((.*)\)$/i.exec(t);
    if (m) {
      const p = m[1].replace("/", " ").split(/[\s,]+/).filter(Boolean);
      if (p.length >= 3) {
        const ch = (v) => (v.endsWith("%") ? parseFloat(v) * 2.55 : parseFloat(v));
        const a = p.length > 3 ? (p[3].endsWith("%") ? parseFloat(p[3]) / 100 : parseFloat(p[3])) : 1;
        return [r2(ch(p[0])), r2(ch(p[1])), r2(ch(p[2])), r2(a)];
      }
    }
    if (!cctx) cctx = doc.createElement("canvas").getContext("2d", { willReadFrequently: true });
    cctx.clearRect(0, 0, 1, 1);
    cctx.fillStyle = "rgba(0, 0, 0, 0)";
    cctx.fillStyle = t;
    cctx.fillRect(0, 0, 1, 1);
    const d = cctx.getImageData(0, 0, 1, 1).data;
    return [d[0], d[1], d[2], r2(d[3] / 255)];
  };
  const sameColour = (a, b) => !!a && !!b && Math.abs(a[0] - b[0]) <= 2 && Math.abs(a[1] - b[1]) <= 2 && Math.abs(a[2] - b[2]) <= 2 && Math.abs(a[3] - b[3]) <= 0.02;
  const visibleFill = (s) => { const c = parseColour(s.backgroundColor); return c && c[3] > 0.02 ? c : null; };
  const gradOf = (s) => (s.backgroundImage && s.backgroundImage.includes("gradient(") ? s.backgroundImage : null);
  // what is behind an element: the nearest opaque colour, or "grad", or white by default
  const behindOf = (el, inclusive) => {
    for (let p = inclusive ? el : el.parentElement; p; p = p.parentElement) {
      const s = C(p);
      if (gradOf(s)) return "grad";
      const c = visibleFill(s);
      if (c) return c;
    }
    return [255, 255, 255, 1];
  };
  const pageBg = () => { const h = visibleFill(C(html)); if (h) return h; const b = visibleFill(C(body)); return b || [255, 255, 255, 1]; };

  const cap = (v, w, h) => Math.max(0, Math.min(v, Math.min(w, h) / 2));
  const radiiOf = (s, w, h) => {
    const one = (v) => { const t = String(v).trim().split(/\s+/)[0]; const n = parseFloat(t); if (!Number.isFinite(n)) return 0; return cap(t.endsWith("%") ? (n * w) / 100 : n, w, h); };
    return [one(s.borderTopLeftRadius), one(s.borderTopRightRadius), one(s.borderBottomRightRadius), one(s.borderBottomLeftRadius)].map(r2);
  };
  // The corners of a box that clips inside its border: its radius less the wider border on each corner, never below 0.
  const innerRadiusOf = (s, outer) => {
    const width = (k) => parseFloat(s[k]) || 0;
    const sides = [["borderTopWidth", "borderLeftWidth"], ["borderTopWidth", "borderRightWidth"], ["borderBottomWidth", "borderRightWidth"], ["borderBottomWidth", "borderLeftWidth"]];
    return radiiOf(s, outer[2], outer[3]).map((v, k) => r2(Math.max(0, v - Math.max(...sides[k].map(width)))));
  };
  const SIDES = ["Top", "Right", "Bottom", "Left"];
  const borderOf = (s) => {
    const o = {};
    for (const k of SIDES) {
      const w = num(s["border" + k + "Width"]), st = s["border" + k + "Style"], c = parseColour(s["border" + k + "Color"]);
      const on = w > 0 && st !== "none" && st !== "hidden" && c && c[3] > 0.02;
      o[k.toLowerCase()] = on ? { w: r2(w), style: st, colour: c } : { w: 0, style: "none", colour: null };
    }
    return o;
  };
  const hasBorder = (b) => ["top", "right", "bottom", "left"].some((k) => b[k].w > 0);

  // ---- text helpers
  const xform = (s, tt) => (tt === "uppercase" ? s.toUpperCase() : tt === "lowercase" ? s.toLowerCase() : tt === "capitalize" ? s.replace(/(^|\s)(\S)/g, (m, a, b) => a + b.toUpperCase()) : s);
  const cssString = (c) => {
    if (!c || c === "none" || c === "normal") return null;
    const m = /^"([\s\S]*)"$|^'([\s\S]*)'$/.exec(c.trim());
    if (!m) return null;
    const inner = m[1] !== undefined ? m[1] : m[2];
    return inner.replace(/\\([0-9a-fA-F]{1,6})\s?/g, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/\\(.)/g, "$1");
  };
  const fileName = (u) => { if (!u) return ""; if (/^data:/i.test(u)) return null; try { return decodeURIComponent(new URL(u, location.href).pathname.split("/").pop() || ""); } catch (e) { return ""; } };
  const urlOf = (css) => { const m = /url\(\s*(['"]?)(.*?)\1\s*\)/.exec(css || ""); return m ? m[2] : ""; };
  const mctx = doc.createElement("canvas").getContext("2d");
  const measure = (txt, s) => {
    try { mctx.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; } catch (e) { /* keep last font */ }
    const ls = s.letterSpacing === "normal" ? 0 : num(s.letterSpacing);
    return mctx.measureText(txt).width + ls * [...txt].length;
  };
  const lhOf = (s, h) => (s.lineHeight === "normal" ? h : num(s.lineHeight));
  const firstFamily = (f) => String(f).split(",")[0].trim().replace(/^["']+|["']+$/g, "");
  const stripQ = (s) => String(s).trim().replace(/^["']+|["']+$/g, "");

  // ---- fonts: which weight a visitor really sees
  const faceRange = (w) => {
    const p = String(w).trim().split(/\s+/).map((v) => (v === "normal" ? 400 : v === "bold" ? 700 : parseFloat(v))).filter(Number.isFinite);
    if (!p.length) return [400, 400];
    return [p[0], p[p.length - 1]];
  };
  const weightOf = (fam, wanted, italic) => {
    const fs = [];
    doc.fonts.forEach((f) => {
      if (stripQ(f.family).toLowerCase() !== fam.toLowerCase()) return;
      if ((f.style !== "normal") !== italic) return;
      const [lo, hi] = faceRange(f.weight);
      fs.push({ lo, hi, status: f.status });
    });
    if (!fs.length) return { seen: wanted, loaded: null };
    const ex = fs.find((f) => wanted >= f.lo && wanted <= f.hi);
    if (ex) return { seen: wanted, loaded: fs.some((f) => f.status === "loaded" && wanted >= f.lo && wanted <= f.hi) };
    const pts = fs.map((f) => ({ v: wanted < f.lo ? f.lo : f.hi, status: f.status }));
    const asc = (a) => a.slice().sort((x, y) => x.v - y.v);
    const desc = (a) => a.slice().sort((x, y) => y.v - x.v);
    const pick = (f) => pts.filter(f);
    let list;
    if (wanted > 500) list = asc(pick((p) => p.v >= wanted)).concat(desc(pick((p) => p.v < wanted)));
    else if (wanted < 400) list = desc(pick((p) => p.v <= wanted)).concat(asc(pick((p) => p.v > wanted)));
    else list = asc(pick((p) => p.v > wanted && p.v <= 500)).concat(desc(pick((p) => p.v < wanted))).concat(asc(pick((p) => p.v > 500)));
    const seen = list[0].v;
    return { seen, loaded: fs.some((f) => f.status === "loaded" && seen >= f.lo && seen <= f.hi) };
  };
  // ---- letters: a font is known by the letters it draws, because Framer gives an uploaded font file another name
  const ABC = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  const letterRows = new Map();
  let ictx = null;
  const noteLetters = (family, weight, italic) => {
    const key = [family, weight, italic].join("|");
    if (letterRows.has(key)) return;
    letterRows.set(key, null);
    if (!ictx) { const c = doc.createElement("canvas"); c.width = 2400; c.height = 480; ictx = c.getContext("2d", { willReadFrequently: true }); }
    const name = `"${family.replace(/["\\]/g, "\\$&")}"`;
    const widths = (other) => { ictx.font = `${italic ? "italic " : ""}${weight} 100px ${name}, ${other}`; return [...ABC].map((ch) => ictx.measureText(ch).width); };
    // A letter that the font does not have comes from the other font, so its width changes with that font.
    const a = widths("monospace"), b = widths("serif");
    if (a.some((w, i) => w !== b[i])) return;
    ictx.clearRect(0, 0, 2400, 480);
    for (let row = 0; row < 3; row++) ictx.fillText(ABC.slice(row * 21, row * 21 + 21), 20, 120 + row * 150);
    const d = ictx.getImageData(0, 0, 2400, 480).data;
    let ink = 0;
    for (let i = 3; i < d.length; i += 4) ink += d[i];
    letterRows.set(key, { family, weight, italic, widths: a.map(r2), ink: Math.round(ink / 255) });
  };
  const styleOf = (s, lh, underline) => {
    const fam = firstFamily(s.fontFamily);
    const wanted = num(s.fontWeight);
    const italic = s.fontStyle !== "normal";
    const wo = weightOf(fam, wanted, italic);
    const fake = wanted >= 600 && wo.seen < 600 && s.getPropertyValue("font-synthesis-weight") !== "none";
    // Only a font file that loaded has letters: the weight the visitor sees, and when the browser makes it bold, the file's own letters.
    if (wo.loaded === true) {
      noteLetters(fam, fake ? wanted : wo.seen, italic);
      if (fake) noteLetters(fam, wo.seen, italic);
    }
    const fillC = s.webkitTextFillColor;
    const colour = parseColour(fillC && fillC !== s.color ? fillC : s.color);
    return {
      family: fam, loaded: wo.loaded, size: r2(num(s.fontSize)), weight: wanted, weightSeen: fake ? wanted : wo.seen, fakeBold: fake, italic,
      underline: !!underline, lineHeight: r2(lh),
      letterSpacing: s.letterSpacing === "normal" ? 0 : r2(num(s.letterSpacing)), colour,
    };
  };
  const underlined = (from, to) => { for (let p = from; p; p = p.parentElement) { if (C(p).textDecorationLine.includes("underline")) return true; if (p === to) break; } return false; };

  // ---- visibility, opacity, clipping
  const hiddenDisplay = memo((el) => C(el).display === "none" || (!!el.parentElement && hiddenDisplay(el.parentElement)));
  const opacityOf = memo((el) => {
    const o = parseFloat(C(el).opacity);
    return (Number.isFinite(o) ? o : 1) * (el.parentElement ? opacityOf(el.parentElement) : 1);
  });
  const fixedOf = memo((el) => { const p = C(el).position; return p === "fixed" || p === "sticky" || (!!el.parentElement && fixedOf(el.parentElement)); });
  const nothingSelf = (el) => {
    const s = C(el);
    if (s.position === "absolute" && s.clip && s.clip !== "auto") {
      const m = /rect\(([^)]*)\)/.exec(s.clip);
      if (m) { const v = m[1].split(/[\s,]+/).filter(Boolean).map(num); if (v.length === 4 && (v[1] - v[3] <= 0 || v[2] - v[0] <= 0)) return true; }
    }
    const r = rectOf(el);
    if (s.clipPath && s.clipPath.startsWith("inset(") && r[2] > 0 && r[3] > 0) {
      const body1 = s.clipPath.slice(6).replace(/\).*$/, "").split(/\s+round\b/)[0].trim().split(/\s+/);
      const v = (t, dim) => (t.endsWith("%") ? (parseFloat(t) * dim) / 100 : parseFloat(t));
      const [t0, r0, b0, l0] = body1.length === 1 ? [body1[0], body1[0], body1[0], body1[0]] : body1.length === 2 ? [body1[0], body1[1], body1[0], body1[1]] : body1.length === 3 ? [body1[0], body1[1], body1[2], body1[1]] : body1;
      if (v(t0, r[3]) + v(b0, r[3]) >= r[3] || v(l0, r[2]) + v(r0, r[2]) >= r[2]) return true;
    }
    if (r[2] <= 1 && r[3] <= 1 && (s.overflowX !== "visible" || s.overflowY !== "visible")) return true;
    return false;
  };
  const nothingOf = memo((el) => nothingSelf(el) || (!!el.parentElement && nothingOf(el.parentElement)));
  const padRect = (p) => {
    const q = rectOf(p);
    const l = q[0] + p.clientLeft, t = q[1] + p.clientTop;
    return { l, t, r: l + p.clientWidth, b: t + p.clientHeight };
  };
  const isPos = (s) => s.position !== "static" || (!!s.transform && s.transform !== "none");
  // nearest ancestor (or self when start is included) that is a containing block for absolute children
  const cbOf = (start) => { for (let p = start; p; p = p.parentElement) if (isPos(C(p))) return p; return null; };
  // the box every clipping ancestor leaves visible; null = no clip. Fixed boxes are clipped only by the page edge.
  const clipFrom = (start, abs, fixed, cb) => {
    if (fixed || !start) return null;
    let c = { l: -Infinity, t: -Infinity, r: Infinity, b: Infinity, boxes: [] };
    // waiting: an absolute box skips every ancestor until its containing block (target)
    let waiting = abs, target = cb;
    for (let p = start; p && p !== html && p !== body; p = p.parentElement) {
      if (waiting) { if (p === target) waiting = false; else continue; }
      const s = C(p);
      if (s.display !== "inline" && s.display !== "contents" && !(s.overflowX === "visible" && s.overflowY === "visible")) {
        const q = padRect(p);
        q.radius = innerRadiusOf(s, rectOf(p));
        c = { l: Math.max(c.l, q.l), t: Math.max(c.t, q.t), r: Math.min(c.r, q.r), b: Math.min(c.b, q.b), boxes: c.boxes.concat([q]) };
      }
      if (s.position === "fixed") break; // nothing above a fixed box clips it
      if (s.position === "absolute") { waiting = true; target = cbOf(p.parentElement); }
    }
    return c;
  };
  const isAbs = (el) => C(el).position === "absolute";
  // clip for an element's own box (its parents clip it)
  const clipOfBox = (el) => {
    const abs = isAbs(el), fx = C(el).position === "fixed";
    return clipFrom(el.parentElement, abs, fx, abs ? cbOf(el.parentElement) : null);
  };
  const ownClip = (el) => {
    const s = C(el);
    if (s.display === "inline" || s.display === "contents") return null;
    if (s.overflowX === "visible" && s.overflowY === "visible") return null;
    return padRect(el);
  };
  const intersectClip = (a, b) => {
    if (!a) return b; if (!b) return a;
    return { l: Math.max(a.l, b.l), t: Math.max(a.t, b.t), r: Math.min(a.r, b.r), b: Math.min(a.b, b.b) };
  };
  // share of the box a visitor sees: clipped, opacity below 0.02 and "shows nothing" count as 0
  const shownOf = (rect, clip, nothingEl, opEl, fixed, mult) => {
    const [x, y, w, h] = rect;
    if (!(w > 0 && h > 0)) return 0;
    if (nothingEl && nothingOf(nothingEl)) return 0;
    if (opEl && opacityOf(opEl) * (mult ?? 1) < 0.02) return 0;
    // a part above page y = 0 cannot be scrolled to, so it is not seen
    let x0 = Math.max(x, 0), x1 = Math.min(x + w, VW), y0 = fixed ? y : Math.max(y, -SY), y1 = y + h;
    if (fixed) { y0 = Math.max(y0, 0); y1 = Math.min(y1, VH); }
    if (clip) { x0 = Math.max(x0, clip.l); x1 = Math.min(x1, clip.r); y0 = Math.max(y0, clip.t); y1 = Math.min(y1, clip.b); }
    if (x1 <= x0 || y1 <= y0) return 0;
    return r3(((x1 - x0) * (y1 - y0)) / (w * h));
  };

  // ---- links, nodes, scope
  const hrefOf = (e) => {
    const a = e && e.closest ? e.closest("a[href]") : null;
    if (!a) return null;
    const h = (a.getAttribute("href") || "").trim();
    // a script button: an empty address, only "#", or a javascript: address is no link
    if (!h || h === "#" || /^javascript:/i.test(h)) return null;
    return a.href;
  };
  const pageBox = (r) => [r2(r[0] + SX), r2(r[1] + SY), r2(r[2]), r2(r[3])];
  const skipEl = memo((e) => e.matches(SKIP) || isInnerSvg(e) || (!!e.parentElement && skipEl(e.parentElement)));
  const mapped = new Map();
  if (ids) for (const [nid, sel] of ids) { let el = null; try { el = doc.querySelector(sel); } catch (e) { el = null; } if (el && !mapped.has(el)) mapped.set(el, nid); }
  const nodeOf = memo((e) => { if (!ids || mapped.has(e)) return e; return e.parentElement ? nodeOf(e.parentElement) : null; });
  const inScope = (e) => {
    if (skipEl(e)) return false;
    if (!ids) return true;
    const n = nodeOf(e);
    return !!n && n !== body && n !== html;
  };
  // the frame element list in document order; body first
  const all = [body].concat(Array.from(body.querySelectorAll("*")));
  const order = new Map(); all.forEach((e, i) => order.set(e, i));
  const blockOf = (start) => { for (let p = start; p && p !== html; p = p.parentElement) { const d = C(p).display; if (d !== "inline" && d !== "contents") return p; } return null; };

  // ---- layers
  const layers = [], layerIdx = new Map();
  for (const e of all) {
    if (e === body || e === html || skipEl(e) || !inScope(e)) continue;
    const yes = ids ? mapped.has(e) : (e.hasAttribute("data-framer-name") || isVar(e));
    if (!yes) continue;
    layerIdx.set(e, layers.length); layers.push(e);
  }
  const layerOf = memo((e) => (layerIdx.has(e) ? layerIdx.get(e) : (e.parentElement ? layerOf(e.parentElement) : -1)));
  const layerRows = layers.map((e, i) => {
    let p = e.parentElement; while (p && !layerIdx.has(p)) p = p.parentElement;
    const variant = ids ? null : (isVar(e) ? variantOf(e) : null);
    const scope = ids ? null : (isVar(e) ? scopeOf(e) : null);
    const r = rectOf(e);
    return { i, parent: p ? layerIdx.get(p) : -1, name: ids ? mapped.get(e) : (e.getAttribute("data-framer-name") || scope || variant || e.localName), node: ids ? mapped.get(e) : null, scope, variant, tag: e.localName, box: pageBox(r) };
  });

  // ---- design tokens (build only): style sheet rules that use --token-
  const tokenRules = [];
  const walkRules = (list) => { for (const r of list) { if (r.selectorText && r.cssText && r.cssText.includes("--token-")) tokenRules.push(r); if (r.cssRules) walkRules(r.cssRules); } };
  if (!ids) for (const sh of doc.styleSheets) { try { walkRules(sh.cssRules); } catch (e) { /* other origin */ } }
  const BOX_PROPS = ["background", "border-color", "border-top-color", "border-right-color", "border-bottom-color", "border-left-color", "border"];
  const tokenBox = (el) => {
    const inl = el.getAttribute("style") || "";
    if (inl.includes("var(--token-") && BOX_PROPS.some((p) => inl.includes(p))) return true;
    for (const r of tokenRules) {
      let hit = false; try { hit = el.matches(r.selectorText); } catch (e) { hit = false; }
      if (hit && BOX_PROPS.some((p) => (r.style.getPropertyValue(p) || "").includes("var(--token-"))) return true;
    }
    return false;
  };
  const tokenText = (chain) => chain.some((x) => {
    if ((x.getAttribute("style") || "").includes("var(--token-")) return true;
    for (const r of tokenRules) {
      let hit = false; try { hit = x.matches(r.selectorText); } catch (e) { hit = false; }
      if (hit && (r.style.getPropertyValue("--framer-text-color") || "").includes("var(--token-")) return true;
    }
    return false;
  });

  // ---- the pieces of one item
  // a graphic or box wider or taller than the clipping ancestor is cut to it; fullBox keeps the original
  // each clipping ancestor on its own: one narrower (or shorter, by more than 1 px) than the box cuts it to its range
  const cutRect = (rect, c) => {
    if (!c || !c.boxes) return rect;
    let x0 = rect[0], x1 = rect[0] + rect[2], y0 = rect[1], y1 = rect[1] + rect[3];
    for (const b of c.boxes) {
      if (b.r - b.l < rect[2] - 1) { x0 = Math.max(x0, b.l); x1 = Math.min(x1, b.r); }
      if (b.b - b.t < rect[3] - 1) { y0 = Math.max(y0, b.t); y1 = Math.min(y1, b.b); }
    }
    if (x1 <= x0 || y1 <= y0) return rect; // nothing left to show: keep the whole box, shown is 0
    return [x0, y0, x1 - x0, y1 - y0];
  };
  // The corner radius a visitor sees, at each corner of the visible box (top left, top right, bottom right, bottom left).
  // A corner of the item's own radius counts only when the full box is not cut there. A clipping box whose corner lies
  // at the same place counts too, so a picture in a round frame has the frame's corners. At most half the short side.
  const seenRadius = (cut, full, own, clip) => {
    const [x, y, w, h] = cut;
    const at = [[x, y, full[0], full[1]], [x + w, y, full[0] + full[2], full[1]], [x + w, y + h, full[0] + full[2], full[1] + full[3]], [x, y + h, full[0], full[1] + full[3]]];
    const near = (a, b) => Math.abs(a - b) <= 1;
    const cap = Math.min(w, h) / 2;
    return at.map(([vx, vy, fx, fy], k) => {
      let v = near(vx, fx) && near(vy, fy) ? own[k] : 0;
      for (const q of clip?.boxes ?? []) {
        const [qx, qy] = [[q.l, q.t], [q.r, q.t], [q.r, q.b], [q.l, q.b]][k];
        if (q.radius && near(vx, qx) && near(vy, qy)) v = Math.max(v, q.radius[k] ?? 0);
      }
      return r2(Math.min(v, cap));
    });
  };
  const clips = new Map(); // item -> its clip, for step 7
  // brightness() in the filters of an element and of its parents, multiplied: the colours a visitor sees
  const brightCache = new WeakMap();
  const brightOf = (el) => {
    if (!el || el === html) return 1;
    if (brightCache.has(el)) return brightCache.get(el);
    let v = 1;
    for (const m of String(C(el).filter || "").matchAll(/brightness\(\s*([\d.]+)(%?)\s*\)/g)) v *= parseFloat(m[1]) / (m[2] ? 100 : 1);
    v *= brightOf(el.parentElement);
    brightCache.set(el, v);
    return v;
  };
  const scaleColour = (c, b) => (c ? [Math.min(255, Math.round(c[0] * b)), Math.min(255, Math.round(c[1] * b)), Math.min(255, Math.round(c[2] * b)), c[3]] : c);
  // the colours of an item with the brightness of the element and its parents (a filter darkens or lightens them)
  const brighten = (extra, b) => {
    if (b === 1 || !extra) return extra;
    const x = { ...extra };
    if (x.fill) x.fill = scaleColour(x.fill, b);
    if (x.border) x.border = Object.fromEntries(Object.entries(x.border).map(([k, side]) => [k, side.colour ? { ...side, colour: scaleColour(side.colour, b) } : side]));
    if (x.style && x.style.colour) x.style = { ...x.style, colour: scaleColour(x.style.colour, b) };
    return x;
  };
  // blur() in px of the filter of an element (its own style is s), summed over the element and its parents
  const blurPx = (s) => { let t = 0; for (const m of String(s.filter || "").matchAll(/blur\(\s*([\d.]+)px\s*\)/g)) t += parseFloat(m[1]); return t; };
  const chainBlur = (el) => { let t = 0; for (let p = el; p && p !== html; p = p.parentElement) t += blurPx(C(p)); return t; };
  const mk = (o) => {
    const cut = o.kind === "graphic" || o.kind === "box" ? cutRect(o.rect, o.clip) : o.rect;
    const was = cut.some((v, i) => Math.abs(v - o.rect[i]) > 0.01);
    const mult = o.mult ?? 1;
    const bright = brightOf(o.owner);
    const extra = brighten(o.extra, bright);
    const item = {
      kind: o.kind, sub: o.sub ?? null, box: pageBox(cut),
      shown: shownOf(cut, o.clip, o.nothing, o.op, fixedOf(o.owner), mult),
      fixed: fixedOf(o.owner), layer: layerOf(o.owner),
      href: o.href !== undefined ? o.href : hrefOf(o.owner),
      opacity: r3(opacityOf(o.op) * mult), approx: !!o.approx,
      ...(o.kind === "graphic" ? { broken: false } : {}), ...(extra || {}),
      ...(Math.round(bright * 100) !== 100 ? { bright: Math.round(bright * 100) / 100 } : {}),
      ...(was ? { fullBox: pageBox(o.rect) } : {}),
    };
    if (o.extra?.radius) item.radius = seenRadius(cut, o.rect, o.extra.radius, o.clip);
    clips.set(item, o.clip);
    return item;
  };
  const entries = [], recs = [], sameEls = [];
  const coats = []; // every painted background, also one that is no item because it has the colour of what is behind it
  let seq = 0;
  const nextSeq = () => seq++;
  const push = (rank, owner, item, mark, which = null) => entries.push({ o: order.get(owner), rank, seq: nextSeq(), owner, which, item, marks: mark ? [mark] : [] });
  const isField = (el) => { const t = el.localName; if (t === "textarea" || t === "select") return true; return t === "input" && !["hidden", "submit", "button", "reset", "image"].includes((el.type || "").toLowerCase()); };

  // geometry of a pseudo-element's box: exact for absolute/fixed, else the element's box (approx)
  const pseudoRect = (el, ps, which) => {
    const er = rectOf(el);
    if (ps.position !== "absolute" && ps.position !== "fixed") {
      const st = standIn.get(el);
      if (st && st[which]) return { rect: st[which].rect.slice(), exact: st[which].exact };
      return { rect: er.slice(), exact: false };
    }
    const cb = ps.position === "fixed" ? null : cbOf(el);
    let L = -SX, T = -SY, W = VW, H = VH;
    if (cb) { const q = padRect(cb); L = q.l; T = q.t; W = q.r - q.l; H = q.b - q.t; }
    const n = (k) => num(ps[k]);
    const bw = ps.boxSizing === "border-box" ? n("width") : n("width") + n("paddingLeft") + n("paddingRight") + n("borderLeftWidth") + n("borderRightWidth");
    const bh = ps.boxSizing === "border-box" ? n("height") : n("height") + n("paddingTop") + n("paddingBottom") + n("borderTopWidth") + n("borderBottomWidth");
    let x, y, exX = true, exY = true;
    if (ps.left !== "auto") x = L + n("left") + n("marginLeft");
    else if (ps.right !== "auto") x = L + W - n("right") - n("marginRight") - bw;
    else { x = er[0]; exX = false; }
    if (ps.top !== "auto") y = T + n("top") + n("marginTop");
    else if (ps.bottom !== "auto") y = T + H - n("bottom") - n("marginBottom") - bh;
    else { y = er[1]; exY = false; }
    let rect = [x, y, bw, bh];
    if (ps.transform && ps.transform !== "none") {
      try {
        const m = new DOMMatrix(ps.transform);
        const [ox, oy] = ps.transformOrigin.split(" ");
        const dim = (t, d) => (t.endsWith("%") ? (parseFloat(t) * d) / 100 : parseFloat(t) || 0);
        const cx = x + dim(ox, bw), cy = y + dim(oy, bh);
        const pts = [[x, y], [x + bw, y], [x + bw, y + bh], [x, y + bh]].map(([px, py]) => { const q = m.transformPoint(new DOMPoint(px - cx, py - cy)); return [q.x + cx, q.y + cy]; });
        const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
        rect = [Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)];
      } catch (e) { /* keep the untransformed box */ }
    }
    return { rect, exact: exX && exY };
  };

  // a painted box record: null when it is not an item (same colour as behind, too small, nothing to see)
  const boxRec = (el, o) => {
    const { s, rect, clip, which, approx, border } = o;
    const w = rect[2], h = rect[3];
    if (!((w >= 2 && h >= 1) || (w >= 1 && h >= 2))) return null;
    let fill = visibleFill(s);
    if (fill && !approx) coats.push({ owner: el, which, s, rect, clip, fill, radius: radiiOf(s, w, h) });
    const grad = gradOf(s);
    const shadow = shadowOf(s.boxShadow);
    let same = false;
    if (fill) { const b = behindOf(el, !!which); if (b !== "grad" && sameColour(fill, b)) { fill = null; same = true; } }
    if (!fill && !grad && !shadow && !hasBorder(border)) { if (same && !which) sameEls.push(el); return null; }
    if (!which && !grad && !shadow && !hasBorder(border) && fill && w >= VW - 1 && h >= html.scrollHeight - 1 && Math.abs(rect[1] + SY) < 1 && sameColour(fill, pageBg())) return null;
    return { el, which, seq: nextSeq(), rank: which ? 4 : 0, rect, clip, approx: !!approx, fill, gradient: grad, border, radius: radiiOf(s, w, h), shadow, line: w <= 3 || h <= 3, colourStyle: null, members: [{ el, which }], blur: (which ? blurPx(s) : 0) + chainBlur(el) };
  };

  // 6. a shadow is kept only when one of its layers can be seen
  const shadowOf = (v) => {
    if (!v || v === "none") return null;
    const layers = []; let depth = 0, cur = "";
    for (const ch of v) { if (ch === "(") depth++; if (ch === ")") depth--; if (ch === "," && depth === 0) { layers.push(cur); cur = ""; } else cur += ch; }
    layers.push(cur);
    const seen = layers.some((ly) => {
      const cm = /rgba?\([^)]*\)/.exec(ly);
      const col = cm ? parseColour(cm[0]) : [0, 0, 0, 1];
      const rest = cm ? ly.replace(cm[0], " ") : ly;
      const lens = (rest.match(/-?\d*\.?\d+/g) || []).map(parseFloat);
      return !!col && col[3] > 0.02 && lens.some((n) => n !== 0);
    });
    return seen ? v : null;
  };
  // 5. a picture that is broken: it has an address and did not load, or it has no address and a drawn box
  const brokenImg = (el) => {
    if (!el.complete || el.naturalWidth) return false;
    const src = el.currentSrc || el.getAttribute("src") || el.getAttribute("data-src") || "";
    if (!src) { const r = rectOf(el); return r[2] > 1 && r[3] > 1; }
    return !/\.svg(\?|#|$)/i.test(src);
  };
  // 3, 4. measure pseudo-elements in the normal flow with a stand-in: one at a time, nothing read while it is in place
  const standIn = new Map();
  const offStyle = doc.createElement("style");
  offStyle.textContent = "[data-rv-off]::before,[data-rv-off]::after{content:none !important}";
  const planList = [];
  for (const el of all) {
    if (!inScope(el) || hiddenDisplay(el) || C(el).visibility !== "visible") continue;
    if (["img", "input", "br", "hr", "video", "canvas", "iframe", "textarea", "select", "svg"].includes(el.localName)) continue;
    for (const which of ["::before", "::after"]) {
      const ps = C(el, which);
      if (ps.display === "none" || !ps.content || ps.content === "none" || ps.content === "normal" || ps.visibility !== "visible") continue;
      const str = cssString(ps.content);
      const url = str === null && /url\(/.test(ps.content) ? urlOf(ps.content) : "";
      const t = str === null ? "" : str.replace(ZWG, "").trim();
      const abs = ps.position === "absolute" || ps.position === "fixed";
      if (abs && !url) continue;
      if (!url && t && (/icon|awesome/i.test(ps.fontFamily) || [...t].every((c) => PUA.test(c)))) continue;
      const bgUrl = /url\(/.test(ps.backgroundImage || "") || /url\(/.test(ps.maskImage || "") || /url\(/.test(ps.webkitMaskImage || "");
      if (!url && !t && !bgUrl && !visibleFill(ps) && !gradOf(ps) && !hasBorder(borderOf(ps))) continue;
      planList.push({ el, which, ps, url, text: t });
    }
  }
  if (planList.length) doc.head.appendChild(offStyle);
  const rectOfNode = (n) => { const q = n.getBoundingClientRect(); return [q.left, q.top, q.width, q.height]; };
  for (const p of planList) {
    // a wrapper with a copy of every style of the pseudo; a picture inside it keeps its own size
    const wrap = doc.createElement("span");
    let img = null;
    if (p.url) {
      img = doc.createElement("img");
      img.src = p.url;
      try { await img.decode(); } catch (e) { /* the picture did not load */ }
      img.style.width = "auto"; img.style.height = "auto";
      wrap.appendChild(img);
    } else if (p.text) wrap.appendChild(doc.createTextNode(p.text));
    for (const k of p.ps) if (k !== "content") wrap.style.setProperty(k, p.ps.getPropertyValue(k));
    const parent = p.el;
    const realBox = rectOfNode(parent);
    parent.setAttribute("data-rv-off", "");
    if (p.which === "::before") parent.insertBefore(wrap, parent.firstChild); else parent.appendChild(wrap);
    const wrapRect = rectOfNode(wrap);
    const picRect = img ? rectOfNode(img) : null;
    let textRect = null;
    if (p.text && !img) {
      const rg = doc.createRange(); rg.selectNodeContents(wrap);
      const rs = Array.from(rg.getClientRects()).filter((r) => r.width > 0.5 && r.height > 0.5);
      if (rs.length) { const l = Math.min(...rs.map((r) => r.left)), t = Math.min(...rs.map((r) => r.top)); textRect = [l, t, Math.max(...rs.map((r) => r.right)) - l, Math.max(...rs.map((r) => r.bottom)) - t]; }
    }
    const after = rectOfNode(parent);
    const drift = Math.max(Math.abs(after[0] - realBox[0]), Math.abs(after[1] - realBox[1]), Math.abs(after[2] - realBox[2]), Math.abs(after[3] - realBox[3]));
    wrap.remove(); parent.removeAttribute("data-rv-off");
    const exact = drift <= 0.5;
    if (!standIn.has(parent)) standIn.set(parent, {});
    standIn.get(parent)[p.which] = { kind: p.url ? "img" : p.text ? "text" : "box", rect: exact ? wrapRect : realBox, pic: img ? (exact ? picRect : realBox) : null, textRect: exact ? textRect : null, exact };
  }
  offStyle.remove();

  // ---- the frame of a form field: the element that draws the box a visitor sees around a field that draws nothing itself.
  // Found before the pass, because a parent comes before its field. Works on any site (no class names).
  const pseudoDraws = (p, w) => { const ps = C(p, w); return !!ps.content && ps.content !== "none" && ps.content !== "normal" && hasBorder(borderOf(ps)); };
  const drawsBox = (p) => { const ps = C(p); return !!visibleFill(ps) || !!gradOf(ps) || !!shadowOf(ps.boxShadow) || hasBorder(borderOf(ps)) || pseudoDraws(p, "::before") || pseudoDraws(p, "::after"); };
  const TOUCH = ["button", "img", "svg", "video", "canvas", "iframe", "select", "textarea"];
  // whether p holds something a visitor sees besides el: a field, button, picture, icon or text (text directly in p counts)
  const holdsOther = (p, el) => {
    const direct = (d) => [...d.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim() !== "");
    if (direct(p)) return true;
    for (const d of p.querySelectorAll("*")) {
      if (el.contains(d)) continue; // el itself and what is inside it
      if (d.contains(el)) { if (direct(d)) return true; continue; } // a parent of el between p and el
      const ds = C(d);
      if (ds.visibility !== "visible" || ds.display === "none") continue;
      const r = rectOf(d);
      if (!(r[2] > 0 && r[3] > 0)) continue;
      if (isField(d) || TOUCH.includes(d.localName) || direct(d)) return true;
      if (ds.backgroundImage && ds.backgroundImage.includes("url(")) return true;
    }
    return false;
  };
  // the field draws its own box when it can be seen; else the closest element up to four parents that draws one, as long
  // as no parent on the way holds something else a visitor sees
  const frameOfField = (el) => {
    if (drawsBox(el)) return null;
    let p = el.parentElement;
    for (let k = 0; k < 4 && p && p !== body && p !== html; k++, p = p.parentElement) {
      if (holdsOther(p, el)) return null;
      if (drawsBox(p)) return p;
    }
    return null;
  };
  const frameOf = new Map(), frameSet = new Set();
  for (const el of all) {
    if (!inScope(el) || hiddenDisplay(el) || !isField(el)) continue;
    const r = rectOf(el);
    if (!(r[2] > 0 && r[3] > 0) || C(el).visibility !== "visible") continue;
    const p = frameOfField(el);
    if (p) { frameOf.set(el, p); frameSet.add(p); }
  }
  // the box, fill, border and radius a field shows: those of its frame, else its own. The border comes from the element,
  // or from its ::after or ::before when the element has none.
  const decorOf = (p) => {
    const ps = C(p), w = rectOf(p);
    let border = borderOf(ps);
    if (!hasBorder(border)) { const a = borderOf(C(p, "::after")); border = hasBorder(a) ? a : borderOf(C(p, "::before")); }
    return { fill: visibleFill(ps), border, radius: radiiOf(ps, w[2], w[3]) };
  };
  // a field with no value shows its placeholder: a visitor sees its colour, not the colour of the typed text (RULE 2)
  const placeholderShown = (el) => { try { return el.matches(":placeholder-shown"); } catch (e) { return false; } };

  // ---- one pass over the elements: boxes, graphics, fields and pseudo-elements
  for (const el of all) {
    if (!inScope(el) || hiddenDisplay(el)) continue;
    const s = C(el);
    const tag = el.localName;
    const vis = s.visibility === "visible";
    const rect = rectOf(el);
    const sized = rect[2] > 0 && rect[3] > 0;
    const clipB = clipOfBox(el);
    if (vis && sized && !isField(el)) {
      const border = el.getAttribute("data-border") === "true" ? borderOf(C(el, "::after")) : borderOf(s);
      const rec = boxRec(el, { s, rect, clip: clipB, which: null, approx: false, border });
      // a frame of a field is no box of its own: the field shows it. Its paint still covers what lies under it.
      if (rec && !frameSet.has(el)) { rec.colourStyle = ids ? null : tokenBox(el); recs.push(rec); }
    }
    if (vis && sized) {
      const gs = [];
      const type = tag === "input" ? (el.type || "").toLowerCase() : "";
      if (tag === "img" || (tag === "input" && type === "image")) gs.push({ sub: "img", name: el.getAttribute("alt") || fileName(el.currentSrc || el.src || ""), natural: el.naturalWidth ? [el.naturalWidth, el.naturalHeight] : null, fit: s.objectFit, radius: radiiOf(s, rect[2], rect[3]), broken: brokenImg(el) });
      else if (tag === "svg" && rect[2] >= 2 && rect[3] >= 2) { const t = el.querySelector("title"); gs.push({ sub: "svg", name: el.getAttribute("aria-label") || (t ? t.textContent.trim() : ""), natural: null, fit: null, radius: radiiOf(s, rect[2], rect[3]) }); }
      else if (tag === "video" || tag === "canvas" || tag === "iframe") gs.push({ sub: tag, name: tag === "iframe" ? (el.getAttribute("title") || fileName(el.src || "")) : tag === "video" ? fileName(el.currentSrc || el.src || "") : "", natural: tag === "video" ? (el.videoWidth ? [el.videoWidth, el.videoHeight] : null) : tag === "canvas" ? [el.width, el.height] : null, fit: s.objectFit, radius: radiiOf(s, rect[2], rect[3]) });
      if (s.backgroundImage && s.backgroundImage.includes("url(") && !el.hasAttribute("data-framer-background-image-wrapper") && rect[2] >= 2 && rect[3] >= 2) gs.push({ sub: "background", name: fileName(urlOf(s.backgroundImage)), natural: null, fit: s.backgroundSize, radius: radiiOf(s, rect[2], rect[3]) });
      const msk = s.maskImage && s.maskImage !== "none" ? s.maskImage : s.webkitMaskImage;
      if (msk && msk.includes("url(")) gs.push({ sub: "mask", name: fileName(urlOf(msk)), natural: null, fit: null, radius: radiiOf(s, rect[2], rect[3]) });
      for (const g of gs) push(1, el, mk({ owner: el, kind: "graphic", sub: g.sub, rect, clip: clipB, nothing: el, op: el, extra: { name: g.name, natural: g.natural, fit: g.fit, radius: g.radius, broken: !!g.broken } }), { el, attr: "data-rv-graphic" });
    }
    if (vis && sized && isField(el)) {
      const lab = el.labels && el.labels.length ? el.labels[0].textContent.replace(/\s+/g, " ").trim() : "";
      const label = el.getAttribute("placeholder") || lab || el.getAttribute("aria-label") || el.getAttribute("name") || "";
      const fr = frameOf.get(el) || null;
      const d = decorOf(fr || el);
      const ph = el.value === "" && el.placeholder && placeholderShown(el) ? C(el, "::placeholder") : null;
      // the placeholder keeps the field line height: its own is "normal" in the computed style
      const st = ph ? styleOf(ph, lhOf(s, rect[3]), underlined(el, el)) : styleOf(s, lhOf(s, rect[3]), underlined(el, el));
      if (ph && st.colour) st.colour = [st.colour[0], st.colour[1], st.colour[2], r2(st.colour[3] * num(ph.opacity))];
      push(2, el, mk({ owner: el, kind: "field", rect: fr ? rectOf(fr) : rect, clip: fr ? clipOfBox(fr) : clipB, nothing: el, op: el, extra: { label, fieldType: tag === "input" ? (el.type || "text").toLowerCase() : tag, style: st, fill: d.fill, border: d.border, radius: d.radius } }), { el, attr: "data-rv-field" });
    }
    if (vis && sized && tag === "input" && ["submit", "button", "reset"].includes((el.type || "").toLowerCase()) && (el.value || "").trim()) {
      const txt = xform(el.value.trim(), s.textTransform);
      const tw = measure(txt, s);
      const cw = rect[2] - num(s.borderLeftWidth) - num(s.borderRightWidth) - num(s.paddingLeft) - num(s.paddingRight);
      const ch = rect[3] - num(s.borderTopWidth) - num(s.borderBottomWidth) - num(s.paddingTop) - num(s.paddingBottom);
      const th = lhOf(s, ch);
      const x = rect[0] + num(s.borderLeftWidth) + num(s.paddingLeft) + (cw - tw) / 2;
      const y = rect[1] + num(s.borderTopWidth) + num(s.paddingTop) + (ch - th) / 2;
      push(3, el, mk({ owner: el, kind: "text", rect: [x, y, tw, th], clip: clipB, nothing: el, op: el, approx: true, extra: { text: txt, lines: [txt], wordsWidth: r2(tw), heading: 0, style: styleOf(s, th, false), textStyle: null, colourStyle: null } }), { el, attr: "data-rv-text" });
    }
    if (!vis) continue;
    for (const which of ["::before", "::after"]) {
      const ps = C(el, which);
      if (ps.display === "none" || !ps.content || ps.content === "none" || ps.content === "normal" || ps.visibility !== "visible") continue;
      const pr = pseudoRect(el, ps, which);
      const st = standIn.get(el)?.[which] || null;
      const pop = Number.isFinite(parseFloat(ps.opacity)) ? parseFloat(ps.opacity) : 1;
      const abs = ps.position === "absolute", fx = ps.position === "fixed";
      const clipP = clipFrom(el, abs, fx, abs ? cbOf(el) : null);
      const pattr = which === "::before" ? "data-rv-before" : "data-rv-after";
      if (!(which === "::after" && el.getAttribute("data-border") === "true") && pr.rect[2] > 0 && pr.rect[3] > 0) {
        const rec = boxRec(el, { s: ps, rect: pr.rect, clip: clipP, which, approx: !pr.exact, border: borderOf(ps) });
        if (rec && !frameSet.has(el)) { rec.mult = pop; recs.push(rec); }
      }
      const str = cssString(ps.content);
      const t = str === null ? "" : str.replace(ZWG, "").trim();
      if (t) {
        const glyph = /icon|awesome/i.test(ps.fontFamily) || [...t].every((c) => PUA.test(c));
        const er = rectOf(el);
        if (glyph) {
          let r = er, est = false;
          if (el.textContent.trim() !== "") { est = true; const fs = num(ps.fontSize); r = [which === "::before" ? er[0] : er[0] + er[2] - fs, er[1] + (er[3] - fs) / 2, fs, fs]; }
          push(4, el, mk({ owner: el, mult: pop, kind: "graphic", sub: "glyph", rect: r, clip: clipP, nothing: el, op: el, approx: est, extra: { name: "", natural: null, fit: null, radius: [0, 0, 0, 0] } }), { el, attr: pattr }, which);
        } else {
          const txt = xform(t, ps.textTransform);
          const tw = measure(txt, ps);
          push(4, el, mk({ owner: el, mult: pop, kind: "text", sub: "pseudo", rect: st && st.textRect ? st.textRect : er, clip: clipP, nothing: el, op: el, approx: !(st && st.textRect), extra: { text: txt, lines: [txt], wordsWidth: r2(tw), heading: 0, style: styleOf(ps, lhOf(ps, er[3]), ps.textDecorationLine.includes("underline")), textStyle: null, colourStyle: null } }), { el, attr: pattr }, which);
        }
      }
      if (st && st.kind === "img") push(4, el, mk({ owner: el, mult: pop, kind: "graphic", sub: "background", rect: st.pic || pr.rect, clip: clipP, nothing: el, op: el, approx: !(st.pic && st.exact), extra: { name: fileName(urlOf(ps.content)), natural: null, fit: ps.objectFit, radius: [0, 0, 0, 0] } }), { el, attr: pattr }, which);
      for (const [prop, sub] of [["backgroundImage", "background"], ["maskImage", "mask"]]) {
        const css = prop === "maskImage" ? (ps.maskImage !== "none" ? ps.maskImage : ps.webkitMaskImage) : ps[prop];
        if (css && css.includes("url(")) push(4, el, mk({ owner: el, mult: pop, kind: "graphic", sub, rect: pr.rect, clip: clipP, nothing: el, op: el, approx: !pr.exact, extra: { name: fileName(urlOf(css)), natural: null, fit: prop === "backgroundImage" ? ps.backgroundSize : null, radius: radiiOf(ps, pr.rect[2], pr.rect[3]) } }), { el, attr: pattr }, which);
      }
    }
  }

  // ---- text: every text node that is not an icon, grouped by its block, with words measured by Range
  const charsOf = (units) => {
    const out = [];
    for (const u of units) {
      if (u.br) { out.push({ ch: "\n", node: null, off: 0 }); continue; }
      const d = u.t.data;
      for (let k = 0; k < d.length; k++) { const ch = d[k]; if (ZW1.test(ch)) continue; out.push({ ch, node: u.t, off: k }); }
    }
    return out;
  };
  // the width of one word's rectangles; parts that overlap (a cut text repeats them) count once
  const dedupeW = (rs) => {
    let sum = 0, cl = null, cr = null;
    for (const q of rs.slice().sort((x, y) => x.left - y.left)) {
      if (cl === null || q.left > cr + 0.5) { if (cl !== null) sum += cr - cl; cl = q.left; cr = q.right; }
      else cr = Math.max(cr, q.right);
    }
    if (cl !== null) sum += cr - cl;
    return sum;
  };
  const wordsOf = (chars) => {
    const raw = chars.map((c) => c.ch).join("");
    const out = [];
    const re = /\S+/g;
    let m;
    while ((m = re.exec(raw))) {
      const a = chars[m.index], b = chars[m.index + m[0].length - 1];
      const rg = doc.createRange();
      rg.setStart(a.node, a.off); rg.setEnd(b.node, b.off + 1);
      const rs = Array.from(rg.getClientRects()).filter((q) => q.width > 0.5 && q.height > 0.5);
      if (!rs.length) continue;
      const l = Math.min(...rs.map((q) => q.left)), t = Math.min(...rs.map((q) => q.top));
      const r = Math.max(...rs.map((q) => q.right)), b2 = Math.max(...rs.map((q) => q.bottom));
      out.push({ text: m[0], l, t, r, b: b2, h: b2 - t, cy: (t + b2) / 2, wsum: dedupeW(rs) });
    }
    return out;
  };
  const unionOf = (ws) => {
    const l = Math.min(...ws.map((w) => w.l)), t = Math.min(...ws.map((w) => w.t));
    const r = Math.max(...ws.map((w) => w.r)), b = Math.max(...ws.map((w) => w.b));
    return [l, t, r - l, b - t];
  };
  const groupLines = (words) => {
    const out = [];
    let cur = null;
    for (const w of words) {
      if (!cur || Math.abs(w.cy - cur.cy) > 0.5 * Math.min(w.h, cur.h)) { cur = { cy: w.cy, h: w.h, ws: [] }; out.push(cur); }
      cur.ws.push(w);
    }
    return out;
  };
  const addUnit = (map, block, u) => { let a = map.get(block); if (!a) { a = []; map.set(block, a); } a.push(u); };
  const blockUnits = new Map(), glyphs = [], notRenderedBlocks = new Set();
  const uw = doc.createTreeWalker(body, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (n.nodeType === 3 || n.localName === "br" ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP),
  });
  while (uw.nextNode()) {
    const n = uw.currentNode;
    const p = n.parentElement;
    if (!p || !inScope(p)) continue;
    if (n.nodeType !== 3) { const block = blockOf(p); if (block && !hiddenDisplay(p)) addUnit(blockUnits, block, { br: true }); continue; }
    if (skipEl(p) || p.closest("svg,textarea,select,option")) continue;
    if (!n.data.replace(/[\s\u200B-\u200D\uFEFF\u00AD]/g, "")) continue;
    const block = blockOf(p);
    if (!block) continue;
    if (hiddenDisplay(p)) { notRenderedBlocks.add(block); continue; }
    const cs = C(p);
    if (cs.visibility !== "visible") continue;
    const nonSp = n.data.replace(/[\s\u200B-\u200D\uFEFF\u00AD]/g, "");
    if (/icon|awesome/i.test(cs.fontFamily) || [...nonSp].every((c) => PUA.test(c))) { glyphs.push({ t: n, p, block }); continue; }
    addUnit(blockUnits, block, { t: n, p });
  }

  // icons: a text node in an icon font or made of private-use characters is a graphic
  for (const g of glyphs) {
    if (!inScope(g.block)) continue;
    const ws = wordsOf(charsOf([{ t: g.t }]));
    if (!ws.length) continue;
    const clip = intersectClip(ownClip(g.block), clipOfBox(g.block));
    push(1, g.block, mk({ owner: g.block, kind: "graphic", sub: "glyph", rect: unionOf(ws), clip, nothing: g.p, op: g.p, extra: { name: "", natural: null, fit: null, radius: [0, 0, 0, 0] } }), { el: g.block, attr: "data-rv-graphic" });
  }

  // text blocks
  // a line per character (its first rectangle), so a word broken after a hyphen is split between lines
  const charLines = (cs) => {
    const out = [];
    let cur = null;
    cs.forEach((c, i) => {
      if (!c.node || /\s/.test(c.ch) || !c.rs.length) return;
      const q = c.rs[0], cy = q.top + q.height / 2, h = q.height;
      if (!cur || Math.abs(cy - cur.cy) > 0.5 * Math.min(h, cur.h)) { cur = { cy, h, first: i, last: i }; out.push(cur); }
      else cur.last = i;
    });
    return out;
  };
  const rawOf = (cs, L) => cs.slice(L.first, L.last + 1).map((c) => c.ch).join("").replace(/\s+/g, " ").trim();
  for (const [block, units] of blockUnits) {
    if (!inScope(block)) continue;
    const chars = charsOf(units);
    const words = wordsOf(chars);
    if (!words.length) continue;
    for (const c of chars) {
      c.rs = [];
      if (!c.node) continue;
      const rg = doc.createRange(); rg.setStart(c.node, c.off); rg.setEnd(c.node, c.off + 1);
      c.rs = Array.from(rg.getClientRects()).filter((q) => q.width > 0.5 && q.height > 0.5);
    }
    const cnt = new Map();
    for (const u of units) if (!u.br) cnt.set(u.p, (cnt.get(u.p) || 0) + u.t.data.replace(/\s/g, "").length);
    let holder = null, best = -1;
    for (const [p, c] of cnt) if (c > best) { best = c; holder = p; }
    const hs = C(holder);
    const tt = hs.textTransform;
    const text = xform(words.map((w) => w.text).join(" "), tt);
    const wordsWidth = r2(words.reduce((acc, w) => acc + w.wsum, 0)); // every word once, visible or not
    const bs = C(block), br = rectOf(block);
    const innerH = br[3] - num(bs.paddingTop) - num(bs.paddingBottom) - num(bs.borderTopWidth) - num(bs.borderBottomWidth);
    const chain = [];
    for (let x = holder; x && x !== body; x = x.parentElement) { chain.push(x); if (x.getAttribute("data-framer-component-type") === "RichTextContainer") break; }
    const preset = chain.map((x) => x.getAttribute("data-styles-preset") || "").find((v) => v) || null;
    const hd = holder.closest("h1,h2,h3,h4,h5,h6");
    // a text the page cuts off with "..." (ellipsis) or by a line clamp: only what a visitor sees
    const cands = [...new Set(chain.concat([block]))];
    const clampEl = cands.find((x) => { const v = C(x).webkitLineClamp; return !!v && v !== "none"; }) || null;
    const ellEl = cands.find((x) => C(x).textOverflow === "ellipsis" && x.scrollWidth > x.clientWidth + 0.5) || null;
    let cut = false, visChars = chars, clip = null;
    if (clampEl) {
      const n = parseInt(C(clampEl).webkitLineClamp, 10) || 1;
      const ls = charLines(chars);
      if (ls.length > n) {
        cut = true; clip = padRect(clampEl);
        // the browser drops characters from the end of the last kept line until the text and the "…" fit the content box
        const L = ls[n - 1];
        const cs = C(clampEl);
        const room = clampEl.clientWidth - num(cs.paddingLeft) - num(cs.paddingRight);
        const ellW = measure("…", hs);
        const spanOf = (from, to) => {
          let l = Infinity, r = -Infinity;
          for (let i = from; i <= to; i++) { const q = chars[i].rs[0]; if (q) { l = Math.min(l, q.left); r = Math.max(r, q.right); } }
          return r > l ? r - l : 0;
        };
        let end = L.last;
        const trimSpaces = () => { while (end > L.first && /\s/.test(chars[end].ch)) end--; };
        trimSpaces();
        while (end > L.first && spanOf(L.first, end) + ellW > room + 0.5) { end--; trimSpaces(); }
        visChars = chars.slice(0, end + 1);
      }
    }
    if (!cut && ellEl) {
      // a character is seen when its Range has a rectangle in the visible part: two rectangles, not one
      let k = 0;
      while (k < chars.length && chars[k].node && chars[k].rs.length >= 2) k++;
      const total = chars.filter((c) => c.node && !/\s/.test(c.ch)).length;
      const kept = chars.slice(0, k);
      const keptN = kept.filter((c) => c.node && !/\s/.test(c.ch)).length;
      if (keptN > 0 && keptN < total) { cut = true; visChars = kept; clip = padRect(ellEl); }
    }
    const outLines = charLines(visChars);
    const lineStrs = outLines.map((L) => xform(rawOf(visChars, L), tt));
    if (cut && lineStrs.length) lineStrs[lineStrs.length - 1] += "...";
    const vw = wordsOf(visChars);
    const vu = unionOf(vw.length ? vw : words);
    const rect = cut ? [clip.l, vu[1], clip.r - clip.l, vu[3]] : unionOf(words);
    const lh = hs.lineHeight === "normal" ? innerH / Math.max(1, outLines.length) : num(hs.lineHeight);
    const extra = {
      text, lines: lineStrs, wordsWidth, heading: hd ? Number(hd.localName[1]) : 0,
      style: styleOf(hs, lh, underlined(holder, block)), textStyle: ids ? null : preset, colourStyle: ids ? null : tokenText(chain),
    };
    if (cut) extra.cut = true;
    // a link on some of the words: an address that holds characters of this text but not the holder (hrefOf: a real address)
    const linkChars = new Map();
    for (const c of chars) {
      if (!c.node || !c.node.parentElement) continue;
      const a = c.node.parentElement.closest("a[href]");
      if (!a || a.contains(holder) || !hrefOf(a)) continue;
      if (!linkChars.has(a)) linkChars.set(a, []);
      linkChars.get(a).push(c);
    }
    const links = [];
    for (const [a, cs] of linkChars) {
      const lw = xform(cs.map((c) => c.ch).join(""), tt).replace(/\s+/g, " ").trim();
      if (lw) links.push({ words: lw, href: hrefOf(a) });
    }
    if (links.length) extra.links = links;
    push(3, block, mk({
      owner: block, kind: "text", rect, clip: intersectClip(ownClip(block), clipOfBox(block)), nothing: holder, op: holder, href: hrefOf(holder), extra,
    }), { el: block, attr: "data-rv-text" });
  }

  // ---- boxes: merge painted boxes with the same rectangle that belong to one element or to its ancestor
  const near = (a, b) => Math.abs(a[0] - b[0]) <= 1 && Math.abs(a[1] - b[1]) <= 1 && Math.abs(a[0] + a[2] - b[0] - b[2]) <= 1 && Math.abs(a[1] + a[3] - b[1] - b[3]) <= 1;
  const kept = [];
  for (const r of recs) {
    const a = kept.find((k) => near(k.rect, r.rect) && (k.el === r.el || k.el.contains(r.el) || r.el.contains(k.el)));
    if (!a) { kept.push(r); continue; }
    const inner = a.el === r.el ? ((a.which && !r.which) ? a : r) : (a.el.contains(r.el) ? r : a);
    const outer = inner === a ? r : a;
    a.fill = inner.fill || outer.fill;
    a.gradient = inner.gradient || outer.gradient;
    a.border = hasBorder(inner.border) ? inner.border : outer.border;
    a.shadow = inner.shadow || outer.shadow;
    a.radius = a.radius.map((v, i) => Math.max(v, r.radius[i]));
    a.line = a.line || r.line;
    a.colourStyle = inner.colourStyle || outer.colourStyle;
    a.blur = Math.max(a.blur || 0, r.blur || 0);
    a.mult = (inner.fill || inner.gradient ? inner.mult : outer.mult) ?? 1;
    a.members = a.members.concat(r.members);
  }
  for (const k of kept) {
    const marks = k.members.map((m) => ({ el: m.el, attr: m.which ? (m.which === "::before" ? "data-rv-before" : "data-rv-after") : "data-rv-box" }));
    // a box that paints nothing but a border on ONE side is the line that border makes: the box is the strip of the border.
    // Its radius keeps the element corners at that side, so a bent end is not lost.
    const sides = ["top", "right", "bottom", "left"].filter((sd) => k.border[sd].w > 0);
    const paints = (k.fill && k.fill[3] > 0) || !!k.gradient || !!k.shadow || k.blur > 0;
    let rect = k.rect, radius = k.radius, line = k.line;
    if (sides.length === 1 && !paints) {
      const sd = sides[0], bw = k.border[sd].w, [x, y, W, H] = k.rect;
      if (sd === "top") { rect = [x, y, W, bw]; radius = [k.radius[0], k.radius[1], 0, 0]; }
      if (sd === "bottom") { rect = [x, y + H - bw, W, bw]; radius = [0, 0, k.radius[2], k.radius[3]]; }
      if (sd === "left") { rect = [x, y, bw, H]; radius = [k.radius[0], 0, 0, k.radius[3]]; }
      if (sd === "right") { rect = [x + W - bw, y, bw, H]; radius = [0, k.radius[1], k.radius[2], 0]; }
      line = true;
    }
    const item = mk({
      owner: k.el, mult: k.mult, kind: "box", sub: k.which ? "pseudo" : null, rect, clip: k.clip, nothing: k.el, op: k.el, approx: k.approx,
      extra: { fill: k.fill, gradient: k.gradient, border: k.border, radius, shadow: k.shadow, line, colourStyle: k.colourStyle, ...(k.blur ? { blur: k.blur } : {}) },
    });
    entries.push({ o: order.get(k.el), rank: k.rank, seq: k.seq, owner: k.el, which: k.which, item, marks, members: k.members });
  }

  // ---- number the items in document order, then mark them
  entries.sort((x, y) => (x.o - y.o) || (x.rank - y.rank) || (x.seq - y.seq));
  // 7. a thing that lies under opaque boxes that are painted after it is not seen: shown 0. Of a text or a picture at
  // most 5 % may be left. A box must be covered completely, because a narrow edge of it is seen as a frame.
  // Only a box that surely paints its whole rectangle covers: in doubt a thing is visible, and the close-up looks at it.
  // The order in which a browser paints one stacking context: the backgrounds of normal blocks, then floats, then texts,
  // pictures, flex items and inline blocks, then positioned elements, and a z-index before or after all of these.
  const zOf = (el) => (C(el).zIndex === "auto" ? 0 : num(C(el).zIndex));
  const inFlex = (el) => /flex|grid/.test(el.parentElement ? C(el.parentElement).display : "");
  const makesContext = memo((el) => {
    const s = C(el);
    if (s.position === "fixed" || s.position === "sticky") return true;
    if (s.zIndex !== "auto" && (s.position !== "static" || inFlex(el))) return true;
    return num(s.opacity) < 1 || s.isolation === "isolate" || (!!s.mixBlendMode && s.mixBlendMode !== "normal")
      || ["transform", "filter", "backdropFilter", "perspective", "clipPath", "maskImage"].some((k) => s[k] && s[k] !== "none")
      || /transform|opacity|filter/.test(s.willChange || "") || /paint|layout|strict|content/.test(s.contain || "");
  });
  // where an element that is painted as one piece stands inside its context, or null for a normal block
  const pieceOf = (el) => {
    const s = C(el), at = order.get(el) ?? 0;
    if (makesContext(el)) return [zOf(el), 3, at];
    if (s.position !== "static") return [0, 3, at];
    if (s.float !== "none" && !inFlex(el)) return [0, 1, at];
    return inFlex(el) || /^inline-/.test(s.display) ? [0, 2, at] : null;
  };
  // the pieces from the outside in: the contexts, then the nearest positioned element, then the pieces inside that one.
  // inner is false for a pseudo-element that is a piece of its own: only the contexts around it count
  const walk = (el, inner) => {
    const path = [];
    let positioned = false;
    for (let p = el; p; p = p.parentElement) {
      const piece = pieceOf(p);
      if (!piece) continue;
      if (makesContext(p)) { path.unshift(piece); inner = false; } else if (inner && !positioned) { path.unshift(piece); positioned = piece[1] === 3; }
    }
    return path;
  };
  const piecesOf = memo((el) => walk(el, true));
  const contextsOf = memo((el) => walk(el, false));
  const lastInside = (el) => { let n = el; while (n.lastElementChild && order.has(n.lastElementChild)) n = n.lastElementChild; return order.get(n) ?? 0; };
  const paintPath = (e) => {
    const at = order.get(e.owner) ?? 0;
    if (e.which) {
      // ::before stands before the children of its element, ::after behind all of them
      const s = C(e.owner, e.which), z = s.zIndex !== "auto" && (s.position !== "static" || /flex|grid/.test(C(e.owner).display));
      const own = z || s.position !== "static"; // painted as a piece of its own
      return [...(own ? contextsOf : piecesOf)(e.owner), [z ? num(s.zIndex) : 0, own ? 3 : 2, e.which === "::before" ? at + 0.1 : lastInside(e.owner) + 0.9]];
    }
    const path = piecesOf(e.owner);
    if (e.item.kind === "box") return pieceOf(e.owner) ? path : [...path, [0, 0, at]];
    return e.item.kind === "graphic" && pieceOf(e.owner) ? path : [...path, [0, 2, at]];
  };
  const paintedAfter = (f, e) => {
    if (f.owner === e.owner && f.which === e.which) return false; // its own background
    const a = paintPath(f), b = paintPath(e);
    for (let i = 0; i < Math.min(a.length, b.length); i++) for (let k = 0; k < 3; k++) if (a[i][k] !== b[i][k]) return a[i][k] > b[i][k];
    return a.length > b.length;
  };
  // the page area a thing takes, cut by its clip and by the page edge
  const areaOf = (e) => {
    const [x, y, w, h] = e.item.box, c = clips.get(e.item);
    return { l: Math.max(x, SX, c ? c.l + SX : -Infinity), r: Math.min(x + w, SX + VW, c ? c.r + SX : Infinity), t: Math.max(y, 0, c ? c.t + SY : -Infinity), b: Math.min(y + h, c ? c.b + SY : Infinity) };
  };
  // false for a box that is turned, skewed, cut by a shape, blended with what is behind it or painted only in a part
  const paintsWhole = (s) => {
    const m = new DOMMatrixReadOnly(!s.transform || s.transform === "none" ? "" : s.transform);
    const straight = m.is2D && (Math.abs(m.b) + Math.abs(m.c) < 0.001 || Math.abs(m.a) + Math.abs(m.d) < 0.001) && (!s.rotate || s.rotate === "none");
    return straight && ["clipPath", "maskImage", "webkitMaskImage"].every((k) => !s[k] || s[k] === "none")
      && (!s.mixBlendMode || s.mixBlendMode === "normal") && !/opacity|blur/.test(s.filter || "") && (!s.backgroundClip || s.backgroundClip === "border-box");
  };
  const allWhole = memo((el) => paintsWhole(C(el)) && (!el.parentElement || allWhole(el.parentElement)));
  // rounds: the boxes with round corners that shape a thing, its own box and every box that cuts it
  const shapeOf = (e, grow) => {
    const { l, r, t, b } = areaOf(e), [x, y, w, h] = e.item.fullBox || e.item.box;
    const own = { box: [x - grow, y - grow, w + 2 * grow, h + 2 * grow], radius: (e.item.radius || []).map((v) => (v ? Math.max(0, v + grow) : 0)) };
    const cut = (clips.get(e.item)?.boxes || []).map((q) => ({ box: [q.l + SX, q.t + SY, q.r - q.l, q.b - q.t], radius: q.radius || [] }));
    return { l: l - grow, r: r + grow, t: t - grow, b: b + grow, rounds: [own, ...cut].filter((s) => s.radius.some((v) => v > 0)) };
  };
  const covers = [];
  for (const { owner, which, s, rect, clip, fill, radius } of coats) {
    const mult = which ? num(s.opacity) : 1, fixed = fixedOf(owner);
    if (fill[3] * opacityOf(owner) * mult < 0.98 || !(shownOf(rect, clip, owner, owner, fixed, mult) > 0)) continue;
    if (!allWhole(owner) || (which && !paintsWhole(s))) continue;
    const item = { kind: "box", box: pageBox(rect), fixed, radius };
    clips.set(item, clip);
    covers.push({ e: { owner, which, item }, a: shapeOf({ item }, 0), fill });
  }
  const insideRounds = ({ rounds }, x, y) => rounds.every(({ box: [x0, y0, w, h], radius }) => {
    const left = x - x0 < w / 2, top = y - y0 < h / 2;
    const q = Math.min(radius[top ? (left ? 0 : 1) : (left ? 3 : 2)], w / 2, h / 2);
    const dx = q - (left ? x - x0 : x0 + w - x), dy = q - (top ? y - y0 : y0 + h - y);
    return dx <= 0 || dy <= 0 || dx * dx + dy * dy <= q * q;
  });
  // the share of a thing that no cover hides. round: round corners count too (four steps per corner)
  const leftOver = (a, over, round) => {
    const cuts = (from, to, lo, hi, k) => {
      const at = [from, to, ...over.flatMap((c) => [c[lo], c[hi]])];
      if (round) for (const { box, radius } of [a, ...over].flatMap((s) => s.rounds)) {
        const q = Math.min(Math.max(...radius), box[k + 2] / 2);
        for (let n = 1; q > 0 && n <= 4; n++) at.push(box[k] + (q * n) / 4, box[k] + box[k + 2] - (q * n) / 4);
      }
      return [...new Set(at.filter((v) => v >= from && v <= to))].sort((x, y) => x - y);
    };
    const xs = cuts(a.l, a.r, "l", "r", 0), ys = cuts(a.t, a.b, "t", "b", 1);
    let all = 0, free = 0;
    for (let i = 1; i < xs.length; i++) for (let j = 1; j < ys.length; j++) {
      const x = (xs[i - 1] + xs[i]) / 2, y = (ys[j - 1] + ys[j]) / 2, size = (xs[i] - xs[i - 1]) * (ys[j] - ys[j - 1]);
      if (round && !insideRounds(a, x, y)) continue;
      all += size;
      if (!over.some((c) => x > c.l && x < c.r && y > c.t && y < c.b && (!round || insideRounds(c, x, y)))) free += size;
    }
    return all ? free / all : 1;
  };
  // the entry (= item index) of a cover that is an item; null for a cover that is no item
  const itemOfCover = (c) => { const i = entries.findIndex((e) => e.members && e.members.some((m) => m.el === c.e.owner && (m.which || null) === (c.e.which || null))); return i < 0 ? null : i; };
  for (const e of entries) {
    const isBox = e.item.kind === "box", most = isBox ? 0 : 0.05;
    // a box half a pixel smaller on every side, because of rounding; a shadow is seen around its box
    const a = shapeOf(e, isBox ? (e.item.shadow ? 8 : -0.5) : 0);
    if (a.r <= a.l || a.b <= a.t) continue;
    // a fixed thing and a thing that scrolls move past each other, so neither hides the other for good;
    // a cover in the colour of the box itself changes nothing for a visitor
    const overC = covers.filter((f) => !(isBox && e.item.fill && sameColour(f.fill, e.item.fill)) && f.a.l < a.r && f.a.r > a.l && f.a.t < a.b && f.a.b > a.t && f.e.item.fixed === e.item.fixed && paintedAfter(f.e, e));
    const over = overC.map((f) => f.a);
    // covered: the share of the visible text or picture that opaque things painted on top hide (two decimals, from 5 %)
    if (!isBox && over.length) {
      const hid = 1 - leftOver(a, over, true);
      if (hid >= 0.05) {
        e.item.covered = Math.round(hid * 100) / 100;
        // coveredBy: the cover with the largest joint area with the thing; null when that cover is no item
        const joint = (f) => Math.max(0, Math.min(a.r, f.a.r) - Math.max(a.l, f.a.l)) * Math.max(0, Math.min(a.b, f.a.b) - Math.max(a.t, f.a.t));
        const best = overC.reduce((m, f) => (joint(f) > joint(m) ? f : m));
        e.item.coveredBy = itemOfCover(best);
      }
    }
    if (!(e.item.shown > 0)) continue;
    if (over.length && leftOver(a, over, false) <= most && leftOver(a, over, true) <= most) e.item.shown = 0;
  }
  const items = entries.map((e, i) => ({ i, ...e.item }));
  if (mark) {
    entries.forEach((e, i) => { for (const m of (e.marks || [])) m.el.setAttribute(m.attr, String(i)); });
    for (const el of sameEls) el.setAttribute("data-rv-same", "");
  }

  // ---- page
  const isFramer = !!doc.querySelector('[data-framer-name], [class*="framer-v-"]');
  const fontsSeen = new Map();
  doc.fonts.forEach((f) => {
    const fam = stripQ(f.family);
    fontsSeen.set([fam, String(f.weight), f.style].join("|"), { family: fam, weight: String(f.weight), style: f.style, status: f.status });
  });
  const fonts = [...fontsSeen.values()].sort((a, b) => (a.family + a.weight + a.style).localeCompare(b.family + b.weight + b.style));
  const broken = new Set();
  body.querySelectorAll("img").forEach((i) => {
    if (inScope(i) && !hiddenDisplay(i) && rectOf(i)[2] > 0 && brokenImg(i)) broken.add(i.currentSrc || i.getAttribute("src") || i.getAttribute("data-src") || i.getAttribute("alt") || "picture without an address");
  });
  let publishedAt = null;
  const cw = doc.createTreeWalker(doc, NodeFilter.SHOW_COMMENT);
  while (cw.nextNode()) {
    const m = /Published\s+(.+?UTC)/.exec(cw.currentNode.data);
    if (m) { const d = new Date(m[1]); if (!isNaN(d)) { publishedAt = d.toISOString(); break; } }
  }
  const codeParts = new Set();
  if (!ids && isFramer) {
    for (const e of all) {
      if (!inScope(e)) continue;
      const cls = [...e.classList].find((c) => c.endsWith("-container"));
      if (!cls) continue;
      const within = Array.from(e.children).some((c) => isVar(c) || Array.from(c.children).some(isVar));
      if (!within) codeParts.add(e.getAttribute("data-framer-name") || cls);
    }
  }
  // Sorted, so that two runs give the same list. Rows of fonts that no text used are not measured, so they are not here.
  const letters = [...letterRows.values()].filter((r) => r !== null)
    .sort((a, b) => (a.family + "|" + a.weight + "|" + a.italic).localeCompare(b.family + "|" + b.weight + "|" + b.italic));
  const page = {
    url: location.href, title: doc.title, width: VW, height: html.scrollHeight, scrollWidth: html.scrollWidth,
    publishedAt, isFramer, fonts, letters,
    brokenPictures: [...broken].sort(), codeParts: [...codeParts].sort(), notRendered: notRenderedBlocks.size,
  };
  return { page, layers: layerRows, items };
}
