#!/usr/bin/env node
// Framer layout plan from measured geometry.
//
// CSS spacing (margins, collapse, negative margins, box-sizing, gap with
// justify-content) does not map one to one onto Framer stacks. Measured border
// boxes do. This script reads one digest and writes, per container node, the
// Framer stack that reproduces the measured child positions: direction,
// padding, gap, spacers, alignment, distribution, and width/height modes.
//
// Usage: node scripts/digest/layout-plan.mjs <digest.json> [--out plan.json] [--fixed kinds.json]
//
// --fixed is for a narrower width (responsive-patch.mjs), whose digest already has the frames of the
// desktop plan. A Framer replica cannot add, drop or move layers, so nothing is folded then, and each
// node named in the file keeps the kind the desktop plan gave it (a component name, or null: a frame).

import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";

const args = process.argv.slice(2);
const file = args[0];
if (!file) {
  console.error("usage: layout-plan.mjs <digest.json> [--out plan.json]");
  process.exit(2);
}
const outIdx = args.indexOf("--out");
const outFile = outIdx >= 0 ? args[outIdx + 1] : null;
const fixedIdx = args.indexOf("--fixed");
const fixed = fixedIdx >= 0 ? JSON.parse(readFileSync(args[fixedIdx + 1], "utf8")) : null;

const d = JSON.parse(readFileSync(file, "utf8"));
const nodes = d.nodes;
// Nested button digests keep role "control" on their own root. Inside a parent
// digest that same node is often role "node", so the parent plan reads index.json.
const nestedButtonRoots = new Set();
const indexFile = join(dirname(file), "index.json");
if (existsSync(indexFile)) {
  const index = JSON.parse(readFileSync(indexFile, "utf8"));
  const ownRoots = new Set((d.component && d.component.rootIds) || []);
  for (const entry of index.digests || []) {
    if (entry.type !== "button") continue;
    for (const id of entry.rootIds || []) {
      if (!ownRoots.has(id)) nestedButtonRoots.add(id);
    }
  }
}
const EPS = 1; // px tolerance for "equal"
// The fill rule for one-line text only runs below the desktop width, so the 1440 plan stays as built.
const narrowCapture = ((d.capture && d.capture.viewport && d.capture.viewport.width) || 1440) < 1440;

const r2 = (v) => (Math.abs(v) < 0.5 ? 0 : Math.round(v * 100) / 100);
const px = (v) => `${r2(v)}px`;
const num = (f) => (f && (f.status === "value" || f.status === "zero") ? parseFloat(f.value) || 0 : 0);
const sp = (n) => (n.styles && n.styles.spacing && n.styles.spacing.value) || {};
const bw = (n, side) => {
  const v = n.styles && n.styles.border && n.styles.border.value;
  return v ? num(v[`border${side}Width`]) : 0;
};
// An inline element (a, span) reports the box of its line, which can be
// smaller than a block child inside it (a 40px icon in a 23px link). Its
// layout box is the union of its own box and its children's.
const box = (n, depth = 0) => {
  const g = n.geometry || {};
  let b = { x: g.x, y: g.y, w: g.width, h: g.height };
  if (depth < 4 && n.layout && n.layout.display === "inline" && (n.children || []).length) {
    for (const cid of n.children) {
      const c = nodes[cid];
      if (!c || !c.geometry || !Number.isFinite(c.geometry.x) || ["absolute", "fixed"].includes(c.layout && c.layout.position)) continue;
      const cb = box(c, depth + 1);
      const x0 = Math.min(b.x, cb.x), y0 = Math.min(b.y, cb.y);
      const x1 = Math.max(b.x + b.w, cb.x + cb.w), y1 = Math.max(b.y + b.h, cb.y + cb.h);
      b = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
    }
  }
  return b;
};
const hasBox = (n) => n.geometry && n.geometry.status === "value" && Number.isFinite(n.geometry.x);

const childIds = (n) => n.children || [];
const isInline = (n) => n.layout && n.layout.display === "inline";
const isOutOfFlow = (n) => ["absolute", "fixed"].includes(n.layout && n.layout.position);
const runNodeIds = (n) => new Set(((n.text && n.text.runs) || []).map((r) => r.nodeId));

// A text leaf owns glyphs: it has runs, and every child is an inline node
// that only carries part of those runs (strong, span, inline a).
function isTextLeaf(n) {
  const runs = (n.text && n.text.runs) || [];
  if (!runs.length) return false;
  const ids = runNodeIds(n);
  return childIds(n).every((cid) => {
    const c = nodes[cid];
    return c && isInline(c) && (ids.has(cid) || childIds(c).every((g) => ids.has(g)));
  });
}

// A button or a card is one component. The plan stops at its root so the
// worker places an instance instead of rebuilding the children as loose layers.
// Digest nodes store no classes, so the stop uses role, tag, and repeated cards.
function componentKind(n) {
  if (fixed && n.id in fixed) return fixed[n.id];
  const roots = (d.component && d.component.rootIds) || [];
  if (roots.includes(n.id)) return null;
  const classes = n.classes || [];
  if (nestedButtonRoots.has(n.id) || n.role === "control" || n.tag === "button") return "button";
  if (n.tag === "a" && classes.some((cl) => cl === "btn" || cl.startsWith("btn-"))) return "button";
  if (classes.includes("card") || isRepeatedCard(n)) return "card";
  return null;
}

function descendantTags(id, out = []) {
  const n = nodes[id];
  if (!n) return out;
  out.push(n.tag);
  for (const cid of childIds(n)) descendantTags(cid, out);
  return out;
}

function descendantIds(id, out = []) {
  const n = nodes[id];
  if (!n) return out;
  out.push(id);
  for (const cid of childIds(n)) descendantIds(cid, out);
  return out;
}

const assetNodeIds = new Set((d.assets || []).map((asset) => asset.nodeId).filter(Boolean));

function hasTitle(n) {
  return descendantTags(n.id).some((tag) => /^h[1-6]$/.test(tag) || tag === "p");
}

function hasPicture(n) {
  return descendantIds(n.id).some((id) => {
    const node = nodes[id];
    if (!node) return false;
    if (node.tag === "img" || node.tag === "svg") return true;
    if ((node.assetIds || []).length) return true;
    return assetNodeIds.has(id);
  });
}

function hasControl(n) {
  return descendantIds(n.id).some((id) => {
    const node = nodes[id];
    return node && (node.tag === "button" || node.role === "control");
  });
}

function isPictureCard(n) {
  return hasBox(n) && box(n).w < 1200 && hasTitle(n) && hasPicture(n);
}

function isControlTile(n) {
  return hasBox(n) && box(n).w < 1200 && hasTitle(n) && hasControl(n);
}

function containsInnerTiles(n) {
  const counts = {};
  for (const id of descendantIds(n.id)) {
    if (id === n.id) continue;
    const child = nodes[id];
    if (!child || !child.parentId) continue;
    if (!(isPictureCard(child) || isControlTile(child))) continue;
    counts[child.parentId] = (counts[child.parentId] || 0) + 1;
  }
  return Object.values(counts).some((count) => count >= 2);
}

function isCardTile(n) {
  return (isPictureCard(n) || isControlTile(n)) && !containsInnerTiles(n);
}

function isRepeatedCard(n) {
  if (!isCardTile(n)) return false;
  const parent = n.parentId && nodes[n.parentId];
  if (!parent) return false;
  const sibs = childIds(parent).map((id) => nodes[id]).filter((s) => s && hasBox(s) && !isInvisible(s));
  if (sibs.length < 2) return false;
  if (isPictureCard(n) && sibs.filter((s) => isPictureCard(s) && !containsInnerTiles(s)).length >= 2) return true;
  return isControlTile(n) && sibs.some((s) => isPictureCard(s) && !containsInnerTiles(s));
}

function textExact(n) {
  const exact = n && n.text && n.text.exact;
  if (typeof exact === "string") return exact.trim();
  if (exact && typeof exact.value === "string") return exact.value.trim();
  return "";
}

function instanceLabel(id) {
  const headings = [];
  const texts = [];
  const collect = (cur, depth) => {
    if (depth > 6) return;
    const n = nodes[cur];
    if (!n) return;
    const value = textExact(n);
    if (value) {
      if (/^h[1-6]$/.test(n.tag)) headings.push(value);
      else texts.push(value);
    }
    for (const t of n.content || []) if (typeof t === "string" && t.trim()) texts.push(t.trim());
    for (const cid of childIds(n)) collect(cid, depth + 1);
  };
  collect(id, 0);
  const label = (headings[0] || texts[0] || "").replace(/\s+/g, " ");
  return label.slice(0, 80);
}

function isMixedText(n) {
  const runs = (n.text && n.text.runs) || [];
  if (!runs.length || isTextLeaf(n)) return false;
  const ids = runNodeIds(n);
  const own = ids.has(n.id) || childIds(n).some((cid) => ids.has(cid) && nodes[cid] && isInline(nodes[cid]));
  return own;
}

// The digest stores the fill flat: styles.fill.backgroundColor and styles.fill.backgroundImage, each { status, value }.
const nodeGradient = (n) => {
  const bi = n.styles && n.styles.fill && n.styles.fill.backgroundImage;
  return bi && bi.status === "value" && /-gradient\(/.test(String(bi.value)) ? String(bi.value).trim() : null;
};
const nodeUnder = (n) => {
  const c = n.styles && n.styles.fill && n.styles.fill.backgroundColor;
  return c && c.status === "value" ? c.value : null;
};
const hasFill = (n) => {
  if (nodeGradient(n)) return true;
  const f = n.styles && n.styles.fill && n.styles.fill.value && n.styles.fill.value.backgroundColor;
  const v = f && f.value;
  if (!v || f.status !== "value") return false;
  const m = String(v).match(/rgba?\(([^)]+)\)/);
  if (!m) return true;
  const parts = m[1].split(",").map((x) => parseFloat(x));
  return parts.length < 4 || parts[3] > 0;
};
const hasRadius = (n) => {
  const v = n.styles && n.styles.border && n.styles.border.value;
  return !!v && ["TopLeft", "TopRight", "BottomRight", "BottomLeft"].some((c) => num(v[`border${c}Radius`]) > 0);
};
const hasBorder = (n) => {
  const v = n.styles && n.styles.border && n.styles.border.value;
  return !!v && ["Top", "Right", "Bottom", "Left"].some((side) => num(v[`border${side}Width`]) > 0);
};
const clips = (n) => {
  const v = n.effects && n.effects.clipping && n.effects.clipping.value;
  return typeof v === "string" && /hidden|clip/.test(v);
};

// A CSS gradient as a Framer fill. Framer ignores the CSS direction, sides,
// shapes and keyword sizes, so the fill uses only the notation Framer draws
// right: linear-gradient(<deg>deg, ...) and radial-gradient(<rx>% <ry>% at
// <x>% <y>%, ...), with every stop place in %. `under` is the colour below
// the gradient: an opaque one is blended into each stop, which keeps the picture.
const GRADIENT_FUNCTION = /^(repeating-)?(linear|radial|conic)-gradient\(([\s\S]*)\)$/;
const RGBA = /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+)\s*)?\)$/;
const STOP = /^(rgba?\([^)]*\))((?:\s+-?[\d.]+(?:%|px)){0,2})$/;
const ANGLE = /^(-?\d*\.?\d+)(deg|turn|rad|grad)$/;
const LENGTH = /^-?\d*\.?\d+(px|%)$/;
const SIDE_DEG = { top: 0, right: 90, bottom: 180, left: 270 };
const KEYWORD_PCT = { left: "0%", center: "50%", right: "100%", top: "0%", bottom: "100%" };
const SIZE_KEYWORDS = ["closest-side", "farthest-side", "closest-corner", "farthest-corner"];
const round2 = (v) => Math.round(v * 100) / 100;
const normDeg = (x) => ((x % 360) + 360) % 360;

// Splits on commas outside brackets. Returns null when the brackets do not balance.
function splitOutside(s) {
  const out = [];
  let depth = 0;
  let cur = "";
  for (const ch of s) {
    if (ch === "(") depth++;
    else if (ch === ")") depth--;
    if (depth < 0) return null;
    if (ch === "," && depth === 0) {
      out.push(cur.trim());
      cur = "";
    } else cur += ch;
  }
  if (depth !== 0) return null;
  out.push(cur.trim());
  return out;
}

function parseRgba(text) {
  const m = String(text || "").trim().match(RGBA);
  if (!m) return null;
  return { r: +m[1], g: +m[2], b: +m[3], a: m[4] === undefined ? 1 : +m[4] };
}
const colourText = (c) => (c.a === 1 ? `rgb(${c.r}, ${c.g}, ${c.b})` : `rgba(${c.r}, ${c.g}, ${c.b}, ${c.a})`);

// "to top", "to left", or "to top right" (either order). Corners follow the CSS rule:
// the 50% line runs through the two other corners, so the angle depends on the box.
function sideAngle(words, w, h) {
  const set = new Set(words);
  const vertical = ["top", "bottom"].filter((k) => set.has(k));
  const horizontal = ["left", "right"].filter((k) => set.has(k));
  if (set.size !== words.length || vertical.length > 1 || horizontal.length > 1 || vertical.length + horizontal.length === 0) return null;
  if (!horizontal.length) return SIDE_DEG[vertical[0]];
  if (!vertical.length) return SIDE_DEG[horizontal[0]];
  const sx = horizontal[0] === "right" ? 1 : -1;
  const sy = vertical[0] === "top" ? -1 : 1;
  return normDeg((Math.atan2(sx * h, -sy * w) * 180) / Math.PI);
}

// A position of a radial gradient ("at ..."): one or two tokens, keywords, px or %.
function placeOf(tokens) {
  if (tokens.length === 1) {
    const t = tokens[0];
    if (t === "top" || t === "bottom") return { x: "50%", y: KEYWORD_PCT[t] };
    if (t === "left" || t === "right") return { x: KEYWORD_PCT[t], y: "50%" };
    if (t === "center") return { x: "50%", y: "50%" };
    return LENGTH.test(t) ? { x: t, y: "50%" } : null;
  }
  if (tokens.length !== 2) return null;
  let [a, b] = tokens;
  if (a === "top" || a === "bottom" || b === "left" || b === "right") [a, b] = [b, a];
  const x = a === "center" ? "50%" : a === "left" || a === "right" ? KEYWORD_PCT[a] : LENGTH.test(a) ? a : null;
  const y = b === "center" ? "50%" : b === "top" || b === "bottom" ? KEYWORD_PCT[b] : LENGTH.test(b) ? b : null;
  return x === null || y === null ? null : { x, y };
}
const toPx = (tok, size) => (tok.endsWith("%") ? (parseFloat(tok) / 100) * size : parseFloat(tok));

// Returns { fill } in Framer's notation, or { note } when the gradient cannot be written.
// w, h: the box in px. under: the colour below the gradient (CSS text) or null.
function framerGradient(css, w, h, under) {
  const fail = (why) => ({ note: `Gradient "${css}" cannot be written as a Framer fill (${why}). Record it under Missing.` });
  const value = String(css || "").trim();
  if (!(w > 0 && h > 0)) return fail("the box has no size");
  const layers = splitOutside(value);
  if (!layers || layers.length !== 1) return fail("more than one background layer");
  const m = value.match(GRADIENT_FUNCTION);
  if (!m) return fail("not a linear or radial gradient");
  if (m[1]) return fail("repeating gradient");
  if (m[2] === "conic") return fail("conic gradient");
  const kind = m[2];
  const parts = splitOutside(m[3]);
  if (!parts) return fail("the brackets do not balance");

  let blend = null;
  if (under) {
    const u = parseRgba(under);
    if (!u) return fail("the colour under it is not in rgb or rgba form");
    if (u.a === 1) blend = u;
    else if (u.a !== 0) return fail("the colour under it is partly transparent");
  }

  // The first part is the direction (linear) or the shape, size and position (radial), unless it is a colour stop.
  let prelude = null;
  if (parts.length && !/^rgba?\(/.test(parts[0])) prelude = parts.shift();

  let angle = 180;
  let rx = 0;
  let ry = 0;
  let cx = 0;
  let cy = 0;
  let rayLength = 0;
  let rxPct = 0;
  let ryPct = 0;
  let cxPct = 0;
  let cyPct = 0;
  if (kind === "linear") {
    if (prelude !== null) {
      const a = prelude.match(ANGLE);
      const words = prelude.split(/\s+/);
      if (a) {
        const n = parseFloat(a[1]);
        const unit = a[2];
        angle = normDeg(unit === "deg" ? n : unit === "turn" ? n * 360 : unit === "rad" ? (n * 180) / Math.PI : n * 0.9);
      } else if (words[0] === "to") {
        const deg = sideAngle(words.slice(1), w, h);
        if (deg === null) return fail(`cannot read the direction "${prelude}"`);
        angle = deg;
      } else return fail(`cannot read "${prelude}" as a direction; colours must be rgb or rgba`);
    }
    const th = (angle * Math.PI) / 180;
    rayLength = Math.abs(w * Math.sin(th)) + Math.abs(h * Math.cos(th));
  } else {
    const words = prelude === null ? [] : prelude.split(/\s+/);
    const at = words.indexOf("at");
    const shapeWords = at < 0 ? words : words.slice(0, at);
    const posWords = at < 0 ? [] : words.slice(at + 1);
    let shape = null;
    let keyword = null;
    const lengths = [];
    for (const t of shapeWords) {
      if (t === "circle" || t === "ellipse") {
        if (shape) return fail("two shapes");
        shape = t;
      } else if (SIZE_KEYWORDS.includes(t)) {
        if (keyword) return fail("two size keywords");
        keyword = t;
      } else if (LENGTH.test(t)) lengths.push(t);
      else return fail(`cannot read "${t}" in the shape`);
    }
    if (keyword && lengths.length) return fail("a size keyword with lengths");
    if (lengths.length > 2) return fail("more than two radii");
    if (!lengths.length) {
      if (!shape) shape = "ellipse";
      if (!keyword) keyword = "farthest-corner";
    } else if (lengths.length === 1) {
      if (!shape) shape = "circle";
      if (shape === "ellipse") return fail("an ellipse needs two radii");
      if (lengths[0].endsWith("%")) return fail("a circle has no percentage radius");
    } else {
      if (!shape) shape = "ellipse";
      if (shape === "circle") return fail("a circle has one radius");
    }

    const P = posWords.length ? placeOf(posWords) : { x: "50%", y: "50%" };
    if (!P) return fail(`cannot read the position "${posWords.join(" ")}"`);
    cx = toPx(P.x, w);
    cy = toPx(P.y, h);
    const dxMin = Math.min(cx, w - cx);
    const dxMax = Math.max(cx, w - cx);
    const dyMin = Math.min(cy, h - cy);
    const dyMax = Math.max(cy, h - cy);
    if (lengths.length) {
      rx = toPx(lengths[0], w);
      ry = lengths.length === 2 ? toPx(lengths[1], h) : rx;
    } else if (shape === "circle") {
      const r = {
        "closest-side": Math.min(dxMin, dyMin),
        "farthest-side": Math.max(dxMax, dyMax),
        "closest-corner": Math.hypot(dxMin, dyMin),
        "farthest-corner": Math.hypot(dxMax, dyMax),
      }[keyword];
      rx = r;
      ry = r;
    } else {
      // An ellipse keeps the aspect ratio of its side-sized ellipse; a corner sized one is scaled by sqrt(2).
      const radii = {
        "closest-side": [dxMin, dyMin],
        "farthest-side": [dxMax, dyMax],
        "closest-corner": [Math.SQRT2 * dxMin, Math.SQRT2 * dyMin],
        "farthest-corner": [Math.SQRT2 * dxMax, Math.SQRT2 * dyMax],
      }[keyword];
      [rx, ry] = radii;
    }
    if (!(rx > 0 && ry > 0)) return fail("a radius of 0");
    rayLength = rx;
    rxPct = round2((rx / w) * 100);
    ryPct = round2((ry / h) * 100);
    cxPct = round2((cx / w) * 100);
    cyPct = round2((cy / h) * 100);
  }

  if (parts.length < 2) return fail("fewer than two colour stops");
  // Stops: a place in px is divided by the gradient line (linear) or rx (radial).
  const seq = [];
  for (const part of parts) {
    const sm = part.match(STOP);
    if (!sm) return fail(`cannot read the colour stop "${part}" (a colour hint is not supported)`);
    const c = parseRgba(sm[1]);
    if (!c) return fail(`cannot read the colour "${sm[1]}"`);
    const places = sm[2].trim() ? sm[2].trim().split(/\s+/) : [];
    if (!places.length) seq.push({ c, pos: null });
    for (const tok of places) {
      const pos = tok.endsWith("px") ? (parseFloat(tok) / rayLength) * 100 : parseFloat(tok);
      seq.push({ c, pos });
    }
  }
  // CSS fix-up: a missing first or last place is 0% or 100%; a place before the one before it is raised to that one;
  // places between two known ones are spaced evenly.
  if (seq[0].pos === null) seq[0].pos = 0;
  if (seq[seq.length - 1].pos === null) seq[seq.length - 1].pos = 100;
  let high = -Infinity;
  for (const s of seq) {
    if (s.pos === null) continue;
    s.pos = Math.max(s.pos, high);
    high = s.pos;
  }
  for (let i = 0; i < seq.length; i++) {
    if (seq[i].pos !== null) continue;
    let j = i;
    while (seq[j].pos === null) j++;
    const a = seq[i - 1].pos;
    const b = seq[j].pos;
    const span = j - (i - 1);
    for (let k = i; k < j; k++) seq[k].pos = a + ((b - a) * (k - (i - 1))) / span;
    i = j;
  }
  if (blend) {
    for (const s of seq) {
      const al = s.c.a;
      s.c = {
        r: Math.round(blend.r * (1 - al) + s.c.r * al),
        g: Math.round(blend.g * (1 - al) + s.c.g * al),
        b: Math.round(blend.b * (1 - al) + s.c.b * al),
        a: 1,
      };
    }
  }
  const stopText = seq.map((s) => `${colourText(s.c)} ${round2(s.pos)}%`).join(", ");
  if (kind === "linear") return { fill: `linear-gradient(${round2(angle)}deg, ${stopText})` };
  return { fill: `radial-gradient(${rxPct}% ${ryPct}% at ${cxPct}% ${cyPct}%, ${stopText})` };
}

// A ::before or ::after that paints a box is drawn as a layer of its host.
// It must be absolute or fixed, sized in px, painted by a colour or a gradient,
// and empty of glyphs. Its place becomes an offset inside the host's border box.
const PX_VALUE = /^-?\d*\.?\d+px$/;
const GRADIENT_VALUE = /^(repeating-)?(linear|radial|conic)-gradient\(.*\)$/;
const LAYER_BLOCKED_TAGS = ["img", "svg", "input", "video", "iframe"];
const pxField = (f) => (f && (f.status === "value" || f.status === "zero") && PX_VALUE.test(String(f.value).trim()) ? parseFloat(f.value) : null);
const colourAlpha = (v) => {
  const m = String(v || "").match(/^rgba?\(([^)]+)\)$/);
  if (!m) return 0;
  const parts = m[1].split(",").map((x) => parseFloat(x));
  return parts.length < 4 ? 1 : parts[3];
};
const matrixValues = (v) => {
  const m = String(v || "").match(/^matrix\(([^)]+)\)$/);
  if (!m) return null;
  const parts = m[1].split(",").map((x) => parseFloat(x));
  return parts.length === 6 && parts.every(Number.isFinite) ? parts : null;
};
// effects.transform reads "transform: matrix(...)" when the element has one.
const transformOf = (n) => {
  const t = n.effects && n.effects.transform;
  if (!t || t.status !== "value" || typeof t.value !== "string") return "";
  return t.value.replace(/^transform:\s*/, "").trim();
};
const isContainingBlock = (m) => !!m && ((!!m.layout && !!m.layout.position && m.layout.position !== "static") || (transformOf(m) !== "" && transformOf(m) !== "none"));
// The element an absolute child is placed in: itself when it is positioned, else the nearest positioned ancestor in the digest.
function layerContainer(n) {
  if (isContainingBlock(n)) return n;
  let cur = n.parentId ? nodes[n.parentId] : null;
  for (let depth = 0; cur && depth < 50; depth++) {
    if (isContainingBlock(cur) && hasBox(cur)) return cur;
    cur = cur.parentId ? nodes[cur.parentId] : null;
  }
  return null;
}
const drawnCache = new Map();
function drawnPseudos(n) {
  if (!drawnCache.has(n.id)) drawnCache.set(n.id, computeDrawnPseudos(n));
  return drawnCache.get(n.id);
}
function computeDrawnPseudos(n) {
  const els = (n.pseudos && n.pseudos.elements) || {};
  if (!hasBox(n) || LAYER_BLOCKED_TAGS.includes(n.tag)) return [];
  const H = box(n);
  const out = [];
  for (const name of ["::before", "::after"]) {
    const p = els[name];
    if (!p || !["absolute", "fixed"].includes(p.position && p.position.value)) continue;
    const width = pxField(p.width);
    const height = pxField(p.height);
    const left = pxField(p.left);
    const top = pxField(p.top);
    if (width === null || height === null || left === null || top === null) continue;
    if (!(width > 0 && height > 0)) continue;
    const opacity = num(p.opacity);
    if (!(opacity > 0)) continue;
    const bgColour = p.backgroundColor && p.backgroundColor.status === "value" ? p.backgroundColor.value : null;
    const colour = bgColour && colourAlpha(bgColour) > 0 ? bgColour : null;
    const bgImage = p.backgroundImage && p.backgroundImage.status === "value" ? String(p.backgroundImage.value).trim() : "";
    const gradient = GRADIENT_VALUE.test(bgImage) ? bgImage : null;
    if (!colour && !gradient) continue;
    if (p.content && p.content.status !== "empty" && !["", "none", '""'].includes(String(p.content.value).trim())) continue;
    const transform = p.transform && p.transform.status === "value" ? String(p.transform.value).trim() : "none";
    const notes = [];
    let dx = 0;
    let dy = 0;
    if (transform !== "none" && transform !== "") {
      const m = matrixValues(transform);
      if (m && (m[0] === 0 || m[3] === 0)) continue;
      if (m && m[0] === 1 && m[1] === 0 && m[2] === 0 && m[3] === 1) {
        dx = m[4];
        dy = m[5];
      } else {
        notes.push(`${name} has transform ${transform}: the plan draws it without that transform; read its angle or scale from the screenshot`);
      }
    }
    const fixed = p.position.value === "fixed";
    const cb = fixed ? null : layerContainer(n);
    if (fixed) notes.push(`${name} is position fixed: read its place from the screenshot`);
    else if (!cb) notes.push(`${name} has no positioned ancestor in this digest: read its place from the screenshot`);
    const frame = cb || n;
    const F = box(frame);
    out.push({
      name,
      left: F.x + bw(frame, "Left") + left + dx - H.x,
      top: F.y + bw(frame, "Top") + top + dy - H.y,
      width,
      height,
      opacity,
      colour,
      gradient,
      notes,
    });
  }
  return out;
}

// A wrapper that only repeats its child's box adds a layer a designer does not need.
function isPassThrough(n) {
  if (fixed) return false;
  const roots = (d.component && d.component.rootIds) || [];
  if (roots.includes(n.id)) return false;
  if (drawnPseudos(n).length) return false;
  if (hasFill(n) || hasRadius(n) || hasBorder(n) || clips(n)) return false;
  const kids = childIds(n).map((id) => nodes[id]).filter((c) => c && !isInvisible(c));
  if (kids.length !== 1 || isOutOfFlow(kids[0])) return false;
  const P = box(n);
  const C = box(kids[0]);
  return Math.abs(P.x - C.x) <= EPS && Math.abs(P.y - C.y) <= EPS && Math.abs(P.w - C.w) <= EPS && Math.abs(P.h - C.h) <= EPS;
}

const digestType = (() => {
  if (!existsSync(indexFile)) return null;
  const index = JSON.parse(readFileSync(indexFile, "utf8"));
  const own = new Set((d.component && d.component.rootIds) || []);
  const hit = (index.digests || []).find((e) => (e.rootIds || []).some((id) => own.has(id)));
  return hit ? hit.type : null;
})();
const cardDigest = digestType !== "button" && (() => {
  const root = nodes[((d.component && d.component.rootIds) || [])[0]];
  if (!root || !hasBox(root) || box(root).w >= 1200) return false;
  const tags = descendantTags(root.id);
  return tags.some((t) => /^h[1-6]$/.test(t)) && hasPicture(root);
})();

function shortLabel(text) {
  return (text || "").split(" ").slice(0, 4).join(" ");
}

function layerName(n, plan) {
  const id = n.id;
  const roots = (d.component && d.component.rootIds) || [];
  const buttonRoot = roots.includes(n.id) && (n.role === "control" || n.tag === "button");
  if (plan.kind === "text") {
    if (buttonRoot) {
      const label = shortLabel(instanceLabel(n.id));
      return `Button${label ? " " + label : ""} ${id}`;
    }
    if (cardDigest) return `${/^h[1-6]$/.test(n.tag) ? "Card title" : "Card text"} ${id}`;
    return `${/^h[1-6]$/.test(n.tag) ? "Title" : "Text"} ${id}`;
  }
  if (plan.kind === "leaf") {
    if (n.tag === "img") return `${cardDigest ? "Photo" : "Image"} ${id}`;
    if (n.tag === "svg") return `${cardDigest ? "Logo" : "Icon"} ${id}`;
    return `Shape ${id}`;
  }
  if (plan.kind === "instance") {
    const kind = plan.component === "button" ? "Button" : "Card";
    const label = shortLabel(plan.label || "");
    return `${kind}${label ? " " + label : ""} ${id}`;
  }
  if (buttonRoot) {
    const label = shortLabel(instanceLabel(n.id));
    return `Button${label ? " " + label : ""} ${id}`;
  }
  if (n.tag === "nav") return `Navigation ${id}`;
  if (cardDigest && roots.includes(n.id)) return `Card ${id}`;
  if (plan.layout === "grid" || plan.direction === "horizontal") return `Row ${id}`;
  return `Content ${id}`;
}

// Not a layer: no visible box and nothing inside it.
function isInvisible(n) {
  if (!hasBox(n)) return true;
  if (drawnPseudos(n).length) return false;
  const { w, h } = box(n);
  if (w <= 1 && h <= 1) return true;
  if ((w === 0 || h === 0) && !childIds(n).length && !Object.keys((n.pseudos && n.pseudos.elements) || {}).length) return true;
  return false;
}

function lineHeightOf(n) {
  const run = ((n.text && n.text.runs) || [])[0];
  const src = run && nodes[run.nodeId] ? nodes[run.nodeId] : n;
  const t = src.styles && src.styles.typography && src.styles.typography.value;
  const lh = t && num(t.lineHeight);
  const fs = t && num(t.fontSize);
  return lh || (fs ? fs * 1.2 : 0);
}

// Group children into rows (same y band) to detect horizontal flow and wrapping.
function rows(children) {
  const sorted = [...children].sort((a, b) => box(a).y - box(b).y || box(a).x - box(b).x);
  const out = [];
  for (const c of sorted) {
    const b = box(c);
    // Same row: overlaps the row vertically and sits beside every item in it.
    const beside = (r) => r.items.every((o) => b.x >= box(o).x + box(o).w - EPS || b.x + b.w <= box(o).x + EPS);
    const row = out.find((r) => b.y < r.bottom - EPS && b.y + b.h > r.top + EPS && beside(r));
    if (row) {
      row.items.push(c);
      row.top = Math.min(row.top, b.y);
      row.bottom = Math.max(row.bottom, b.y + b.h);
    } else out.push({ top: b.y, bottom: b.y + b.h, items: [c] });
  }
  out.forEach((r) => r.items.sort((a, b) => box(a).x - box(b).x));
  return out;
}

function align(offsetsStart, offsetsEnd) {
  if (offsetsStart.every((o) => Math.abs(o) <= EPS)) return "start";
  if (offsetsEnd.every((o) => Math.abs(o) <= EPS)) return "end";
  if (offsetsStart.every((o, i) => Math.abs(o - offsetsEnd[i]) <= EPS)) return "center";
  return "mixed";
}

function planContainer(n) {
  const P = box(n);
  const flow = [];
  const absolute = [];
  for (const cid of childIds(n)) {
    const c = nodes[cid];
    if (!c || isInvisible(c)) continue;
    (isOutOfFlow(c) ? absolute : flow).push(c);
  }
  const plan = { id: n.id, tag: n.tag, kind: "frame", width: px(P.w), height: "auto", notes: [] };
  if (absolute.length) {
    plan.absoluteChildren = absolute.map((c) => {
      const b = box(c);
      return { id: c.id, left: px(b.x - P.x), top: px(b.y - P.y), width: px(b.w), height: px(b.h) };
    });
  }
  if (!flow.length) {
    plan.height = px(P.h);
    return plan;
  }

  const rs = rows(flow);
  const horizontal = rs.length === 1 && flow.length > 1;
  const wrapping = rs.length > 1 && rs.some((r) => r.items.length > 1);
  const left = Math.min(...flow.map((c) => box(c).x));
  const right = Math.max(...flow.map((c) => box(c).x + box(c).w));
  const top = Math.min(...flow.map((c) => box(c).y));
  const bottom = Math.max(...flow.map((c) => box(c).y + box(c).h));
  // Padding is measured from the border box edge. Framer draws borders inside
  // the frame, so the CSS border width is part of this padding.
  const pad = [top - P.y, P.x + P.w - right, P.y + P.h - bottom, left - P.x];
  if (pad.some((p) => p < -EPS)) {
    plan.notes.push("children extend outside this box in the source (padding clamped to 0): keep overflow as effects.clipping says");
  }
  plan.padding = pad.map((p) => px(Math.max(0, p))).join(" ");

  const cleanGrid = wrapping && (() => {
    const cols = rs[0].items.length;
    const w0 = box(flow[0]).w;
    const x0 = box(rs[0].items[0]).x;
    return flow.every((c) => Math.abs(box(c).w - w0) <= EPS)
      && rs.every((r, i) => (i === rs.length - 1 ? r.items.length <= cols : r.items.length === cols))
      && rs.every((r) => Math.abs(box(r.items[0]).x - x0) <= EPS);
  })();
  if (wrapping && !cleanGrid) return fixed ? planWrap(plan, n, P, pad, flow, rs) : planRows(plan, n, P, pad, flow, rs);
  if (wrapping) {
    const cols = Math.max(...rs.map((r) => r.items.length));
    const first = rs[0].items;
    const colGaps = first.slice(1).map((c, i) => box(c).x - (box(first[i]).x + box(first[i]).w));
    const rowGaps = rs.slice(1).map((r, i) => r.top - rs[i].bottom);
    plan.layout = "grid";
    plan.gridColumnCount = cols;
    const widths = flow.map((c) => box(c).w);
    if (widths.every((w) => Math.abs(w - widths[0]) <= EPS)) plan.gridColumnWidth = px(widths[0]);
    plan.gap = `${px(Math.max(0, Math.min(...rowGaps)))} ${px(Math.max(0, colGaps.length ? Math.min(...colGaps) : 0))}`;
    plan.order = rs.flatMap((r) => r.items.map((c) => c.id));
    return finish(plan, n, P, pad, flow);
  }

  const items = horizontal ? rs[0].items : [...flow].sort((a, b) => box(a).y - box(b).y);
  const mainStart = (c) => (horizontal ? box(c).x : box(c).y);
  const mainEnd = (c) => (horizontal ? box(c).x + box(c).w : box(c).y + box(c).h);
  const gaps = items.slice(1).map((c, i) => mainStart(c) - mainEnd(items[i]));
  plan.layout = "stack";
  plan.direction = horizontal ? "horizontal" : "vertical";
  plan.order = items.map((c) => c.id);
  items.slice(1).forEach((c, i) => {
    if (gaps[i] < -EPS) plan.notes.push(`${c.id} overlaps the previous sibling by ${px(-gaps[i])} on the main axis: give it position absolute at left ${px(box(c).x - P.x)}, top ${px(box(c).y - P.y)} and take it out of the stack`);
  });
  const base = gaps.length ? Math.max(0, Math.min(...gaps)) : 0;
  const uniform = gaps.every((g) => Math.abs(g - base) <= EPS);
  plan.gap = px(base);
  plan.distribution = "start";
  // Two or more children pinned to both ends with one equal gap: space-between.
  // Framer does not allow gap together with space-between, so drop the gap.
  const padStart = horizontal ? pad[3] : pad[0];
  const padEnd = horizontal ? pad[1] : pad[2];
  // A row frame of a narrow plan (--fixed) can hug its content, where space-between would close the gap.
  if (items.length > 1 && uniform && base > EPS && Math.abs(padStart) <= EPS && Math.abs(padEnd) <= EPS && horizontal && !(fixed && n.id.includes("/"))) {
    plan.distribution = "space-between";
    delete plan.gap;
  }
  if (!uniform) {
    // Uneven spacing: no stack gap, one spacer per measured space, so the
    // agent adds nothing up (a spacer inside a gapped stack adds a gap).
    plan.gap = "0px";
    plan.spacers = items.slice(1)
      .map((c, i) => ({ before: c.id, size: r2(Math.max(0, gaps[i])) }))
      .filter((s) => s.size > 0)
      .map((s) => ({ before: s.before, size: px(s.size) }));
  }
  // Cross axis alignment from each child's offsets inside the padded box.
  const inner = horizontal ? [P.y + Math.max(0, pad[0]), P.y + P.h - Math.max(0, pad[2])] : [P.x + Math.max(0, pad[3]), P.x + P.w - Math.max(0, pad[1])];
  const cs = items.map((c) => (horizontal ? box(c).y : box(c).x) - inner[0]);
  const ce = items.map((c) => inner[1] - (horizontal ? box(c).y + box(c).h : box(c).x + box(c).w));
  plan.alignment = align(cs, ce);
  if (plan.alignment === "mixed") {
    plan.alignment = "start";
    plan.perChildCrossOffset = items.map((c, i) => ({ id: c.id, offset: px(cs[i]) }));
    plan.notes.push("children sit at different cross-axis offsets (perChildCrossOffset): wrap each child whose offset is not 0 in a frame that fills the cross axis; a positive offset is that frame's leading padding, a negative offset (the child is wider than this box) means the wrapper centres the child and keeps overflow visible");
  }
  return finish(plan, n, P, pad, flow);
}

// Wrapping content that is not a clean grid (centred last row, form rows,
// chips of different widths): a vertical stack of horizontal row frames.
function planRows(plan, n, P, pad, flow, rs) {
  const innerL = P.x + Math.max(0, pad[3]);
  const innerR = P.x + P.w - Math.max(0, pad[1]);
  plan.layout = "stack";
  plan.direction = "vertical";
  plan.alignment = "start";
  plan.distribution = "start";
  const rowGaps = rs.slice(1).map((r, i) => r.top - rs[i].bottom);
  const base = rowGaps.length ? Math.max(0, Math.min(...rowGaps)) : 0;
  const rowsUniform = rowGaps.every((g) => Math.abs(g - base) <= EPS);
  plan.gap = rowsUniform ? px(base) : "0px";
  plan.order = [];
  plan.rowFrames = [];
  rs.forEach((r, k) => {
    const id = `${n.id}/row${k + 1}`;
    plan.order.push(id);
    if (k > 0 && !rowsUniform && rowGaps[k - 1] > 0) (plan.spacers = plan.spacers || []).push({ before: id, size: px(rowGaps[k - 1]) });
    const items = r.items;
    const gaps = items.slice(1).map((c, i) => box(c).x - (box(items[i]).x + box(items[i]).w));
    const gMin = gaps.length ? Math.max(0, Math.min(...gaps)) : 0;
    const even = gaps.every((x) => Math.abs(x - gMin) <= EPS);
    const g = even ? gMin : 0;
    const left = box(items[0]).x - innerL;
    const right = innerR - (box(items[items.length - 1]).x + box(items[items.length - 1]).w);
    const distribution = Math.abs(left - right) <= EPS && left > EPS ? "center" : right <= EPS && left > EPS ? "end" : "start";
    const row = {
      id, kind: "frame", synthetic: true, layout: "stack", direction: "horizontal",
      width: "1fr (fills the parent)", height: "auto", gap: px(g), distribution,
      padding: distribution === "start" && left > EPS ? `0px 0px 0px ${px(left)}` : "0px 0px 0px 0px",
      alignment: "start", order: items.map((c) => c.id),
      geometry: { x: innerL, y: r.top, width: innerR - innerL, height: r.bottom - r.top },
    };
    const sp = even ? [] : items.slice(1).map((c, i) => ({ before: c.id, size: r2(Math.max(0, gaps[i])) })).filter((s) => s.size > 0).map((s) => ({ before: s.before, size: px(s.size) }));
    if (sp.length) row.spacers = sp;
    plan.rowFrames.push(row);
  });
  plan.notes.push("wrapping content: build each entry in rowFrames as a horizontal row frame inside this vertical stack");
  return finish(plan, n, P, pad, flow);
}

// With --fixed the desktop frames are all there is: content that wraps into uneven lines becomes
// a stack that wraps, not new row frames.
function planWrap(plan, n, P, pad, flow, rs) {
  const gaps = [
    ...rs.flatMap((r) => r.items.slice(1).map((c, i) => box(c).x - (box(r.items[i]).x + box(r.items[i]).w))),
    ...rs.slice(1).map((r, i) => r.top - rs[i].bottom),
  ];
  Object.assign(plan, { layout: "stack", direction: "horizontal", wrap: true, alignment: "start", distribution: "start" });
  plan.gap = px(Math.max(0, Math.min(...gaps)));
  plan.order = rs.flatMap((r) => r.items.map((c) => c.id));
  return finish(plan, n, P, pad, flow);
}

function finish(plan, n, P, pad, flow) {
  // Height: auto unless the measured box is taller than its content, which
  // means stretch, min-height, or a fixed height in the source.
  const contentBottom = Math.max(...flow.map((c) => box(c).y + box(c).h));
  if (P.y + P.h - contentBottom - Math.max(0, pad[2]) > EPS) plan.height = px(P.h);
  return plan;
}

function planText(n, parent, parentPlan) {
  const b = box(n);
  const s = sp(n);
  // The glyphs sit in the content box: subtract the text node's own padding and border.
  const padL = num(s.paddingLeft) + bw(n, "Left");
  const padR = num(s.paddingRight) + bw(n, "Right");
  const padT = num(s.paddingTop) + bw(n, "Top");
  const padB = num(s.paddingBottom) + bw(n, "Bottom");
  const contentW = b.w - padL - padR;
  const lh = lineHeightOf(n);
  const lines = lh ? Math.max(1, Math.round((b.h - padT - padB) / lh)) : null;
  const plan = { id: n.id, tag: n.tag, kind: "text", lines };
  let parentInner = null;
  if (parent && parentPlan && parentPlan.padding) {
    const [, pr, , pl] = parentPlan.padding.split(" ").map((v) => parseFloat(v));
    parentInner = box(parent).w - pl - pr;
  }
  const fills = parentInner != null && Math.abs(b.w - parentInner) <= EPS;
  const block = ["block", "list-item"].includes(n.layout && n.layout.display);
  // A box as wide as its parent's inner width fills it, even on one line. At
  // narrow widths a button or row spans the parent, and a hugging width loses that.
  if (fills && lines === 1 && !block && !(parentPlan && parentPlan.width === "auto") && narrowCapture) {
    plan.width = "1fr";
    plan.widthNote = "fills the parent: the measured width equals the parent's inner width";
  } else if (lines === 1 && !block) {
    plan.width = "auto";
    plan.widthNote = "hug: a fixed single-line width wraps when Framer's glyphs measure wider than the browser's";
  } else if (fills) {
    plan.width = "1fr";
  } else {
    plan.width = px(Math.ceil(contentW));
  }
  if (lines === 1 && block) plan.widthNote = "block text: text-align is not in the capture, read left, centre, or right from the screenshot crop";
  if (padL || padR || padT || padB || hasFill(n) || hasRadius(n)) {
    plan.wrapper = { padding: `${px(padT)} ${px(padR)} ${px(padB)} ${px(padL)}`, carries: "fill, border, radius, and padding of this node; the text layer inside carries the type" };
  }
  return plan;
}

const plans = [];
const roots = (d.component && d.component.rootIds) || [];
const seen = new Set();
const planById = {};
function walk(id, parent) {
  const n = nodes[id];
  if (!n || seen.has(id)) return;
  seen.add(id);
  if (isInvisible(n)) {
    plans.push({ id, tag: n.tag, kind: "skip", reason: "no visible box and nothing inside it" });
    return;
  }
  const push = (p) => {
    if (p.kind !== "skip") {
      p.name = nodes[p.id] ? layerName(nodes[p.id], p) : `Row ${p.id}`;
    }
    plans.push(p);
    planById[p.id] = p;
    return p;
  };
  const ck = componentKind(n);
  if (ck) {
    const b = box(n);
    push({ id, tag: n.tag, kind: "instance", component: ck, label: instanceLabel(id), width: px(b.w), height: px(b.h) });
    return;
  }
  if (isPassThrough(n)) {
    plans.push({ id, tag: n.tag, kind: "skip", reason: "pass-through wrapper" });
    for (const cid of childIds(n)) walk(cid, parent);
    return;
  }
  if (isTextLeaf(n)) {
    push(planText(n, parent, parent && planById[parent.id]));
    return;
  }
  if (!childIds(n).length) {
    const b = box(n);
    push({ id, tag: n.tag, kind: "leaf", width: px(b.w), height: px(b.h) });
    return;
  }
  const cp = push(planContainer(n));
  if (cp.rowFrames) cp.rowFrames.forEach((r) => push(r));
  if (isMixedText(n)) {
    cp.ownText = { lines: null, width: "auto", note: "this node's own glyphs need a text layer in this frame, next to its element children in source order; the plan's padding and gap came from the element children only, so take the gap between icon and text from the screenshot" };
  }
  for (const cid of childIds(n)) walk(cid, n);
}
roots.forEach((r) => walk(r, null));

// A skipped wrapper stays in the parent's digest children. Point order, spacers,
// and absoluteChildren at the kept descendant so the worker never looks up a skip.
const planOf = (id) => plans.find((p) => p.id === id);
function keptIds(id) {
  const entry = planOf(id);
  if (!entry) return nodes[id] ? childIds(nodes[id]).flatMap(keptIds) : [id];
  if (entry.kind !== "skip") return [id];
  if ((entry.reason === "pass-through wrapper" || entry.reason === "folded into parent" || entry.reason === "text column" || entry.reason === "text shell" || entry.reason === "unpainted component root") && nodes[id]) {
    return childIds(nodes[id]).flatMap(keptIds);
  }
  return [];
}
for (const p of plans) {
  if (p.order) p.order = p.order.flatMap(keptIds);
  if (p.spacers) {
    p.spacers = p.spacers.flatMap((s) => keptIds(s.before).slice(0, 1).map((id) => ({ before: id, size: s.size })));
  }
  if (p.perChildCrossOffset) {
    p.perChildCrossOffset = p.perChildCrossOffset.flatMap((o) => keptIds(o.id).slice(0, 1).map((id) => ({ id, offset: o.offset })));
  }
  if (p.absoluteChildren) {
    const parentBox = nodes[p.id] ? box(nodes[p.id]) : null;
    p.absoluteChildren = p.absoluteChildren.flatMap((ch) => keptIds(ch.id).map((id) => {
      if (id === ch.id || !parentBox || !nodes[id]) return { ...ch, id };
      const b = box(nodes[id]);
      return { id, left: px(b.x - parentBox.x), top: px(b.y - parentBox.y), width: px(b.w), height: px(b.h) };
    }));
  }
  if (p.rowFrames) {
    for (const row of p.rowFrames) {
      if (row.order) row.order = row.order.flatMap(keptIds);
    }
  }
}

function frameBox(plan) {
  if (nodes[plan.id]) return box(nodes[plan.id]);
  if (plan.geometry) return { x: plan.geometry.x, y: plan.geometry.y, w: plan.geometry.width, h: plan.geometry.height };
  return null;
}
function childBox(id) {
  if (nodes[id]) return box(nodes[id]);
  const p = planOf(id);
  if (p && p.geometry) return { x: p.geometry.x, y: p.geometry.y, w: p.geometry.width, h: p.geometry.height };
  return null;
}
function padOf(plan) {
  if (!plan.padding) return [0, 0, 0, 0];
  return plan.padding.split(" ").map((v) => parseFloat(v) || 0);
}
// Painted by its own box: fill, radius, border, or clipping.
function paintedSelf(n) {
  return !!(n && (hasFill(n) || hasRadius(n) || hasBorder(n) || clips(n)));
}
// Painted also counts a drawn ::before or ::after layer.
function painted(n) {
  return paintedSelf(n) || !!(n && drawnPseudos(n).length);
}
function fillsParent(parent, child) {
  const P = frameBox(parent);
  const C = childBox(child.id);
  if (!P || !C) return false;
  const [pt, pr, pb, pl] = padOf(parent);
  return Math.abs(C.x - (P.x + pl)) <= EPS
    && Math.abs(C.y - (P.y + pt)) <= EPS
    && Math.abs(C.x + C.w - (P.x + P.w - pr)) <= EPS
    && Math.abs(C.y + C.h - (P.y + P.h - pb)) <= EPS;
}
function remeasure(parent) {
  const P = frameBox(parent);
  const kids = (parent.order || []).map((id) => ({ id, b: childBox(id) })).filter((k) => k.b);
  if (!P || !kids.length) return;
  const left = Math.min(...kids.map((k) => k.b.x));
  const right = Math.max(...kids.map((k) => k.b.x + k.b.w));
  const top = Math.min(...kids.map((k) => k.b.y));
  const bottom = Math.max(...kids.map((k) => k.b.y + k.b.h));
  parent.padding = [top - P.y, P.x + P.w - right, P.y + P.h - bottom, left - P.x].map((v) => px(Math.max(0, v))).join(" ");
  const horizontal = parent.direction === "horizontal";
  const items = [...kids].sort((a, b) => (horizontal ? a.b.x - b.b.x : a.b.y - b.b.y));
  parent.order = items.map((k) => k.id);
  const gaps = items.slice(1).map((k, i) => (horizontal ? k.b.x - (items[i].b.x + items[i].b.w) : k.b.y - (items[i].b.y + items[i].b.h)));
  const base = gaps.length ? Math.max(0, Math.min(...gaps)) : 0;
  const uniform = gaps.every((g) => Math.abs(g - base) <= EPS);
  parent.gap = uniform ? px(base) : "0px";
  if (!uniform) {
    parent.spacers = items.slice(1)
      .map((k, i) => ({ before: k.id, size: r2(Math.max(0, gaps[i])) }))
      .filter((s) => s.size > 0)
      .map((s) => ({ before: s.before, size: px(s.size) }));
  } else delete parent.spacers;
}
function markSkip(plan, reason) {
  const id = plan.id;
  const tag = plan.tag;
  for (const key of Object.keys(plan)) delete plan[key];
  plan.id = id;
  plan.tag = tag;
  plan.kind = "skip";
  plan.reason = reason;
}
function addPadding(parentPad, childPad) {
  const a = padOf({ padding: parentPad });
  const b = padOf({ padding: childPad });
  return a.map((v, i) => px(v + b[i])).join(" ");
}

// A single unpainted child that fills its parent only repeats that parent.
// Fold it in and keep the child's padding, gap, and children on the parent.
let folded = !fixed;
while (folded) {
  folded = false;
  for (const parent of plans) {
    if (parent.kind !== "frame" || !parent.order || parent.order.length !== 1) continue;
    if (parent.spacers || parent.perChildCrossOffset) continue;
    const child = planOf(parent.order[0]);
    if (!child || child.kind !== "frame" || child.synthetic) continue;
    if (painted(nodes[child.id])) continue;
    if (child.absoluteChildren && child.absoluteChildren.length) continue;
    if (!fillsParent(parent, child)) continue;
    parent.padding = addPadding(parent.padding, child.padding);
    parent.layout = child.layout || parent.layout;
    parent.direction = child.direction || parent.direction;
    parent.alignment = child.alignment || parent.alignment;
    parent.distribution = child.distribution || parent.distribution;
    parent.order = [...(child.order || [])];
    if (child.distribution === "space-between") delete parent.gap;
    else parent.gap = child.gap;
    if (child.spacers) parent.spacers = child.spacers;
    else delete parent.spacers;
    if (child.rowFrames) parent.rowFrames = child.rowFrames;
    if (child.notes && child.notes.length) parent.notes = [...(parent.notes || []), ...child.notes];
    if (child.height && child.height !== "auto") parent.height = child.height;
    markSkip(child, "folded into parent");
    folded = true;
  }
}

function crossFits(parent, id) {
  const P = frameBox(parent);
  const C = childBox(id);
  if (!P || !C) return [];
  const [pt, pr, pb, pl] = padOf(parent);
  const fits = [];
  if (parent.direction === "vertical") {
    const leftGap = C.x - (P.x + pl);
    const rightGap = (P.x + P.w - pr) - (C.x + C.w);
    if (Math.abs(leftGap) <= EPS) fits.push("start");
    if (Math.abs(rightGap) <= EPS) fits.push("end");
    if (Math.abs(leftGap - rightGap) <= EPS) fits.push("center");
    return fits;
  }
  const topGap = C.y - (P.y + pt);
  const botGap = (P.y + P.h - pb) - (C.y + C.h);
  if (Math.abs(topGap) <= EPS) fits.push("start");
  if (Math.abs(botGap) <= EPS) fits.push("end");
  if (Math.abs(topGap - botGap) <= EPS) fits.push("center");
  return fits;
}
function sharedCross(parent, ids) {
  const fits = ids.map((id) => crossFits(parent, id));
  if (fits.some((f) => !f.length)) return null;
  return ["start", "end", "center"].find((align) => fits.every((f) => f.includes(align))) || null;
}

// Text has no padding and no margin. An unpainted frame that only holds one
// text can go: the text keeps its measured width, and the parent takes the
// inset as padding. The drop stays only when every sibling can share one
// cross-axis alignment.
for (const parent of fixed ? [] : plans) {
  if (parent.kind !== "frame" || (parent.direction !== "horizontal" && parent.direction !== "vertical") || !parent.order) continue;
  const savedOrder = parent.order.slice();
  const savedPad = parent.padding;
  const savedGap = parent.gap;
  const savedAlign = parent.alignment;
  const savedSpacers = parent.spacers;
  const next = [];
  const lifted = [];
  for (const id of parent.order) {
    const col = planOf(id);
    if (!col || col.kind !== "frame" || painted(nodes[col.id]) || col.synthetic || (col.absoluteChildren && col.absoluteChildren.length)) {
      next.push(id);
      continue;
    }
    const kids = (col.order || []).map(planOf).filter((k) => k && k.kind !== "skip");
    if (kids.length !== 1 || kids[0].kind !== "text" || !nodes[kids[0].id] || !nodes[col.id]) {
      next.push(id);
      continue;
    }
    const text = kids[0];
    const C = box(nodes[col.id]);
    const T = box(nodes[text.id]);
    if (T.x < C.x - EPS || T.x + T.w > C.x + C.w + EPS || T.y < C.y - EPS || T.y + T.h > C.y + C.h + EPS) {
      next.push(id);
      continue;
    }
    lifted.push({ col, text });
    next.push(text.id);
  }
  if (!lifted.length) continue;
  parent.order = next;
  remeasure(parent);
  const align = sharedCross(parent, parent.order);
  if (!align) {
    parent.order = savedOrder;
    parent.padding = savedPad;
    parent.gap = savedGap;
    parent.alignment = savedAlign;
    if (savedSpacers) parent.spacers = savedSpacers;
    else delete parent.spacers;
    continue;
  }
  for (const item of lifted) {
    item.text.width = px(Math.ceil(box(nodes[item.text.id]).w));
    markSkip(item.col, "text column");
  }
  parent.alignment = align;
}

function crossPlace(parent, id) {
  const P = frameBox(parent);
  const C = childBox(id);
  if (!P || !C) return null;
  const [pt, pr, pb, pl] = padOf(parent);
  const topGap = C.y - (P.y + pt);
  const botGap = (P.y + P.h - pb) - (C.y + C.h);
  let vertical = null;
  if (Math.abs(topGap) <= EPS) vertical = "start";
  else if (Math.abs(botGap) <= EPS) vertical = "end";
  else if (Math.abs(topGap - botGap) <= EPS) vertical = "center";
  const leftGap = C.x - (P.x + pl);
  const rightGap = (P.x + P.w - pr) - (C.x + C.w);
  let horizontal = "start";
  if (Math.abs(rightGap) <= EPS && leftGap > EPS) horizontal = "end";
  else if (Math.abs(leftGap - rightGap) <= EPS && leftGap > EPS) horizontal = "center";
  return { vertical, horizontal };
}

// A picture or empty frame whose only children are absolute takes no flow space.
// Those children can sit on the parent at the same offsets.
for (const parent of fixed ? [] : plans) {
  if (parent.kind !== "frame" || parent.direction !== "vertical" || !parent.order) continue;
  const next = [];
  for (const id of parent.order) {
    const holder = planOf(id);
    const n = nodes[id];
    const b = n && hasBox(n) ? box(n) : null;
    const flow = holder && holder.kind === "frame" ? (holder.order || []).map(planOf).filter((k) => k && k.kind !== "skip") : [];
    if (holder && holder.kind === "frame" && n && !painted(n) && b && b.h <= EPS && flow.length === 0 && holder.absoluteChildren && holder.absoluteChildren.length) {
      const P = frameBox(parent);
      for (const ch of holder.absoluteChildren) {
        const cb = childBox(ch.id);
        if (!P || !cb) continue;
        (parent.absoluteChildren = parent.absoluteChildren || []).push({
          id: ch.id,
          left: px(cb.x - P.x),
          top: px(cb.y - P.y),
          width: px(cb.w),
          height: px(cb.h),
        });
      }
      markSkip(holder, "absolute holder");
      continue;
    }
    next.push(id);
  }
  parent.order = next;
}

// Text has no margin. A shell that only holds one text, with the text on the
// shell's top-left and the same width, can go when the parent can keep every
// child's measured place. Extra height below the text is margin or leftover
// stretch: on a vertical parent it becomes padding or stays in the parent box;
// on a horizontal parent the siblings keep their own cross-axis place.
for (const parent of fixed ? [] : plans) {
  if (parent.kind !== "frame" || !parent.order) continue;
  const next = [];
  let changed = false;
  for (const id of parent.order) {
    const shell = planOf(id);
    const n = nodes[id];
    if (!shell || shell.kind !== "frame" || shell.synthetic || !n || painted(n) || (shell.absoluteChildren && shell.absoluteChildren.length)) {
      next.push(id);
      continue;
    }
    const kids = (shell.order || []).map(planOf).filter((k) => k && k.kind !== "skip");
    if (kids.length !== 1 || kids[0].kind !== "text" || !nodes[kids[0].id]) {
      next.push(id);
      continue;
    }
    const text = kids[0];
    const S = box(n);
    const T = box(nodes[text.id]);
    const extraBottom = (S.y + S.h) - (T.y + T.h);
    if (Math.abs(S.x - T.x) > EPS || Math.abs(S.y - T.y) > EPS || Math.abs(S.w - T.w) > EPS || extraBottom < -EPS) {
      next.push(id);
      continue;
    }
    if (parent.direction === "vertical") {
      const last = parent.order[parent.order.length - 1] === id;
      if (extraBottom > EPS && !last) {
        next.push(id);
        continue;
      }
      if (extraBottom > EPS) {
        const pads = padOf(parent);
        pads[2] += extraBottom;
        parent.padding = pads.map((v) => px(v)).join(" ");
      }
      markSkip(shell, "text shell");
      next.push(text.id);
      changed = true;
      continue;
    }
    if (parent.direction !== "horizontal") {
      next.push(id);
      continue;
    }
    const places = parent.order.map((cid) => crossPlace(parent, cid === id ? text.id : cid));
    if (places.some((p) => !p || !p.vertical)) {
      next.push(id);
      continue;
    }
    const verticals = places.map((p) => p.vertical);
    const shared = verticals.every((v) => v === verticals[0]) ? verticals[0] : null;
    if (shared) {
      parent.alignment = shared;
      markSkip(shell, "text shell");
      next.push(text.id);
      changed = true;
      continue;
    }
    const P = frameBox(parent);
    if (!P) {
      next.push(id);
      continue;
    }
    // One stack alignment cannot hold a title at the top and a button at the
    // bottom. Keep the start children in the row, pin the end children, and
    // keep the parent height so those pins land on the measured box.
    parent.alignment = "start";
    parent.height = px(P.h);
    const stay = [];
    parent.order.forEach((cid, i) => {
      const kept = cid === id ? text.id : cid;
      if (places[i].vertical === "start") {
        stay.push(kept);
        return;
      }
      const cb = childBox(kept);
      if (!cb) {
        stay.push(kept);
        return;
      }
      (parent.absoluteChildren = parent.absoluteChildren || []).push({
        id: kept,
        left: px(cb.x - P.x),
        top: px(cb.y - P.y),
        width: px(cb.w),
        height: px(cb.h),
      });
    });
    markSkip(shell, "text shell");
    next.length = 0;
    next.push(...stay);
    changed = true;
    break;
  }
  if (changed) parent.order = next;
}

// The component is the painted card. An unpainted digest root around it is not a layer.
let componentRoot = roots[0] || null;
for (const rootId of fixed ? [] : roots) {
  const root = planOf(rootId);
  if (!root || root.kind !== "frame" || painted(nodes[rootId])) continue;
  if (!root.order || root.order.length !== 1) continue;
  const child = planOf(root.order[0]);
  if (!child || child.kind !== "frame" || !paintedSelf(nodes[child.id])) continue;
  if (!fillsParent(root, child)) continue;
  markSkip(root, "unpainted component root");
  componentRoot = child.id;
}

function renamePlan(plan) {
  if (!plan || plan.kind === "skip") return;
  const n = nodes[plan.id];
  if (plan.synthetic) {
    const holdsCard = (id) => {
      const p = planOf(id);
      if (!p || p.kind === "skip") return false;
      if (p.kind === "instance" && p.component === "card") return true;
      return (p.order || []).some(holdsCard);
    };
    plan.name = holdsCard(plan.id) ? `Cards ${plan.id}` : `Row ${plan.id}`;
    return;
  }
  if (!n) return;
  if (plan.kind === "text" || plan.kind === "leaf" || plan.kind === "instance") {
    plan.name = layerName(n, plan);
    return;
  }
  const kids = [...(plan.order || []), ...((plan.absoluteChildren || []).map((ch) => ch.id))].map(planOf).filter((k) => k && k.kind !== "skip");
  const only = kids.length === 1 ? kids[0] : null;
  const onlyNode = only && nodes[only.id];
  const holdsCard = (id) => {
    const p = planOf(id);
    if (!p || p.kind === "skip") return false;
    if (p.kind === "instance" && p.component === "card") return true;
    return (p.order || []).some(holdsCard);
  };
  const holdsTitle = (id) => {
    const p = planOf(id);
    if (!p || p.kind === "skip") return false;
    if (p.kind === "text" && nodes[p.id] && /^h[1-6]$/.test(nodes[p.id].tag) && !cardDigest) return true;
    return (p.order || []).some(holdsTitle);
  };
  if (n.tag === "nav") plan.name = `Navigation ${plan.id}`;
  else if (plan.id === componentRoot && cardDigest) plan.name = `Card ${plan.id}`;
  else if (only && only.kind === "text" && onlyNode && /^h[1-6]$/.test(onlyNode.tag)) plan.name = `${cardDigest ? "Card title" : "Title"} ${plan.id}`;
  else if (only && only.kind === "text") plan.name = `${cardDigest ? "Card text" : "Intro"} ${plan.id}`;
  else if (holdsCard(plan.id) && (plan.order || []).some((id) => {
    const walk = (cur) => {
      const p = planOf(cur);
      if (!p || p.kind === "skip") return false;
      if (p.kind === "instance" && p.component === "button") return true;
      return (p.order || []).some(walk);
    };
    return walk(id);
  }) && !holdsTitle(plan.id)) plan.name = `Carousel ${plan.id}`;
  else if (holdsCard(plan.id) && !holdsTitle(plan.id)) plan.name = `Cards ${plan.id}`;
  else if (plan.absoluteChildren && plan.absoluteChildren.some((ch) => nodes[ch.id] && nodes[ch.id].tag === "img")) plan.name = `Photo ${plan.id}`;
  else if (kids.length && kids.every((k) => k.kind === "instance" && k.component === "button")) plan.name = `Controls ${plan.id}`;
  else if (cardDigest && kids.some((k) => k.kind === "leaf" && nodes[k.id] && nodes[k.id].tag === "svg") && kids.some((k) => k.kind === "text" && nodes[k.id] && /^h[1-6]$/.test(nodes[k.id].tag))) plan.name = `Card header ${plan.id}`;
  else if (roots.includes(plan.id) || plan.id === componentRoot) plan.name = `Section ${plan.id}`;
  else if (plan.absoluteChildren && plan.absoluteChildren.length && !(plan.order || []).length) plan.name = `Decoration ${plan.id}`;
  else if (cardDigest && plan.direction === "horizontal") plan.name = `Card footer ${plan.id}`;
  else if (plan.layout === "grid" || plan.direction === "horizontal") plan.name = `Row ${plan.id}`;
  else if (buttonRootName(n)) plan.name = layerName(n, plan);
  else plan.name = `Content ${plan.id}`;
}
function buttonRootName(n) {
  const own = (d.component && d.component.rootIds) || [];
  return own.includes(n.id) && (n.role === "control" || n.tag === "button");
}
for (const p of plans) renamePlan(p);

// Layers come last, so no loop above sees their ids. Each drawn ::before or
// ::after is a frame of its own, listed in its host's absoluteChildren. Its
// plan entry follows the host.
const layerEntries = new Map();
for (const plan of [...plans]) {
  if (plan.kind === "skip" || plan.kind === "instance") continue;
  const n = nodes[plan.id];
  const layers = n ? drawnPseudos(n) : [];
  if (!layers.length) continue;
  const H = box(n);
  if (plan.kind === "leaf") {
    plan.kind = "frame";
    plan.notes = [];
  }
  let target = plan;
  if (plan.kind === "text") {
    if (!plan.wrapper) plan.wrapper = { padding: "0px 0px 0px 0px", carries: "fill, border, radius, and padding of this node; the text layer inside carries the type" };
    target = plan.wrapper;
  }
  const pictures = (target.absoluteChildren || []).map((ch) => ch.id).filter((id) => nodes[id] && ["img", "picture", "video"].includes(nodes[id].tag));
  const notes = [];
  const entries = [];
  for (const l of layers) {
    const childId = `${plan.id}${l.name}`;
    const order = l.name === "::before"
      ? (pictures.length ? `above ${pictures.join(", ")}, below everything else` : "below every other layer")
      : "above every other layer";
    (target.absoluteChildren = target.absoluteChildren || []).push({
      id: childId, left: px(l.left), top: px(l.top), width: px(l.width), height: px(l.height), order,
    });
    const covers = l.left <= 1 && l.top <= 1 && l.left + l.width >= H.w - 1 && l.top + l.height >= H.h - 1;
    const label = covers ? "Overlay" : (l.width <= 2 || l.height <= 2) ? "Line" : "Shape";
    const entry = {
      id: childId, tag: l.name, kind: "layer", name: `${label} ${childId}`, width: px(l.width), height: px(l.height),
    };
    if (l.gradient) {
      const g = framerGradient(l.gradient, l.width, l.height, l.colour);
      if (g.fill) entry.fill = g.fill;
      else notes.push(g.note);
    } else if (l.colour) entry.fill = l.colour;
    if (l.opacity !== 1) entry.opacity = l.opacity;
    entries.push(entry);
    notes.push(...l.notes);
  }
  if (notes.length) plan.notes = [...(plan.notes || []), ...notes];
  layerEntries.set(plan.id, entries);
}
for (const [hostId, entries] of layerEntries) {
  const at = plans.findIndex((p) => p.id === hostId);
  if (at < 0) throw new Error(`layer host ${hostId} is not in the plan`);
  plans.splice(at + 1, 0, ...entries);
}

// A node's own gradient is the fill of its frame, leaf or text wrapper. Plain colours stay as they are.
for (const plan of plans) {
  if (plan.kind !== "frame" && plan.kind !== "leaf" && plan.kind !== "text") continue;
  const n = nodes[plan.id];
  const css = n && nodeGradient(n);
  if (!css) continue;
  const target = plan.kind === "text" ? plan.wrapper : plan;
  if (!target) throw new Error(`text ${plan.id} has a gradient but no wrapper`);
  let g;
  if (n.layout && n.layout.display === "inline") {
    g = { note: `Gradient "${css}" is on an inline box, which CSS paints line by line. Record it under Missing.` };
  } else {
    const b = box(n);
    g = framerGradient(css, b.w, b.h, nodeUnder(n));
  }
  if (g.fill) target.fill = g.fill;
  else plan.notes = [...(plan.notes || []), g.note];
}

const out = { digest: d.component && d.component.id, componentRoot, generatedFrom: "measured geometry (border boxes)", plans };
const json = JSON.stringify(out, null, 1);
if (outFile) { mkdirSync(dirname(outFile), { recursive: true }); writeFileSync(outFile, json); }
else process.stdout.write(json + "\n");
