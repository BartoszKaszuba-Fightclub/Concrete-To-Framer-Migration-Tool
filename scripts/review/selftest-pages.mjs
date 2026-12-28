#!/usr/bin/env node
// The page and picture part of the self-test. It plants mistakes in a real frozen page and in its pictures,
// and checks that the review names each one and stays silent about the rest.
//
//   node scripts/review/selftest-pages.mjs --part pages|pictures --site <site> [--only "<mistake>"] [--verbose]
//
// pageMistakes(site) changes the frozen copy by script, one target at a time. A change counts only when a
// visitor sees it: the picture of the area around the target must change. pictureMistakes(site) changes the
// pictures in one page load per group and judges them with real pixels, as review.mjs does.
// Each export starts its own browser and returns { lines, failing }. Exit code: 0 when no line fails,
// 1 when one fails, 2 for bad input.

import { readFileSync, writeFileSync, mkdtempSync, rmSync, existsSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";
import { launch } from "./lib/browser.mjs";
import { openFrozen, readNodes } from "./lib/frozen.mjs";
import { collect } from "./lib/collect.mjs";
import { match } from "./lib/match.mjs";
import { check } from "./lib/checks.mjs";
import { closeUpPairs, closeUps, SAME_PICTURE, CLOSE_UP } from "./lib/pixels.mjs";
import { alonePictures, aloneSamePictures } from "./lib/graphics.mjs";
import { judge, insideOf, boxAround, measureOf, VISIBLE } from "./selftest-judge.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const REVIEW = join(resolve(HERE, "../.."), "Database", "review");
const FILE = fileURLToPath(import.meta.url);
// At most this many candidates are tried for one target before the search gives up on that start.
const TRIES = 15;
// Where the targets of one mistake lie in the list of candidates, as shares of it. One per site is enough in the normal
// run: this part proves that the measuring sees the change in a real page, on two sites. The data part plants the same
// mistakes in many places. With --all (see selftest.mjs) there are three per site.
const AT = process.env.SELFTEST_PER_KIND === "Infinity" || process.argv.includes("--all") ? [0.2, 0.5, 0.8] : [0.5];
// The picture around a target that a visitor's change must show, in px.
const MARGIN = 40;
const NEAR = 300;
// The layout measures that move when a mistake moves things around the target.
const LAYOUT = ["gap", "padding", "size", "section-height", "overflow", "overlap", "order", "wrap", "clipping"];
// Transitions run in the time between two pictures and would make a change look different than it is.
const NO_TRANSITIONS = "*, *::before, *::after { transition: none !important; }";

// ---------------------------------------------------------------- part A: mistakes in the page

// name: the mistake. kind: the kind of item it changes. op: what applyPageChange does. named: the measures that
// name it. mayChange: measures that may also fail anywhere. needs: a rule for the candidates. gone: a text that
// disappears, which may take its box with it.
export const PAGE_MISTAKES = [
  { name: "text gone (display none)", kind: "text", op: "display", named: ["text-there"], gone: true },
  { name: "text hidden (visibility)", kind: "text", op: "visibility", named: ["text-there"], gone: true },
  { name: "text transparent (opacity 0)", kind: "text", op: "opacity0", named: ["text-there"], gone: true },
  { name: "text under an opaque box", kind: "text", op: "cover", named: ["text-there"] },
  { name: "font-size +1", kind: "text", op: "font-size", named: ["font-size"] },
  { name: "font-weight 400 or 700", kind: "text", op: "font-weight", named: ["font-weight"], needs: "weight" },
  { name: "line-height +2", kind: "text", op: "line-height", named: ["line-height"] },
  { name: "letter-spacing +0.3", kind: "text", op: "letter-spacing", named: ["letter-spacing"] },
  { name: "text colour 6 steps", kind: "text", op: "colour", named: ["text-colour"] },
  { name: "font family serif", kind: "text", op: "family", named: ["font"], mayChange: ["font-weight"] },
  { name: "text-transform uppercase", kind: "text", op: "uppercase", named: ["words"], needs: "lower" },
  { name: "text half as wide", kind: "text", op: "narrow", named: ["wrap", "size", "text-width", "clipping"] },
  { name: "20 px more padding in a box", kind: "box", op: "padding", named: ["padding", "size", "gap"], needs: "holds" },
  { name: "20 px more space above a text", kind: "text", op: "gap", named: ["gap", "padding"] },
  { name: "background colour of a box", kind: "box", op: "fill", named: ["fill"] },
  { name: "border of a box", kind: "box", op: "border", named: ["border"] },
  { name: "radius of a box", kind: "box", op: "radius", named: ["radius"] },
  { name: "shadow of a box", kind: "box", op: "shadow", named: ["shadow"] },
  { name: "opacity 0.5 of a box", kind: "box", op: "opacity", named: ["opacity"] },
  { name: "text 30 px up over the thing above", kind: "text", op: "overlap", named: ["overlap", "order", "gap", "padding", "clipping"], needs: "above" },
  { name: "box half as high, overflow hidden", kind: "box", op: "clip", named: ["clipping", "size", "text-there", "graphic-there", "box-there"], mayChange: ["radius", "overlap"], needs: "holds" }, // a picture that is cut loses its round corners; a text that is cut keeps its whole box, and the next section can lie over the hidden part
];

// Runs in the page: applies one change to the element with the attribute value. Returns the old style attribute
// so that restorePageChange can put it back.
function applyPageChange(args) {
  window.__selftestNode = null;
  window.__selftestHref = null;
  let oldOverride;
  let el = document.querySelector(`[${args.attr}="${args.index}"]`);
  let pseudo = null;
  if (!el && args.op === "nofilter") {
    for (const which of ["before", "after"]) {
      const owner = document.querySelector(`[data-rv-${which}="${args.index}"]`);
      if (owner) { el = owner; pseudo = `::${which}`; break; }
    }
  }
  if (!el) return { missing: true };
  const old = el.getAttribute("style");
  const cs = getComputedStyle(el);
  const set = (p, v) => el.style.setProperty(p, v, "important");
  const num = (v) => parseFloat(v) || 0;
  switch (args.op) {
    case "display": set("display", "none"); break;
    case "visibility": set("visibility", "hidden"); break;
    case "opacity0": set("opacity", "0"); break;
    case "cover": {
      // A layer in the colour of the background, placed exactly over the text.
      // On the line box that collect measures, not on the element: a line box taller than the element would stay seen.
      const [x, y, w, h] = args.box;
      const div = document.createElement("div");
      div.setAttribute("data-selftest", "cover");
      div.style.cssText = `position:absolute;left:0px;top:0px;width:${w}px;height:${h}px;background:${args.colour};z-index:2147483000;pointer-events:none;`;
      // Inside the element itself, which the capture lists: a layer in a parent the capture does not list covers nothing.
      el.appendChild(div);
      const at = div.getBoundingClientRect();
      div.style.left = `${x - scrollX - at.left}px`;
      div.style.top = `${y - scrollY - at.top}px`;
      break;
    }
    case "font-size": set("font-size", `${num(cs.fontSize) + 1}px`); break;
    case "font-weight": set("font-weight", String(args.weight)); break;
    case "line-height": set("line-height", `${(cs.lineHeight === "normal" ? num(cs.fontSize) * 1.2 : num(cs.lineHeight)) + 2}px`); break;
    case "letter-spacing": set("letter-spacing", `${num(cs.letterSpacing) + 0.3}px`); break;
    case "colour": {
      const c = cs.color.match(/[\d.]+/g).map(Number);
      c[0] = c[0] >= 250 ? c[0] - 6 : c[0] + 6;
      set("color", `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${c[3] ?? 1})`);
      break;
    }
    case "family": set("font-family", "serif"); break;
    case "uppercase": set("text-transform", "uppercase"); break;
    case "narrow": { const w = el.getBoundingClientRect().width; set("display", "block"); set("width", `${w * 0.5}px`); break; }
    case "padding": set("padding-left", `${num(cs.paddingLeft) + 20}px`); break;
    case "gap": set("margin-top", `${num(cs.marginTop) + 20}px`); break;
    case "fill": set("background-color", "rgb(255, 0, 0)"); break;
    case "border": set("border", "3px solid rgb(255, 0, 0)"); break;
    case "radius": {
      // Round corners become square; square ones become fully round, so that the change is always visible.
      const r = el.getBoundingClientRect();
      const short = Math.min(r.width, r.height);
      const round = num(cs.borderTopLeftRadius) >= short / 2 - 0.5;
      set("border-radius", round ? "0px" : `${short / 2}px`);
      break;
    }
    case "shadow": set("box-shadow", "0px 4px 12px rgba(0, 0, 0, 0.5)"); break;
    case "opacity": set("opacity", "0.5"); break;
    case "overlap": set("margin-top", "-30px"); break;
    case "clip": { const h = el.getBoundingClientRect().height; set("height", `${h * 0.5}px`); set("overflow", "hidden"); break; }
    case "field-box": {
      // The field gets a parent with its size, fill, border and radius. The field keeps its text, but it has no fill and
      // no border of its own, and it sits 28 px lower and 40 px narrower inside the parent.
      const r = el.getBoundingClientRect();
      const wrap = document.createElement("div");
      wrap.setAttribute("data-selftest", "wrap");
      wrap.style.cssText = `position:relative;box-sizing:border-box;display:block;width:${r.width}px;height:${r.height}px;background:${cs.backgroundColor};border-style:${cs.borderTopStyle};border-width:${cs.borderTopWidth};border-color:${cs.borderTopColor};border-radius:${cs.borderTopLeftRadius};`;
      el.parentNode.insertBefore(wrap, el);
      wrap.appendChild(el);
      set("box-sizing", "border-box");
      set("border", "0px none");
      set("background", "transparent");
      set("width", `${r.width - 40}px`);
      set("position", "relative");
      set("top", "28px");
      break;
    }
    case "line-fill": {
      // A line drawn with a border becomes a line drawn with a fill: the border goes, and the element is as high as the
      // border was and takes its colour as its background.
      const sides = ["Top", "Right", "Bottom", "Left"].map((side) => ({ w: num(cs[`border${side}Width`]), c: cs[`border${side}Color`] }));
      const best = sides.reduce((x, y) => (y.w > x.w ? y : x));
      set("border", "0px none");
      set("height", `${best.w}px`);
      set("background-color", best.c);
      break;
    }
    case "href-script": {
      // The address "#" becomes a script address: the element still looks like a link and a visitor sees the same.
      const a = el.closest("a");
      if (!a || a.getAttribute("href") !== "#") return { missing: true };
      window.__selftestNode = a;
      window.__selftestHref = a.getAttribute("href");
      oldOverride = a.getAttribute("style");
      a.setAttribute("href", "javascript:void(0)");
      break;
    }
    case "nofilter": {
      if (pseudo) {
        // The owner marks the pseudo-element: its own rule takes the filter away, and restorePageChange removes the rule.
        const rule = document.createElement("style");
        rule.setAttribute("data-selftest", "pseudo");
        rule.textContent = `[data-rv-${pseudo.slice(2)}="${args.index}"]${pseudo} { filter: none !important; }`;
        document.head.appendChild(rule);
        break;
      }
      // The filter that gives the item its blur or brightness: on the element itself, or on the nearest parent that has it.
      let node = el;
      while (node && !(getComputedStyle(node).filter || "none").includes(args.fn)) node = node.parentElement;
      if (!node) return { missing: true };
      window.__selftestNode = node;
      oldOverride = node.getAttribute("style");
      node.style.setProperty("filter", "none", "important");
      break;
    }
    case "icon-colour": set("background-color", args.colour); break;
    case "photo": { const parts = cs.objectPosition.split(" "); parts[0] = "0%"; set("object-position", parts.join(" ")); break; }
    case "shift": set("transform", "translateX(0.5px)"); break;
    case "font-name": {
      // The text names the copy of its font file under another family name, drawn at the copy's weight (see installFontCopies).
      set("font-family", `"${args.family}", ${cs.fontFamily}`);
      set("font-weight", String(args.weight));
      break;
    }
    default: throw new Error(`unknown op ${args.op}`);
  }
  return { old: oldOverride !== undefined ? oldOverride : old };
}

function restorePageChange(args) {
  // A parent that a change added goes too: its child returns to its place first.
  document.querySelectorAll('[data-selftest="wrap"]').forEach((wrap) => {
    if (wrap.firstElementChild) wrap.parentNode.insertBefore(wrap.firstElementChild, wrap);
  });
  // A layer that a change added goes too; only one change is in the page at a time.
  document.querySelectorAll("[data-selftest]").forEach((node) => node.remove());
  const node = window.__selftestNode || document.querySelector(`[${args.attr}="${args.index}"]`);
  window.__selftestNode = null;
  if (!node) return false;
  if (window.__selftestHref !== null && window.__selftestHref !== undefined) node.setAttribute("href", window.__selftestHref);
  window.__selftestHref = null;
  if (args.old === null || args.old === undefined) node.removeAttribute("style");
  else node.setAttribute("style", args.old);
  return true;
}

// The weight a visitor sees after the change: 400 when the text is bold now, else 700. The change needs a font
// file for that weight, or a family with no file from 600 up (then the browser makes the bold itself).
function weightPlan(item, fonts) {
  const target = item.style.weightSeen >= 600 ? 400 : 700;
  const family = item.style.family;
  const loaded = (w) => fonts.some((f) => f.family === family && Number(f.weight) === w && f.style === "normal" && f.status === "loaded");
  const anyFrom600 = fonts.some((f) => f.family === family && Number(f.weight) >= 600 && f.status === "loaded");
  return { target, ok: loaded(target) || (target === 700 && !anyFrom600) };
}

// The gap to the visible thing right above a text, or Infinity when nothing lies above it.
function gapAbove(source, s) {
  const [x, y, w] = source.items[s].box;
  let best = Infinity;
  for (const o of source.items) {
    if (o.i === s || o.outside || !(o.shown >= VISIBLE)) continue;
    const [ox, oy, ow, oh] = o.box;
    if (oy + oh > y + 1 || ox >= x + w || ox + ow <= x) continue;
    best = Math.min(best, y - (oy + oh));
  }
  return best;
}

// Whether an item may be a target of a mistake. Candidates are visible, matched and not outside the sections.
function candidate(m, item, ctx) {
  if ((m.kind !== "any" && item.kind !== m.kind) || (item.sub === "pseudo" && !(m.op === "nofilter" && m.fn === "blur")) || !(item.shown >= VISIBLE) || item.outside || !ctx.sOf.has(item.i)) return false;
  const s = ctx.sOf.get(item.i);
  switch (m.needs) {
    case "lower": return /[a-z]/.test(item.text || "");
    case "weight": return weightPlan(item, ctx.fonts).ok;
    case "holds": return insideOf(ctx.source, s).length > 0;
    case "above": return gapAbove(ctx.source, s) <= 30;
    case "framed": return framed(item);
    case "line": return item.line === true && item.box[3] <= 2 && !(item.fill != null && item.fill[3] > 0) && Object.values(item.border ?? {}).some((side) => side && side.w > 0);
    case "hash": return ctx.hashItems.has(item.i);
    case "blur": return item.blur > 0;
    case "bright": {
      // The filter stands on a parent: only the outermost items with a brightness are candidates.
      const inside = (o) => o.i !== item.i && o.bright < 1 && o.box[0] <= item.box[0] && o.box[1] <= item.box[1]
        && o.box[0] + o.box[2] >= item.box[0] + item.box[2] && o.box[1] + o.box[3] >= item.box[1] + item.box[3]
        && o.box[2] * o.box[3] > item.box[2] * item.box[3];
      return item.bright < 1 && !ctx.items.some(inside);
    }
    case "icon": {
      // The icon stands directly on this box: the box around the icon in the source is this box.
      const g = item.fill != null && item.fill[3] > 0 ? iconInside(item, ctx.items) : null;
      return g !== null && ctx.sOf.has(g.i) && boxAround(ctx.source, ctx.sOf.get(g.i)) === ctx.sOf.get(item.i);
    }
    case "cover": return item.fit === "cover" && item.shown >= 0.98 && item.box[2] >= 200 && item.box[3] >= 150;
    case "letters": {
      // A text whose font has its letters measured, that is a font file that loaded.
      const st = item.style;
      return Boolean(st) && ctx.letters.some((r) => r.family === st.family && r.weight === st.weightSeen && r.italic === (st.italic === true));
    }
    default: return true;
  }
}

// One screenshot of a region of the page, as the browser draws it (the part below the fold too).
async function shot(cdp, region) {
  const r = await cdp.send("Page.captureScreenshot", {
    format: "png", clip: { x: region[0], y: region[1], width: region[2], height: region[3], scale: 1 }, captureBeyondViewport: true, optimizeForSpeed: true,
  });
  return r.data;
}

// The area a visitor looks at for a target: the target and the box around it, with a margin, inside the page. Of a
// large box only the part near the target counts.
function regionOf(source, first, bOf, item, s) {
  let [x0, y0, x1, y1] = [item.box[0], item.box[1], item.box[0] + item.box[2], item.box[1] + item.box[3]];
  const around = boxAround(source, s);
  if (around != null && bOf.has(around)) {
    const [bx, by, bw, bh] = first.items[bOf.get(around)].box;
    x0 = Math.max(x0 - NEAR, Math.min(x0, bx)); y0 = Math.max(y0 - NEAR, Math.min(y0, by));
    x1 = Math.min(x1 + NEAR, Math.max(x1, bx + bw)); y1 = Math.min(y1 + NEAR, Math.max(y1, by + bh));
  }
  const left = Math.max(0, Math.floor(x0 - MARGIN));
  const top = Math.max(0, Math.floor(y0 - MARGIN));
  const right = Math.min(first.page.width, Math.ceil(x1 + MARGIN));
  const bottom = Math.min(first.page.height, Math.ceil(y1 + MARGIN));
  return [left, top, right - left, bottom - top];
}

// The colour of the background behind a text: the fill of the box around it, or white when there is none.
function coverColour(source, first, bOf, s) {
  const around = boxAround(source, s);
  const fill = around != null && bOf.has(around) ? first.items[bOf.get(around)].fill : null;
  return fill && fill[3] > 0 ? `rgba(${fill[0]}, ${fill[1]}, ${fill[2]}, ${fill[3]})` : "rgb(255, 255, 255)";
}

// Applies the change, and returns the build as collect sees it when a visitor sees the change. Otherwise the
// change is undone at once and { visible: false } is returned.
async function tryChange(page, cdp, m, item, region, ids, extra) {
  const attr = `data-rv-${m.kind}`;
  // The change is visible when the picture of the area differs with it, and is the first picture again without it.
  // An area that also changes on its own says nothing, so it is tried again, three times at most.
  for (let tries = 0; tries < 3; tries++) {
    const before = await shot(cdp, region);
    const change = await page.evaluate(applyPageChange, { attr, index: item.i, op: m.op, ...extra });
    if (change.missing) return { missing: true };
    // Right after a change the browser can still draw something else in the area.
    await page.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok))));
    const after = await shot(cdp, region);
    const cur = after === before ? null : await page.evaluate(collect, { ids, mark: false });
    await page.evaluate(restorePageChange, { attr, index: item.i, old: change.old });
    if (cur === null) return { visible: false };
    if (await shot(cdp, region) === before) return { visible: true, cur, shots: extra.pixels ? { region, before, after } : null };
  }
  return { visible: false };
}

// The new checks of one change: failed now and not before, or failed with another value.
function changedChecks(before, checks) {
  return checks.filter((c) => c.ok === false && (before.get(c.id)?.ok !== false || JSON.stringify(before.get(c.id).actual) !== JSON.stringify(c.actual)));
}

// Part A of the self-test on one site. Each target is changed alone: the change is judged, then undone.
export async function pageMistakes(site, options = {}) {
  const tmp = mkdtempSync(join(tmpdir(), "selftest-pages-"));
  const { only = null, verbose = false } = options;
  const dir = join(REVIEW, site, "1440");
  if (!existsSync(join(dir, "source.json"))) throw new Error(`no frozen copy for ${site} at ${dir}`);
  const source = JSON.parse(readFileSync(join(dir, "source.json"), "utf8"));
  const ids = readNodes(dir);
  const lines = [];
  let failing = 0;
  const browser = await launch();
  try {
    const { page } = await openFrozen(browser, dir);
    try {
      await page.addStyleTag({ content: NO_TRANSITIONS });
      const cdp = await page.context().newCDPSession(page);
      const pix = { browser, tmp, n: 0 };
      const first = await page.evaluate(collect, { ids, mark: true });
      // The letters of the source fonts are measured in the same browser, as review.mjs does; the frozen file stays as it is.
      source.page.letters = first.page.letters;
      const baseMatch = match(source, first, null);
      const baseChecks = check(source, first, baseMatch, null, {});
      const before = new Map(baseChecks.map((c) => [c.id, c]));
      const failedBefore = baseChecks.filter((c) => c.ok === false);
      const unchangedOk = failedBefore.length === 0;
      if (!unchangedOk) failing++;
      lines.push(`${unchangedOk ? "ok  " : "FAIL"}  page ${site}: failed checks on the unchanged page: ${failedBefore.length}`);
      for (const c of failedBefore.slice(0, 3)) lines.push(`      ${c.id} expected ${c.expected} actual ${c.actual}`);

      const sOf = new Map(baseMatch.pairs.map((p) => [p.b, p.s]));
      const bOf = new Map(baseMatch.pairs.map((p) => [p.s, p.b]));
      const hashItems = new Set(await page.evaluate(() => [...document.querySelectorAll("[data-rv-text],[data-rv-graphic],[data-rv-box],[data-rv-field]")]
        .filter((e) => e.closest("a")?.getAttribute("href") === "#")
        .map((e) => Number(e.getAttribute("data-rv-text") ?? e.getAttribute("data-rv-graphic") ?? e.getAttribute("data-rv-box") ?? e.getAttribute("data-rv-field")))));
      const ctx = { source, fonts: first.page.fonts, sOf, items: first.items, hashItems, letters: first.page.letters ?? [] };
      for (const m of PAGE_MISTAKES) {
        if (only && m.name !== only) continue;
        const result = await runMistake(m, { page, cdp, ids, source, first, before, bOf, ctx, verbose, site, pix });
        failing += result.failing;
        lines.push(...result.lines);
      }
      for (const m of PAGE_CHANGES) {
        if (only && m.name !== only) continue;
        const result = m.op === "shift"
          ? await shiftMistake(m, { page, cdp, ids, source, first, before, bOf, ctx, site, pix })
          : m.harmless ? await runHarmless(m, { page, cdp, ids, source, first, before, bOf, ctx, site, pix })
          : await runMistake(m, { page, cdp, ids, source, first, before, bOf, ctx, verbose, site, pix });
        failing += result.failing;
        lines.push(...result.lines);
      }
      const last = await page.evaluate(collect, { ids, mark: false });
      const restored = JSON.stringify(last.items) === JSON.stringify(first.items) && JSON.stringify(last.layers) === JSON.stringify(first.layers);
      if (!restored) failing++;
      lines.push(`${restored ? "ok  " : "FAIL"}  page ${site}: last collect equals the first one: ${restored}`);
    } finally {
      await page.context().close();
    }
  } finally {
    await browser.close();
  }
  rmSync(tmp, { recursive: true, force: true });
  return { lines, failing };
}

// One mistake: one to three targets (AT). Each target is judged on its own.
async function runMistake(m, { page, cdp, ids, source, first, before, bOf, ctx, verbose, site, pix }) {
  const lines = [];
  const cands = first.items.filter((it) => candidate(m, it, ctx));
  if (!cands.length) return { lines: [`none  page ${site} ${m.name}   no target`], failing: 0 };
  const targets = [];
  const used = new Set();
  for (const p of AT) {
    const start = Math.floor(p * cands.length);
    let tries = 0;
    for (let k = 0; k < cands.length && tries < TRIES; k++) {
      const item = cands[(start + k) % cands.length];
      if (used.has(item.i)) continue;
      tries++;
      const s = ctx.sOf.get(item.i);
      const mm = m.kind === "any" ? { ...m, kind: item.kind } : m;
      const region = regionOf(source, first, bOf, item, s);
      const colour = m.op === "icon-colour" ? await iconColourAt(page, cdp, item, region, first) : null;
      if (m.op === "icon-colour" && !colour) continue;
      const extra = {
        weight: m.op === "font-weight" ? weightPlan(item, ctx.fonts).target : null,
        colour: m.op === "cover" ? coverColour(source, first, bOf, s) : colour,
        box: m.op === "cover" ? item.box : null,
        fn: m.fn ?? null,
        pixels: !!m.pixels,
      };
      const got = await tryChange(page, cdp, mm, item, region, ids, extra);
      if (got.missing) {
        lines.push(`FAIL  page ${site} ${m.name}   no element with data-rv-${mm.kind}="${item.i}": the change was not made`);
        return { lines, failing: 1 };
      }
      if (!got.visible) continue;
      if (m.op === "icon-colour") {
        // The icon must be one flat colour on the changed box; otherwise it has more colours or its own background.
        const icon = iconInside(item, first.items);
        const rect = [icon.box[0] - region[0], icon.box[1] - region[1], icon.box[2], icon.box[3]];
        if ((await page.evaluate(flatShare, { png: got.shots.after, rect })) > 0.01) continue;
      }
      used.add(item.i);
      targets.push({ item, s, cur: got.cur, kind: mm.kind, shots: got.shots });
      break;
    }
  }
  let named = 0, noticed = 0, alarms = 0, roots = 0, failing = 0;
  const notes = [];
  for (const { item, s, cur, kind, shots } of targets) {
    const checks = await checksOf(pix, source, cur, shots, new Set([s, ...insideOf(source, s)]));
    const around = kind === "text" ? boxAround(source, s) : null;
    const sSet = new Set(kind === "text" ? [s, ...(around != null ? [around] : [])] : [s, ...insideOf(source, s)]);
    const section = source.items[s].section;
    // An element that is gone takes its own icon (a background or a pseudo-element of the same element) with it.
    const mayChange = [...(m.mayChange ?? []), ...(m.gone ? ["graphic-there"] : []), ...(m.gone && around != null ? ["box-there"] : [])];
    const j = judge(before, checks, { s: null, sSet, prefix: null, sec: section, named: m.named, mayChange, near: { sec: section, measures: LAYOUT }, move: false });
    if (j.named) named++;
    if (j.noticed) noticed++;
    alarms += j.alarms.length;
    roots += j.roots;
    if (!j.named || j.alarms.length) for (const c of changedChecks(before, checks).slice(0, 3)) notes.push(`      new: ${c.id} follows ${c.follows ?? "nothing"} expected ${c.expected} actual ${c.actual}`);
    if (!j.named && checks.pixels) for (const [k, v] of Object.entries(checks.pixels)) if (sSet.has(Number(k))) notes.push(`      close-up s ${k}: closeUp ${v.closeUp}, samePicture ${v.samePicture}, fill ${v.fill}, alone ${v.alone?.closeUp ?? null}`);
    if (!j.named) notes.push(`target s ${s} (${JSON.stringify(item.text ?? item.name ?? "").slice(0, 30)}): not named; ${JSON.stringify(checks.filter((c) => sSet.has(c.s) && m.named.includes(measureOf(c))).slice(0, 1)).slice(0, 160)}`);
    if (verbose) {
      lines.push(`      target s ${s} ${item.kind} at [${item.box.map(Math.round)}]: ${changedChecks(before, checks).length} new failed checks`);
      for (const c of changedChecks(before, checks)) lines.push(`        ${c.id} follows ${c.follows ?? "nothing"} expected ${c.expected} actual ${c.actual}`);
    }
  }
  if (!targets.length) return { lines: [`none  page ${site} ${m.name}   no target shows a change in 15 candidates`], failing: 0 };
  const passed = named === targets.length && noticed === targets.length && alarms === 0;
  if (!passed) failing++;
  const count = targets.length < AT.length ? ` (${targets.length} target${targets.length === 1 ? "" : "s"})` : "";
  lines.push(`${passed ? "ok  " : "FAIL"}  page ${site} ${m.name.padEnd(40)} named ${named}/${targets.length}, noticed ${noticed}/${targets.length}, false alarms ${alarms}, new problems ${(roots / targets.length).toFixed(1)} on average${count}`);
  if (!passed) for (const x of notes.slice(0, 8)) lines.push(`      ${x}`);
  return { lines, failing };
}

// ---------------------------------------------------------------- part A, second list: changes the brief names

// Changes of a frozen page that are named by what they look like, not by a site: each target is picked by its
// properties. harmless: a visitor sees the same, so no check may fail (and, where pixels is set, the picture of the
// area may not change visibly). Otherwise the named measures must fail, and the change must be visible.
// pixels: the close-ups of the changed items are measured from a picture of the area around the target.
export const PAGE_CHANGES = [
  { name: "field drawn by the box around it", kind: "field", op: "field-box", needs: "framed", harmless: true, pixels: true },
  { name: "line drawn with a fill instead of a border", kind: "box", op: "line-fill", needs: "line", harmless: true, pixels: true },
  { name: 'link to "#" becomes a script button', kind: "any", op: "href-script", needs: "hash", harmless: true, pixels: true },
  { name: "glow without blur", kind: "box", op: "nofilter", fn: "blur", needs: "blur", named: ["shadow"] },
  { name: "slide without its dark filter", kind: "any", op: "nofilter", fn: "brightness", needs: "bright", named: ["opacity"], mayChange: ["opacity"] },
  { name: "white icon on a white button", kind: "box", op: "icon-colour", needs: "icon", named: ["graphic-there"], mayChange: ["fill", "box-there"], pixels: true },
  { name: "photo cut in another way", kind: "graphic", op: "photo", needs: "cover", named: ["close-up"], pixels: true },
  { name: "half a pixel further", op: "shift", harmless: true },
  { name: "font file under another name and number", kind: "text", op: "font-name", needs: "letters", harmless: true, pixels: true, extra: (item) => fontNameExtra(item) },
];

// The copy of a text's font: its family under the copy's name, and the weight the copy is drawn at. A text that the browser
// makes bold keeps the weight it asks for, so the browser makes the same bold on the copy.
const fontNameExtra = (item) => ({
  family: `Zyxwv ${item.style.family}`,
  weight: item.style.fakeBold === true ? item.style.weight : item.style.weightSeen + 50,
});

// Gives the fonts of the page a second family name. For every @font-face rule of a family that a text uses, a copy under
// the name "Zyxwv <family>" with a weight 50 higher (a range stays a range) is added in one style element, so that the
// same file draws the same letters under another name. Returns the number of rules; 0 when the site has none.
async function installFontCopies(page, letters) {
  const families = [...new Set(letters.map((r) => r.family))];
  const loads = letters.map((r) => ({ family: r.family, weight: r.weight, italic: r.italic === true }));
  return page.evaluate(async ({ families, loads }) => {
    document.querySelectorAll('[data-selftest="fonts"]').forEach((node) => node.remove());
    const wanted = new Set(families);
    const rules = [];
    for (const link of document.querySelectorAll('link[rel~="stylesheet"]')) {
      const text = await (await fetch(link.href)).text();
      for (const block of text.match(/@font-face\s*\{[^}]*\}/g) ?? []) {
        const family = (/font-family:\s*([^;]+);/.exec(block)?.[1] ?? "").trim().replace(/^["']+|["']+$/g, "");
        if (!wanted.has(family)) continue;
        let rule = block.replace(/font-family:\s*[^;]+;/, `font-family: "Zyxwv ${family}";`);
        const declared = /font-weight:\s*([^;]+);/.exec(rule);
        const value = declared ? declared[1].trim() : "normal";
        const n = value === "normal" ? 400 : value === "bold" ? 700 : /^\d+$/.test(value) ? Number(value) : null;
        if (n !== null) {
          rule = declared ? rule.replace(/font-weight:\s*[^;]+;/, `font-weight: ${n + 50};`) : rule.replace("{", `{ font-weight: ${n + 50};`);
        }
        // Addresses that are relative to the style sheet become complete, so that the copy finds the same files.
        rule = rule.replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g, (all, _quote, address) => (address.startsWith("data:") ? all : `url("${new URL(address, link.href)}")`));
        rules.push(rule);
      }
    }
    const style = document.createElement("style");
    style.setAttribute("data-selftest", "fonts");
    style.textContent = rules.join("\n");
    document.head.appendChild(style);
    if (rules.length) await Promise.all(loads.map((l) => document.fonts.load(`${l.italic ? "italic " : ""}${l.weight + 50} 16px "Zyxwv ${l.family}"`)));
    return rules.length;
  }, { families, loads });
}

// A box with a solid fill or a border.
function framed(item) {
  const solid = item.fill != null && item.fill[3] > 0;
  const bordered = item.border != null && Object.values(item.border).some((side) => side && side.w > 0);
  return solid || bordered;
}

// The small picture or icon that lies inside a box, or null.
function iconInside(item, items) {
  const [x, y, w, h] = item.box;
  return items.find((g) => g.kind === "graphic" && g.sub !== "pseudo" && g.shown >= VISIBLE && g.box[2] <= 80 && g.box[3] <= 80 && g.box[2] > 8
    && g.box[0] >= x && g.box[1] >= y && g.box[0] + g.box[2] <= x + w && g.box[1] + g.box[3] <= y + h) ?? null;
}

// Runs in the page: the most common colour of the picture inside rect that differs from the fill, or null.
async function iconColour({ png, rect, fill }) {
  const img = new Image();
  img.src = `data:image/png;base64,${png}`;
  await img.decode();
  const canvas = document.createElement("canvas");
  canvas.width = img.width;
  canvas.height = img.height;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(img, 0, 0);
  const [x, y, w, h] = rect.map(Math.round);
  const data = ctx.getImageData(x, y, w, h).data;
  const counts = new Map();
  for (let o = 0; o < data.length; o += 4) {
    if (Math.abs(data[o] - fill[0]) + Math.abs(data[o + 1] - fill[1]) + Math.abs(data[o + 2] - fill[2]) <= 60) continue;
    const key = [data[o], data[o + 1], data[o + 2]].join(",");
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const best = [...counts].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))[0];
  return best ? best[0].split(",").map(Number) : null;
}

// The colour a picture icon has on the page, as the box behind it must take it: "rgb(...)", or null.
async function iconColourAt(page, cdp, item, region, first) {
  const icon = iconInside(item, first.items);
  if (!icon) return null;
  const rect = [icon.box[0] - region[0], icon.box[1] - region[1], icon.box[2], icon.box[3]];
  const c = await page.evaluate(iconColour, { png: await shot(cdp, region), rect, fill: item.fill });
  return c ? `rgb(${c.join(", ")})` : null;
}

// Runs in the page: the share of pixels in rect that differ by more than 24 (the library's level) from the most
// common colour of rect. 0 when the picture is one flat colour.
async function flatShare({ png, rect }) {
  const img = new Image();
  img.src = `data:image/png;base64,${png}`;
  await img.decode();
  const canvas = document.createElement("canvas");
  canvas.width = img.width;
  canvas.height = img.height;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(img, 0, 0);
  const [x, y, w, h] = rect.map(Math.round);
  const data = ctx.getImageData(x, y, w, h).data;
  const counts = new Map();
  for (let o = 0; o < data.length; o += 4) {
    const key = [data[o], data[o + 1], data[o + 2]].join(",");
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const mode = [...counts].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))[0];
  if (!mode) return 0;
  const [r, g, b] = mode[0].split(",").map(Number);
  let over = 0;
  for (let o = 0; o < data.length; o += 4) {
    if (Math.max(Math.abs(data[o] - r), Math.abs(data[o + 1] - g), Math.abs(data[o + 2] - b)) > 24) over++;
  }
  return over / (data.length / 4);
}

// Runs in the page: the share of pixels of two pictures (base64 PNGs) whose largest channel difference is above the
// library's own level (24, as lib/pixels.mjs DIFF_LEVEL), and the largest difference found.
async function changeStats({ a, b }) {
  const load = async (data) => {
    const img = new Image();
    img.src = `data:image/png;base64,${data}`;
    await img.decode();
    const canvas = document.createElement("canvas");
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0);
    return ctx.getImageData(0, 0, canvas.width, canvas.height);
  };
  const A = await load(a), B = await load(b);
  let over = 0, max = 0;
  for (let o = 0; o < A.data.length; o += 4) {
    const d = Math.max(Math.abs(A.data[o] - B.data[o]), Math.abs(A.data[o + 1] - B.data[o + 1]), Math.abs(A.data[o + 2] - B.data[o + 2]));
    if (d > max) max = d;
    if (d > 24) over++;
  }
  return { over, total: A.width * A.height, max };
}

// Applies the changes (one or more elements) and collects the page with them in place, then undoes them all. Each
// area's picture (region, before, after) is taken before and after the change when withPixels is set.
async function tryHarmless(page, cdp, ids, list, withPixels) {
  const befores = [];
  for (const t of list) befores.push(await shot(cdp, t.region));
  const done = [];
  for (const t of list) {
    const change = await page.evaluate(applyPageChange, { attr: `data-rv-${t.kind}`, index: t.index, op: t.op, ...t.extra });
    if (change.missing) {
      for (const d of done.reverse()) await page.evaluate(restorePageChange, { attr: `data-rv-${d.kind}`, index: d.index, old: d.old });
      return { missing: t };
    }
    done.push({ ...t, old: change.old });
  }
  const afters = [];
  for (const t of list) afters.push(await shot(cdp, t.region));
  const stats = [];
  if (withPixels) for (let k = 0; k < list.length; k++) stats.push(await page.evaluate(changeStats, { a: befores[k], b: afters[k] }));
  const cur = await page.evaluate(collect, { ids, mark: false });
  for (const d of done.reverse()) await page.evaluate(restorePageChange, { attr: `data-rv-${d.kind}`, index: d.index, old: d.old });
  const shots = list.map((t, k) => ({ region: t.region, before: befores[k], after: afters[k] }));
  return { stats, cur, shots };
}

// A change that a visitor must not see. Per target: with pixels, the picture of its area is compared first; then the
// whole page is checked, and no check may fail that did not fail before.
async function runHarmless(m, { page, cdp, ids, source, first, before, bOf, ctx, site, pix }) {
  const cands = first.items.filter((it) => candidate(m, it, ctx));
  // Without letters the review cannot see that another font name is the same font, so a missing target is a failure here.
  if (!cands.length && m.needs === "letters") return { lines: [`FAIL  page ${site} ${m.name}   no text has its letters measured`], failing: 1 };
  if (!cands.length) return { lines: [`none  page ${site} ${m.name}   no target`], failing: 0 };
  const lines = [];
  const used = new Set();
  let problems = 0, alarms = 0, targets = 0;
  for (const p of AT) {
    // The first place where a visitor sees no difference: a site can style a link and a button differently.
    let s = null, got = null, worst = null;
    for (let k = 0; k < cands.length && k < TRIES && got === null; k++) {
      const item = cands[(Math.floor(p * cands.length) + k) % cands.length];
      if (used.has(item)) continue;
      used.add(item);
      s = ctx.sOf.get(item.i);
      const list = [{ kind: item.kind, index: item.i, region: regionOf(ctx.source, first, bOf, item, s), op: m.op, extra: m.extra ? m.extra(item) : {} }];
      // The copies go in before each target, because restorePageChange takes every helper layer out again.
      if (m.op === "font-name") {
        const copies = await installFontCopies(page, first.page.letters ?? []);
        if (!copies) return { lines: [...lines, `none  page ${site} ${m.name}   no @font-face rule of its fonts on this site`], failing: 0 };
      }
      const tried = await tryHarmless(page, cdp, ids, list, !!m.pixels);
      if (tried.missing) { lines.push(`FAIL  page ${site} ${m.name}   no element with data-rv-${item.kind}="${item.i}": the change was not made`); problems++; continue; }
      const changed = m.pixels ? tried.stats[0].over / tried.stats[0].total : 0;
      if (changed > 1 - CLOSE_UP) worst = `${(100 * changed).toFixed(2)} % of pixels over 24, largest ${tried.stats[0].max}`;
      else got = tried;
    }
    if (got === null) {
      if (worst) { lines.push(`FAIL  page ${site} ${m.name}   no place where the change is harmless, for example target s ${s}: ${worst}`); problems++; }
      continue;
    }
    targets++;
    const fresh = changedChecks(before, await checksOf(pix, source, got.cur, m.pixels ? got.shots[0] : null, new Set([s])));
    alarms += fresh.length;
    if (fresh.length) {
      problems++;
      lines.push(`FAIL  page ${site} ${m.name}   target s ${s}: ${fresh.length} new failed checks`);
      for (const c of fresh.slice(0, 2)) lines.push(`      ${c.id} expected ${c.expected} actual ${c.actual}`);
    }
  }
  const count = targets < AT.length ? ` (${targets} target${targets === 1 ? "" : "s"})` : "";
  if (!problems) lines.push(`ok  page ${site} ${m.name.padEnd(40)} harmless${m.pixels ? ": the picture is the same" : ""}, new failed checks ${alarms}${count}`);
  return { lines, failing: problems ? 1 : 0 };
}

// The half-pixel move: five small pictures and five texts, moved together, each with a mark on the page. Harmless
// means: no new failed check on the page.
async function shiftMistake(m, { page, cdp, ids, source, first, before, bOf, ctx, site, pix }) {
  const marks = await page.evaluate(() => ({
    g: [...document.querySelectorAll("[data-rv-graphic]")].map((e) => e.getAttribute("data-rv-graphic")),
    t: [...document.querySelectorAll("[data-rv-text]")].map((e) => e.getAttribute("data-rv-text")),
  }));
  const pictures = first.items.filter((it) => it.kind === "graphic" && it.sub !== "pseudo" && it.shown >= VISIBLE && !it.outside && ctx.sOf.has(it.i) && it.box[2] <= 80 && it.box[3] <= 80 && marks.g.includes(String(it.i)));
  const texts = first.items.filter((it) => it.kind === "text" && it.sub !== "pseudo" && it.shown >= VISIBLE && !it.outside && ctx.sOf.has(it.i) && marks.t.includes(String(it.i)));
  if (!pictures.length || !texts.length) return { lines: [`none  page ${site} ${m.name}   no target`], failing: 0 };
  const pick = (list) => (list.length <= 5 ? list : Array.from({ length: 5 }, (_, k) => list[Math.floor((k + 0.5) * list.length / 5)]));
  const chosen = [...pick(pictures), ...pick(texts)];
  const list = chosen.map((it) => ({ kind: it.kind, index: it.i, region: regionOf(ctx.source, first, bOf, it, ctx.sOf.get(it.i)), op: "shift", extra: {} }));
  const got = await tryHarmless(page, cdp, ids, list, false);
  if (got.missing) return { lines: [`FAIL  page ${site} ${m.name}   no element with data-rv-${got.missing.kind}="${got.missing.index}": the change was not made`], failing: 1 };
  const fresh = changedChecks(before, await checksOf(pix, source, got.cur, null, new Set(chosen.map((it) => ctx.sOf.get(it.i)))));
  if (fresh.length) {
    const lines = [`FAIL  page ${site} ${m.name}   ${fresh.length} new failed checks`];
    for (const c of fresh.slice(0, 2)) lines.push(`      ${c.id} expected ${c.expected} actual ${c.actual}`);
    return { lines, failing: 1 };
  }
  const note = pictures.length < 5 || texts.length < 5 ? ` (${Math.min(5, pictures.length)} pictures, ${Math.min(5, texts.length)} texts)` : "";
  return { lines: [`ok  page ${site} ${m.name.padEnd(40)} harmless: new failed checks 0${note}`], failing: 0 };
}

// The close-ups of the changed items, measured on the area around the target only: the two pictures of that area
// (before and after the change) are written to their own files, and the boxes move into the area's coordinates.
// samePicture is not measured here (the graphics alone are not drawn in this part); the picture part covers it.
async function pixelsOf(pix, shots, matched, source, build, sSet) {
  const pairs = closeUpPairs(matched, source, build).filter((p) => sSet.has(p.s));
  if (!pairs.length) return {};
  const [x, y] = shots.region;
  const at = (b) => (b ? [b[0] - x, b[1] - y, b[2], b[3]] : null);
  const moved = pairs.map((p) => ({ ...p, sBox: at(p.sBox), bBox: at(p.bBox), sCover: p.sCover.map(at), bCover: p.bCover.map(at) }));
  pix.n += 1;
  const sourceFile = join(pix.tmp, `source-${pix.n}.png`);
  const buildFile = join(pix.tmp, `build-${pix.n}.png`);
  writeFileSync(sourceFile, Buffer.from(shots.before, "base64"));
  writeFileSync(buildFile, Buffer.from(shots.after, "base64"));
  const res = await closeUps(pix.browser, sourceFile, buildFile, moved);
  for (const v of Object.values(res)) v.samePicture = null;
  return res;
}

// The checks of a build. With shots (the area's pictures), the close-ups of the items in sSet are measured too.
async function checksOf(pix, source, build, shots, sSet) {
  const matched = match(source, build, null);
  const pixels = shots ? await pixelsOf(pix, shots, matched, source, build, sSet) : {};
  const checks = check(source, build, matched, null, pixels);
  checks.pixels = pixels;
  return checks;
}

// ---------------------------------------------------------------- part B: mistakes in pictures

// The measures that name each picture mistake (any of them fails for a target). mayChange: measures that may
// fail anywhere because of it.
export const PICTURE_RULES = {
  // Another picture must be called another picture. A close-up that differs is not enough.
  "photo replaced by another photo": { named: ["graphic-right"], mayChange: ["fill", "close-up"] },
  "logo replaced by a logo of the same size": { named: ["graphic-right"], mayChange: ["fill", "close-up"] },
  "two photos of the same size swapped": { named: ["graphic-right", "close-up"], mayChange: ["fill"] },
  "icon does not load": { named: ["graphic-there", "graphic-right", "close-up"], mayChange: [] },
  "photo mirrored": { named: ["close-up", "graphic-right"], mayChange: ["fill"] },
  "photo zoomed 1.3 times": { named: ["close-up", "graphic-right"], mayChange: ["fill"] },
  "icon in another colour": { named: ["close-up"], mayChange: [] },
  "icon 30 % larger in its box": { named: ["close-up"], mayChange: [] },
  "opaque box over a card": { named: ["clipping", "fill", "opacity", "close-up", "text-there", "graphic-there", "box-there"], mayChange: [] },
  "dark layer over a photo, 40 %": { named: ["clipping", "fill", "opacity", "close-up"], mayChange: [] },
  "dark layer over a photo, 80 %": { named: ["clipping", "fill", "opacity", "close-up"], mayChange: [] },
  "picture draws nothing": { named: ["graphic-there"], mayChange: [] },
};

// Mistakes that share one page load. Targets of one group never overlap, so no two changes touch one element.
const PICTURE_GROUPS = [
  { name: "pictures: replaced, swapped, does not load", mistakes: ["photo replaced by another photo", "logo replaced by a logo of the same size", "two photos of the same size swapped", "icon does not load"] },
  { name: "pictures: mirrored, zoomed, icons", mistakes: ["photo mirrored", "photo zoomed 1.3 times", "icon in another colour", "icon 30 % larger in its box"] },
  { name: "pictures: covered", mistakes: ["opaque box over a card", "dark layer over a photo, 40 %", "dark layer over a photo, 80 %"] },
  { name: "pictures: draws nothing", mistakes: ["picture draws nothing"] },
];

// Runs in the page: applies one picture change. Every change keeps the layout: a new picture gets the size of the
// old one in px first. Returns the picture address before and after, for the report.
function applyPictureChange(args) {
  const el = document.querySelector(`[${args.attr}="${args.index}"]`);
  if (!el) return { missing: true };
  const isImg = el.tagName === "IMG";
  const address = () => (isImg ? el.getAttribute("src") || "" : getComputedStyle(el).backgroundImage);
  const before = isImg ? el.currentSrc || el.src : getComputedStyle(el).backgroundImage;
  const fixSize = (node) => {
    const r = node.getBoundingClientRect();
    node.style.setProperty("width", `${r.width}px`, "important");
    node.style.setProperty("height", `${r.height}px`, "important");
    return r;
  };
  // A picture element would draw its <source> first, so the sources go; srcset would win over src too.
  const setSrc = (node, src) => {
    node.closest("picture")?.querySelectorAll("source").forEach((x) => x.remove());
    node.removeAttribute("srcset");
    node.src = src;
  };
  const set = (p, v) => el.style.setProperty(p, v, "important");
  // A layer over the element, placed on it exactly. It goes inside the parent element, which the capture lists,
  // because a layer appended to the body is not in the list and covers nothing.
  const coverWith = (colour) => {
    const target = el.getBoundingClientRect();
    const div = document.createElement("div");
    div.style.cssText = `position:absolute;left:0px;top:0px;width:${target.width}px;height:${target.height}px;background:${colour};z-index:2147483000;pointer-events:none;`;
    (el.localName === "img" ? el.parentElement : el).appendChild(div);
    const at = div.getBoundingClientRect();
    div.style.left = `${target.left - at.left}px`;
    div.style.top = `${target.top - at.top}px`;
  };
  switch (args.op) {
    case "overlay": coverWith(args.colour); return { before: null, after: null };
    case "replace": case "swap": {
      const d = args.donor == null ? null : document.querySelector(`[data-rv-graphic="${args.donor}"]`);
      if (!d) return { missing: true };
      const donorSrc = d.currentSrc || d.src;
      const mine = el.currentSrc || el.src;
      fixSize(el);
      setSrc(el, donorSrc);
      if (args.op === "swap") {
        fixSize(d);
        setSrc(d, mine);
      }
      break;
    }
    case "broken":
      // A missing .svg address would count as a drawing that is not broken, so the address is a .png.
      if (isImg) { fixSize(el); setSrc(el, "https://example.invalid/missing-icon.png"); }
      else set("background-image", 'url("https://example.invalid/missing-icon.png")');
      break;
    case "nothing": {
      const r = fixSize(el);
      setSrc(el, `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${r.width}" height="${r.height}"/>`)}`);
      break;
    }
    case "mirror": set("transform", "scaleX(-1)"); break;
    case "zoom": set("transform", "scale(1.3)"); break;
    // invert, not hue-rotate: a black, white or grey icon does not change its look under a hue turn.
    case "invert": set("filter", "invert(1)"); break;
    default: throw new Error(`unknown picture op ${args.op}`);
  }
  return { before, after: address() };
}

// Waits until every picture of the page is decoded, so that the picture is drawn when it is taken.
async function decodeAll() {
  await Promise.all([...document.images].map((img) => img.decode().catch(() => {})));
}

// Up to three targets, at 20, 50 and 80 percent of the list, each from a section not used yet when possible.
// Picked items go into `taken`, so that no later mistake of the same group touches them.
function spread(list, taken, sectionOf) {
  const free = list.filter((x) => !taken.has(x.b));
  const out = [];
  const sections = new Set();
  for (const p of [0.2, 0.5, 0.8]) {
    if (!free.length) break;
    const start = Math.floor(p * free.length);
    const order = [...free.slice(start), ...free.slice(0, start)].filter((x) => !out.includes(x));
    const pick = order.find((x) => !sections.has(sectionOf(x))) ?? order[0];
    if (!pick) break;
    out.push(pick);
    sections.add(sectionOf(pick));
  }
  for (const x of out) taken.add(x.b);
  return out;
}

// Pairs of items of the same size, taken in page order, at most `max`.
function pairsOf(list, taken, same, max) {
  const out = [];
  for (const a of list) {
    if (out.length >= max || taken.has(a.b)) continue;
    const c = list.find((x) => x.b !== a.b && !taken.has(x.b) && same(a, x));
    if (!c) continue;
    taken.add(a.b);
    taken.add(c.b);
    out.push([a, c]);
  }
  return out;
}

// The visible source items whose box meets the box of item s, grown by `grow` of its width and height on each side.
function touched(source, s, grow = 0) {
  const [x, y, w, h] = source.items[s].box;
  const [x0, y0, x1, y1] = [x - w * grow, y - h * grow, x + w * (1 + grow), y + h * (1 + grow)];
  return source.items.flatMap((it, k) => (it.shown >= VISIBLE && !it.outside && it.box[0] < x1 && it.box[0] + it.box[2] > x0
    && it.box[1] < y1 && it.box[1] + it.box[3] > y0 ? [k] : []));
}

// The changes of each group, from the pictures of the unchanged copy: one list per group in PICTURE_GROUPS order.
// A donor picture is only read. It is never a target of its own group, because a target changes in the page.
function planPictures(source, base, sOf, marked) {
  const sectionOf = (x) => source.items[x.s]?.section ?? null;
  const boxOf = (b) => base.items[b].box;
  // A picture can only be changed when it has its own element: a picture of a ::before or ::after has none.
  const paired = (pred) => base.items.filter((it) => sOf.has(it.i) && it.sub !== "pseudo" && (it.kind !== "graphic" || marked.has(it.i)) && pred(it)).map((it) => ({ b: it.i, s: sOf.get(it.i), sub: it.sub, name: it.name }));
  const photos = paired((it) => it.kind === "graphic" && it.sub === "img" && it.box[2] >= 200 && it.box[3] >= 150 && it.shown >= 0.98);
  const icons = paired((it) => it.kind === "graphic" && it.box[2] <= 80 && it.box[3] <= 80 && it.box[2] > 8);
  const logos = paired((it) => it.kind === "graphic" && it.sub === "img" && it.box[2] >= 60 && it.box[2] <= 300 && it.box[3] <= 150 && it.box[2] > 80);
  const cards = paired((it) => it.kind === "box" && it.box[2] >= 200 && it.box[3] >= 150 && it.fill && it.fill[3] > 0 && !it.line);
  const sizeClose = (a, b) => Math.abs(boxOf(a.b)[2] - boxOf(b.b)[2]) <= 2 && Math.abs(boxOf(a.b)[3] - boxOf(b.b)[3]) <= 2;
  // A zoomed picture is drawn 15 % larger on each side; a changed picture touches the neighbours in that area.
  const graphic = (name, op, x, extra = {}) => ({ name, op, attr: "data-rv-graphic", index: x.b, s: x.s, sSet: new Set([x.s, ...touched(source, x.s, op === "zoom" ? 0.15 : 0)]), ...extra });
  const covering = (name, colour, x, attr) => ({ name, op: "overlay", attr, index: x.b, colour, s: x.s, sSet: new Set([x.s, ...touched(source, x.s, 0)]) });

  // Group 1: replaced, swapped, does not load.
  const taken1 = new Set();
  const replaced = spread(photos, taken1, sectionOf);
  const swapped = pairsOf(photos, taken1, sizeClose, 3);
  const logoTargets = spread(logos.filter((l) => logos.some((d) => d.b !== l.b && sizeClose(l, d))), taken1, sectionOf);
  const broken = spread(icons.filter((x) => x.sub === "img" || x.sub === "background"), taken1, sectionOf);
  // The donor shows another picture: the same file would change nothing.
  const donorOf = (t, list, ok) => list.find((d) => !taken1.has(d.b) && d.b !== t.b && d.name !== t.name && ok(d)) ?? null;
  const group1 = [];
  for (const t of replaced) {
    const donor = donorOf(t, photos, (d) => sectionOf(d) !== sectionOf(t)) ?? donorOf(t, photos, () => true);
    if (donor) group1.push(graphic("photo replaced by another photo", "replace", t, { donor: donor.b }));
  }
  for (const [a, c] of swapped) group1.push({ ...graphic("two photos of the same size swapped", "swap", a, { donor: c.b }), sSet: new Set([a.s, c.s, ...touched(source, c.s)]), s2: c.s });
  for (const t of logoTargets) {
    const donor = donorOf(t, logos, (d) => sizeClose(t, d));
    if (donor) group1.push(graphic("logo replaced by a logo of the same size", "replace", t, { donor: donor.b }));
  }
  for (const t of broken) group1.push(graphic("icon does not load", "broken", t));

  // Group 2: mirrored, zoomed, icons. Each target has its own element, so the transforms do not add up.
  const taken2 = new Set();
  const group2 = [
    ...spread(photos, taken2, sectionOf).map((t) => graphic("photo mirrored", "mirror", t)),
    ...spread(photos, taken2, sectionOf).map((t) => graphic("photo zoomed 1.3 times", "zoom", t)),
    ...spread(icons, taken2, sectionOf).map((t) => graphic("icon in another colour", "invert", t)),
    ...spread(icons, taken2, sectionOf).map((t) => graphic("icon 30 % larger in its box", "zoom", t)),
  ];

  // Group 3: covered. The related set of an opaque box is the card and what lies inside it.
  const taken3 = new Set();
  const group3 = [
    ...spread(cards, taken3, sectionOf).map((t) => covering("opaque box over a card", "rgb(40, 40, 40)", t, "data-rv-box")),
    ...spread(photos, taken3, sectionOf).map((t) => covering("dark layer over a photo, 40 %", "rgba(0, 0, 0, 0.4)", t, "data-rv-graphic")),
    ...spread(photos, taken3, sectionOf).map((t) => covering("dark layer over a photo, 80 %", "rgba(0, 0, 0, 0.8)", t, "data-rv-graphic")),
  ];

  // Group 4: an icon whose picture is an empty drawing of the same size.
  const taken4 = new Set();
  const group4 = spread(icons.filter((x) => x.sub === "img"), taken4, sectionOf).map((t) => graphic("picture draws nothing", "nothing", t));
  return [group1, group2, group3, group4];
}

// Runs one group's changes in one page load, then lists and pictures the page. Returns the checks, the pixel
// results (with the graphics alone), and the picture addresses before and after each change.
async function pictureRun({ browser, dir, ids, source, tmp, sourcePng, sourceAlone, changes, tag }) {
  const { page } = await openFrozen(browser, dir);
  const buildPng = join(tmp, `build-${tag}.png`);
  let build, alone;
  const addresses = [];
  try {
    await page.addStyleTag({ content: NO_TRANSITIONS });
    // The marks come first: they name each graphic and box by its index.
    await page.evaluate(collect, { ids, mark: true });
    for (const c of changes) {
      addresses.push(await page.evaluate(applyPictureChange, { attr: c.attr, index: c.index, op: c.op, donor: c.donor ?? null, colour: c.colour ?? null }));
    }
    await page.evaluate(decodeAll);
    build = await page.evaluate(collect, { ids, mark: true });
    await page.screenshot({ path: buildPng, fullPage: true, animations: "disabled" });
    alone = await alonePictures(page, build.items, tmp, `build-${tag}`);
  } finally {
    await page.context().close();
  }
  // The same joins as review.mjs: the normal pictures for close-up, the graphics alone for samePicture.
  const matched = match(source, build, null);
  const pairs = closeUpPairs(matched, source, build);
  const pixels = await closeUps(browser, sourcePng, buildPng, pairs);
  const graphics = pairs.filter((p) => p.kind === "graphic").map((p) => ({ s: p.s, b: p.b, sBox: p.sBox, bBox: p.bBox }));
  const alonePairs = await aloneSamePictures(browser, graphics, sourceAlone.alone, alone);
  for (const [s, r] of alonePairs) {
    const entry = pixels[String(s)];
    if (!entry) continue;
    entry.samePicture = r.value;
    entry.note = r.value === null ? r.note : null;
  }
  return { checks: check(source, build, matched, null, pixels), pixels, addresses };
}

// The unchanged copy: its picture (transitions off) and its graphics alone.
async function loadSource(browser, dir, ids, tmp) {
  const sourcePng = join(tmp, "source.png");
  const { page } = await openFrozen(browser, dir);
  try {
    await page.addStyleTag({ content: NO_TRANSITIONS });
    await page.screenshot({ path: sourcePng, fullPage: true, animations: "disabled" });
    const items = await page.evaluate(collect, { ids, mark: true });
    const alone = await alonePictures(page, items.items, tmp, "source");
    const marked = await page.evaluate(() => [...document.querySelectorAll("[data-rv-graphic]")].map((e) => Number(e.getAttribute("data-rv-graphic"))));
    return { sourcePng, items, alone, marked: new Set(marked) };
  } finally {
    await page.context().close();
  }
}

// Runs the jobs, at most `size` at the same time.
async function pool(jobs, size) {
  const results = new Array(jobs.length);
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(size, jobs.length) }, async () => {
    while (next < jobs.length) {
      const i = next++;
      results[i] = await jobs[i]();
    }
  }));
  return results;
}

// New problems of a set of source items: failed now and not before, and not caused by another check.
const newProblems = (before, checks, sSet) => checks.filter((c) => c.ok === false && before.get(c.id)?.ok !== false
  && c.follows === null && (sSet.has(c.s) || sSet.has(c.with)));

const shortText = (text) => String(text ?? "").slice(0, 90);
const measureText = (v) => (v == null ? "not measured" : v.toFixed(2));

// Part B of the self-test on one site: the unchanged build, then the groups, two page loads at a time.
export async function pictureMistakes(site, options = {}) {
  const { only = null, verbose = false } = options;
  const dir = join(REVIEW, site, "1440");
  if (!existsSync(join(dir, "source.json"))) throw new Error(`no frozen copy for ${site} at ${dir}`);
  const source = JSON.parse(readFileSync(join(dir, "source.json"), "utf8"));
  const ids = readNodes(dir);
  const lines = [];
  let failing = 0;
  const tmp = mkdtempSync(join(tmpdir(), `selftest-pictures-${site}-`));
  const browser = await launch();
  try {
    const sourceCopy = await loadSource(browser, dir, ids, tmp);
    const sOf = new Map(match(source, sourceCopy.items, null).pairs.map((p) => [p.b, p.s]));
    const planned = planPictures(source, sourceCopy.items, sOf, sourceCopy.marked);
    const groups = PICTURE_GROUPS.map((g, i) => ({ ...g, changes: planned[i] })).filter((g) => !only || g.mistakes.includes(only));
    const run = (changes, tag) => () => pictureRun({ browser, dir, ids, source, tmp, sourcePng: sourceCopy.sourcePng, sourceAlone: sourceCopy, changes, tag });
    const results = await pool([run([], "unchanged"), ...groups.map((g, i) => run(g.changes, `group-${i}`))], 2);

    const unchanged = results[0];
    const pictureChecks = unchanged.checks.filter((c) => c.id.endsWith("|close-up|") || c.id.endsWith("|graphic-right|"));
    const badUnchanged = pictureChecks.filter((c) => c.ok === false);
    if (badUnchanged.length) failing++;
    lines.push(`${badUnchanged.length ? "FAIL" : "ok  "}  pictures ${site}: unchanged build, ${badUnchanged.length} close-up or graphic-right failed (${pictureChecks.length} checked, ${pictureChecks.filter((c) => c.ok === null).length} not measured)`);
    for (const c of badUnchanged.slice(0, 3)) lines.push(`      ${c.id} expected ${c.expected} actual ${c.actual}`);

    const before = new Map(unchanged.checks.map((c) => [c.id, c]));
    groups.forEach((group, i) => {
      const got = judgeGroup({ group, run: results[i + 1], before, source, site, only, verbose });
      failing += got.failing;
      lines.push(...got.lines);
    });
  } finally {
    await browser.close();
    rmSync(tmp, { recursive: true, force: true });
  }
  return { lines, failing };
}

// One group: each mistake judged on each of its targets, then the false alarms of the whole page, counted once.
function judgeGroup({ group, run, before, source, site, only, verbose }) {
  const lines = [];
  let failing = 0;
  for (const name of group.mistakes) {
    if (only && name !== only) continue;
    const mine = group.changes.filter((c) => c.name === name);
    if (!mine.length) { lines.push(`none  pictures ${site} ${name}   no target`); continue; }
    const rule = PICTURE_RULES[name];
    let hits = 0, noticed = 0, roots = 0;
    for (const c of mine) {
      const address = run.addresses[group.changes.indexOf(c)];
      if (address?.missing) {
        lines.push(`      target s ${c.s}: no element with ${c.attr}="${c.index}": the change was not made`);
        continue;
      }
      const j = judge(before, run.checks, { s: null, sSet: c.sSet, prefix: null, sec: null, named: rule.named, mayChange: rule.mayChange, move: false });
      if (j.named) hits++;
      if (j.noticed) noticed++;
      roots += newProblems(before, run.checks, c.sSet).length;
      const entry = run.pixels[String(c.s)];
      if (!j.named) {
        lines.push(`      target s ${c.s} (${shortText(source.items[c.s].name ?? source.items[c.s].text)}): not named; picture ${shortText(address?.before)} -> ${shortText(address?.after)}; samePicture ${measureText(entry?.samePicture)} (limit ${SAME_PICTURE}), closeUp ${measureText(entry?.closeUp)} (limit ${CLOSE_UP})${entry?.note ? `; note: ${entry.note}` : ""}`);
      }
      if (verbose) {
        for (const x of changedChecks(before, run.checks).filter((x) => c.sSet.has(x.s) || c.sSet.has(x.with))) {
          lines.push(`        target s ${c.s}: ${x.id} follows ${x.follows ?? "nothing"} expected ${x.expected} actual ${x.actual}`);
        }
      }
    }
    const passed = hits === mine.length && noticed === mine.length;
    if (!passed) failing++;
    const count = mine.length < 3 ? ` (${mine.length} target${mine.length === 1 ? "" : "s"})` : "";
    lines.push(`${passed ? "ok  " : "FAIL"}  pictures ${site} ${name.padEnd(40)} named ${hits}/${mine.length}, noticed ${noticed}/${mine.length}, new problems ${(roots / mine.length).toFixed(1)} on average${count}`);
  }
  // False alarms: new problems that no change of this page explains. Counted once for the page.
  const claimed = new Set(group.changes.flatMap((c) => [...c.sSet]));
  const mayChange = new Set(group.mistakes.flatMap((name) => PICTURE_RULES[name].mayChange));
  const alarms = changedChecks(before, run.checks).filter((c) => c.follows === null && !claimed.has(c.s) && !claimed.has(c.with) && !mayChange.has(measureOf(c)));
  if (alarms.length) failing++;
  lines.push(`${alarms.length ? "FAIL" : "ok  "}  pictures ${site} ${group.name}: false alarms on the page ${alarms.length}`);
  for (const c of alarms.slice(0, 3)) lines.push(`      ${c.id} expected ${c.expected} actual ${c.actual}`);
  return { lines, failing };
}

// ---------------------------------------------------------------- part C: the paint order

// Three groups of cases, each on its own page, opened at the same time in one browser. A case is a thing (a text, a
// picture or a box, or a pseudo-element) under or beside a cover. A thing is seen when its pixels change when it is
// hidden; collect must call it visible exactly then. In doubt a thing is visible: a cover of a shape the list does
// not follow is looked at by the close-up, which is why some hidden things are called visible.
const SEEN_LEVEL = 6;
const PAINT_ORDER_LIMIT = 0.1;
const HIDE_THINGS = ".t{color:transparent!important;background:transparent!important;box-shadow:none!important} img.t{opacity:0!important} .t2::before,.t2::after{background:transparent!important}";
const PAGE_CSS = "body{margin:0;background:#fff;font:16px/30px sans-serif;width:1440px}.cell{position:relative;isolation:isolate;float:left;width:160px;height:160px;overflow:hidden;background:#eee}.t{display:block;color:#c00}";

// Group 1: a text, a picture or a box, under or over a cover, in plain, flex, grid, float and wrapper contexts.
const PAINT_THINGS = ["text", "img", "box"];
const THING_POS = ["", "position:relative;", "position:relative;z-index:1;", "position:relative;z-index:-1;"];
const COVER_POS = ["", "position:relative;", "position:absolute;left:0;top:0;", "position:absolute;left:0;top:0;z-index:1;", "position:absolute;left:0;top:0;z-index:-1;", "float:left;", "position:relative;z-index:0;"];
const PARENTS = ["", "display:flex;flex-direction:column;", "display:grid;"];
const WRAPS = ["", "opacity:0.99;", "position:relative;", "display:inline-block;width:120px;", "transform:translate(0,0);"];

function paintGroup() {
  const cases = [];
  for (const thing of PAINT_THINGS) for (const tp of THING_POS) for (const cp of COVER_POS) for (const par of PARENTS) for (const w of WRAPS) for (const first of ["thing", "cover"]) {
    if (cases.length % 2 && par === "display:grid;" && w) { cases.push(null); continue; }
    cases.push({ thing, tp, cp, par, w, first });
  }
  const list = cases.filter(Boolean);
  const out = list.map((c, k) => {
    // A thing in the flow moves up behind a cover that comes after it; an absolute cover stays where it is.
    const abs = c.cp.includes("absolute");
    const lift = "margin-top:-30px;";
    const style = `${c.tp}${c.first === "cover" && !abs ? lift : ""}`;
    const inner = c.thing === "text" ? `<div class="t" data-k="${k}" style="${style}">word${k}</div>`
      : c.thing === "img" ? `<img class="t" data-k="${k}" alt="p${k}" style="${style}" src="${SVG_PICTURE}">`
        : `<div class="t b" data-k="${k}" style="${style}"></div>`;
    const cover = `<div class="c" style="${c.cp}${c.first === "thing" && !abs ? lift : ""}"></div>`;
    const a = c.first === "thing" ? inner : cover, b = c.first === "thing" ? cover : inner;
    return `<div class="cell"><div class="p" style="${c.par}">${a}${c.w ? `<div style="${c.w}">${b}</div>` : b}</div></div>`;
  });
  const css = "body{margin:0;background:#fff;font:16px/30px sans-serif;width:1440px}.cell{position:relative;isolation:isolate;float:left;width:120px;height:44px;overflow:hidden;background:#eee}.t{width:100px;height:30px;display:block;color:#c00}.b{background:#00c}.c{width:120px;height:30px;background:#fc0}.p{height:44px}";
  return { cases: list, html: pageOf(css, out) };
}

const SVG_PICTURE = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='30'%3E%3Crect width='100' height='30' fill='%230a0'/%3E%3C/svg%3E";
const pageOf = (css, cells) => `<!doctype html><html><head><style>${css}</style></head><body>${cells.join("")}<div style="clear:both"></div></body></html>`;

// Group 2: a cover in many shapes, over a thing in a corner, in the middle or as large as the cover. Half of the
// covers have the colour of the background.
const SHAPES = {
  plain: "", "round 8": "border-radius:8px;", "round 50%": "border-radius:50%;", "round 40": "border-radius:40px;", "round one corner": "border-radius:60px 0 0 0;",
  "turned 45": "transform:rotate(45deg);", "turned 90": "transform:rotate(90deg);", "turned 180": "transform:rotate(180deg);", "rotate property": "rotate:30deg;", skewed: "transform:skewY(-20deg);", scaled: "transform:scale(0.8);",
  "clip-path triangle": "clip-path:polygon(0 0,100% 0,0 100%);", "mask fade": "mask-image:linear-gradient(90deg,#000 40%,transparent 60%);", multiply: "mix-blend-mode:multiply;", "filter opacity": "filter:opacity(0.4);", "content box": "padding:30px;background-clip:content-box;box-sizing:border-box;", "opacity .5": "opacity:.5;", "see-through": "background:rgba(255,204,0,.5);", "3d turn": "transform:perspective(200px) rotateY(60deg);",
};
const PLACES = { "top left": "left:0;top:0;", "top right": "right:0;top:0;", "bottom left": "left:0;bottom:0;", "bottom right": "right:0;bottom:0;", middle: "left:45px;top:45px;", "near the corner": "left:10px;top:10px;" };
const THINGS = {
  text: () => ["div", "font:12px/14px sans-serif;", "ab"], img: () => ["img", "width:20px;height:14px;"], box: () => ["div", "width:20px;height:14px;background:#00c;"],
  "round box": () => ["div", "width:20px;height:20px;background:#00c;border-radius:50%;"], "large box": () => ["div", "width:120px;height:120px;background:#00c;"],
  "large round box": () => ["div", "width:120px;height:120px;background:#00c;border-radius:50%;"], "large box round 8": () => ["div", "width:120px;height:120px;background:#00c;border-radius:8px;"],
  "box with shadow": () => ["div", "width:20px;height:14px;background:#00c;box-shadow:0 0 6px #000;"],
};

function shapeGroup() {
  const cases = [], out = [];
  for (const [sn, shape] of Object.entries(SHAPES)) for (const holder of ["", "in"]) for (const [pn, place] of Object.entries(PLACES)) for (const [kn, make] of Object.entries(THINGS)) {
    if (kn.startsWith("large") && pn !== "top left") continue;
    const k = cases.length;
    const same = Math.floor(k / 5) % 2 === 1;
    cases.push({ thing: kn, tp: pn, cp: sn, par: holder ? "shape on the parent" : "", w: same ? "same colour" : "", first: "thing" });
    const [tag, st, word] = make();
    const inner = tag === "img" ? `<img class="t" data-k="${k}" alt="p${k}" style="position:absolute;${place}${st}" src="${SVG_PICTURE}">`
      : `<div class="t" data-k="${k}" style="position:absolute;${place}${st}">${word || ""}</div>`;
    const base = `position:absolute;left:0;top:0;width:120px;height:120px;background:${same ? "#eee" : "#fc0"};`;
    const own = /background|padding/.test(shape); // these say nothing on a parent
    const cover = holder ? `<div style="position:absolute;left:0;top:0;width:120px;height:120px;${own ? "" : shape}${/border-radius/.test(shape) ? "overflow:hidden;" : ""}"><div style="${base}${own ? shape : ""}"></div></div>`
      : `<div class="c" style="${base}${shape}"></div>`;
    out.push(`<div class="cell"><div class="p">${inner}${cover}</div></div>`);
  }
  const css = `${PAGE_CSS}.p{position:absolute;left:20px;top:20px;width:120px;height:120px}`;
  return { cases, html: pageOf(css, out) };
}

// Group 3: a pseudo-element (::before or ::after) that is the cover or the thing, on owners in several contexts.
const OWNERS = { plain: "", relative: "position:relative;", "relative z0": "position:relative;z-index:0;", "relative z1": "position:relative;z-index:1;", isolated: "position:relative;isolation:isolate;", "see-through": "position:relative;opacity:.99;", flex: "position:relative;display:flex;" };
const PSEUDO_Z = { auto: "", "-1": "z-index:-1;", 0: "z-index:0;", 1: "z-index:1;" };
const CHILD_POS = { "": "", relative: "position:relative;", "relative z1": "position:relative;z-index:1;", "relative z-1": "position:relative;z-index:-1;" };
const PSEUDO_CHILDREN = { text: "font:12px/14px sans-serif;width:60px;", box: "width:60px;height:20px;background:#00c;", img: "width:60px;height:20px;" };

function pseudoGroup() {
  const cases = [], out = [], css = [];
  for (const [on, os] of Object.entries(OWNERS)) for (const back of ["", "background:#fc0;", "background:#eee;"]) for (const which of ["before", "after"]) for (const [zn, z] of Object.entries(PSEUDO_Z)) for (const [cn, cp] of Object.entries(CHILD_POS)) for (const [kn, ks] of Object.entries(PSEUDO_CHILDREN)) for (const role of ["pseudo covers", "pseudo is the thing"]) {
    if (role === "pseudo is the thing" && kn !== "box") continue;
    const k = cases.length;
    cases.push({ thing: role === "pseudo covers" ? kn : "pseudo", tp: cn, cp: `${which} z ${zn}`, par: on, w: back, first: role });
    const covers = role === "pseudo covers";
    css.push(`.o${k}::${which}{content:"";position:absolute;left:20px;top:20px;${z}${covers ? `width:110px;height:60px;background:${k % 2 ? "#eee" : "#0c8"}` : "width:40px;height:14px;background:#c0c"}}`);
    const inner = covers ? (kn === "img" ? `<img class="t" alt="p${k}" style="${ks}${cp}" src="${SVG_PICTURE}">` : `<div class="t" style="${ks}${cp}">${kn === "text" ? "abcd" : ""}</div>`)
      : `<div class="k" style="${ks}height:30px;${cp}background:${k % 2 ? "#eee" : "#0c8"};"></div>`;
    // The owner starts at the same corner as its pseudo-element, whether that is its containing block or the cell is.
    const at = os ? "margin:-20px 0 0 -20px;padding:20px 0 0 20px;" : "";
    out.push(`<div class="cell"><div class="p"><div class="o o${k}${covers ? "" : " t2"}" data-w="${which}" style="${os}${back}${at}width:110px;height:60px;box-sizing:content-box;">${inner}</div></div></div>`);
  }
  const style = `${PAGE_CSS}.p{padding:20px}${css.join("")}`;
  return { cases, html: pageOf(style, out) };
}

// Runs in the page: the box of each case (its cell, in page pixels) and the index collect marked on its thing.
function cellBoxes() {
  return [...document.querySelectorAll(".t, .t2")].map((e) => {
    const r = e.closest(".cell").getBoundingClientRect();
    const mark = e.classList.contains("t2") ? e.getAttribute(`data-rv-${e.dataset.w}`)
      : e.getAttribute("data-rv-text") ?? e.getAttribute("data-rv-graphic") ?? e.getAttribute("data-rv-box");
    return { cell: [r.left + scrollX, r.top + scrollY, r.width, r.height], i: mark === null ? null : Number(mark) };
  });
}

// Runs in the page: for each cell, the number of pixels that changed between the two pictures (base64 PNGs). A pixel
// counts when it and its neighbours to the right and below all changed: the soft edge of a shape is one pixel wide.
async function changedPixels({ a, b, boxes }) {
  const load = async (data) => {
    const img = new Image();
    img.src = `data:image/png;base64,${data}`;
    await img.decode();
    const canvas = document.createElement("canvas");
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0);
    return ctx.getImageData(0, 0, canvas.width, canvas.height);
  };
  const A = await load(a), B = await load(b);
  const differs = (p, q) => {
    const o = (q * A.width + p) * 4;
    return Math.abs(A.data[o] - B.data[o]) + Math.abs(A.data[o + 1] - B.data[o + 1]) + Math.abs(A.data[o + 2] - B.data[o + 2]) > 30;
  };
  return boxes.map(({ cell: [x, y, w, h] }) => {
    let n = 0;
    for (let q = Math.round(y); q < y + h - 1; q++) {
      for (let p = Math.round(x); p < x + w - 1; p++) {
        if (differs(p, q) && differs(p + 1, q) && differs(p, q + 1) && differs(p + 1, q + 1)) n++;
      }
    }
    return n;
  });
}

// One group on its own page: collect and the pictures, then each case is classed. A visible thing called hidden
// fails the line. Hidden things called visible are counted and fail above the limit. A group may name shapes that
// must hide something: when none of their cases hides anything, the rule has stopped working and the line fails.
async function checkGroup(browser, { name, build, limit = null, mustHide = [] }) {
  const { cases, html } = build();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  try {
    await page.setContent(html);
    const got = await page.evaluate(collect, { ids: null, mark: true });
    const boxes = await page.evaluate(cellBoxes);
    const a = await page.screenshot({ fullPage: true, animations: "disabled" });
    await page.addStyleTag({ content: HIDE_THINGS });
    const b = await page.screenshot({ fullPage: true, animations: "disabled" });
    const seen = await page.evaluate(changedPixels, { a: a.toString("base64"), b: b.toString("base64"), boxes });

    let notListed = 0, hidden = 0, visibleCalledHidden = 0, hiddenCalledVisible = 0;
    const hides = new Map();
    const byCover = {};
    const samples = [];
    cases.forEach((c, k) => {
      const i = boxes[k].i;
      if (i === null) { notListed++; return; }
      const says = got.items[i].shown > 0, is = seen[k] > SEEN_LEVEL;
      if (!is) hidden++;
      if (!is && !says) hides.set(c.cp, (hides.get(c.cp) ?? 0) + 1);
      if (says === is) return;
      if (is) {
        visibleCalledHidden++;
        if (samples.length < 3) samples.push(`      ${c.thing} ${c.tp} cover ${c.cp} first ${c.first} parent ${c.par} wrap ${c.w}: called hidden, is visible (${seen[k]} blocks)`);
      } else {
        hiddenCalledVisible++;
        byCover[c.cp] = (byCover[c.cp] ?? 0) + 1;
      }
    });
    const share = hidden ? hiddenCalledVisible / hidden : 0;
    const silent = mustHide.filter((x) => !hides.get(x));
    const failed = visibleCalledHidden > 0 || (limit !== null && share > limit) || silent.length > 0;
    const limitText = limit === null ? "" : `, limit ${limit * 100} %`;
    const hidesText = mustHide.length ? `; cases that hide something: ${mustHide.map((x) => `${x} ${hides.get(x) ?? 0}`).join(", ")}` : "";
    const coverText = hiddenCalledVisible ? `; hidden called visible by cover ${JSON.stringify(byCover)}` : "";
    const line = `${failed ? "FAIL" : "ok  "}  ${name}: ${cases.length} cases, ${visibleCalledHidden} visible things called hidden, hidden things called visible ${hiddenCalledVisible} of ${hidden} (${(share * 100).toFixed(2)} %${limitText}), not listed ${notListed}${hidesText}${coverText}`;
    return { lines: [line, ...samples], failing: failed ? 1 : 0 };
  } finally {
    await page.close();
  }
}

const PAINT_GROUPS = [
  { name: "painting order", build: paintGroup, limit: PAINT_ORDER_LIMIT },
  { name: "shapes of covers", build: shapeGroup, mustHide: ["plain", "round 50%", "turned 180"] },
  { name: "pseudo-elements", build: pseudoGroup },
];

// Part C: the three groups on pages that open at the same time in one browser. It needs no site.
export async function paintingOrder() {
  const browser = await launch();
  try {
    const results = await Promise.all(PAINT_GROUPS.map((group) => checkGroup(browser, group)));
    return { lines: results.flatMap((r) => r.lines), failing: results.reduce((n, r) => n + r.failing, 0) };
  } finally {
    await browser.close();
  }
}

// ---------------------------------------------------------------- command line

async function main() {
  const args = process.argv.slice(2);
  const opt = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : null; };
  const part = opt("--part");
  const site = opt("--site");
  const only = opt("--only");
  const verbose = args.includes("--verbose");
  const usage = `usage: node scripts/review/selftest-pages.mjs --part pages|pictures --site <site> [--only "<mistake>"] [--verbose]\n       node scripts/review/selftest-pages.mjs --part painting`;
  // The painting part needs no site: it builds its own page.
  const badPart = part !== "painting" && (!["pages", "pictures"].includes(part) || !site || !existsSync(join(REVIEW, site, "1440", "source.json")));
  if (!["pages", "pictures", "painting"].includes(part) || badPart) {
    console.error(usage);
    return 2;
  }
  const started = performance.now();
  const run = part === "pages" ? () => pageMistakes(site, { only, verbose })
    : part === "pictures" ? () => pictureMistakes(site, { only, verbose })
      : () => paintingOrder();
  const { lines, failing } = await run();
  const seconds = ((performance.now() - started) / 1000).toFixed(1);
  for (const line of lines) console.log(line);
  console.log(`${failing ? "FAILING" : "PASSED"}: ${part}${site ? ` ${site}` : ""}: ${failing} failing lines in ${seconds} s`);
  return failing ? 1 : 0;
}

if (process.argv[1] && resolve(process.argv[1]) === FILE) {
  process.exitCode = await main();
}
