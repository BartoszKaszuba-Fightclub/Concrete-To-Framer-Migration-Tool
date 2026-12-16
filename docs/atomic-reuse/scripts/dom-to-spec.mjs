// DOM capture -> Framer layer spec, one tree for all widths (R5), layout values per width.
// The structure (which wrappers stay) is decided at the 1440 base; sizes, gaps, padding, direction and
// visibility are measured at 1440, 810 and 390 (and 1920 for the Wide variant) and stored as per-width
// overrides in r[w]. Where layout.json (layout-capture.mjs) has the node, its captured display, flex,
// alignment and sizing decide (plan R5); box geometry stays the fallback for nodes without layout data.
import { rgba, isClear, key, hasOwnText, textOf, deepText, px, BASE, WIDE } from "./capture-lib.mjs"

const INLINE = new Set(["a", "b", "strong", "em", "i", "span", "small", "br", "u", "sup", "sub", "label", "time", "abbr"])
const SKIP = new Set(["source", "script", "style", "noscript", "template", "meta", "link", "input[type=hidden]"])
const R = v => Math.round(v)
const near = (a, b, t = 2) => Math.abs(a - b) <= t

export function makeConverter(caps, tokens, plan) {
  const B = BASE
  // variant widths: Desktop (base), Tablet, Phone, and Wide when the 1920 capture is loaded
  const W = [B, 810, 390, ...(caps[WIDE] ? [WIDE] : [])]
  const N = caps[B].N, C = caps[B].C
  // Height diagnosis cause 4: a node with opacity 0 that sits in the flow with a size (the footer divider row
  // n-000468 at 810 and 390) still takes its space, so it stays visible here and gets opacity 0 in layout().
  // capture-lib's visibleFn is shared and stays as it is; only this converter reads opacity 0 this way.
  const ghostAt = w => id => { const n = caps[w].N[id]; const r = n?.render || {}; return r.opacity === "0" && r.display !== "none" && r.visibility !== "hidden" && !["absolute", "fixed"].includes(r.position) && (n.box?.width > 0 || n.box?.height > 0) }
  // same rule as capture-lib visibleFn (display none, visibility hidden, opacity 0 hide the subtree), except a ghost
  const inFlowVis = w => {
    const N0 = caps[w].N, ghost = ghostAt(w), memo = {}
    const vis = id => {
      if (id in memo) return memo[id]
      const n = N0[id]
      if (!n) return (memo[id] = true)
      const r = n.render || {}
      if (r.display === "none" || r.visibility === "hidden" || (r.opacity === "0" && !ghost(id))) return (memo[id] = false)
      return (memo[id] = n.parentId ? vis(n.parentId) : true)
    }
    return vis
  }
  const visAt = Object.fromEntries(W.map(w => [w, inFlowVis(w)]))
  const ghosts = Object.fromEntries(W.map(w => [w, ghostAt(w)]))
  const box = (w, id) => { const b = caps[w].N[id]?.box; return b && visAt[w](id) ? { x: b.x, y: b.y, w: b.width, h: b.height } : null }
  const roleOf = Object.fromEntries(tokens.colors.map(c => [c.value, c]))
  const colorRef = (str, prefer) => {
    if (!str || isClear(str)) return null
    const k = key(rgba(str))
    const r = tokens.colors.find(c => c.value === k && c.folder === prefer) || roleOf[k]
    return r ? `@${r.name}` : k
  }
  const btnSig = {}, cardSig = {}
  for (const b of plan.blocks) for (const id of b.nodeIds) { if (b.kind === "button") btnSig[id] = b; if (b.kind === "card") cardSig[id] = b }
  const anyVis = id => W.some(w => visAt[w](id) && (caps[w].N[id]?.box?.width > 0 || caps[w].N[id]?.box?.height > 0))
  const visual = id => {
    const k = C[id] || {}
    return !isClear(k.backgroundColor) || (k.backgroundImage && k.backgroundImage !== "none") ||
      ["Top", "Right", "Bottom", "Left"].some(s => parseFloat(k[`border${s}Width`]) > 0 && k[`border${s}Style`] !== "none") ||
      (k.boxShadow && k.boxShadow !== "none")
  }
  // A frame clips when it hides overflow at any width, or is a carousel root (its slides run past its box at tablet or phone).
  const CAROUSEL = /^(swiper|splide|slick-list|owl-stage-outer|glide__track|carousel-inner)$/
  const clips = id => W.some(w => { const k = caps[w].C[id] || {}; return k.overflowX === "hidden" || k.overflowY === "hidden" }) || (N[id]?.classes || []).some(c => CAROUSEL.test(c))
  const posOf = (w, id) => caps[w].N[id]?.render?.position
  const roots = new Set()
  const absolute = id => ["absolute", "fixed"].includes(N[id]?.render?.position) && !roots.has(id)
  const isContainer = id => (N[id]?.classes || []).some(c => /^container(-fluid)?$/.test(c))
  // Height diagnosis cause 5: a paragraph without own strings whose children are only text-carrying formatting
  // elements (p n-000323 = b + strong) is one text layer; textOf is empty for it, deepText is not.
  // Links and spans stay out of this case: a li > a or a btn-link > span + icon keeps its frame and href.
  const FORMAT = new Set(["b", "strong", "em", "i", "u", "small", "sup", "sub", "br", "abbr", "time", "label"])
  const formatOnly = n => !hasOwnText(n) && (n.children || []).every(c => FORMAT.has(N[c]?.tag) && (N[c].tag === "br" || deepText(N, c).trim()))
  const isTextEl = id => {
    const n = N[id]
    const kids = n.children || []
    if (!textOf(N, id).trim() && !(kids.length && formatOnly(n) && deepText(N, id).trim())) return false
    if (!hasOwnText(n) && !kids.length) return false
    return kids.every(c => INLINE.has(N[c]?.tag) && N[c]?.tag !== "svg" && !visual(c))
  }
  const textFor = id => (textOf(N, id).trim() ? textOf(N, id) : deepText(N, id)).replace(/\s+/g, " ").trim()
  const fa = cls => cls.find(c => /^fa-(?!solid|sharp|brands|regular|light)/.test(c))?.replace("fa-", "")
  const CHEVRON = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>'
  const vectorFor = id => N[id]?.markup || null

  // ---------- layout capture (layout-capture.mjs) ----------
  // LA(w, id): captured display, flex, alignment and sizing of a node at width w, or null (fallback: geometry)
  const LA = (w, id) => (id && caps[w].L?.[id]) || null
  const isFlex = l => !!l && /flex/.test(l.display)
  // flex keywords -> Framer stack distribution (main axis) and alignment (cross axis)
  const JUST = { "flex-start": "start", start: "start", left: "start", "flex-end": "end", end: "end", right: "end", center: "center", "space-between": "space-between", "space-around": "space-around", "space-evenly": "space-evenly" }
  const ALIGN = { "flex-start": "start", start: "start", "self-start": "start", center: "center", "flex-end": "end", end: "end", "self-end": "end" }
  // R5, Section layer tree: Bootstrap column padding is the gutter. It becomes the gap of the Content stack, not padding.
  const isCol = id => (N[id]?.classes || []).some(c => /^col(-|$)/.test(c))
  const gutter = (w, id) => { if (!isCol(id) || visual(id)) return 0; const k = caps[w].C[id] || {}; const l = parseFloat(k.paddingLeft) || 0, r = parseFloat(k.paddingRight) || 0; return Math.abs(l - r) <= 0.5 ? l : 0 }

  // ---------- 1. structure at the base width ----------
  let seq = 0
  function struct(id, ctx = {}) {
    const n = N[id]
    if (!n || SKIP.has(n.tag) || !anyVis(id)) return null
    const name = (n.classes || []).find(c => !/^(col|row|d-|m[tbxy]?-|p[tbxy]?-|g[xy]?-|justify|align|mb|mt|entered|loaded|lazy|swiper-slide-)/.test(c)) || n.tag
    const base = { d: id, n: name.slice(0, 40) }
    if (!ctx.inCard && cardSig[id]?.decision === "new" && !ctx.root) return { ...base, t: "C", comp: cardSig[id].component, sig: cardSig[id].id }
    if (n.tag === "a" && (n.classes || []).includes("btn") && btnSig[id]?.decision === "copy-adjust") {
      return { ...base, t: "B", n: "Button", tx: deepText(N, id).trim(), href: n.href || "", variant: btnSig[id].variant }
    }
    if (n.tag === "img") return { ...base, t: "I", src: (n.media || [])[0]?.url || null, alt: (n.media || [])[0]?.alt || "" }
    if (n.tag === "svg") return vectorFor(id) ? { ...base, t: "S", svg: vectorFor(id) } : null
    if (n.tag === "i") { const v = vectorFor(id) || (fa(n.classes || []) === "chevron-right" ? CHEVRON : null); return v ? { ...base, t: "S", n: fa(n.classes || []) || "icon", svg: v } : null }
    if (n.tag === "iframe") return { ...base, t: "F", n: "Embed placeholder", leaf: true, c: [] }
    if (["input", "textarea", "select"].includes(n.tag)) return { ...base, t: "F", n: `Field ${n.tag}`, leaf: true, c: [] }
    if (n.tag === "hr") return { ...base, t: "F", n: "Divider", leaf: true, c: [] }
    if (isTextEl(id)) return { ...base, t: "T", n: n.tag, tx: textFor(id), tag: n.tag, href: n.tag === "a" ? n.href : null }
    let kids = (n.children || []).map(c => struct(c, { ...ctx, root: false })).filter(Boolean)
    if (hasOwnText(n)) {
      const str = (n.content || []).filter(x => typeof x === "string").join(" ").replace(/\s+/g, " ").trim()
      const firstStr = (n.content || []).findIndex(x => typeof x === "string" && x.trim()), firstEl = (n.content || []).findIndex(x => typeof x !== "string")
      const tnode = { d: id, n: "Text", t: "T", tx: str, tag: "p", synthetic: true, after: firstEl >= 0 && firstEl < firstStr }
      kids = tnode.after ? [...kids, tnode] : [tnode, ...kids]
    }
    const keep = ctx.root || visual(id) || clips(id) || absolute(id) || isContainer(id) || n.tag === "section" || n.tag === "footer" || n.tag === "nav" || (n.tag === "a" && n.href)
    // a wrapper with one child is removed (R5: also a Bootstrap column with one child); the child keeps the
    // wrapper's sizing, because the wrapper is what sat in the parent (a col-lg-6 share, a Fill block)
    if (!keep && kids.length === 1 && !absolute(kids[0].d)) { kids[0].outer = [...(kids[0].outer || []), id]; return kids[0] }
    if (!keep && kids.length === 0) return null
    return { ...base, t: "F", c: kids, container: isContainer(id) || undefined, href: n.tag === "a" ? n.href : undefined }
  }

  // ---------- 2. layout per width ----------
  // Box of a spec node at width w: own box for kept frames with visuals, union of flow children for plain wrappers.
  // a wrapper with its own CSS padding is not transparent: its padding is part of the layout
  // (the gutter of a Bootstrap column does not count: R5 turns it into the gap)
  const padded = id => id && W.some(w => { const k = caps[w].C[id] || {}, g = gutter(w, id); return parseFloat(k.paddingTop) > 0.5 || parseFloat(k.paddingBottom) > 0.5 || (parseFloat(k.paddingLeft) || 0) - g > 0.5 || (parseFloat(k.paddingRight) || 0) - g > 0.5 })
  const plain = s => s.t === "F" && !visual(s.d) && !absolute(s.d) && !clips(s.d) && !s.container && !s.isRoot && !s.compRoot && !padded(s.d)
  function lbox(w, s) {
    if (s.t === "X") return null
    if (s.synthetic) {
      const own = box(w, s.d); if (!own) return null
      const els = (N[s.d].children || []).map(c => box(w, c)).filter(b => b && b.w > 0)
      if (!els.length) return own
      const u = union(els)
      return s.after ? { x: u.x + u.w + 4, y: own.y, w: Math.max(1, own.x + own.w - u.x - u.w - 4), h: own.h } : { x: own.x, y: own.y, w: Math.max(1, u.x - own.x - 4), h: own.h }
    }
    if (s.t === "L") { const bs = s.c.map(c => lbox(w, c)).filter(Boolean); return union(bs) }
    if (plain(s) && s.c?.length) { const bs = s.c.filter(c => !isAbs(c)).map(c => lbox(w, c)).filter(Boolean); if (bs.length) return union(bs) }
    // a kept Bootstrap column (vertical padding, background) is measured without its gutter (R5)
    let o = box(w, s.d), g = s.container ? 0 : gutter(w, s.d)
    // cause 3: a card instance is measured without its trailing margin, so the margin shows as the gap to the next card
    if (o && s.t === "C") { const t = trailing(w, s.d); if (t > 0.5) o = { ...o, h: o.h - t } }
    return o && g ? { ...o, x: o.x + g, w: o.w - 2 * g } : o
  }
  const isAbs = s => s.d && absolute(s.d)
  // Height diagnosis cause 3: space below the last child of a transparent card root that its CSS padding and border
  // do not explain is the child's margin-bottom (card n-000187 in root n-000186: 40 px at 1440, 64 px at 810 and 390).
  // Between repeated cards that margin is the parent stack's gap; the last live card has none.
  function trailing(w, id) {
    if (!id || visual(id)) return 0
    const o = box(w, id), k = caps[w].C[id] || {}
    const kb = (caps[w].N[id]?.children || []).filter(c => !absolute(c)).map(c => box(w, c)).filter(b => b && b.h > 0)
    if (!o || !kb.length) return 0
    const bottom = Math.max(...kb.map(b => b.y + b.h))
    return Math.max(0, o.y + o.h - bottom - (parseFloat(k.paddingBottom) || 0) - (parseFloat(k.borderBottomWidth) || 0))
  }
  const union = bs => { if (!bs.length) return null; const x = Math.min(...bs.map(b => b.x)), y = Math.min(...bs.map(b => b.y)); return { x, y, w: Math.max(...bs.map(b => b.x + b.w)) - x, h: Math.max(...bs.map(b => b.y + b.h)) - y } }
  const dirOf = bs => {
    if (bs.length < 2) return "vertical"
    let h = 0, v = 0
    for (let i = 1; i < bs.length; i++) { const a = bs[i - 1], b = bs[i]; if (b.y >= a.y + a.h - 3) v++; else if (b.x >= a.x + a.w - 3) h++; else return "overlap" }
    return v && h ? "wrap" : h ? "horizontal" : "vertical"
  }
  const lines = bs => { const out = []; let cur = []; for (let i = 0; i < bs.length; i++) { if (i && bs[i].y >= bs[i - 1].y + bs[i - 1].h - 3 && bs[i].x < bs[i - 1].x + bs[i - 1].w) { out.push(cur); cur = [] } cur.push(i) } out.push(cur); return out }
  const mode = arr => { const m = {}; for (const v of arr) m[v] = (m[v] || 0) + 1; return Number(Object.entries(m).sort((a, b) => b[1] - a[1] || a[0] - b[0])[0]?.[0] ?? 0) }

  // Restructure wraps at the base width into line frames (or a grid when every line is uniform).
  function normalise(s) {
    if (!s || !s.c) return s
    s.c = s.c.map(normalise)
    const vb = new Map(s.c.map(c => [c, lbox(B, c)]))
    const flow0 = s.c.filter(c => !isAbs(c) && vb.get(c))
    const sorted = [...flow0].sort((a, b) => { const A = vb.get(a), B = vb.get(b); const rowOverlap = A.y < B.y + B.h - 3 && B.y < A.y + A.h - 3; return rowOverlap ? A.x - B.x : A.y - B.y })
    if (sorted.some((c, i) => c !== flow0[i])) { s.reordered = true; s.c = [...sorted, ...s.c.filter(c => !flow0.includes(c))] }
    const flow = s.c.filter(c => !isAbs(c))
    const bs = flow.map(c => lbox(B, c))
    if (bs.some(b => !b) || flow.length < 2) return s
    const d = dirOf(bs)
    if (d === "wrap") {
      const ls = lines(bs)
      const k = ls[0].length, ws = bs.map(b => R(b.w))
      if (ls.every((l, i) => l.length === k || (i === ls.length - 1 && l.length <= k)) && ws.every(x => near(x, ws[0], 3))) { s.grid = k; return s }
      const abs = s.c.filter(isAbs)
      s.c = [...ls.map((l, i) => l.length === 1 ? flow[l[0]] : { t: "L", n: `Line ${i + 1}`, c: l.map(j => flow[j]) }), ...abs]
    }
    return s
  }

  // R5 child sizing from the layout capture: fill -> Fill ("100%" in a vertical stack, "1fr" in a horizontal one),
  // pct:N (a Bootstrap column share) -> a fraction of the Content stack, fit -> Fit, fixed -> px.
  // The sizing of the removed wrappers (s.outer) counts, since the outermost wrapper was the parent's child.
  // Sizing of a node with its removed wrappers (inner to outer): all Fill gives Fill, else the outermost non-Fill
  // entry (a row > col-lg-10 > row chain is the column's share).
  const effL = (w, s) => {
    const chain = [s.d, ...(s.outer || [])].map(id => LA(w, id)).filter(Boolean)
    if (!chain.length) return null
    return [...chain].reverse().find(l => l.wSize && l.wSize !== "fill") || chain[chain.length - 1]
  }
  function sizeRule(w, s, parent, b) {
    // R5 "a Fit parent never gets a Fill child" holds for images too (header logo n-000021 rendered 0 px wide):
    // an image in a Fit parent keeps its captured width
    if (s.t === "I" && parent.fitW && !parent.grid) return R(b.w) + "px"
    const l = effL(w, s)
    if (!l?.wSize || parent.grid || s.t === "I" || s.t === "S" || s.t === "L" || s.leaf) return null
    const horiz = parent.dir === "horizontal", sz = l.wSize
    if (parent.fitW) return s.t === "T" && sz === "fit" ? "auto" : R(b.w) + "px" // a Fit parent never gets a Fill child (R5)
    // Fill only where the Framer parent's inner box agrees (a source row shifted by its negative margin does not)
    if (sz === "fill") return horiz ? parent.fr?.get(s) || "1fr" : parent.inner && b.w >= parent.inner.w - 2 ? "100%" : null
    if (sz.startsWith("pct:")) return horiz && parent.fr?.get(s) ? parent.fr.get(s) : R(b.w) + "px"
    if (sz === "fixed" || sz === "fixed-full") return s.t === "C" || s.t === "B" ? null : R(b.w) + "px"
    if (sz === "fit") {
      if (s.t === "C") return null
      // Fit text wraps in CSS at the parent's width; a Framer "auto" text never wraps, so only one-line text is Fit
      const lh = parseFloat(caps[w].C[s.d]?.lineHeight) || 0
      if (s.t === "T" && lh && b.h > lh * 1.5) return parent.inner && b.w >= parent.inner.w - 2 ? (horiz ? "1fr" : "100%") : R(b.w) + "px"
      return "auto"
    }
    return null
  }

  // Compute Framer props of node s at width w, given its parent's inner box and direction.
  function layout(w, s, parent) {
    const p = {}
    const b = s.t === "L" ? lbox(w, s) : lbox(w, s)
    if (!b || (s.d && !visAt[w](s.d))) { p.visible = false; return { p, b: null } }
    p.visible = true
    // cause 4: an opacity-0 node in the flow (or a removed wrapper of it) keeps its space and stays transparent
    if (s.d && [s.d, ...(s.outer || [])].some(id => ghosts[w](id))) p.opacity = 0
    const k = caps[w].C[s.d] || {}
    // sizing relative to the parent
    if (isAbs(s) && parent?.box) {
      const pb = parent.box, l = R(b.x - pb.x), t = R(b.y - pb.y), r = R(pb.x + pb.w - b.x - b.w), bt = R(pb.y + pb.h - b.y - b.h)
      p.position = "absolute"; p.top = t + "px"
      if (near(l, 0) && near(r, 0)) { p.left = "0px"; p.right = "0px"; p.width = null } else if (near(r, 0) && !near(l, 0)) { p.right = "0px"; p.left = null; p.width = R(b.w) + "px" } else { p.left = l + "px"; p.right = null; p.width = R(b.w) + "px" }
      if (near(t, 0) && near(bt, 0)) { p.bottom = "0px"; p.height = null } else { p.bottom = null; p.height = R(b.h) + "px" }
    } else if (parent) {
      const inner = parent.inner, dir = parent.dir
      const fillW = inner && b.w >= inner.w - 2
      const textLike = s.t === "T" || s.t === "B"
      const inlineish = /inline|flex-item/.test(caps[w].N[s.d]?.render?.display || "") || s.t === "B"
      if (parent.grid) { p.width = "1fr"; }
      else if (dir === "horizontal") p.width = parent.equal ? "1fr" : textLike && !fillW ? "auto" : (s.t === "F" || s.t === "L") && inlineish ? "auto" : R(b.w) + "px"
      else p.width = fillW ? "100%" : textLike && inlineish ? "auto" : s.t === "T" ? R(b.w) + "px" : (s.t === "F" || s.t === "L") && inlineish ? "auto" : R(b.w) + "px"
      if (s.t === "T") { if (p.width.endsWith("px") && fillW) p.width = "100%" }
      const ls = sizeRule(w, s, parent, b)
      if (ls) p.width = ls
      if (s.t === "I" || s.t === "S" || s.leaf) p.height = R(b.h) + "px"
    }
    if (s.t === "C") return { p, b }
    // a text element with vertical CSS padding (a nav link: 24px line, 2px top and bottom) keeps its box height
    if (s.t === "T" && !s.synthetic && k && (parseFloat(k.paddingTop) || 0) + (parseFloat(k.paddingBottom) || 0) >= 2) p.height = R(b.h) + "px"
    if (s.t === "T" || s.t === "B") return { p, b }
    if (s.t === "I") { if (parent?.dir === "horizontal" && !parent.equal && !parent.grid) p.width = R(b.w) + "px"; return { p, b } }
    if (s.t === "S") { p.width = R(b.w) + "px"; p.height = R(b.h) + "px"; const col = colorRef(k.color, "Text"); if (col) p.textColor = col; return { p, b } }
    // frame
    if (s.d) {
      const bg = colorRef(k.backgroundColor, "Surface"); if (bg) p.fill = bg
      if (k.backgroundImage && k.backgroundImage !== "none") { const m = k.backgroundImage.match(/url\("?([^")]+)"?\)/); if (m) p.fillImage = m[1]; else if (/gradient/.test(k.backgroundImage)) p.fill = k.backgroundImage }
      const bw = parseFloat(k.borderTopWidth) || 0
      if (bw && k.borderTopStyle !== "none") { p.border = `${bw}px solid ${colorRef(k.borderTopColor, "Border")}` }
      else if (parseFloat(k.borderBottomWidth) > 0 && k.borderBottomStyle !== "none") { p.borderBottom = `${parseFloat(k.borderBottomWidth)}px`; p.borderColor = colorRef(k.borderBottomColor, "Border"); p.borderStyle = "solid" }
      const rad = parseFloat(k.borderTopLeftRadius || k.borderRadius || 0); if (rad) p.radius = R(rad) + "px"
      if (s.n === "Divider") { p.fill = colorRef(k.borderTopColor, "Border"); p.height = "1px" }
    }
    const kids = (s.c || []).filter(c => !isAbs(c) && (!c.d || visAt[w](c.d)) && lbox(w, c))
    const bs = kids.map(c => lbox(w, c))
    const own = s.isRoot ? box(w, s.d) : b
    const ub = union(bs)
    p.layout = "stack"
    let dir = s.grid ? "grid" : dirOf(bs)
    if (s.t === "L" && dir === "vertical" && w === B) dir = "horizontal"
    if (dir === "overlap" || dir === "wrap") dir = "vertical"
    // R5: the captured flex container decides distribution and alignment when its main axis is the stack's
    const lo = s.t === "L" ? null : LA(w, s.d)
    const flexMain = isFlex(lo) && ((dir === "vertical" && /column/.test(lo.flexDirection)) || (dir === "horizontal" && /row/.test(lo.flexDirection)))
    const flexCross = isFlex(lo) && ((dir === "vertical" && /row/.test(lo.flexDirection)) || (dir === "horizontal" && /column/.test(lo.flexDirection)))
    // padding = children union inset (container keeps horizontal padding only, the section root gets the vertical)
    let pad = ub ? [ub.y - own.y, own.x + own.w - (ub.x + ub.w), own.y + own.h - (ub.y + ub.h), ub.x - own.x].map(v => Math.max(0, R(v))) : [0, 0, 0, 0]
    // plain wrappers drop horizontal insets (gutters); their vertical inset is space that inner margins
    // add (a footer column 52 px taller than its list), so it stays
    if (s.t === "L") pad = [0, 0, 0, 0]
    else if (plain(s)) pad = [pad[0] > 2 ? pad[0] : 0, 0, pad[2] > 2 ? pad[2] : 0, 0]
    const hasContainer = kids.some(c => c.container)
    if (hasContainer) { pad[1] = 0; pad[3] = 0 }
    // cause 3: the card component root drops the bottom padding that came from its child's margin (the parent stack gap carries it)
    if (s.compRoot) pad[2] = Math.max(0, pad[2] - R(trailing(w, s.d)))
    if (s.container) {
      p.width = "100%"; p.maxWidth = R(own.w) + "px"
      const cp = [parseFloat(k.paddingLeft) || 0, parseFloat(k.paddingRight) || 0]
      // the root's container gives its vertical space to the section root; any other container keeps it
      pad = [s.isCK ? 0 : pad[0], R(cp[1]), s.isCK ? 0 : pad[2], R(cp[0])]
      // R5 Container: max-width = captured width where the CSS max-width caps it; removed where the container is full width
      const lc = LA(w, s.d)
      if (lc && lc.capped !== undefined ? !lc.capped : near(own.w, w, 20)) delete p.maxWidth
    }
    if (s.isRoot && s.containerKid) { const cb = lbox(w, s.containerKid); const inner = cb && union((s.containerKid.c || []).filter(c => !isAbs(c)).map(c => lbox(w, c)).filter(Boolean)); if (inner) pad = [Math.max(0, R(inner.y - own.y)), 0, Math.max(0, R(own.y + own.h - inner.y - inner.h)), 0] }
    // bottom-aligned content (flex-end): a large top inset while the bottom inset is the CSS padding.
    // Keep the measured height and the CSS top padding, and push the content to the end.
    let bottomAligned = false, mainAligned = null
    if (dir === "vertical" && ub && !s.isRoot && !s.container && lo) {
      // captured: a column flex with justify-content center or end, taller than its content (stretched by its row).
      // Keep the measured height and the CSS padding, and place the content by the captured justify-content.
      const cpt = parseFloat(k.paddingTop) || 0, cpb = parseFloat(k.paddingBottom) || 0, j = JUST[lo.justifyContent]
      if (flexMain && (j === "center" || j === "end") && own.h - ub.h - cpt - cpb > 3) { pad[0] = R(cpt); pad[2] = R(cpb); mainAligned = j }
    } else if (dir === "vertical" && ub && !s.isRoot && !s.container && !plain(s)) {
      // fallback without layout data
      const cpt = parseFloat(k.paddingTop) || 0, cpb = parseFloat(k.paddingBottom) || 0
      if (pad[0] > cpt + 24 && Math.abs(pad[2] - cpb) <= 3 && pad[0] > 2 * pad[2]) { pad[0] = R(cpt); bottomAligned = true }
    }
    if (pad.some(Boolean)) p.padding = pad.map(v => v + "px").join(" ")
    const innerBox = { x: own.x + pad[3], y: own.y + pad[0], w: own.w - pad[1] - pad[3], h: own.h - pad[0] - pad[2] }
    // height: fit when the children explain it
    if (p.height === undefined && !s.isRoot) { const needH = ub ? (s.container || plain(s) || s.t === "L" ? ub.h : ub.y + ub.h - own.y + pad[2]) : 0; p.height = !ub || Math.abs(needH - b.h) > 3 && !(plain(s) || s.t === "L") ? R(b.h) + "px" : "auto" }
    if (s.isRoot || s.container) p.height = "auto"
    if (bottomAligned || mainAligned) p.height = R(b.h) + "px"
    let gaps = [], equal = false, fr = null
    if (dir === "grid") {
      p.layout = "grid"; const ls = lines(bs); p.gridColumnCount = ls[0].length
      const cg = ls[0].length > 1 ? R(bs[1].x - bs[0].x - bs[0].w) : 0, rg = ls.length > 1 ? R(bs[ls[0].length].y - bs[0].y - bs[0].h) : cg
      p.gap = `${rg}px ${cg}px`; p.gridRowHeightType = "fit"
    } else {
      p.stackDirection = dir
      for (let i = 1; i < bs.length; i++) gaps.push(dir === "vertical" ? R(bs[i].y - bs[i - 1].y - bs[i - 1].h) : R(bs[i].x - bs[i - 1].x - bs[i - 1].w))
      let g = Math.max(0, gaps.length ? Math.min(...gaps) : 0)
      if (gaps.some(x => x > g + 2 && x < 2 * g)) g = gaps.every(x => near(x, mode(gaps), 2) || x < mode(gaps)) ? g : 0
      if (gaps.some(x => x > g + 2 && x < 2 * g)) g = 0
      p.gap = g + "px"
      if (dir === "horizontal") {
        const ws = bs.map(x => R(x.w)); equal = bs.length > 1 && ws.every(x => near(x, ws[0], 2)) && near(ws.reduce((a, c) => a + c, 0) + g * (bs.length - 1), innerBox.w, 3) && !(parent?.box && own.w > parent.box.w + 3)
        const tops = bs.map(x => R(x.y - innerBox.y)), mids = bs.map(x => R(x.y + x.h / 2 - innerBox.y - innerBox.h / 2)), bots = bs.map(x => R(innerBox.y + innerBox.h - x.y - x.h))
        p.stackAlignment = tops.every(v => near(v, tops[0])) ? "start" : mids.every(v => near(v, 0, 3)) ? "center" : bots.every(v => near(v, bots[0])) ? "end" : "center"
        if (ub && bs.length >= 2 && near(ub.x, innerBox.x, 3) && !equal && ((near(ub.x + ub.w, innerBox.x + innerBox.w, 3) && (gaps.some(x => !near(x, g, 2)) || g > 40)) || g > 120)) { p.stackDistribution = "space-between"; delete p.gap }
        else if (ub && !near(ub.x, innerBox.x, 3)) p.stackDistribution = near(ub.x + ub.w / 2, innerBox.x + innerBox.w / 2, 3) ? "center" : "end"
        else p.stackDistribution = "start"
        // captured justify-content and align-items decide when explicit; "normal" and "flex-start" leave the
        // geometry result, because auto margins (a nav pushed right) also move children without a justify value
        const j = flexMain && JUST[lo.justifyContent], a = (flexMain && ALIGN[lo.alignItems]) || (flexCross && JUST[lo.justifyContent])
        if (j && j !== "start" && !(j.startsWith("space-") && bs.length < 2)) { p.stackDistribution = j; if (j.startsWith("space-")) delete p.gap; else if (p.gap === undefined) p.gap = g + "px" }
        if (a && a !== "start" && !a.startsWith("space-")) p.stackAlignment = a
        // R5 Content: Bootstrap column shares become fractions of the row (col-lg-4 x3 -> 1fr each, 4/8 -> 1fr 2fr)
        const sh = kids.map(c => { const l = effL(w, c); return l?.wSize?.startsWith("pct:") ? parseFloat(l.wSize.slice(4)) : null })
        if (sh.length > 1 && sh.every(x => x != null) && near(sh.reduce((x, y) => x + y, 0), 100, 1.5)) { const m = Math.min(...sh); fr = new Map(kids.map((c, i) => [c, `${+(sh[i] / m).toFixed(3)}fr`])) }
      } else {
        const lefts = bs.map(x => R(x.x - innerBox.x)), rights = bs.map(x => R(innerBox.x + innerBox.w - x.x - x.w))
        p.stackAlignment = hasContainer ? "center" : lefts.every(v => v <= 2) ? "start" : lefts.every((v, i) => near(v, rights[i], 3)) ? "center" : rights.every(v => v <= 2) ? "end" : "start"
        p.stackDistribution = mainAligned || (bottomAligned ? "end" : "start")
        // captured cross-axis alignment (align-items of a column flex, justify-content of a row flex shown vertically)
        const a = (flexMain && ALIGN[lo.alignItems]) || (flexCross && JUST[lo.justifyContent])
        if (a && !hasContainer && !a.startsWith("space-")) p.stackAlignment = a
        // a block parent: children centred by auto margins (captured "centered") centre the stack
        else if (lo && !isFlex(lo) && !hasContainer && kids.length && kids.every(c => { const l = effL(w, c); return l && (l.centered || l.wSize === "fill") }) && kids.some(c => effL(w, c).centered)) p.stackAlignment = "center"
      }
    }
    if ((s.d && clips(s.d)) || s.isRoot) p.overflow = "clip"
    return { p, b, inner: innerBox, dir, equal, gaps, kids, grid: dir === "grid", fr }
  }

  // ---------- 3. assemble spec with per-width overrides and spacers ----------
  function compile(s, parents = {}) {
    const res = {}
    for (const w of W) res[w] = layout(w, s, parents[w])
    const out = { ...s, p: clean(res[B].p) }
    delete out.c; delete out.containerKid; delete out.isRoot; delete out.compRoot; delete out.isCK
    const r = {}
    for (const w of W.slice(1)) { const d = diff(res[B].p, res[w].p); if (Object.keys(d).length) r[w] = d }
    if (Object.keys(r).length) out.r = r
    if (s.c) {
      const ctx = Object.fromEntries(W.map(w => [w, res[w].b ? { box: res[w].b, inner: res[w].inner, dir: res[w].dir, equal: res[w].equal, grid: res[w].grid, fr: res[w].fr, fitW: res[w].p.width === "auto" } : null]))
      const kids = []
      const flow = s.c.filter(c => !isAbs(c))
      for (let i = 0; i < s.c.length; i++) {
        const c = s.c[i]
        // spacer before flow child i when its gap differs from the stack gap at some width
        const fi = flow.indexOf(c)
        if (fi > 0) {
          const sp = { t: "X", n: "Spacer", p: {}, r: {} }
          let need = false
          for (const w of W) {
            const R0 = res[w]; if (!R0.b || R0.grid || R0.p.stackDistribution === "space-between") { if (w === B) sp.p = { visible: false }; else sp.r[w] = { visible: false }; continue }
            const vk = R0.kids || []
            // cause 4: the gap is measured from the nearest previous sibling that is visible at this width
            // (vk keeps the spec order), so a sibling hidden at this width does not drop the space before c
            const bb = vk.indexOf(c)
            const g = parseFloat(R0.p.gap) || 0
            let extra = 0
            if (bb > 0 && flow.indexOf(vk[bb - 1]) < fi) extra = R0.gaps[bb - 1] - g
            const vals = extra > 1 ? { visible: true, [R0.dir === "vertical" ? "height" : "width"]: R(extra - g) + "px", [R0.dir === "vertical" ? "width" : "height"]: "1px" } : { visible: false }
            if (extra > 1) need = true
            if (w === B) sp.p = vals; else { const d = diff(sp.p, vals); if (Object.keys(d).length) sp.r[w] = d }
          }
          // spacer replaces one gap: height = extra - gap, because the spacer adds a second gap
          if (need) {
            for (const w of W) { const v = w === B ? sp.p : sp.r[w]; const R0 = res[w]; const g = parseFloat(R0.p.gap) || 0; const key = R0.dir === "vertical" ? "height" : "width"; if (v && v[key] && parseFloat(v[key]) < 0) { v[key] = "0px" } }
            if (!Object.keys(sp.r).length) delete sp.r
            kids.push(sp)
          }
        }
        kids.push(compile(c, ctx))
      }
      out.c = kids
    }
    // cause 5: a b + strong paragraph has no style of its own in the token map; it takes its first run's style
    const runStyle = id => N[id]?.children?.length && formatOnly(N[id]) ? tokens.textByNode[N[id].children[0]] : null
    if (s.t === "T") { out.ts = tokens.textByNode[s.d] || (!s.synthetic && runStyle(s.d)) || null; const k = C[s.d]; const tc = colorRef(k?.color, "Text"); const st = tokens.textStyles.find(x => x.name === out.ts); if (tc && (!st || `@${st.colorStyle?.split("/")[1]}` !== tc)) out.p.textColor = tc }
    if (s.t === "B") out.ts = tokens.textByNode[caps[B].N[s.d]?.children?.[0]] || null
    return out
  }
  const clean = p => { const o = { ...p }; if (o.visible === true) delete o.visible; return o }
  function diff(a, b) {
    if (b.visible === false) return a.visible === false ? {} : { visible: false }
    const d = {}
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
      const va = a[k] ?? defaults[k], vb = b[k] ?? defaults[k]
      if (JSON.stringify(va) !== JSON.stringify(vb)) d[k] = b[k] === undefined ? (k === "maxWidth" ? null : defaults[k] ?? null) : b[k]
    }
    return d
  }
  const defaults = { visible: true, opacity: 1, padding: "0px 0px 0px 0px", stackDistribution: "start" }

  // ---------- 4. designer-readable layer names (author directive 2026-12-10) ----------
  // Every layer gets a name a designer can read in the Layers panel, at most 40 characters: text by role and its
  // first words ("Heading – Voorraadactie"), images by alt text or file name, frames by role (Section, Container,
  // Content, Card grid, Button row, Row, Column, List, Slide …). The capture id stays out of the name; it stays in
  // the spec (d), and nameLayers lists [name, capture id] in spec order for layer-names.json (pairing scripts).
  const MAX = 40, DASH = " – "
  const cut = str => str.length <= MAX ? str : str.slice(0, MAX - 1).replace(/\s+\S*$/, "") + "…"
  const titled = (role, text) => { const t = String(text || "").replace(/\s+/g, " ").trim(); return cut(t ? role + DASH + t : role) }
  const STYLE_ROLE = { Headings: "Heading", Lead: "Lead", Body: "Body", Labels: "Label", Buttons: "Label" }
  const textRole = s => {
    if (s.tag === "a" && s.href) return "Link"
    const cat = tokens.textStyles.find(x => x.name === s.ts)?.category
    return STYLE_ROLE[cat] || (/^h[1-6]$/.test(s.tag) ? "Heading" : "Body")
  }
  const fileName = src => { try { return decodeURIComponent(new URL(src, "https://x").pathname.split("/").pop()).replace(/\.[a-z0-9]+$/i, "").replace(/[-_]+/g, " ") } catch { return "" } }
  const firstText = s => s.tx || (s.c || []).map(firstText).find(Boolean) || ""
  const TAG_ROLE = { nav: "Navigation", ul: "List", ol: "List", li: "List item", form: "Form", header: "Header", footer: "Footer", section: "Section", figure: "Figure", blockquote: "Quote" }
  const CLASS_ROLE = [[/^(swiper|splide|slick-list|owl-stage-outer|glide__track|carousel-inner)$/, "Carousel"], [/^swiper-wrapper$/, "Slides"], [/^(swiper-slide|splide__slide|carousel-item)$/, "Slide"], [/^swiper-pagination$/, "Pagination"], [/^swiper-button-(prev|next)$/, "Arrow"]]
  function frameRole(s, parent, root) {
    if (root) return root === "card" ? "Card" : TAG_ROLE[N[s.d]?.tag] === "Header" || TAG_ROLE[N[s.d]?.tag] === "Footer" ? TAG_ROLE[N[s.d]?.tag] : "Section"
    if (s.container) return "Container"
    if (s.t === "L") return "Row"
    if (["Divider", "Embed placeholder"].includes(s.n) || /^Field /.test(s.n)) return s.n
    const cls = N[s.d]?.classes || []
    for (const [re, role] of CLASS_ROLE) if (cls.some(c => re.test(c))) return role
    if (s.href) return titled("Link", firstText(s))
    const kids = (s.c || []).filter(c => c.t !== "X")
    if (kids.length >= 2 && kids.every(c => c.t === "C")) return "Card grid"
    if (kids.length >= 1 && kids.every(c => c.t === "B")) return kids.length > 1 ? "Button row" : "Button wrapper"
    const tag = N[s.d]?.tag
    if (TAG_ROLE[tag]) return TAG_ROLE[tag]
    if (parent?.container) return "Content"
    if (parent?.p?.stackDirection === "horizontal" && (parent.c || []).filter(c => c.t !== "X").length >= 2) return "Column"
    if (s.p?.stackDirection === "horizontal" && kids.length >= 2) return "Row"
    if (s.p?.fillImage) return "Background image"
    if (kids.length === 1 && kids[0].t === "I") return "Image wrapper"
    if (kids.length === 1 && kids[0].t === "S") return "Icon wrapper"
    if (kids.length >= 2 && kids.every(c => c.t === "T" || c.t === "B")) return "Text group"
    return kids.length === 1 && kids[0].t === "T" ? titled("Text box", kids[0].tx) : "Group"
  }
  // root: "section" or "card" for the top layer, false below it
  function nameLayers(s, parent = null, out = [], root = false) {
    if (s.t === "T") s.n = titled(textRole(s), s.tx)
    else if (s.t === "I") s.n = titled("Image", s.alt || fileName(s.src))
    else if (s.t === "S") s.n = titled("Icon", s.n?.length > 2 && !["svg", "icon"].includes(s.n) ? s.n.replace(/^(fa|bi|icon)-/, "").replace(/-/g, " ") : "")
    else if (s.t === "B") s.n = titled("Button", s.tx)
    else if (s.t === "C") s.n = cut(s.comp || "Card")
    else if (s.t === "X") s.n = "Spacer"
    else s.n = cut(frameRole(s, parent, root))
    if (s.d && s.t !== "X") out.push([s.n, s.d])
    for (const c of s.c || []) nameLayers(c, s, out, false)
    return out
  }

  function build(rootId) {
    // a zero-height shell (a header around a fixed bar) is replaced by its first child with a size
    while (box(B, rootId) && box(B, rootId).h < 2 && N[rootId].children?.length) rootId = N[rootId].children.find(c => box(B, c)?.h > 1) || N[rootId].children[0]
    roots.add(rootId)
    let s = struct(rootId, { root: true })
    s.isRoot = true
    const flowKids = x => (x.c || []).filter(c => !isAbs(c))
    const findC = x => x.container ? x : flowKids(x).length === 1 ? findC(flowKids(x)[0]) : null
    s.containerKid = findC(s)
    if (s.containerKid) s.containerKid.isCK = true
    s = normalise(s)
    const spec = compile(s)
    // the root is as wide as its variant's canvas; on the page the instance is Fill (R5 Section: width Fill)
    spec.p.width = B + "px"
    spec.r ||= {}
    for (const w of W.slice(1)) spec.r[w] = { ...(spec.r[w] || {}), width: w + "px" }
    spec.names = nameLayers(spec, null, [], "section")
    return spec
  }
  function buildComponent(rootId) {
    let s = struct(rootId, { root: true, inCard: true })
    s.compRoot = true
    s = normalise(s)
    const spec = compile(s)
    for (const w of W) { const b = box(w, rootId); if (!b) continue; const v = { width: R(b.w) + "px", height: "auto" }; if (w === B) Object.assign(spec.p, v); else spec.r = { ...(spec.r || {}), [w]: { ...(spec.r?.[w] || {}), ...v } } }
    spec.names = nameLayers(spec, null, [], "card")
    return spec
  }
  return { build, buildComponent, struct, box }
}

export function stats(spec) {
  const s = { nodes: 0, frames: 0, texts: 0, images: 0, svgs: 0, buttons: 0, instances: 0, spacers: 0, lines: 0, overrides: 0 }
  const walk = n => { s.nodes++; s[{ F: "frames", T: "texts", I: "images", S: "svgs", B: "buttons", C: "instances", X: "spacers", L: "lines" }[n.t]]++; for (const w in n.r || {}) s.overrides += Object.keys(n.r[w]).length; (n.c || []).forEach(walk) }
  walk(spec)
  return s
}

export function outline(spec, d = 0, out = []) {
  out.push("  ".repeat(d) + `${spec.t} ${spec.n}${spec.tx ? ` "${spec.tx.slice(0, 24)}"` : ""}${spec.ts ? ` [${spec.ts}]` : ""} ${JSON.stringify(spec.p)}${spec.r ? " r=" + JSON.stringify(spec.r) : ""}`)
  for (const c of spec.c || []) outline(c, d + 1, out)
  return out
}
