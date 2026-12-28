#!/usr/bin/env node
// Proves that the review sees planted mistakes, names the right measure and stays silent when nothing is wrong.
// The parts run at the same time: data and silence jobs on a pool of worker threads, every other part on a worker
// thread of its own. The lines come out in the same order every time.
//
//   node scripts/review/selftest.mjs [--part <part>] [--site <slug>] [--only <test name>] [--all] [--workers <n>] [--verbose]
//
//   --part     data (planted mistakes in the data), silence (nothing is reported when nothing is wrong), scope (a review of one part), native,
//              pages (mistakes made in real pages), pictures (mistakes in real pictures), review (review.mjs refuses
//              wrong reviews, and the self-tests of problem, compare, present and record). Default: all of them.
//   --site     one site: its data sets, pages and pictures. The other parts are left out.
//   --only     one test of the data part, for example --only "one word changed".
//   --all      every place in the data part, about three minutes. Without it 15 places per data set get each mistake.
//   --workers  threads for the data and silence jobs. --verbose prints every line, the ok lines too.
//   --browsers browser parts at a time (default 2, or 1 when less than 6 GB of memory is free).
//
// Every data line also checks that the list of check ids is the same in the build as in the unchanged data,
// each id once (idProblem). A line with a `must` measure fails unless a check of that measure about its target fails.
// `maxRoots` is the number of problems one mistake may give, `moreIn` the share of the places where it may give more.
//
// A limit is a test with `limit: "reason"`: its line says `limit` while the review does not notice the mistake.
// Once the review notices it, the line is a FAIL, so the limit has to be taken out.
//
// Exit codes: 0 when every line passes, 1 when one fails, 2 for bad input.

import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { cpus, freemem, setPriority } from "node:os";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { chromium } from "playwright";
import { match, matchKey } from "./lib/match.mjs";
import { check } from "./lib/checks.mjs";
import { MEASURES } from "./lib/measures.mjs";
import { DRAWS_NOTHING } from "./lib/pixels.mjs";
import { openFrozen, readNodes } from "./lib/frozen.mjs";
import { collect } from "./lib/collect.mjs";
import { judge, insideOf, measureOf, pickSpread, VISIBLE } from "./selftest-judge.mjs";
import { PAGE_MISTAKES, PICTURE_RULES, pageMistakes, pictureMistakes } from "./selftest-pages.mjs";
import * as pages from "./selftest-pages.mjs";
import { rulerOf, whyNotValid } from "./review.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(HERE, "../..");
const REVIEW = join(REPO, "Database", "review");
const FIXTURES = join(HERE, "fixtures");
const FILE = fileURLToPath(import.meta.url);
// Memory per worker thread, in MB. Without a limit a thread keeps old copies until the computer is full: the complete
// run grew to more than 4 GB. With it the results are the same and the complete run stays below 4 GB, browsers included.
const POOL_MEMORY = { maxOldGenerationSizeMb: 256, maxYoungGenerationSizeMb: 64 };
const PART_MEMORY = { maxOldGenerationSizeMb: 512, maxYoungGenerationSizeMb: 16 };
// At most this many targets per kind of mistake and data set, spread over the sections. --all removes the cap.
// How many places of one data set get the same mistake. The environment carries it to the worker threads.
if (process.argv.includes("--all")) process.env.SELFTEST_PER_KIND = "Infinity";
const PER_KIND = Number(process.env.SELFTEST_PER_KIND ?? 15);
// Examples printed under a failing test.
const EXAMPLES = 12;
// The sites with pages and pictures in selftest-pages.mjs.
const PAGE_SITES = ["towmotive", "zeppelin-cat"];
const PARTS = ["data", "silence", "scope", "native", "pages", "pictures", "review"];
// The measure of the code part, judged by the native part below (there is no test of it in TESTS).
const NATIVE_MEASURE = "native";

// ---------------------------------------------------------------- data sets

// Every frozen copy at 1440 px, then every Framer build in fixtures/.
function dataSets() {
  const list = [];
  for (const site of readdirSync(REVIEW).sort()) {
    const dir = join(REVIEW, site, "1440");
    if (existsSync(join(dir, "source.json"))) list.push({ id: `${site}/1440`, site, kind: "source", file: join(dir, "source.json") });
  }
  for (const name of readdirSync(FIXTURES).filter((f) => f.endsWith(".json")).sort()) {
    const site = name.replace(/\.json$/, "");
    list.push({
      id: `${site} Framer build`, site, kind: "fixture",
      file: join(FIXTURES, name), source: join(REVIEW, site, "1440", "source.json"),
    });
  }
  return list;
}

// The state of one data set without any mistake: the source, the build, the match and every check.
function prepare(ds) {
  const source = JSON.parse(readFileSync(ds.source ?? ds.file, "utf8"));
  let build;
  let scope = null;
  if (ds.kind === "fixture") {
    const fixture = JSON.parse(readFileSync(ds.file, "utf8"));
    build = { page: fixture.page, layers: fixture.layers, items: fixture.items };
    scope = fixture.scope;
  } else {
    build = { page: source.page, layers: source.layers, items: source.items };
  }
  const matched = match(source, build, scope);
  const checks = check(source, build, matched, scope, {});
  const byId = new Map(checks.map((c) => [c.id, c]));
  const sOfB = new Map();
  for (const p of matched.pairs) for (const b of [p.b, ...(p.bs || [])]) if (!sOfB.has(b)) sOfB.set(b, p.s);
  const bOfS = new Map(matched.pairs.map((p) => [p.s, p.b]));
  return { ds, source, build, scope, matched, checks, byId, sOfB, bOfS };
}

// ---------------------------------------------------------------- small helpers

const area = (box) => box[2] * box[3];
const centre = (box) => [box[0] + box[2] / 2, box[1] + box[3] / 2];
const right = (box) => box[0] + box[2];
const hasLetters = (text) => typeof text === "string" && /[A-Za-z\u00C0-\u024F]/.test(text);
const wordsOf = (text) => String(text ?? "").split(" ").filter(Boolean);
const shownFully = (item) => item.shown >= 0.98;
const visibleBox = (item) => item.kind === "box" && !item.line && item.shown >= VISIBLE;

// At most PER_KIND candidates, spread over the sections: each section gives an even share, in page order, and the
// shares are taken in turn until PER_KIND is reached. `sectionOf(c)` names the section of a candidate.
function spread(list, sectionOf, count = PER_KIND) {
  if (!Number.isFinite(count) || list.length <= count) return list;
  const groups = new Map();
  for (const c of list) {
    const k = sectionOf(c);
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(c);
  }
  const quota = Math.ceil(count / groups.size);
  const shares = [...groups.values()].map((g) => {
    const k = Math.min(g.length, quota);
    return Array.from({ length: k }, (_, i) => g[Math.floor((i * g.length) / k)]);
  });
  const out = [];
  for (let i = 0; out.length < count && shares.some((x) => i < x.length); i++) {
    for (const share of shares) if (i < share.length && out.length < count) out.push(share[i]);
  }
  return out;
}

// The smallest visible box of the source that holds the centre of item s and is larger than it.
function sourceContainer(src, s) {
  const item = src.items[s];
  const [cx, cy] = centre(item.box);
  let best = null;
  src.items.forEach((box, k) => {
    if (k === s || !visibleBox(box) || area(box.box) <= area(item.box)) return;
    const [x, y, w, h] = box.box;
    if (cx < x || cx > x + w || cy < y || cy > y + h) return;
    if (best === null || area(box.box) < area(src.items[best].box)) best = k;
  });
  return best;
}

// The nearest other paired item of the same kind and nearly the same size, within 300 px.
function swapPartner(st, b) {
  const item = st.build.items[b];
  if (!["text", "field"].includes(item.kind)) return null;
  const [cx, cy] = centre(item.box);
  let best = null;
  let bestDist = Infinity;
  st.build.items.forEach((other, c) => {
    if (c === b || other.kind !== item.kind || !st.sOfB.has(c) || !(other.shown >= VISIBLE)) return;
    // Two equal texts that change places look the same as before.
    if (item.kind === "text" && matchKey(item.text) === matchKey(other.text)) return;
    const [ox, oy] = centre(other.box);
    const dist = Math.hypot(ox - cx, oy - cy);
    if (dist > 300) return;
    const big = Math.max(item.box[2], other.box[2]);
    const tall = Math.max(item.box[3], other.box[3]);
    if (Math.abs(item.box[2] - other.box[2]) > 0.2 * big || Math.abs(item.box[3] - other.box[3]) > 0.2 * tall) return;
    if (dist < bestDist) { best = c; bestDist = dist; }
  });
  return best;
}

// ---------------------------------------------------------------- planting

// A copy of the build with one item replaced by edit(clone); edit returns null to remove it.
function editItem(build, b, edit) {
  const copy = structuredClone(build.items[b]);
  const out = edit(copy);
  if (out === null) {
    const items = build.items.filter((_, k) => k !== b).map((item, k) => ({ ...item, i: k }));
    return { ...build, items };
  }
  const items = build.items.slice();
  items[b] = out;
  return { ...build, items };
}

function addItem(build, item) {
  const items = build.items.slice();
  items.push({ ...item, i: items.length });
  return { ...build, items };
}

function setLayer(build, index, patch) {
  const layers = build.layers.slice();
  layers[index] = { ...layers[index], ...patch };
  return { ...build, layers };
}

function shiftChannel(colour, amount) {
  const out = colour.slice();
  out[0] = out[0] + amount > 255 ? out[0] - amount : out[0] + amount;
  return out;
}

// Adds `amount` to the k-th pixel length of a CSS shadow, counting only px values, with its colour left out.
function bumpShadowBlur(css, amount) {
  let count = 0;
  return css.replace(/(-?\d+(?:\.\d+)?)px/g, (text, number) => {
    count++;
    return count === 3 ? `${Number(number) + amount}px` : text;
  });
}

function rotateLetters(text) {
  return text.replace(/[a-z]/g, (c) => (c === "z" ? "a" : String.fromCharCode(c.charCodeAt(0) + 1)))
    .replace(/[A-Z]/g, (c) => (c === "Z" ? "A" : String.fromCharCode(c.charCodeAt(0) + 1)));
}

function flipCase(text) {
  return [...text].map((c) => (c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase())).join("");
}

// ---------------------------------------------------------------- the tests

// One test per kind of mistake. `candidates(st)` gives the jobs (page order, at most PER_KIND); `plant(st, job)`
// returns the build with the mistake. `expect` are the measures that must fail on the target (any of them).
// `mayChange` lists measures that may also fail as a consequence (empty unless the mistake moves or resizes things).
// `kind`: "check" (a named check on the target), "extra" (one entry more in the extra list), "silent" (nothing may fail).
// `limit`: the reason why the review cannot notice this mistake yet. See the top of this file.
const TESTS = [];
function test(def) { TESTS.push({ kind: "check", framerOnly: false, mayChange: [], ...def }); }

// The layer of a component frame in the build, from the whole-page match (a scoped match does not keep components).
const frameLayerOf = (st, id) => (st.matched.whole ?? st.matched).frames?.[id]?.layer ?? null;
const pairsOf = (st) => st.matched.pairs.slice().sort((a, b) => a.b - b.b);
const onItems = (st, pred) => spread(pairsOf(st).filter((p) => pred(st.build.items[p.b], st.source.items[p.s], p, st)).map((p) => ({ b: p.b, s: p.s })), (x) => st.source.items[x.s].section ?? "").map((x, k) => ({ ...x, k }));

test({
  name: "text gone", expect: ["text-there"],
  candidates: (st) => onItems(st, (b) => b.kind === "text"),
  plant: (st, j) => ({ build: editItem(st.build, j.b, () => null) }),
});
test({
  name: "one word changed", expect: ["words"],
  candidates: (st) => onItems(st, (b) => b.kind === "text" && wordsOf(b.text).length >= 4),
  plant: (st, j) => ({
    build: editItem(st.build, j.b, (it) => {
      const w = wordsOf(it.text);
      w[1] = "zqxv";
      it.text = w.join(" ");
      it.lines = [it.text];
      return it;
    }),
  }),
});
test({
  name: "other capitals", expect: ["words"],
  candidates: (st) => onItems(st, (b) => b.kind === "text" && hasLetters(b.text)),
  plant: (st, j) => ({ build: editItem(st.build, j.b, (it) => ({ ...it, text: flipCase(it.text), lines: it.lines.map(flipCase) })) }),
});
test({
  name: "other text, same length", expect: ["words", "text-there"],
  candidates: (st) => onItems(st, (b) => b.kind === "text" && hasLetters(b.text)),
  plant: (st, j) => ({ build: editItem(st.build, j.b, (it) => ({ ...it, text: rotateLetters(it.text), lines: it.lines.map(rotateLetters) })) }),
});
test({
  name: "picture gone", expect: ["graphic-there"],
  candidates: (st) => onItems(st, (b) => b.kind === "graphic"),
  plant: (st, j) => ({ build: editItem(st.build, j.b, () => null) }),
});
test({
  name: "box gone", expect: ["box-there"],
  candidates: (st) => onItems(st, (b) => visibleBox(b) && (b.fill?.[3] > 0 || b.gradient || b.border?.top?.w > 0 || b.border?.left?.w > 0)),
  plant: (st, j) => ({ build: editItem(st.build, j.b, () => null) }),
});
test({
  name: "line gone", expect: ["box-there"],
  candidates: (st) => onItems(st, (b) => b.kind === "box" && b.line === true),
  plant: (st, j) => ({ build: editItem(st.build, j.b, () => null) }),
});
test({
  name: "field gone", expect: ["field-there"],
  candidates: (st) => onItems(st, (b) => b.kind === "field"),
  plant: (st, j) => ({ build: editItem(st.build, j.b, () => null) }),
});
test({
  name: "picture could not be drawn", expect: ["graphic-there"],
  candidates: (st) => onItems(st, (b) => b.kind === "graphic"),
  plant: (st, j) => ({ build: editItem(st.build, j.b, (it) => ({ ...it, broken: true })) }),
});
// The picture test of a graphic: nothing drawn when it stands alone, with a close-up that fails or passes.
const drawsNothing = (st, j, closeUp) => ({ build: st.build, closeUps: { [j.s]: { samePicture: null, closeUp, note: DRAWS_NOTHING } } });
test({
  name: "picture draws nothing", expect: ["graphic-there"],
  candidates: (st) => onItems(st, (b) => b.kind === "graphic"),
  plant: (st, j) => drawsNothing(st, j, 0.1),
});
test({
  name: "draws nothing alone, but looks the same", kind: "silent",
  candidates: (st) => onItems(st, (b) => b.kind === "graphic"),
  plant: (st, j) => drawsNothing(st, j, 0.97),
});
test({
  name: "other link", expect: ["link"],
  candidates: (st) => onItems(st, (b, s) => Boolean(s.href)),
  plant: (st, j) => ({ build: editItem(st.build, j.b, (it) => ({ ...it, href: "https://example.invalid/other-page" })) }),
});
test({
  name: "link gone", expect: ["link"],
  candidates: (st) => onItems(st, (b, s) => Boolean(s.href)),
  plant: (st, j) => ({ build: editItem(st.build, j.b, (it) => ({ ...it, href: null })) }),
});
test({
  name: "other font family", expect: ["font"],
  candidates: (st) => onItems(st, (b) => b.kind === "text" && b.style),
  plant: (st, j) => ({ build: editItem(st.build, j.b, (it) => ({ ...it, style: { ...it.style, family: "Zyxwv Other" } })) }),
});
test({
  name: "font file not loaded", expect: ["font"],
  candidates: (st) => onItems(st, (b) => b.kind === "text" && b.style),
  plant: (st, j) => ({ build: editItem(st.build, j.b, (it) => ({ ...it, style: { ...it.style, loaded: false } })) }),
});
test({
  name: "font size +1", expect: ["font-size"],
  candidates: (st) => onItems(st, (b) => b.kind === "text" && b.style),
  plant: (st, j) => ({ build: editItem(st.build, j.b, (it) => ({ ...it, style: { ...it.style, size: it.style.size + 1 } })) }),
});
test({
  name: "one weight step", expect: ["font-weight"],
  candidates: (st) => onItems(st, (b) => b.kind === "text" && b.style),
  plant: (st, j) => ({
    build: editItem(st.build, j.b, (it) => {
      const w = it.style.weightSeen;
      const next = w < 900 ? w + 100 : w - 100;
      return { ...it, style: { ...it.style, weight: next, weightSeen: next } };
    }),
  }),
});
// ---------------------------------------------------------------- fonts known by their letters

// The font check and the weight check compare the letters of a font file too. These cases give both pages letter rows.
const OTHER_FONT = "Zyxwv Other";
const weightStep = (w) => (w < 900 ? w + 100 : w - 100);
// The letters of one font file: 62 widths and an ink amount, both made from a number. Other numbers give clearly other letters.
const lettersLike = (n) => ({ widths: Array.from({ length: 62 }, (_, i) => 50 + (i % 7) * 3 + n * 2), ink: 10000 + n * 1000 });
// A page with the letters of the fonts in rows [family, weight, n]. `near` gives the same letters a little differently
// (0.3 px wider, 1 % more ink), as another copy of the same font file does.
const lettersPage = (rows, italic, near = false) => ({
  letters: rows.map(([family, weight, n]) => {
    const l = lettersLike(n);
    return { family, weight, italic, widths: l.widths.map((w) => (near ? w + 0.3 : w)), ink: near ? Math.round(l.ink * 1.01) : l.ink };
  }),
});
// The source and the build of one font case. The source gets the letter rows `src`, the build the rows `bld` and its
// text the family, weight and fakeBold given (fakeBold is left as it is when not given).
function fontCase(st, j, { src, bld, family, weight, fakeBold, near = false }) {
  const italic = st.source.items[j.s].style.italic === true;
  const source = { ...st.source, page: { ...st.source.page, ...lettersPage(src, italic) } };
  const edited = editItem(st.build, j.b, (it) => ({
    ...it, style: { ...it.style, family, weight, weightSeen: weight, ...(fakeBold === undefined ? {} : { fakeBold }) },
  }));
  return { source, build: { ...edited, page: { ...edited.page, ...lettersPage(bld, italic, near) } } };
}
// A text on both pages with the same family and the same weight a visitor sees.
const sameFontText = (b, s) => b.kind === "text" && Boolean(b.style) && Boolean(s.style)
  && b.style.family === s.style.family && b.style.weightSeen === s.style.weightSeen;

test({
  name: "font under another name", kind: "silent",
  candidates: (st) => onItems(st, sameFontText),
  plant: (st, j) => {
    const { family: F, weightSeen: w } = st.source.items[j.s].style;
    return fontCase(st, j, { src: [[F, w, 1]], bld: [[OTHER_FONT, w, 1]], family: OTHER_FONT, weight: w, near: true });
  },
});
test({
  name: "font under another name and number", kind: "silent",
  candidates: (st) => onItems(st, sameFontText),
  plant: (st, j) => {
    const { family: F, weightSeen: w } = st.source.items[j.s].style;
    return fontCase(st, j, { src: [[F, w, 1]], bld: [[OTHER_FONT, weightStep(w), 1]], family: OTHER_FONT, weight: weightStep(w) });
  },
});
test({
  name: "other weight under another name", expect: ["font-weight"],
  candidates: (st) => onItems(st, sameFontText),
  plant: (st, j) => {
    const { family: F, weightSeen: w } = st.source.items[j.s].style;
    return fontCase(st, j, {
      src: [[F, w, 1], [F, weightStep(w), 2]], bld: [[OTHER_FONT, weightStep(w), 2]], family: OTHER_FONT, weight: weightStep(w),
    });
  },
});
test({
  name: "other weight, same number", expect: ["font-weight"],
  candidates: (st) => onItems(st, sameFontText),
  plant: (st, j) => {
    const { family: F, weightSeen: w } = st.source.items[j.s].style;
    return fontCase(st, j, { src: [[F, w, 1], [F, weightStep(w), 2]], bld: [[OTHER_FONT, w, 2]], family: OTHER_FONT, weight: w });
  },
});
test({
  name: "another font, letters known", expect: ["font"],
  candidates: (st) => onItems(st, sameFontText),
  plant: (st, j) => {
    const { family: F, weightSeen: w } = st.source.items[j.s].style;
    return fontCase(st, j, { src: [[F, w, 1]], bld: [[OTHER_FONT, w, 3]], family: OTHER_FONT, weight: w });
  },
});
test({
  name: "bold made by the browser", expect: ["font-weight"],
  candidates: (st) => onItems(st, (b, s) => sameFontText(b, s) && s.style.weightSeen >= 600 && s.style.fakeBold !== true && b.style.fakeBold !== true),
  plant: (st, j) => {
    const { family: F, weightSeen: w } = st.source.items[j.s].style;
    return fontCase(st, j, { src: [[F, w, 1]], bld: [[F, w, 2]], family: F, weight: w, fakeBold: true });
  },
});

test({
  name: "line height +2", expect: ["line-height"],
  candidates: (st) => onItems(st, (b) => b.kind === "text" && b.style),
  plant: (st, j) => ({ build: editItem(st.build, j.b, (it) => ({ ...it, style: { ...it.style, lineHeight: it.style.lineHeight + 2 } })) }),
});
test({
  name: "letter spacing +0.3", expect: ["letter-spacing"],
  candidates: (st) => onItems(st, (b) => b.kind === "text" && b.style),
  plant: (st, j) => ({ build: editItem(st.build, j.b, (it) => ({ ...it, style: { ...it.style, letterSpacing: it.style.letterSpacing + 0.3 } })) }),
});
test({
  name: "text colour 6 steps", expect: ["text-colour"],
  candidates: (st) => onItems(st, (b) => b.kind === "text" && b.style?.colour),
  plant: (st, j) => ({ build: editItem(st.build, j.b, (it) => ({ ...it, style: { ...it.style, colour: shiftChannel(it.style.colour, 6) } })) }),
});
test({
  name: "text colour half transparent", expect: ["text-colour"],
  candidates: (st) => onItems(st, (b) => b.kind === "text" && b.style?.colour?.[3] > 0),
  plant: (st, j) => ({ build: editItem(st.build, j.b, (it) => ({ ...it, style: { ...it.style, colour: [...it.style.colour.slice(0, 3), 0.5] } })) }),
});
test({
  name: "box fill 6 steps", expect: ["fill"],
  candidates: (st) => onItems(st, (b, s) => b.kind === "box" && b.fill?.[3] > 0 && !b.gradient && !s.gradient),
  plant: (st, j) => ({ build: editItem(st.build, j.b, (it) => ({ ...it, fill: shiftChannel(it.fill, 6) })) }),
});
test({
  name: "box fill half transparent", expect: ["fill"],
  candidates: (st) => onItems(st, (b, s) => b.kind === "box" && b.fill?.[3] > 0 && !b.gradient && !s.gradient),
  plant: (st, j) => ({ build: editItem(st.build, j.b, (it) => ({ ...it, fill: [...it.fill.slice(0, 3), 0.5] })) }),
});
const borderSides = (it, fn) => {
  const border = structuredClone(it.border);
  for (const side of ["top", "right", "bottom", "left"]) if (border[side].w > 0) border[side] = fn(border[side]);
  return border;
};
test({
  name: "border colour 6 steps", expect: ["border"],
  candidates: (st) => onItems(st, (b) => b.kind === "box" && b.border?.top?.w > 0 && Array.isArray(b.border.top.colour)),
  plant: (st, j) => ({ build: editItem(st.build, j.b, (it) => ({ ...it, border: borderSides(it, (s) => ({ ...s, colour: shiftChannel(s.colour, 6) })) })) }),
});
test({
  name: "border half transparent", expect: ["border"],
  candidates: (st) => onItems(st, (b) => b.kind === "box" && b.border?.top?.w > 0 && Array.isArray(b.border.top.colour)),
  plant: (st, j) => ({ build: editItem(st.build, j.b, (it) => ({ ...it, border: borderSides(it, (s) => ({ ...s, colour: [...s.colour.slice(0, 3), 0.5] })) })) }),
});
test({
  name: "words 4 % wider", expect: ["text-width"],
  // The review allows 1 px, so a text of a few letters cannot be 4 % too wide.
  candidates: (st) => onItems(st, (b) => b.kind === "text" && b.wordsWidth > 30),
  plant: (st, j) => ({ build: editItem(st.build, j.b, (it) => ({ ...it, wordsWidth: it.wordsWidth * 1.04 })) }),
});
test({
  name: "one line more", expect: ["wrap"],
  candidates: (st) => onItems(st, (b) => b.kind === "text" && Array.isArray(b.lines) && wordsOf(b.lines.at(-1)).length >= 2),
  plant: (st, j) => ({
    build: editItem(st.build, j.b, (it) => {
      const last = wordsOf(it.lines.at(-1));
      const word = last.pop();
      return { ...it, lines: [...it.lines.slice(0, -1), last.join(" "), word] };
    }),
  }),
});
test({
  name: "size 4 px wider", expect: ["size"], mayChange: ["overlap"],
  candidates: (st) => onItems(st, (b) => (b.kind === "graphic" || visibleBox(b)) && b.shown >= VISIBLE),
  plant: (st, j) => ({ build: editItem(st.build, j.b, (it) => ({ ...it, box: [it.box[0], it.box[1], it.box[2] + 4, it.box[3]] })) }),
});
test({
  // Padding: a box as tall as its section sticks out of it now. Gap: the space under the box is smaller.
  name: "size 4 px higher", expect: ["size"], mayChange: ["overlap", "padding", "gap"],
  candidates: (st) => onItems(st, (b) => (b.kind === "graphic" || visibleBox(b)) && b.shown >= VISIBLE),
  plant: (st, j) => ({ build: editItem(st.build, j.b, (it) => ({ ...it, box: [it.box[0], it.box[1], it.box[2], it.box[3] + 4] })) }),
});
test({
  name: "border 1 px thicker", expect: ["border"],
  candidates: (st) => onItems(st, (b) => b.kind === "box" && b.border?.top?.w > 0),
  plant: (st, j) => ({ build: editItem(st.build, j.b, (it) => ({ ...it, border: borderSides(it, (s) => ({ ...s, w: s.w + 1 })) })) }),
});
test({
  name: "border gone", expect: ["border"],
  candidates: (st) => onItems(st, (b) => b.kind === "box" && b.border?.top?.w > 0),
  plant: (st, j) => ({
    build: editItem(st.build, j.b, (it) => ({
      ...it,
      border: Object.fromEntries(["top", "right", "bottom", "left"].map((side) => [side, { w: 0, style: "none", colour: null }])),
    })),
  }),
});
test({
  name: "border other style", expect: ["border"],
  candidates: (st) => onItems(st, (b) => b.kind === "box" && b.border?.top?.w > 0),
  plant: (st, j) => ({ build: editItem(st.build, j.b, (it) => ({ ...it, border: borderSides(it, (s) => ({ ...s, style: s.style === "dashed" ? "dotted" : "dashed" })) })) }),
});
// Ends that are fully round look the same with a larger radius, so there is no mistake to see.
const fullyRound = (b) => Math.min(...b.radius) >= Math.min(b.box[2], b.box[3]) / 2 - 0.5;
const roundable = (b) => (b.kind === "box" || b.kind === "field" || (b.kind === "graphic" && ["img", "background", "video"].includes(b.sub))) && Array.isArray(b.radius) && b.radius.some((v) => v > 0);
test({
  name: "radius +4", expect: ["radius"],
  // A blurred box has no corner a visitor sees, so the radius of a blurred box is not a mistake to find.
  candidates: (st) => onItems(st, (b, s) => roundable(b) && !fullyRound(b) && !(s.blur > 0)),
  plant: (st, j) => ({ build: editItem(st.build, j.b, (it) => ({ ...it, radius: it.radius.map((v) => v + 4) })) }),
});
test({
  name: "radius 0", expect: ["radius"],
  candidates: (st) => onItems(st, (b, s) => roundable(b) && !(s.blur > 0)),
  plant: (st, j) => ({ build: editItem(st.build, j.b, (it) => ({ ...it, radius: it.radius.map(() => 0) })) }),
});
test({
  name: "shadow gone", expect: ["shadow"],
  candidates: (st) => onItems(st, (b) => b.kind === "box" && Boolean(b.shadow)),
  plant: (st, j) => ({ build: editItem(st.build, j.b, (it) => ({ ...it, shadow: null })) }),
});
test({
  name: "shadow colour changed", expect: ["shadow"],
  candidates: (st) => onItems(st, (b) => b.kind === "box" && Boolean(b.shadow)),
  plant: (st, j) => ({ build: editItem(st.build, j.b, (it) => ({ ...it, shadow: it.shadow.replace(/rgba?\([^)]*\)/g, "rgb(255, 0, 255)") })) }),
});
test({
  name: "shadow blur changed", expect: ["shadow"],
  candidates: (st) => onItems(st, (b) => b.kind === "box" && Boolean(b.shadow)),
  plant: (st, j) => ({ build: editItem(st.build, j.b, (it) => ({ ...it, shadow: bumpShadowBlur(it.shadow, 10) })) }),
});
test({
  name: "opacity 0.5", expect: ["opacity"],
  candidates: (st) => onItems(st, (b, s) => (b.kind === "text" || b.kind === "graphic" || b.kind === "box" || b.kind === "field") && b.shown >= VISIBLE && (s.opacity ?? 1) === 1),
  plant: (st, j) => ({ build: editItem(st.build, j.b, (it) => ({ ...it, opacity: 0.5 })) }),
});
test({
  name: "text 5 px right or down in a box", move: true, expect: ["padding", "gap"], mayChange: ["gap", "padding", "overlap", "overflow"],
  // Only a text that stands right in the build: 5 px can also put a wrong one right.
  candidates: (st) => onItems(st, (b, s, p) => b.kind === "text" && b.shown >= VISIBLE && sourceContainer(st.source, p.s) !== null
    && !st.checks.some((c) => c.s === p.s && ["padding", "gap"].includes(measureOf(c)) && c.ok === false)),
  plant: (st, j) => ({
    build: editItem(st.build, j.b, (it) => (j.s % 2 === 0
      ? { ...it, box: [it.box[0] + 5, it.box[1], it.box[2], it.box[3]] }
      : { ...it, box: [it.box[0], it.box[1] + 5, it.box[2], it.box[3]] })),
  }),
});
test({
  name: "30 px up over the item above", move: true, expect: ["overlap"], must: ["overlap"], mayChange: ["padding", "gap", "overflow", "order"],
  candidates: (st) => onItems(st, (b, s, p, st2) => ["text", "graphic", "field"].includes(b.kind) && b.shown >= VISIBLE && newOverlap(st2, p.b, -30)),
  plant: (st, j) => ({ build: editItem(st.build, j.b, (it) => ({ ...it, box: [it.box[0], it.box[1] - 30, it.box[2], it.box[3]] })) }),
});
test({
  name: "changed places with its neighbour", move: true, expect: ["order", "words", "gap"], must: ["order"], mayChange: ["gap", "padding", "overflow", "overlap", "link", "opacity", "one-part"],
  candidates: (st) => {
    const out = [];
    // Only a partner that the target has an order check with: the swap changes that order.
    for (const p of pairsOf(st)) {
      const c = swapPartner(st, p.b);
      if (c === null || !st.checks.some((x) => x.s === p.s && measureOf(x) === "order" && x.with === st.sOfB.get(c))) continue;
      out.push({ b: p.b, s: p.s, c });
    }
    return spread(out, (x) => st.source.items[x.s].section ?? "");
  },
  plant: (st, j) => {
    const a = st.build.items[j.b];
    const other = st.build.items[j.c];
    let build = editItem(st.build, j.b, (it) => ({ ...it, box: other.box.slice() }));
    build = editItem(build, j.c, (it) => ({ ...it, box: a.box.slice() }));
    return { build };
  },
});
test({
  name: "sticks 10 px out of its box", move: true, expect: ["overflow"], must: ["overflow"], mayChange: ["padding", "gap", "overlap", "order"],
  candidates: (st) => onItems(st, (b, s, p) => {
    if (!["text", "graphic"].includes(b.kind) || b.shown < VISIBLE) return false;
    const c = sourceContainer(st.source, p.s);
    return c !== null && st.bOfS.has(c) && right(s.box) <= right(st.source.items[c].box) + 1 && right(st.source.items[c].box) - right(s.box) <= 40;
  }),
  plant: (st, j) => {
    const container = st.build.items[st.bOfS.get(sourceContainer(st.source, j.s))].box;
    return {
      build: editItem(st.build, j.b, (it) => ({ ...it, box: [container[0] + container[2] + 10 - it.box[2], it.box[1], it.box[2], it.box[3]] })),
    };
  },
});
test({
  name: "half cut off", expect: ["clipping"],
  candidates: (st) => onItems(st, (b) => ["text", "graphic", "box", "field"].includes(b.kind) && shownFully(b)),
  plant: (st, j) => ({ build: editItem(st.build, j.b, (it) => ({ ...it, shown: it.shown * 0.5 })) }),
});
// A copy 40 px to the right of the item; to the left when the right side is off the page (a copy off the
// page is not on the page for a visitor), and below when there is no room on either side.
const copyNextTo = (st, j) => {
  const it = structuredClone(st.build.items[j.b]);
  const [x, y, w, h] = it.box;
  const pageWidth = st.source.page.width;
  if (x + w + 40 + w <= pageWidth) it.box = [x + w + 40, y, w, h];
  else if (x - 40 - w >= 0) it.box = [x - 40 - w, y, w, h];
  else it.box = [x, y + h + 40, w, h];
  it.shown = 1;
  return addItem(st.build, it);
};
test({
  name: "extra text", kind: "extra", mayChange: ["overlap"],
  candidates: (st) => onItems(st, (b) => b.kind === "text" && shownFully(b)),
  plant: (st, j) => ({ build: copyNextTo(st, j), newIndex: st.build.items.length }),
});
test({
  name: "extra picture", kind: "extra", mayChange: ["overlap"],
  candidates: (st) => onItems(st, (b) => b.kind === "graphic" && shownFully(b)),
  plant: (st, j) => ({ build: copyNextTo(st, j), newIndex: st.build.items.length }),
});
test({
  name: "extra box", kind: "extra", mayChange: ["overlap"],
  candidates: (st) => onItems(st, (b) => visibleBox(b) && shownFully(b)),
  plant: (st, j) => ({ build: copyNextTo(st, j), newIndex: st.build.items.length }),
});
test({
  name: "section 20 px higher", expect: ["section-height"], mayChange: ["padding"],
  candidates: (st) => {
    const out = [];
    for (const frame of st.source.frames) {
      if (frame.type !== "section") continue;
      const layer = frameLayerOf(st, frame.id);
      if (layer != null) out.push({ frame: frame.id, layer });
    }
    return out;
  },
  plant: (st, j) => {
    const layer = st.build.layers[j.layer];
    return { build: setLayer(st.build, j.layer, { box: [layer.box[0], layer.box[1], layer.box[2], layer.box[3] + 20] }) };
  },
});

// ---------------------------------------------------------------- the last list: the data mistakes

const bottomOf = (box) => box[1] + box[3];
const sameBox = (a, b) => Math.abs(a[0] - b[0]) <= 1 && Math.abs(a[1] - b[1]) <= 1 && Math.abs(a[2] - b[2]) <= 1 && Math.abs(a[3] - b[3]) <= 1;
const overlapsBox = (a, b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];
const holdsBox = (box, x) => box[0] <= x[0] + 1 && box[1] <= x[1] + 1 && box[0] + box[2] >= x[0] + x[2] - 1 && box[1] + box[3] >= bottomOf(x) - 1;
const hasBorder = (b) => ["top", "right", "bottom", "left"].some((side) => b.border?.[side]?.w > 0);
const sectionOfB = (st, b) => (st.sOfB.has(b) ? st.source.items[st.sOfB.get(b)].section ?? null : null);
const THERE = ["text-there", "graphic-there", "box-there", "field-there"];
const over2 = (a, b) => Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0]) >= 2 && Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1]) >= 2;
// After a move by dy px, the item lies at least 2 px over another visible item that it did not touch before (not its box).
const newOverlap = (st, b, dy) => {
  const it = st.build.items[b];
  const after = [it.box[0], it.box[1] + dy, it.box[2], it.box[3]];
  return st.build.items.some((o, c) => c !== b && o.shown >= VISIBLE && ["text", "graphic", "field"].includes(o.kind)
    && over2(after, o.box) && !over2(it.box, o.box));
};

// Splits CSS arguments at the commas that are not inside brackets.
function splitTop(text) {
  const out = [];
  let depth = 0;
  let cur = "";
  for (const ch of text) {
    if (ch === "(") depth++;
    if (ch === ")") depth--;
    if (ch === "," && depth === 0) { out.push(cur.trim()); cur = ""; } else cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

// The same CSS gradient with every stop written out. A stop without a place gets one the way CSS does (the first at
// 0 %, the last at 100 %, the others evenly between their neighbours with a place). rgb() becomes rgba() with alpha 1.
function explicitStops(css) {
  const open = css.indexOf("(");
  const parts = splitTop(css.slice(open + 1, css.lastIndexOf(")")));
  const head = parts.length && /deg|turn|rad|^to |circle|ellipse| at /.test(parts[0]) ? [parts.shift()] : [];
  const stops = parts.map((p) => {
    const m = /^(.*?)\s+(-?[\d.]+%)$/.exec(p);
    return m ? { colour: m[1], pos: parseFloat(m[2]) } : { colour: p, pos: null };
  });
  stops[0].pos ??= 0;
  stops.at(-1).pos ??= 100;
  for (let i = 0; i < stops.length; i++) {
    if (stops[i].pos !== null) continue;
    const a = i - 1;
    let b = i + 1;
    while (stops[b].pos === null) b++;
    stops[i].pos = stops[a].pos + ((stops[b].pos - stops[a].pos) * (i - a)) / (b - a);
  }
  const written = stops.map((x) => `${x.colour.replace(/rgb\(\s*([^)]*?)\s*\)/g, "rgba($1, 1)")} ${Math.round(x.pos * 100) / 100}%`);
  return `${css.slice(0, open)}(${[...head, ...written].join(", ")})`;
}

// The index of a box of the build that covers most of build item b, or null.
const coverOf = (st, b) => {
  const it = st.build.items[b];
  const k = st.build.items.findIndex((o, c) => c !== b && o.kind === "box" && o.shown >= VISIBLE && overlapsBox(o.box, it.box));
  return k < 0 ? null : k;
};

// The colours of a filter's darkening taken out (a colour that was made darker by `bright` becomes its own colour).
const unbright = (colour, bright) => colour.map((c, i) => (i < 3 ? Math.min(255, Math.round(c / bright)) : c));

// Rows of at least three small pieces (dots) on one line in one section.
function dotRows(st) {
  const out = [];
  for (const frame of st.source.frames) {
    if (frame.type !== "section") continue;
    const dots = st.source.items.map((it, s) => ({ it, s }))
      .filter(({ it, s }) => it.section === frame.id && it.box[2] <= 12 && it.box[3] <= 12 && it.shown >= VISIBLE && st.bOfS.has(s));
    const row = dots.map((d) => dots.filter((e) => Math.abs(e.it.box[1] - d.it.box[1]) <= 3).map((e) => e.s))
      .find((r) => r.length >= 3);
    if (row) out.push({ section: frame.id, set: row });
  }
  return out;
}

// How far a source item sticks out of the smallest box around it, in px (0 when it does not stick out).
function stickOut(st, s) {
  const c = sourceContainer(st.source, s);
  if (c === null) return 0;
  const [x, , w] = st.source.items[s].box;
  const [cx, , cw] = st.source.items[c].box;
  return Math.max(x + w - (cx + cw), cx - x, 0);
}

// A background, its new place 720 px to the left, and three items of the section above that the new place covers.
function coverCandidates(st) {
  const secs = st.source.frames.filter((f) => f.type === "section").sort((a, b) => a.box[1] - b.box[1]);
  const out = [];
  for (const p of pairsOf(st)) {
    const b = st.build.items[p.b];
    if (!visibleBox(b) || !(b.fill?.[3] > 0) || b.gradient || b.box[2] < 200 || b.box[3] < 100) continue;
    const idx = secs.findIndex((f) => f.id === st.source.items[p.s].section);
    if (idx <= 0) continue;
    const rect = [b.box[0] - 720, b.box[1], b.box[2], b.box[3]];
    const above = st.build.items.map((o, c) => ({ o, c }))
      .filter(({ o, c }) => c !== p.b && st.sOfB.has(c) && o.kind !== "box" && o.shown >= 0.98 && overlapsBox(o.box, rect)
        && st.source.items[st.sOfB.get(c)].section === secs[idx - 1].id)
      .map(({ c }) => c);
    if (above.length < 3) continue;
    out.push({ b: p.b, s: p.s, three: above.slice(0, 3), set: [p.s, ...above.slice(0, 3).map((c) => st.sOfB.get(c))] });
  }
  return spread(out, (x) => st.source.items[x.s].section ?? "");
}

test({
  name: "one line more, all below moves down", expect: ["wrap"], maxRoots: 1, moreIn: 0.05,
  mayChange: ["size", "padding", "gap", "overflow", "overlap", "section-height", "order", "clipping"],
  candidates: (st) => onItems(st, (b) => b.kind === "text" && Array.isArray(b.lines) && b.lines.length >= 1 && shownFully(b)),
  plant: (st, j) => {
    const old = st.build.items[j.b].box;
    const lh = st.build.items[j.b].style?.lineHeight ?? 0;
    const sec = sectionOfB(st, j.b);
    const holds = (o) => o.kind === "box" && holdsBox(o.box, old);
    const under = st.build.items.map((o, b) => b !== j.b && !holds(o) && sectionOfB(st, b) === sec && o.box[1] >= bottomOf(old) - 1);
    const overlaps = (o, [x, , w]) => o.box[0] < x + w && x < o.box[0] + o.box[2];
    // What is under the text moves down, and everything next to it or under it that a moved thing takes along.
    const moved = st.build.items.map((o, b) => under[b] && overlaps(o, old));
    for (let more = true; more;) {
      more = false;
      st.build.items.forEach((o, b) => {
        if (moved[b] || !under[b]) return;
        if (st.build.items.some((m, k) => moved[k] && (holdsBox(m.box, o.box) || (o.box[1] >= bottomOf(m.box) - 1 && overlaps(o, m.box))))) moved[b] = more = true;
      });
    }
    const items = st.build.items.map((o, b) => {
      if (b === j.b) return { ...o, lines: [...o.lines, o.lines.at(-1)], box: [o.box[0], o.box[1], o.box[2], o.box[3] + lh] };
      if (holds(o)) return { ...o, box: [o.box[0], o.box[1], o.box[2], o.box[3] + lh] };
      return moved[b] ? { ...o, box: [o.box[0], o.box[1] + lh, o.box[2], o.box[3]] } : o;
    });
    const layers = st.build.layers.map((l) => (l.box && holdsBox(l.box, old) ? { ...l, box: [l.box[0], l.box[1], l.box[2], l.box[3] + lh] } : l));
    return { build: { ...st.build, items, layers } };
  },
});
test({
  name: "link on some words gone", expect: ["link"], maxRoots: 1,
  candidates: (st) => onItems(st, (b, s) => s.links?.length > 0 && b.links?.length > 0),
  plant: (st, j) => ({ build: editItem(st.build, j.b, (it) => { delete it.links; return it; }) }),
});
test({
  name: "link on some words to another page", expect: ["link"], maxRoots: 1,
  candidates: (st) => onItems(st, (b, s) => s.links?.length > 0 && b.links?.length > 0),
  plant: (st, j) => ({ build: editItem(st.build, j.b, (it) => ({ ...it, links: it.links.map((l) => ({ ...l, href: `${l.href}-other` })) })) }),
});
test({
  name: "link on other words of the text", expect: ["link"], maxRoots: 1,
  candidates: (st) => onItems(st, (b, s) => s.links?.length > 0 && b.links?.length > 0 && !s.links.some((l) => l.words.includes(b.text.split(" ")[0]))),
  plant: (st, j) => ({ build: editItem(st.build, j.b, (it) => ({ ...it, links: it.links.map((l) => ({ ...l, words: it.text.split(" ")[0] })) })) }),
});
test({
  // Two problems at most: a long text on one line can also stick out of its card, which the card's right padding says.
  name: "text on one line instead of more", expect: ["wrap"], maxRoots: 2,
  mayChange: ["size", "padding", "gap", "overflow", "overlap", "clipping"],
  candidates: (st) => onItems(st, (b) => b.kind === "text" && Array.isArray(b.lines) && b.lines.length >= 2 && b.wordsWidth > 0 && b.style?.lineHeight > 0),
  plant: (st, j) => ({
    build: editItem(st.build, j.b, (it) => ({ ...it, lines: [it.text], box: [it.box[0], it.box[1], it.wordsWidth, it.style.lineHeight] })),
  }),
});
test({
  name: "one background in two boxes", kind: "silent",
  candidates: (st) => onItems(st, (b) => b.kind === "box" && !b.line && b.fill?.[3] > 0 && !b.gradient && b.box[2] >= 600 && b.box[3] >= 300
    && shownFully(b) && !(b.radius ?? []).some((v) => v > 0) && !b.shadow && !hasBorder(b)),
  plant: (st, j) => {
    const it = st.build.items[j.b];
    const [x, y, w, h] = it.box;
    const build = editItem(st.build, j.b, (o) => ({ ...o, box: [x, y, w / 2, h] }));
    return { build: addItem(build, { ...structuredClone(it), box: [x + w / 2, y, w / 2, h] }) };
  },
});
test({
  name: "gradient written in another way", kind: "silent",
  candidates: (st) => onItems(st, (b) => b.kind === "box" && typeof b.gradient === "string" && b.gradient.includes("gradient(")),
  plant: (st, j) => ({ build: editItem(st.build, j.b, (it) => ({ ...it, gradient: explicitStops(it.gradient) })) }),
});
test({
  name: "half covered", expect: ["close-up"], maxRoots: 1,
  candidates: (st) => onItems(st, (b, s, p, st2) => b.kind === "graphic" && shownFully(b) && coverOf(st2, p.b) !== null),
  // The picture is half hidden by the box: the picture on the screen differs from the source, and the cover says why.
  plant: (st, j) => ({
    build: editItem(st.build, j.b, (it) => ({ ...it, covered: 0.5, coveredBy: coverOf(st, j.b) })),
    closeUps: { [j.s]: { samePicture: 1, closeUp: 0.5, fill: null, meanDiff: 0, note: null, why: "half covered by a box" } },
  }),
});
test({
  name: "a box lies over other things", expect: THERE, move: false,
  mayChange: ["overlap", "order", "gap", "padding", "overflow", "clipping", "section-height", "size"],
  candidates: (st) => coverCandidates(st),
  plant: (st, j) => {
    let build = editItem(st.build, j.b, (it) => ({ ...it, box: [it.box[0] - 720, it.box[1], it.box[2], it.box[3]] }));
    for (const c of j.three) build = editItem(build, c, (it) => ({ ...it, shown: 0, covered: 1, coveredBy: j.b }));
    return { build };
  },
  // Each item of the section above has a failed -there check of its own, and it is not caused by another check.
  verdict: (st, job, build, matched, checks) => {
    const ok = job.set.slice(1).every((s) => checks.some((c) => c.s === s && c.ok === false && c.follows === null && THERE.includes(measureOf(c))));
    return { ok, note: ok ? "" : "an item under the box has no failed -there check of its own, or one with a cause" };
  },
});
test({
  name: "blur gone", expect: ["shadow"], maxRoots: 1,
  candidates: (st) => onItems(st, (b) => b.kind === "box" && b.blur > 0),
  plant: (st, j) => ({ build: editItem(st.build, j.b, (it) => { delete it.blur; return it; }) }),
});
test({
  name: "brightness gone", expect: ["opacity"], maxRoots: 1,
  candidates: (st) => onItems(st, (b, s) => typeof s.bright === "number" && s.bright < 1),
  plant: (st, j) => {
    const bright = st.source.items[j.s].bright;
    return {
      build: editItem(st.build, j.b, (it) => {
        delete it.bright;
        if (it.style?.colour) it.style = { ...it.style, colour: unbright(it.style.colour, bright) };
        if (it.fill) it.fill = unbright(it.fill, bright);
        return it;
      }),
    };
  },
});
test({
  name: "same colour as its background", expect: ["graphic-there", "text-there", "close-up"],
  candidates: (st) => onItems(st, (b) => shownFully(b) && ((b.kind === "graphic" && b.box[2] <= 80 && b.box[3] <= 80) || b.kind === "text")),
  plant: (st, j) => ({ build: st.build, closeUps: { [j.s]: { samePicture: 1, closeUp: 0, fill: null, meanDiff: 0, note: null, why: null, flat: true } } }),
});
test({
  name: "button 24 px wider, text in the middle", expect: ["size"], maxRoots: 1,
  mayChange: ["padding", "overlap", "overflow", "clipping", "order", "gap"],
  candidates: (st) => {
    const out = [];
    for (const p of pairsOf(st)) {
      const b = st.build.items[p.b];
      if (!visibleBox(b) || !(b.fill?.[3] > 0) || b.box[2] > 400 || b.box[3] > 150) continue;
      const texts = insideOf(st.source, p.s).filter((x) => st.source.items[x].kind === "text" && st.bOfS.has(x));
      if (texts.length !== 1) continue;
      if (insideOf(st.source, p.s).length !== 1) continue;
      if (Math.abs(centre(st.source.items[p.s].box)[0] - centre(st.source.items[texts[0]].box)[0]) > 4) continue;
      // A thing on the right that stays where it is gets a smaller space: a second problem. So only buttons without one.
      if ([...st.byId.values()].some((c) => measureOf(c) === "gap" && c.part === "left" && c.with === p.s)) continue;
      out.push({ b: p.b, s: p.s, t: st.bOfS.get(texts[0]), set: [p.s, texts[0]] });
    }
    return spread(out, (x) => st.source.items[x.s].section ?? "");
  },
  plant: (st, j) => {
    const tb = st.build.items[j.t].box;
    let build = editItem(st.build, j.b, (it) => ({ ...it, box: [it.box[0], it.box[1], it.box[2] + 24, it.box[3]] }));
    build = editItem(build, j.t, (it) => ({ ...it, box: [tb[0] + 12, tb[1], tb[2], tb[3]] }));
    return { build };
  },
});
test({
  name: "card and its picture 10 px wider", expect: ["size"], maxRoots: 1,
  candidates: (st) => {
    const out = [];
    for (const p of pairsOf(st)) {
      const b = st.build.items[p.b];
      if (!visibleBox(b) || !(b.fill?.[3] > 0) || b.box[2] < 200) continue;
      const g = st.build.items.findIndex((o, k) => o.kind === "graphic" && st.sOfB.has(k) && sameBox(o.box, b.box));
      if (g >= 0) out.push({ b: p.b, s: p.s, g, set: [p.s, st.sOfB.get(g)] });
    }
    return spread(out, (x) => st.source.items[x.s].section ?? "");
  },
  plant: (st, j) => {
    const widen = (it) => ({ ...it, box: [it.box[0], it.box[1], it.box[2] + 10, it.box[3]] });
    return { build: editItem(editItem(st.build, j.b, widen), j.g, widen) };
  },
});
test({
  name: "line made with a border", kind: "silent",
  candidates: (st) => onItems(st, (b) => b.kind === "box" && b.line === true && b.fill?.[3] > 0 && !b.gradient && !hasBorder(b)),
  plant: (st, j) => ({
    build: editItem(st.build, j.b, (it) => {
      const [, , w, h] = it.box;
      const horizontal = h <= w;
      const side = { w: Math.min(w, h), style: "solid", colour: it.fill.slice() };
      const none = { w: 0, style: "none", colour: null };
      it.fill = [...it.fill.slice(0, 3), 0];
      it.border = { top: none, right: horizontal ? none : side, bottom: horizontal ? side : none, left: none };
      return it;
    }),
  }),
});
test({
  name: "line 1 px thicker", expect: ["border"],
  candidates: (st) => onItems(st, (b) => b.kind === "box" && b.line === true && b.fill?.[3] > 0),
  plant: (st, j) => ({
    build: editItem(st.build, j.b, (it) => {
      const [x, y, w, h] = it.box;
      return { ...it, box: h <= w ? [x, y, w, h + 1] : [x, y, w + 1, h] };
    }),
  }),
});
test({
  name: "line in another colour", expect: ["border"],
  candidates: (st) => onItems(st, (b) => b.kind === "box" && b.line === true && b.fill?.[3] > 0),
  plant: (st, j) => ({ build: editItem(st.build, j.b, (it) => ({ ...it, fill: shiftChannel(it.fill, 6) })) }),
});
test({
  name: "cards move 8 px, dots stay", kind: "quiet", quiet: ["fill", "opacity", "size", "order"],
  candidates: (st) => dotRows(st),
  plant: (st, j) => ({
    build: {
      ...st.build,
      items: st.build.items.map((it, b) => (sectionOfB(st, b) === j.section && !j.set.includes(st.sOfB.get(b))
        ? { ...it, box: [it.box[0] + 8, it.box[1], it.box[2], it.box[3]] } : it)),
    },
  }),
});
test({
  // A picture moved 30 px down and 20 % wider, with the box of its drawing given: the list of checks is the same.
  name: "list of checks is the same in every build", label: "list of checks is the same in every build", kind: "quiet", quiet: [],
  candidates: (st) => spread(pairsOf(st).filter((p) => st.build.items[p.b].kind === "graphic" && st.build.items[p.b].shown >= 0.98)
    .map((p) => ({ b: p.b, s: p.s })), (x) => st.source.items[x.s].section ?? "", 20),
  plant: (st, j) => {
    const [sx, sy, sw, sh] = st.source.items[j.s].box;
    const [bx, by, bw, bh] = st.build.items[j.b].box;
    const moved = [bx, by + 30, bw * 1.2, bh];
    const drawnS = [sx + 0.4 * sw, sy + 0.4 * sh, 0.6 * sw, 0.6 * sh];
    const drawnB = [moved[0] + moved[2] - 0.6 * sw, moved[1] + moved[3] - 0.6 * sh, 0.6 * sw, 0.6 * sh];
    return {
      build: editItem(st.build, j.b, (it) => ({ ...it, box: moved })),
      closeUps: { [j.s]: { samePicture: 1, closeUp: 1, fill: null, meanDiff: 0, note: null, why: null, drawn: { s: drawnS, b: drawnB } } },
    };
  },
});
test({
  name: "sticks out a little more", kind: "quiet", quiet: ["overflow"],
  candidates: (st) => onItems(st, (b, s, p, st2) => ["text", "graphic"].includes(b.kind) && shownFully(b) && stickOut(st2, p.s) >= 100),
  plant: (st, j) => {
    const [x, y, w, h] = st.build.items[j.b].box;
    const grow = 0.05 * stickOut(st, j.s);
    const c = sourceContainer(st.source, j.s);
    const leftSide = c !== null && st.source.items[c].box[0] > st.source.items[j.s].box[0];
    return { build: editItem(st.build, j.b, (it) => ({ ...it, box: [leftSide ? x - grow : x, y, w + grow, h] })) };
  },
});

// Framer builds only: the edit measures are not judged on a source or a non-Framer page.
test({
  name: "text style removed", framerOnly: true, expect: ["text-style"],
  candidates: (st) => onItems(st, (b) => b.kind === "text" && Boolean(b.textStyle)),
  plant: (st, j) => ({ build: editItem(st.build, j.b, (it) => ({ ...it, textStyle: null })) }),
});
test({
  name: "colour style removed", framerOnly: true, expect: ["colour-style"],
  candidates: (st) => onItems(st, (b) => (b.kind === "text" || b.kind === "box") && Boolean(b.colourStyle)),
  plant: (st, j) => ({ build: editItem(st.build, j.b, (it) => ({ ...it, colourStyle: false })) }),
});
test({
  name: "another heading", framerOnly: true, expect: ["heading"],
  candidates: (st) => onItems(st, (b) => b.kind === "text"),
  plant: (st, j) => ({ build: editItem(st.build, j.b, (it) => ({ ...it, heading: ((it.heading ?? 0) + 1) % 7 })) }),
});
test({
  name: "one copy of a card has another scope", framerOnly: true, expect: ["one-part"],
  candidates: (st) => {
    const families = new Map();
    for (const frame of st.source.frames) {
      if (frame.type !== "component" || !["button", "card", "field"].includes(frame.what)) continue;
      if (frameLayerOf(st, frame.id) == null) continue;
      families.set(frame.family, (families.get(frame.family) || 0) + 1);
    }
    const out = [];
    for (const frame of st.source.frames) {
      if (frame.type !== "component" || families.get(frame.family) < 3) continue;
      const layer = frameLayerOf(st, frame.id);
      if (layer != null) out.push({ frame: frame.id, layer });
    }
    return out;
  },
  plant: (st, j) => ({ build: setLayer(st.build, j.layer, { scope: "zz-other-copy" }) }),
});
test({
  name: "layer named like a generated name", framerOnly: true, expect: ["layer-name"],
  candidates: (st) => onItems(st, (b) => b.layer >= 0 && ["text", "graphic", "box"].includes(b.kind)),
  plant: (st, j) => ({ build: setLayer(st.build, st.build.items[j.b].layer, { name: "n-000123-text" }) }),
});

// ---------------------------------------------------------------- one planted mistake

// The prepared state of a data set, kept by each worker thread so that it is made once per thread.
const prepared = new Map();
function preparedSet(ds) {
  if (!prepared.has(ds.id)) prepared.set(ds.id, prepare(ds));
  return prepared.get(ds.id);
}

// Measures that may change as a consequence of a moved item.
const MOVE_MEASURES = ["gap", "padding", "order", "overlap", "overflow"];

// Makes one planted mistake (job) of a test on a prepared data set and says what the review named and noticed.
function runJob(st, test, job) {
  const planted = test.plant(st, job);
  const build = planted.build;
  // A font case also changes the source: its letters are measured in each review (see lettersPage below).
  const source = planted.source ?? st.source;
  const matched = match(source, build, st.scope);
  const checks = check(source, build, matched, st.scope, planted.closeUps ?? {});
  const r = judgeJob(st, test, job, planted, build, matched, checks);
  // The list of checks comes from the source only: a build with a mistake has the same ids, each one once.
  const ids = idProblem(st, checks);
  return ids ? { ...r, alarms: [ids, ...r.alarms].slice(0, 5), alarmCount: r.alarmCount + 1 } : r;
}

// The ids of the checks of a build are the ids of the unchanged data. Says the first differences, or null.
function idProblem(st, checks) {
  const before = new Set(st.byId.keys());
  const after = checks.map((c) => c.id);
  const seen = new Set();
  const twice = after.filter((id) => (seen.has(id) ? true : (seen.add(id), false)));
  const added = after.filter((id) => !before.has(id)).slice(0, 3);
  const removed = [...before].filter((id) => !seen.has(id)).slice(0, 3);
  if (!added.length && !removed.length && !twice.length) return null;
  return {
    id: "check list", measure: "check list", expected: "the same ids as on the unchanged data",
    actual: `added ${added.join(", ") || "none"}; removed ${removed.join(", ") || "none"}; twice ${twice.slice(0, 3).join(", ") || "none"}`,
    note: null,
  };
}

// The result of one planted mistake, from its checks.
function judgeJob(st, test, job, planted, build, matched, checks) {
  const alarmList = (list) => list.slice(0, 5).map((c) => ({ id: c.id, measure: measureOf(c), expected: c.expected, actual: c.actual, note: c.note }));
  if (test.kind === "quiet") {
    // Nothing of the listed measures may fail on the items of the job, whatever else moved.
    const bad = checks.filter((c) => c.ok === false && (job.set ?? [job.s]).includes(c.s) && test.quiet.includes(measureOf(c)));
    return { named: true, noticed: true, roots: 0, alarms: alarmList(bad), alarmCount: bad.length, target: { check: null } };
  }
  if (test.kind === "silent") {
    const alarms = checks.filter((c) => c.ok === false && st.byId.get(c.id)?.ok !== false);
    return { named: true, noticed: true, roots: alarms.length, alarms: alarmList(alarms), alarmCount: alarms.length, target: { check: null } };
  }
  if (test.kind === "extra") {
    const found = matched.extra.includes(planted.newIndex);
    const alarms = checks.filter((c) => c.ok === false && st.byId.get(c.id)?.ok !== false && c.follows === null && !test.mayChange.includes(measureOf(c)));
    return {
      named: found, noticed: found, roots: alarms.length, alarms: alarmList(alarms), alarmCount: alarms.length,
      target: { check: null, actual: found ? "in the extra list" : "not in the extra list" },
    };
  }
  const sec = job.s != null ? st.source.items[job.s].section ?? null : null;
  const prefix = job.frame != null ? `frame:${job.frame}|` : `${job.s}|`;
  const named = test.move ? [...test.expect, ...MOVE_MEASURES] : test.expect;
  const sSet = job.set ? new Set(job.set) : job.c != null ? new Set([job.s, st.sOfB.get(job.c)]) : null;
  const j = judge(st.byId, checks, { s: job.frame != null ? null : job.s, sSet, prefix, sec, named, mayChange: test.mayChange, move: Boolean(test.move) });
  const verdict = test.verdict ? test.verdict(st, job, build, matched, checks) : { ok: true, note: "" };
  // `must`: a check of one of these measures about the target (or its partner) must fail, with or without a cause.
  const mustOk = !test.must || test.must.some((m) => checks.some((c) => c.ok === false && measureOf(c) === m
    && (c.id.startsWith(prefix) || (sSet != null && sSet.has(c.s)))));
  const hit = checks.find((c) => c.id.startsWith(prefix) && test.expect.includes(measureOf(c)));
  return {
    named: j.named && verdict.ok && mustOk, noticed: j.noticed, roots: j.roots, ids: j.ids, alarms: alarmList(j.alarms), alarmCount: j.alarms.length,
    target: hit ? { check: hit.id, ok: hit.ok, actual: hit.actual, follows: hit.follows, note: verdict.note || undefined } : { check: null, note: verdict.note || undefined },
  };
}

// True when, on the unchanged data, at least one of the named measures of the target is not failed (passes or is null).
function alreadyPasses(st, t, c) {
  const prefix = c.frame != null ? `frame:${c.frame}|` : `${c.s}|`;
  return [...st.byId.values()].some((x) => x.id.startsWith(prefix) && t.expect.includes(measureOf(x)) && x.ok !== false);
}

// One pool task: every job of one test on one data set.
function runTestOnSet(ds, name) {
  const test = TESTS.find((t) => t.name === name);
  const st = preparedSet(ds);
  const list = test.candidates(st).filter((c) => test.kind !== "check" || alreadyPasses(st, test, c));
  return { count: list.length, rows: list.map((job) => ({ job, r: runJob(st, test, job) })) };
}

// ---------------------------------------------------------------- the silence part: nothing wrong, nothing reported

const sourceSets = () => dataSets().filter((d) => d.kind === "source").map(preparedSet);
const sameCheck = (a, b) => a.ok === b.ok && JSON.stringify(a.expected) === JSON.stringify(b.expected) && JSON.stringify(a.actual) === JSON.stringify(b.actual);

// The untouched frozen copy has no failed check.
function untouched() {
  const silent = sourceSets().map((st) => ({ id: st.ds.id, failed: st.checks.filter((c) => c.ok === false).length, total: st.checks.length }));
  const bad = silent.filter((x) => x.failed);
  return {
    lines: [`${bad.length ? "FAIL" : "ok  "}  untouched frozen copy: ${silent.map((x) => `${x.id} ${x.failed} failed of ${x.total}`).join("; ")}`],
    failing: bad.length ? 1 : 0,
  };
}

// Everything 300 px lower (the page grows with it): no new failed check.
function lower() {
  const counts = sourceSets().map((st) => {
    const build = {
      page: { ...st.build.page, height: st.build.page.height + 300 },
      layers: st.build.layers.map((l) => (l.box ? { ...l, box: [l.box[0], l.box[1] + 300, l.box[2], l.box[3]] } : l)),
      items: st.build.items.map((it) => ({ ...it, box: [it.box[0], it.box[1] + 300, it.box[2], it.box[3]] })),
    };
    const checks = check(st.source, build, match(st.source, build, st.scope), st.scope, {});
    return { id: st.ds.id, n: checks.filter((c) => c.ok === false && st.byId.get(c.id)?.ok !== false).length };
  });
  const bad = counts.some((x) => x.n > 0);
  return {
    lines: [`${bad ? "FAIL" : "ok  "}  everything 300 px lower, new failed checks: ${counts.map((x) => `${x.id} ${x.n}`).join("; ")}`],
    failing: bad ? 1 : 0,
  };
}

// The same review twice gives equal checks.
function twice() {
  const st = sourceSets()[0];
  const once = JSON.stringify(check(st.source, st.build, st.matched, st.scope, {}));
  const twice = JSON.stringify(check(st.source, st.build, match(st.source, st.build, st.scope), st.scope, {}));
  const same = once === twice;
  return { lines: [`${same ? "ok  " : "FAIL"}  the same review twice gives equal checks (${st.ds.id})`], failing: same ? 0 : 1 };
}

// 1, 2, 4, 8, 16, 32 mistakes of different kinds in one copy. Each step must pass fewer checks than the step before.
function damage() {
  const kinds = ["font size +1", "text colour 6 steps", "radius +4", "opacity 0.5", "half cut off", "size 4 px wider",
    "border 1 px thicker", "shadow blur changed", "words 4 % wider", "other capitals", "box fill 6 steps",
    "font file not loaded", "one weight step", "line height +2", "letter spacing +0.3", "text colour half transparent",
    "radius 0", "shadow gone", "border gone", "other font family", "size 4 px higher", "one line more",
    "text 5 px right or down in a box", "30 px up over the item above", "picture could not be drawn", "link gone",
    "other link", "box fill half transparent", "border other style", "border colour 6 steps", "border half transparent",
    "one word changed", "other text, same length"];
  const st = sourceSets()[0];
  const passedOf = (build) => check(st.source, build, match(st.source, build, st.scope), st.scope, {}).filter((c) => c.ok === true).length;
  const sequence = [{ n: 0, passed: passedOf(st.build) }];
  const used = new Set();
  let build = st.build;
  let applied = 0;
  for (const name of kinds) {
    if (applied >= 32) break;
    const def = TESTS.find((t) => t.name === name);
    if (!def || def.kind !== "check") continue;
    const list = def.candidates(st).filter((j) => !used.has(j.b));
    if (!list.length) continue;
    const job = list[Math.floor(list.length / 2)];
    used.add(job.b);
    build = def.plant({ ...st, build }, job).build;
    applied++;
    if ([1, 2, 4, 8, 16, 32].includes(applied)) sequence.push({ n: applied, passed: passedOf(build) });
  }
  let down = true;
  for (let i = 1; i < sequence.length; i++) if (!(sequence[i].passed < sequence[i - 1].passed)) down = false;
  const ok = down && applied >= 32;
  return {
    lines: [`${ok ? "ok  " : "FAIL"}  more damage, fewer passed checks: ${sequence.map((x) => `${x.n}:${x.passed}`).join(" ")} (${applied} mistakes planted)`],
    failing: ok ? 0 : 1,
  };
}

const SILENCE = { untouched, lower, twice, damage };

// ---------------------------------------------------------------- the scope part

// The checks of a build with a scope, and the source items that the build does not have.
function checkScoped(source, build, scope) {
  const matched = match(source, build, scope);
  return { checks: check(source, build, matched, scope, {}), missing: matched.missing };
}

// The scope only filters. And one card alone, moved away, gives the same results. This compares ok only:
// `one-part` counts the copies on the whole page, so its text differs for one card.
function scopePart() {
  const lines = [];
  let failing = 0;
  const st = preparedSet(dataSets().find((d) => d.id === "towmotive/1440"));
  const whole = new Map(st.checks.map((c) => [c.id, c]));
  const scopes = [
    ...st.source.frames.filter((f) => f.type === "section").map((f) => f.id),
    ...[...new Set(st.source.frames.filter((f) => f.family).map((f) => f.family))].slice(0, 3),
    ...st.source.frames.filter((f) => f.type === "component").slice(0, 3).map((f) => f.id),
  ];
  let mismatch = 0;
  let compared = 0;
  for (const sc of scopes) {
    const matched = match(st.source, st.build, [sc]);
    for (const c of check(st.source, st.build, matched, [sc], {})) {
      compared++;
      const w = whole.get(c.id);
      if (!w || !sameCheck(w, c)) mismatch++;
    }
  }
  if (mismatch) failing++;
  lines.push(`${mismatch ? "FAIL" : "ok  "}  scope only filters: ${scopes.length} scopes, ${compared} checks compared with the whole page, ${mismatch} different`);

  // Up to three card families of the two Framer builds, one card each.
  const picks = [];
  for (const name of ["zeppelin-cat", "towmotive"]) {
    const fixture = JSON.parse(readFileSync(join(FIXTURES, `${name}.json`), "utf8"));
    const source = JSON.parse(readFileSync(join(REVIEW, name, "1440", "source.json"), "utf8"));
    const base = { page: fixture.page, layers: fixture.layers, items: fixture.items };
    const baseMatch = match(source, base, fixture.scope);
    const families = new Map();
    for (const f of source.frames) {
      if (f.type !== "component" || f.what !== "card" || !fixture.scope.includes(f.section)) continue;
      if (!families.has(f.family)) families.set(f.family, []);
      families.get(f.family).push(f);
    }
    for (const [fam, members] of [...families].filter(([, m]) => m.length >= 2)) {
      if (picks.length < 3) picks.push({ name, fixture, source, base, baseMatch, fam, card: members[0] });
    }
  }
  if (picks.length < 3) { failing++; lines.push(`FAIL  one card alone: only ${picks.length} card families in the fixtures`); }
  for (const { name, fixture, source, base, baseMatch, fam, card } of picks) {
    const sOfB = new Map(baseMatch.pairs.map((p) => [p.b, p.s]));
    const A = checkScoped(source, base, [card.id]);
    const members = base.items.map((it, b) => ({ it, b })).filter(({ b }) => sOfB.has(b) && (source.items[sOfB.get(b)].components || []).includes(card.id));
    const layerIds = new Set();
    for (const { it } of members) {
      for (let L = it.layer; L >= 0 && !layerIds.has(L); L = base.layers[L].parent) layerIds.add(L);
    }
    const order = [...layerIds].sort((x, y) => x - y);
    const newIndex = new Map(order.map((old, k) => [old, k]));
    // Moved right by 300 px, and up by 1700 px or as far as the card has room, so that it stays on the page.
    const up = Math.min(1700, Math.min(...members.map(({ it }) => it.box[1])));
    const move = (box) => [box[0] + 300, box[1] - up, box[2], box[3]];
    const layers = order.map((old, k) => {
      const l = base.layers[old];
      return { ...l, i: k, parent: newIndex.has(l.parent) ? newIndex.get(l.parent) : -1, box: l.box ? move(l.box) : l.box };
    });
    const items = members.map(({ it }, k) => ({ ...it, i: k, box: move(it.box), layer: newIndex.get(it.layer) ?? -1 }));
    const B = checkScoped(source, { page: { ...fixture.page }, layers, items }, [card.id]);
    const cardSource = source.items.map((it, sIdx) => ({ it, sIdx })).filter(({ it }) => (it.components || []).includes(card.id) && !it.outside);
    const unpaired = cardSource.filter(({ it, sIdx }) => it.shown >= VISIBLE && it.kind !== "box" && B.missing.includes(sIdx)).length;
    // A check that needs the page around the card (the gap to a neighbour outside it) does not exist for the card alone.
    let diff = 0;
    let absent = 0;
    let compared = 0;
    const byIdB = new Map(B.checks.map((x) => [x.id, x]));
    for (const c of A.checks) {
      if (c.s == null || !(source.items[c.s]?.components || []).includes(card.id)) continue;
      compared++;
      const other = byIdB.get(c.id);
      if (!other) absent++;
      else if (other.ok !== c.ok) diff++;
    }
    const ok = unpaired === 0 && diff === 0 && compared - absent > 0;
    if (!ok) failing++;
    lines.push(`${ok ? "ok  " : "FAIL"}  one card alone (${name} ${fam}, ${card.id}): ${unpaired} card items unpaired after moving, ${diff} of ${compared - absent} card checks differ from the same card in the whole build, ${absent} need the page around the card and are not compared`);
  }
  return { lines, failing };
}

// ---------------------------------------------------------------- the native part

// A layer that is a code component is reported on the Framer builds.
function nativePart() {
  const lines = [];
  let failing = 0;
  for (const name of ["towmotive", "zeppelin-cat"]) {
    const fixture = JSON.parse(readFileSync(join(FIXTURES, `${name}.json`), "utf8"));
    const source = JSON.parse(readFileSync(join(REVIEW, name, "1440", "source.json"), "utf8"));
    const build = { page: fixture.page, layers: fixture.layers, items: fixture.items };
    const baseMatch = match(source, build, null);
    const before = new Map(check(source, build, baseMatch, null, {}).map((c) => [c.id, c]));
    const cands = baseMatch.pairs.filter((p) => build.items[p.b].layer >= 0).map((p) => ({ b: p.b, s: p.s, section: source.items[p.s].section ?? null }));
    const picks = pickSpread(cands, 3, (c) => c.section);
    if (!picks.length) { failing++; lines.push(`FAIL  native, ${name}: no target`); continue; }
    let named = 0;
    let alarms = 0;
    for (const pick of picks) {
      const layerName = build.layers[build.items[pick.b].layer].name;
      const planted = { ...build, page: { ...build.page, codeParts: [...(build.page.codeParts || []), layerName] } };
      const checks = check(source, planted, match(source, planted, null), null, {});
      const j = judge(before, checks, { s: null, prefix: "page|native|", sSet: null, sec: null, named: [NATIVE_MEASURE], mayChange: [], move: false });
      if (j.named) named++;
      alarms += j.alarms.length;
    }
    const ok = named === picks.length && alarms === 0;
    if (!ok) failing++;
    lines.push(`${ok ? "ok  " : "FAIL"}  native, ${name}: a code layer named ${named}/${picks.length}, false alarms ${alarms}`);
  }
  return { lines, failing };
}

// ---------------------------------------------------------------- the review part: review.mjs refuses wrong reviews

async function reviewPart() {
  const lines = [];
  let failing = 0;
  const source = JSON.parse(readFileSync(join(REVIEW, "towmotive", "1440", "source.json"), "utf8"));
  const zep = JSON.parse(readFileSync(join(FIXTURES, "zeppelin-cat.json"), "utf8"));
  const self = { page: { ...source.page, publishedAt: "2026-12-23T14:09:00.000Z" }, layers: source.layers, items: source.items, stable: true };
  const cases = [
    ["a valid build (the source itself, published after capture)", { loads: [self, self], matched: match(source, self, null) }, false],
    ["a page of another website (zeppelin build against towmotive)", { loads: [zep, zep], matched: match(source, zep, null) }, true],
    ["a build published before the capture", { loads: [{ ...self, page: { ...self.page, publishedAt: "2026-12-01T10:00:00.000Z" } }, self], matched: match(source, self, null) }, true],
    ["two loads that differ", { loads: [self, { ...self, items: self.items.slice(0, -3) }], matched: match(source, self, null) }, true],
    ["a load that never came to rest", { loads: [{ ...self, stable: false }, self], matched: match(source, self, null) }, true],
  ];
  for (const [name, args, expectReason] of cases) {
    const reasons = whyNotValid({ source, scope: null, calibration: [], ...args });
    const ok = expectReason ? reasons.length > 0 : reasons.length === 0;
    if (!ok) failing++;
    lines.push(`${ok ? "ok  " : "FAIL"}  ${name}: ${reasons.length ? reasons[0].slice(0, 110) : "accepted"}`);
  }
  // A browser without the font setting (launch() has it): the frozen copy must measure differently from itself.
  const plain = await chromium.launch();
  try {
    const { page } = await openFrozen(plain, join(REVIEW, "towmotive", "1440"));
    const items = await page.evaluate(collect, { ids: readNodes(join(REVIEW, "towmotive", "1440")), mark: false });
    await page.context().close();
    const calibration = check(source, items, match(source, items, null), null, {});
    const badCount = calibration.filter((c) => c.ok === false).length;
    const reasons = whyNotValid({ source, scope: null, calibration, loads: [self, self], matched: match(source, self, null) });
    const ok = badCount > 0 && reasons.some((r) => r.includes("not right on this computer"));
    if (!ok) failing++;
    lines.push(`${ok ? "ok  " : "FAIL"}  browser without the font setting: ${badCount} checks differ from source.json; ${reasons.length ? "refused" : "not refused"}`);
  } finally {
    await plain.close();
  }
  for (const { ok, line } of await Promise.all(OWN_TESTS.map(ownTest))) {
    if (!ok) failing++;
    lines.push(line);
  }
  return { lines, failing };
}

// The scripts that make the list of a problem, the verdict, the page and the record. Each has a self-test of its own.
const OWN_TESTS = ["problem.mjs", "compare.mjs", "present.mjs", "record.mjs"];

// Runs the self-test of one script in a process of its own.
async function ownTest(script) {
  try {
    await promisify(execFile)(process.execPath, [join(HERE, script), "--self-test"], { timeout: 150000, maxBuffer: 8 * 1024 * 1024 });
    return { ok: true, line: `ok    ${script} --self-test: exit 0` };
  } catch (error) {
    const last = String(error.stderr || error.stdout || error.message).trim().split("\n").slice(-2).join(" | ").slice(0, 160);
    return { ok: false, line: `FAIL  ${script} --self-test: exit ${error.code ?? "?"}; ${last}` };
  }
}

// ---------------------------------------------------------------- threads

// Any task, on a worker thread. An error is thrown, so the caller can turn it into one FAIL line.
async function runTask(task) {
  switch (task.kind) {
    case "test": return runTestOnSet(task.ds, task.test);
    case "silence": return SILENCE[task.id]();
    case "scope": return scopePart();
    case "native": return nativePart();
    case "review": return reviewPart();
    case "pages": return pageMistakes(task.site);
    case "pictures": return pictureMistakes(task.site);
    case "painting": {
      // Until selftest-pages.mjs has it, a missing export is one FAIL line, not a crash.
      if (typeof pages.paintingOrder !== "function") return { lines: ["FAIL  painting order: not there"], failing: 1 };
      return pages.paintingOrder();
    }
    default: throw new Error(`unknown task ${task.kind}`);
  }
}

// Runs the tasks on `count` worker threads, one task at a time on each. Results keep the order of the tasks. A worker
// that crashes fails the task it had, and the pool goes on with a new worker.
function runPool(tasks, count, onDone) {
  const results = new Array(tasks.length);
  return new Promise((resolveAll) => {
    let next = 0;
    let open = 0;
    if (!tasks.length) resolveAll(results);
    const spawn = () => {
      open++;
      const worker = new Worker(FILE, { workerData: { role: "pool" }, resourceLimits: POOL_MEMORY });
      let busy = null;
      const feed = () => {
        if (next < tasks.length) {
          busy = next++;
          worker.postMessage({ index: busy, task: tasks[busy] });
          return;
        }
        busy = null;
        worker.terminate();
        if (--open === 0) resolveAll(results);
      };
      const settle = (index, outcome) => { results[index] = outcome; onDone(index); };
      worker.on("message", (msg) => { settle(msg.index, msg); feed(); });
      worker.on("error", (error) => {
        open--;
        if (busy !== null) settle(busy, { ok: false, error: error.message });
        if (next < tasks.length) spawn();
        else if (open === 0) resolveAll(results);
      });
      feed();
    };
    for (let i = 0; i < Math.min(count, tasks.length); i++) spawn();
  });
}

// Tasks that start a browser. At most --browsers of them run at a time.
const BROWSER_KINDS = new Set(["pages", "pictures", "review", "painting"]);
// The longest part first, so that both places are busy until the end.
const browserRank = (task) => ["pictures", "pages", "painting", "review"].indexOf(task.kind) * 10 + (task.site === "zeppelin-cat" ? 0 : 1);

// Runs at most `n` of the tasks given to it at the same time, in the order they came.
function gate(n) {
  let running = 0;
  const waiting = [];
  const startNext = () => {
    if (running >= n || !waiting.length) return;
    running++;
    waiting.shift()();
  };
  return (task) => new Promise((resolveTask) => {
    waiting.push(() => runOnce(task).then((outcome) => { running--; resolveTask(outcome); startNext(); }));
    startNext();
  });
}

// The free memory in GB: MemAvailable of /proc/meminfo on Linux, else what the system reports.
function memoryAvailableGB() {
  try {
    const kb = Number(/MemAvailable:\s+(\d+)/.exec(readFileSync("/proc/meminfo", "utf8"))?.[1]);
    if (kb) return kb / 1048576;
  } catch { /* not Linux: fall through */ }
  return freemem() / 1073741824;
}

// Runs one task on a worker thread of its own. The result is { ok, result } or { ok: false, error }.
function runOnce(task) {
  return new Promise((resolveOne) => {
    const worker = new Worker(FILE, { workerData: { role: "once", task }, resourceLimits: PART_MEMORY });
    let done = false;
    const finish = (outcome) => { if (!done) { done = true; resolveOne(outcome); } };
    worker.on("message", (msg) => { finish(msg); worker.terminate(); });
    worker.on("error", (error) => finish({ ok: false, error: error.message }));
    worker.on("exit", (code) => finish({ ok: false, error: `the worker stopped with code ${code}` }));
  });
}

// ---------------------------------------------------------------- printing

// The lines of the data part: one line per test, with its examples under it when it fails. A test with a limit
// prints a limit line while the review does not notice its mistake. Without a target on any page, the test fails.
function renderData(results, tasks, tests, uncovered, anySite, verbose) {
  const lines = [];
  let failing = 0;
  for (const t of tests) {
    const agg = { total: 0, found: 0, noticed: 0, roots: 0, alarms: 0, tooMany: 0, errors: [], examples: [], sets: [], bySite: new Map() };
    tasks.forEach((task, i) => {
      if (task.test !== t.name) return;
      const r = results[i];
      if (!r.ok) { agg.errors.push(`${task.ds.id}: ${r.error}`); return; }
      agg.sets.push(`${task.ds.id}: ${r.result.count}`);
      agg.bySite.set(task.ds.site, (agg.bySite.get(task.ds.site) ?? 0) + r.result.count);
      for (const { job, r: run } of r.result.rows) {
        agg.total++;
        if (run.named) agg.found++;
        if (run.noticed) agg.noticed++;
        agg.roots += run.roots;
        agg.alarms += run.alarmCount;
        if (t.maxRoots != null && run.roots > t.maxRoots) {
          agg.tooMany++;
          if (agg.examples.length < EXAMPLES) agg.examples.push({ kind: "roots", ds: task.ds.id, job, r: run });
        }
        if ((!run.named || !run.noticed) && agg.examples.length < EXAMPLES) agg.examples.push({ kind: "missed", ds: task.ds.id, job, r: run });
        for (const a of run.alarms) if (agg.examples.length < EXAMPLES) agg.examples.push({ kind: "alarm", ds: task.ds.id, a });
      }
    });
    if (agg.total === 0 && agg.errors.length === 0) {
      if (anySite) { lines.push(`FAIL  ${t.name.padEnd(36)} no target on any page`); failing++; }
      else lines.push(`none  ${t.name.padEnd(36)} no target on this site`);
      continue;
    }
    // A site with no target is "none", allowed because another site has one.
    for (const [site, count] of agg.bySite) if (count === 0) lines.push(`none  ${t.name.padEnd(36)} no target on ${site}`);
    if (t.limit && agg.errors.length === 0 && agg.alarms === 0 && agg.noticed === 0) {
      lines.push(`limit  ${t.name}: ${t.limit}`);
      continue;
    }
    if (t.label) {
      const total = agg.total;
      const bad = agg.alarms + agg.errors.length;
      if (bad) failing++;
      lines.push(bad ? `FAIL  ${t.label}   ${bad} builds with another list` : `ok    ${t.label}   ${total} runs`);
      for (const e of agg.examples.filter((x) => x.kind === "alarm").slice(0, verbose ? EXAMPLES : 3)) lines.push(`      ${e.ds}, ${e.a.actual}`);
      continue;
    }
    const limitGone = Boolean(t.limit) && agg.noticed > 0;
    const passed = !limitGone && agg.errors.length === 0 && agg.found === agg.total && agg.noticed === agg.total && agg.alarms === 0 && agg.tooMany <= (t.moreIn ?? 0) * agg.total;
    lines.push(`${passed ? "ok  " : "FAIL"}  ${t.name.padEnd(36)} named ${agg.found}/${agg.total}, noticed ${agg.noticed}/${agg.total}, false alarms ${agg.alarms}, new problems ${(agg.roots / agg.total).toFixed(1)} on average${agg.tooMany ? `, more than ${t.maxRoots} in ${agg.tooMany} places` : ""}`);
    if (limitGone) lines.push(`      the review notices it now, so the limit "${t.limit}" has to go`);
    for (const error of agg.errors) lines.push(`      ${error}`);
    if (!passed) failing++;
    if (!passed || verbose) {
      for (const e of agg.examples.slice(0, verbose ? EXAMPLES : 3)) {
        if (e.kind === "roots") {
          lines.push(`      ${e.ds}, item ${e.job.frame ?? e.job.s}: ${e.r.roots} new problems, more than ${t.maxRoots} allowed: ${e.r.ids.slice(0, 8).join("  ")}`);
        } else if (e.kind === "missed") {
          lines.push(`      ${e.ds}, item ${e.job.frame ?? e.job.s}: expected ${(t.expect ?? []).join(" or ")}; review said ${JSON.stringify(e.r.target)}`);
        } else {
          lines.push(`      ${e.ds}, ${e.a.id}: false alarm ${e.a.measure}; expected ${e.a.expected}, review said ${e.a.actual}${e.a.note ? ` (${e.a.note})` : ""}`);
        }
      }
      if (verbose) lines.push(`      sets: ${agg.sets.join("; ")}`);
    }
  }
  if (uncovered.length) { lines.push(`FAIL  measures with no test: ${uncovered.join(", ")}`); failing++; }
  return { lines, failing };
}

// Without --verbose a part prints its FAIL and limit lines, and the indented lines under them.
function shownLines(lines) {
  const out = [];
  let open = false;
  for (const line of lines) {
    if (line.startsWith("      ")) { if (open) out.push(line); continue; }
    open = /^(FAIL|limit)/.test(line);
    if (open) out.push(line);
  }
  return out;
}

// The lines of a part that is one task: its own lines, or one FAIL line when the task threw.
const single = (label) => (results) => {
  const [r] = results;
  return r.ok ? r.result : { lines: [`FAIL  ${label}: ${r.error}`], failing: 1 };
};

// ---------------------------------------------------------------- main

async function main() {
  const args = process.argv.slice(2);
  const opt = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : null; };
  const onlyTest = opt("--only");
  const site = opt("--site");
  const part = opt("--part");
  // More than five hardly make the data part faster, and they take the processor from the browsers.
  const workers = Number(opt("--workers") ?? Math.max(2, Math.min(5, Math.floor(cpus().length / 3))));
  const freeGB = memoryAvailableGB();
  // Two browser parts and five workers need 3 GB. With three the run wants more than 4 GB.
  const browsers = Number(opt("--browsers") ?? (freeGB < 6 ? 1 : 2));
  const verbose = args.includes("--verbose");
  const started = Date.now();
  const elapsed = () => (Date.now() - started) / 1000;

  if (part && !PARTS.includes(part)) { console.error(`No part is called ${part}; the parts are ${PARTS.join(", ")}`); process.exit(2); }
  const sets = dataSets().filter((d) => !site || d.site === site || d.id === site);
  if (!sets.length) { console.error(`No data set matches --site ${site}`); process.exit(2); }
  const tests = TESTS.filter((t) => !onlyTest || t.name === onlyTest);
  if (onlyTest && !tests.length) { console.error(`No test is called ${onlyTest}`); process.exit(2); }
  // The data part always runs. With --only nothing else runs; with --site the pages and pictures of that site run too.
  const on = (name) => {
    if (part) return part === name;
    if (name === "data") return true;
    return !onlyTest && (!site || name === "pages" || name === "pictures");
  };
  const fullRun = !part && !onlyTest && !site;

  // Every measure that a test, a page, a picture or the native part judges.
  const covered = new Set([
    ...TESTS.flatMap((t) => t.expect ?? []),
    ...Object.values(PICTURE_RULES).flatMap((r) => r.named),
    ...PAGE_MISTAKES.flatMap((m) => m.expect),
    NATIVE_MEASURE,
  ]);
  const uncovered = fullRun ? MEASURES.filter((m) => !covered.has(m.id)).map((m) => m.id) : [];

  // The data tasks: per data set, then per test, so that a worker keeps the state of a data set it has made.
  const testTasks = [];
  if (on("data")) {
    for (const ds of sets) {
      for (const t of tests) {
        if (t.framerOnly && ds.kind !== "fixture") continue;
        testTasks.push({ kind: "test", ds, test: t.name });
      }
    }
  }
  const silence = (id) => ({ on: on("silence"), pool: [{ kind: "silence", id }], render: single(id) });
  // The sections in the order they are printed. A pool section has tasks on the pool, a once section a thread of its own.
  const siteList = PAGE_SITES.filter((s) => !site || s === site);
  const plan = [
    { label: "data", on: on("data"), pool: testTasks, render: (rs, tasks) => renderData(rs, tasks, tests, uncovered, !site, verbose) },
    { label: "native", on: on("native"), once: { kind: "native" }, render: single("native") },
    ...siteList.map((s) => ({ label: `pages ${s}`, on: on("pages"), once: { kind: "pages", site: s }, render: single(`pages ${s}`) })),
    { label: "untouched", ...silence("untouched") },
    { label: "scope", on: on("scope"), once: { kind: "scope" }, render: single("scope") },
    { label: "300 px lower", ...silence("lower") },
    { label: "twice", ...silence("twice") },
    { label: "more damage", ...silence("damage") },
    { label: "refused reviews", on: on("review"), once: { kind: "review" }, render: single("review") },
    { label: "painting order", on: on("pages"), once: { kind: "painting" }, render: single("painting order") },
    ...siteList.map((s) => ({ label: `pictures ${s}`, on: on("pictures"), once: { kind: "pictures", site: s }, render: single(`pictures ${s}`) })),
  ].filter((s) => s.on);
  if (!plan.length) { console.error("Nothing to run with these options"); process.exit(2); }

  // The pool starts with the silence tasks, the slowest ones, and then takes the data tests.
  const pooled = [...plan.filter((s) => s.pool && s.label !== "data"), ...plan.filter((s) => s.label === "data")].filter((s) => s.pool);
  const pool = pooled.flatMap((s) => s.pool);
  const poolIndex = new Map(pool.map((task, i) => [task, i]));
  const poolEnd = new Array(pool.length).fill(0);
  const onceSections = plan.filter((s) => s.once);
  // Browser parts wait for a free place, the longest first; the others start at once.
  const browserGate = gate(browsers);
  const browserFirst = onceSections.slice().sort((a, b) => browserRank(a.once) - browserRank(b.once));
  const [poolResults] = await Promise.all([
    runPool(pool, workers, (i) => { poolEnd[i] = elapsed(); }),
    ...browserFirst.map(async (s) => {
      s.result = await (BROWSER_KINDS.has(s.once.kind) ? browserGate(s.once) : runOnce(s.once));
      s.end = elapsed();
    }),
  ]);

  let failing = 0;
  const printed = plan.map((s) => {
    const tasks = s.pool ?? [s.once];
    const results = s.pool ? s.pool.map((task) => poolResults[poolIndex.get(task)]) : [s.result];
    const seconds = s.pool ? Math.max(0, ...s.pool.map((task) => poolEnd[poolIndex.get(task)])) : s.end;
    const r = s.render(results, tasks);
    failing += r.failing;
    return { label: s.label, lines: r.lines, seconds };
  });
  const runs = poolResults.reduce((n, r) => n + (r.ok && r.result.rows ? r.result.rows.length : 0), 0);
  const allLines = printed.flatMap((s) => s.lines);
  const oks = allLines.filter((l) => l.startsWith("ok  ")).length;
  const limits = allLines.filter((l) => l.startsWith("limit  ")).length;

  const out = [`ruler: ${rulerOf()}`];
  if (freeGB < 6 && !opt("--browsers")) out.push(`memory: ${freeGB.toFixed(1)} GB free, so at most ${browsers} browser part runs at a time`);
  for (const s of printed) out.push(...(verbose ? s.lines : shownLines(s.lines)));
  out.push(`parts: ${printed.map((s) => `${s.label} ${s.seconds.toFixed(1)} s`).join(", ")}`);
  out.push(`total: ${runs} runs in ${elapsed().toFixed(1)} s with ${workers} workers; ${oks} lines ok, ${limits} limits, ${failing} failing`);
  out.push(failing ? "NOT OK" : "OK");
  console.log(out.join("\n"));
  process.exit(failing ? 1 : 0);
}

// Worker side: a pool worker runs the tasks it is sent, a one-off worker runs its task and reports it.
if (!isMainThread && workerData?.role) {
  const run = (task) => runTask(task).then(
    (result) => ({ ok: true, result }),
    (error) => ({ ok: false, error: error?.message ?? String(error) }),
  );
  if (workerData.role === "once") run(workerData.task).then((msg) => parentPort.postMessage(msg));
  // The browser parts take the longest, so the data jobs only take the processor time that is left.
  else {
    try { setPriority(10); } catch { /* not allowed on this computer */ }
    parentPort.on("message", ({ index, task }) => run(task).then((msg) => parentPort.postMessage({ index, ...msg })));
  }
}

if (isMainThread && process.argv[1] && resolve(process.argv[1]) === FILE) {
  main().catch((error) => { console.error(error.stack || error.message); process.exit(1); });
}
