#!/usr/bin/env node
// Framer layout plan from measured geometry.
//
// CSS spacing (margins, collapse, negative margins, box-sizing, gap with
// justify-content) does not map one to one onto Framer stacks. Measured border
// boxes do. This script reads one digest and writes, per container node, the
// Framer stack that reproduces the measured child positions: direction,
// padding, gap, spacers, alignment, distribution, and width/height modes.
//
// Usage: node scripts/digest/layout-plan.mjs <digest.json> [--out plan.json]

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";

const args = process.argv.slice(2);
const file = args[0];
if (!file) {
  console.error("usage: layout-plan.mjs <digest.json> [--out plan.json]");
  process.exit(2);
}
const outIdx = args.indexOf("--out");
const outFile = outIdx >= 0 ? args[outIdx + 1] : null;

const d = JSON.parse(readFileSync(file, "utf8"));
const nodes = d.nodes;
const EPS = 1; // px tolerance for "equal"
// The fill rule for one-line text only runs below the desktop width, so the 1200 plan stays as built.
const narrowCapture = ((d.capture && d.capture.viewport && d.capture.viewport.width) || 1200) < 1200;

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
function componentKind(n) {
  const classes = n.classes || [];
  if (n.tag === "a" && classes.some((cl) => cl === "btn" || cl.startsWith("btn-"))) return "button";
  if (classes.includes("card")) return "card";
  return null;
}

function instanceLabel(id) {
  const parts = [];
  const collect = (cur, depth) => {
    if (depth > 6) return;
    const n = nodes[cur];
    if (!n) return;
    for (const t of n.content || []) if (typeof t === "string" && t.trim()) parts.push(t.trim());
    for (const cid of childIds(n)) collect(cid, depth + 1);
  };
  collect(id, 0);
  return parts.join(" ").replace(/\s+/g, " ").slice(0, 80);
}

function isMixedText(n) {
  const runs = (n.text && n.text.runs) || [];
  if (!runs.length || isTextLeaf(n)) return false;
  const ids = runNodeIds(n);
  const own = ids.has(n.id) || childIds(n).some((cid) => ids.has(cid) && nodes[cid] && isInline(nodes[cid]));
  return own;
}

const hasFill = (n) => {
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

// Not a layer: no visible box and nothing inside it.
function isInvisible(n) {
  if (!hasBox(n)) return true;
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
  if (wrapping && !cleanGrid) return planRows(plan, n, P, pad, flow, rs);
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
  if (items.length > 1 && uniform && base > EPS && Math.abs(padStart) <= EPS && Math.abs(padEnd) <= EPS && horizontal) {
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
  const push = (p) => { plans.push(p); planById[p.id] = p; return p; };
  const ck = componentKind(n);
  if (ck) {
    const b = box(n);
    push({ id, tag: n.tag, kind: "instance", component: ck, label: instanceLabel(id), width: px(b.w), height: px(b.h) });
    return;
  }
  if (isTextLeaf(n)) {
    push(planText(n, parent, parent && planById[parent.id]));
    return;
  }
  if (!childIds(n).length) {
    const b = box(n);
    plans.push({ id, tag: n.tag, kind: "leaf", width: px(b.w), height: px(b.h) });
    return;
  }
  const cp = push(planContainer(n));
  if (cp.rowFrames) cp.rowFrames.forEach((r) => plans.push(r));
  if (isMixedText(n)) {
    cp.ownText = { lines: null, width: "auto", note: "this node's own glyphs need a text layer in this frame, next to its element children in source order; the plan's padding and gap came from the element children only, so take the gap between icon and text from the screenshot" };
  }
  for (const cid of childIds(n)) walk(cid, n);
}
roots.forEach((r) => walk(r, null));

const out = { digest: d.component && d.component.id, generatedFrom: "measured geometry (border boxes)", plans };
const json = JSON.stringify(out, null, 1);
if (outFile) { mkdirSync(dirname(outFile), { recursive: true }); writeFileSync(outFile, json); }
else process.stdout.write(json + "\n");
