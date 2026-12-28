// graphics.mjs: the pictures of the graphics alone, for graphic-right ("is it the right picture?").
// The page is shown in passes. In one pass only some graphics are visible, on one flat colour that no logo has,
// so the drawing can always be cut out, and no other picture or text stands behind it. Two graphics that
// overlap are never in the same pass. The normal pictures (close-up, fill, the pictures for the reader) are not
// taken this way.
//
// The graphics must already carry their marks (collect with mark: true): data-rv-graphic, data-rv-before and
// data-rv-after hold the item index.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { closeUps } from "./pixels.mjs";

// The background of a pass. A colour that no logo or icon of the designs has.
export const FLAT_RGB = [126, 150, 132];
export const FLAT_BACKGROUND = `rgb(${FLAT_RGB.join(", ")})`;
// Two passes are normal; four is the most. A graphic that still overlaps in the fourth pass is not measured alone.
export const MAX_PASSES = 4;

// The graphics that take part: visible, inside the page, not outside the sections.
function graphicsOf(items) {
  return items.filter((it) => it.kind === "graphic" && !it.outside && it.shown > 0 && it.box[2] > 0 && it.box[3] > 0);
}

const overlaps = (a, b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];

// Each graphic gets the first pass in which it overlaps no other graphic of that pass.
// Returns { pass: Map(item index -> pass number), count, shared: Set(item index) }.
export function passesOf(items) {
  const passes = [];
  const pass = new Map();
  const shared = new Set();
  for (const it of graphicsOf(items)) {
    let p = 0;
    while (p < MAX_PASSES && passes[p] && passes[p].some((o) => overlaps(o.box, it.box))) p++;
    if (p === MAX_PASSES) {
      shared.add(it.i);
      p = MAX_PASSES - 1;
    }
    (passes[p] ??= []).push(it);
    pass.set(it.i, p);
  }
  return { pass, count: passes.length, shared };
}

// Runs in the page: hides everything except the given graphics, on the flat background.
function applyPass({ visible, background }) {
  document.getElementById("rv-pass")?.remove();
  document.getElementById("rv-bg")?.remove();
  for (const e of document.querySelectorAll("[data-rv-keep]")) e.removeAttribute("data-rv-keep");
  const rules = [
    "*, *::before, *::after { visibility: hidden !important; opacity: 1 !important; transition: none !important; animation: none !important; caret-color: transparent !important; }",
    "#rv-bg { visibility: visible !important; }",
    "[data-rv-keep], [data-rv-keep] * { visibility: visible !important; }",
  ];
  for (const n of visible) {
    rules.push(
      `[data-rv-graphic="${n}"], [data-rv-graphic="${n}"] *, [data-rv-graphic="${n}"] *::before, [data-rv-graphic="${n}"] *::after { visibility: visible !important; }`,
      `[data-rv-before="${n}"]::before { visibility: visible !important; }`,
      `[data-rv-after="${n}"]::after { visibility: visible !important; }`,
    );
    // Framer draws many icons as <use href="#id">: the drawing is the element with that id, which stands somewhere
    // else in the page (often in a hidden defs or svg). The wildcard rule hides it and so hides the copy as well.
    // So the referenced element, what it contains, and what those reference (also a fill, mask, clip-path, filter
    // or marker url(#id)), are kept visible too.
    const queue = [...document.querySelectorAll(`[data-rv-graphic="${n}"], [data-rv-graphic="${n}"] *`)];
    while (queue.length) {
      const e = queue.pop();
      for (const a of e.attributes) {
        const ids = [];
        if ((a.name === "href" || a.name === "xlink:href") && a.value.startsWith("#")) ids.push(a.value.slice(1));
        for (const m of a.value.matchAll(/url\(\s*["']?#([^"')\s]+)/g)) ids.push(m[1]);
        for (const id of ids) {
          const t = document.getElementById(id);
          if (t && !t.hasAttribute("data-rv-keep")) {
            t.setAttribute("data-rv-keep", "");
            queue.push(t, ...t.querySelectorAll("*"));
          }
        }
      }
    }
  }
  const style = document.createElement("style");
  style.id = "rv-pass";
  style.textContent = rules.join("\n");
  document.head.appendChild(style);
  const bg = document.createElement("div");
  bg.id = "rv-bg";
  bg.style.cssText = `position: absolute; left: 0; top: 0; z-index: -1; background: ${background};`;
  bg.style.width = `${document.documentElement.scrollWidth}px`;
  bg.style.height = `${document.documentElement.scrollHeight}px`;
  document.body.appendChild(bg);
}

// One full-page picture per pass, written to dir. Returns { files: [path per pass], pass, count, shared }.
// Only the graphics are shown; the page is changed, so it must not be used afterwards.
export async function alonePictures(page, items, dir, tag) {
  const { pass, count, shared } = passesOf(items);
  mkdirSync(dir, { recursive: true });
  const files = [];
  for (let p = 0; p < count; p++) {
    const visible = [...pass].filter(([, q]) => q === p).map(([i]) => i);
    await page.evaluate(applyPass, { visible, background: FLAT_BACKGROUND });
    const file = join(dir, `${tag}-${p + 1}.png`);
    writeFileSync(file, await page.screenshot({ fullPage: true, animations: "disabled" }));
    files.push(file);
  }
  return { files, pass, count, shared };
}

// samePicture for pairs drawn alone. pairs: [{ s, b, sBox, bBox, id? }]: s and b are the item indexes in the source and
// the build; id (default s) names the pair in the result, when one item is paired more than once.
// source: { files, pass, shared }; build: { files, pass, shared }. Pairs are grouped by the two passes they are in;
// each group is one picture comparison. Returns Map(id -> { value, note }): value is the samePicture or null, and
// note says why it is null. A graphic that overlaps too many others, or is not in any pass, gives null.
export async function aloneSamePictures(browser, pairs, source, build) {
  const groups = new Map();
  const out = new Map();
  for (const p of pairs) {
    const id = p.id ?? p.s;
    const ps = source.pass.get(p.s), pb = build.pass.get(p.b);
    if (source.shared.has(p.s) || build.shared.has(p.b)) {
      out.set(id, { value: null, note: "the graphic overlaps too many others to draw it alone", alone: null, drawn: null });
      continue;
    }
    if (ps === undefined || pb === undefined) {
      out.set(id, { value: null, note: "the graphic could not be drawn alone", alone: null, drawn: null });
      continue;
    }
    const key = `${ps}|${pb}`;
    if (!groups.has(key)) groups.set(key, { sFile: source.files[ps], bFile: build.files[pb], pairs: [] });
    groups.get(key).pairs.push({ s: id, kind: "graphic", sBox: p.sBox, bBox: p.bBox, sCover: [], bCover: [] });
  }
  // The groups are independent: each opens its own page, so they run at the same time.
  // The pictures are the graphics alone, so the flat background is known.
  await Promise.all([...groups.values()].map(async (g) => {
    const res = await closeUps(browser, g.sFile, g.bFile, g.pairs, FLAT_RGB);
    for (const p of g.pairs) {
      const r = res[String(p.s)];
      out.set(p.s, {
        value: r?.samePicture ?? null,
        note: r?.samePicture == null ? (r?.note ?? "the picture could not be measured") : null,
        alone: r ? { closeUp: r.closeUp ?? null, why: r.why ?? null, whyKind: r.whyKind ?? null, whyValue: r.whyValue ?? null } : null,
        drawn: r?.drawn ?? null,
      });
    }
  }));
  return out;
}
