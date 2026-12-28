// Writes one check per fact for every visible source item in scope, from the pairs that
// lib/match.mjs made. Pure functions on JSON: no browser, no files.
//
//   import { check } from "./lib/checks.mjs";
//   const checks = check(source, build, matched, scope, closeUps);
//
// Two steps. First the list of checks is decided from the source and the scope only: the same
// ids come out for every build. Then each check is filled in from the build. A failed check
// gets `follows`: the one check that caused it, always a failed check, never a circle.
// `closeUps` is { "<s>": { samePicture, closeUp, meanDiff, fill } } or null.
//
// Follows, in short. A difference that equals a length change on the same axis follows that change
// (the item, its neighbour, its container, then the other items of the container; the half of a change
// counts only for the item and its neighbour). A gap follows a failed order of the same pair.
// Direction keeps it acyclic: a padding or gap follows the outside; a box's height follows the checks inside it.
// Colour: the channels, plus the same look (alpha times opacity). Gradients: by the picture (closeUps fill).
// Opacity: passes when the look is the same. `with` names the other source item of a gap, order, padding,
// overlap or overflow (null for a frame).

import { measureOf } from "./measures.mjs";
import { scopeFilter, matchKey, jointShare, likeArea } from "./match.mjs";
import { SAME_PICTURE, CLOSE_UP, DRAWS_NOTHING } from "./pixels.mjs";
import * as pixels from "./pixels.mjs";

const VIS = 0.02;
const LEAF = new Set(["text", "graphic", "field"]);
const SPLIT = "the text is split over other layers";
const GENERIC = /^(frame|stack|div|text|container|group|image|wrapper|section|primary|variant)(\s*[-_ .]?\s*\d*)$/i;
const SIDES = ["top", "right", "bottom", "left"];
const TRANSPARENT = [0, 0, 0, 0];

export function check(source, build, matched, scope, closeUps) {
  const whole = matched.whole ?? matched;
  const ctx = prepare(source, build, whole, null, closeUps ?? null);
  for (const s of ctx.ordered) {
    if (!ctx.isVisible.has(s)) {
      hiddenTextChecks(ctx, s);
      continue;
    }
    itemChecks(ctx, s);
  }
  sectionChecks(ctx);
  onePartChecks(ctx);
  nativeCheck(ctx);
  return scopedChecks(resolve(ctx.list), source, scope, whole);
}

// The scope selects the checks; everything is built from the whole page. A check whose neighbour is outside
// the scope and has no pair is left out.
function scopedChecks(list, source, scope, whole) {
  if (!scope) return list;
  const sf = scopeFilter(source, scope);
  const frameList = Array.isArray(source.frames) ? source.frames : Object.values(source.frames || {});
  const frameById = new Map(frameList.map((f) => [f.id, f]));
  const scopeSet = new Set(scope);
  const paired = new Set(whole.pairs.map((p) => p.s));
  const inScope = (c) => {
    if (c.id.startsWith("frame:")) {
      const frame = frameById.get(c.id.slice(6, c.id.indexOf("|")));
      return Boolean(frame) && (sf.frame(frame) || (frame.section != null && scopeSet.has(frame.section)));
    }
    if (c.s != null) return sf.item(source.items[c.s]);
    return [c.section, c.component, c.family].some((x) => x != null && scopeSet.has(x));
  };
  return list.filter((c) => inScope(c) && (c.with == null || sf.item(source.items[c.with]) || paired.has(c.with)));
}

// ---------------------------------------------------------------- set-up

// A picture can have a box much larger than what it draws (a striped picture in a tall empty box). When both drawings
// have the same size (`drawn` in the close-ups, see pixels.mjs), the drawings are the boxes of the two pictures. Copies:
// the items themselves are not changed, and every other picture keeps its box.
// Only the numbers of the picture change (size, padding, gap): the lists of items, the containers, the neighbours and
// which checks exist stay those of source.json for every build (the rule of CONTRACT.md).
function drawnCopies(srcItems, bldItems, matched, closeUps) {
  const src = srcItems.slice();
  const bld = bldItems.slice();
  const drawnSrc = new Map(); // source index -> the drawing on the source
  const drawnBld = new Map(); // source index -> the drawing in the build
  for (const p of matched.pairs) {
    const drawn = closeUps?.[String(p.s)]?.drawn;
    const a = src[p.s];
    const b = bld[p.b];
    if (!drawn?.s || !drawn?.b || a?.kind !== "graphic" || b?.kind !== "graphic") continue;
    if (!boxesDiffer(a.box, b.box) || !sameDrawing(drawn.s, drawn.b)) continue;
    drawnSrc.set(p.s, drawn.s);
    drawnBld.set(p.s, drawn.b);
  }
  return { src, bld, drawnSrc, drawnBld };
}

// The width or the height differs by more than the tolerance of the measure "size".
function boxesDiffer(a, b) {
  const tol = measureOf("size").tolerance;
  return Math.abs(a[2] - b[2]) > tol || Math.abs(a[3] - b[3]) > tol;
}

// Width and height of the two drawings agree within 3 px or 3 %.
function sameDrawing(a, b) {
  const near = (x, y) => Math.abs(x - y) <= Math.max(3, 0.03 * Math.max(x, y));
  return near(a[2], b[2]) && near(a[3], b[3]);
}

// Indexes the source and the match: which items are in scope, their containers and neighbours.
function prepare(source, build, matched, scope, closeUps) {
  const sf = scopeFilter(source, scope);
  const frameList = Array.isArray(source.frames) ? source.frames : Object.values(source.frames || {});
  const frameById = new Map(frameList.map((frame) => [frame.id, frame]));
  const { src, bld, drawnSrc, drawnBld } = drawnCopies(source.items, build.items || [], matched, closeUps);
  const ctx = {
    src, bld, drawnSrc, drawnBld, layers: build.layers || [], frameList, frameById, matched, closeUps,
    scopeSet: scope ? new Set(scope) : null,
    isFramer: build.page?.isFramer === true,
    codeParts: build.page?.codeParts ?? [],
    srcWidth: source.page?.width, bldWidth: build.page?.width,
    srcPage: source.page, bldPage: build.page,
    pairOf: new Map(), pairObj: new Map(), sOfB: new Map(),
    ordered: [], isVisible: new Set(), visBoxes: [], visLeaves: [], allVisLeaves: [],
    sectionItems: new Map(), frameLeaves: new Map(),
    cont: new Map(), groups: new Map(), bVisLeaves: [],
    list: [], partnerOf: new Map(),
  };
  ctx.bOf = (s) => {
    const b = ctx.pairOf.get(s);
    return b === undefined ? null : (ctx.partnerOf.get(b) ?? bld[b]);
  };
  // The box whose numbers a check uses: the drawing of a picture when both drawings are known, else its box.
  ctx.numSrc = (s) => drawnSrc.get(s) ?? src[s].box;
  ctx.numBld = (s) => (drawnBld.has(s) && ctx.pairOf.has(s) ? drawnBld.get(s) : ctx.bOf(s)?.box);
  // A build box that other build boxes continue (match.mjs, joinBoxes) has the box around all of them.
  for (const [key, parts] of Object.entries(matched.joined ?? {})) {
    const b = Number(key);
    const boxes = [bld[b].box, ...parts.map((x) => bld[x].box)];
    ctx.partnerOf.set(b, { ...bld[b], box: boundingBox(boxes) });
  }

  for (const p of matched.pairs) {
    if (src[p.s]?.outside) continue;
    ctx.pairOf.set(p.s, p.b);
    ctx.pairObj.set(p.s, p);
    for (const x of [p.b, ...(p.bs || [])]) if (!ctx.sOfB.has(x)) ctx.sOfB.set(x, p.s);
  }

  src.forEach((item, i) => {
    if (item.outside) return;
    const visible = item.shown >= VIS;
    if (LEAF.has(item.kind) && visible) ctx.allVisLeaves.push(i);
    if (!sf.item(item)) return;
    if (!visible) {
      if (item.kind === "text") ctx.ordered.push(i);
      return;
    }
    ctx.ordered.push(i);
    ctx.isVisible.add(i);
    if (item.kind === "box") ctx.visBoxes.push(i);
    if (LEAF.has(item.kind)) ctx.visLeaves.push(i);
    if (item.section != null) {
      if (!ctx.sectionItems.has(item.section)) ctx.sectionItems.set(item.section, []);
      ctx.sectionItems.get(item.section).push(i);
    }
    if (LEAF.has(item.kind)) {
      for (const id of frameIds(item)) ctx.frameLeaves.set(id, (ctx.frameLeaves.get(id) || 0) + 1);
    }
  });
  const outsideB = new Set(matched.pairs.filter((p) => src[p.s]?.outside).map((p) => p.b));
  bld.forEach((item, i) => {
    if (item.shown >= VIS && LEAF.has(item.kind) && !outsideB.has(i)) ctx.bVisLeaves.push(i);
  });

  // Container (smallest box that holds the item), then the groups of items that share one.
  for (const s of ctx.ordered) if (ctx.isVisible.has(s)) ctx.cont.set(s, containerOf(ctx, s));
  for (const s of ctx.ordered) {
    if (!ctx.isVisible.has(s)) continue;
    const key = containerKey(ctx.cont.get(s));
    if (!ctx.groups.has(key)) ctx.groups.set(key, []);
    ctx.groups.get(key).push(s);
  }
  return ctx;
}

function frameIds(item) {
  return [item.section, ...(item.components || [])].filter((id) => id != null && id !== "");
}

// The smallest box that holds all of the boxes given as [x, y, w, h].
function boundingBox(boxes) {
  const x = Math.min(...boxes.map((b) => b[0]));
  const y = Math.min(...boxes.map((b) => b[1]));
  const right_ = Math.max(...boxes.map((b) => b[0] + b[2]));
  const bottom_ = Math.max(...boxes.map((b) => b[1] + b[3]));
  return [x, y, right_ - x, bottom_ - y];
}

// The smallest visible box in scope, not a line, that holds the item's centre and 60 % of its area.
// Without one: the innermost component in scope, else the section.
function containerOf(ctx, s) {
  const item = ctx.src[s];
  const area = areaOf(item.box);
  const [cx, cy] = centre(item.box);
  let best = null;
  let bestArea = Infinity;
  for (const k of ctx.visBoxes) {
    if (k === s) continue;
    const box = ctx.src[k];
    if (box.line) continue;
    // A blurred thing is never a container: its soft edge is no wall for the things inside it (point AC).
    if (box.blur) continue;
    const boxArea = areaOf(box.box);
    if (boxArea <= area || boxArea >= bestArea || box.fixed !== item.fixed) continue;
    const [x, y, w, h] = box.box;
    if (cx < x || cx > x + w || cy < y || cy > y + h) continue;
    const ox = Math.max(0, Math.min(x + w, right(item.box)) - Math.max(x, item.box[0]));
    const oy = Math.max(0, Math.min(y + h, bottom(item.box)) - Math.max(y, item.box[1]));
    if (ox * oy < 0.6 * area) continue;
    best = k;
    bestArea = boxArea;
  }
  if (best !== null) return { box: best };
  if (ctx.scopeSet) {
    for (const id of [...(item.components || [])].reverse()) {
      const frame = ctx.frameById.get(id);
      if (frame && (ctx.scopeSet.has(frame.id) || (frame.family && ctx.scopeSet.has(frame.family)))) return { frame: id };
    }
  }
  return item.section != null ? { frame: item.section } : null;
}

function containerKey(cont) {
  if (!cont) return "none";
  return cont.box != null ? `b${cont.box}` : `f${cont.frame}`;
}

// Nearest sibling above: the largest bottom edge among those ending at or above our top edge,
// sharing at least 20 % of the narrower width.
function aboveOf(ctx, s) {
  const item = ctx.src[s];
  let best = null;
  let bestBottom = -Infinity;
  for (const o of ctx.groups.get(containerKey(ctx.cont.get(s))) || []) {
    if (o === s) continue;
    const other = ctx.src[o];
    if (bottom(other.box) > item.box[1] + 1) continue;
    const overlap = Math.min(right(item.box), right(other.box)) - Math.max(item.box[0], other.box[0]);
    if (overlap <= 0 || overlap < 0.2 * Math.min(item.box[2], other.box[2])) continue;
    if (bottom(other.box) > bestBottom) {
      best = o;
      bestBottom = bottom(other.box);
    }
  }
  return best;
}

// Nearest sibling on the left: the largest right edge among those ending at or left of our left edge.
function leftOf(ctx, s) {
  const item = ctx.src[s];
  let best = null;
  let bestRight = -Infinity;
  for (const o of ctx.groups.get(containerKey(ctx.cont.get(s))) || []) {
    if (o === s) continue;
    const other = ctx.src[o];
    if (right(other.box) > item.box[0] + 1) continue;
    const overlap = Math.min(bottom(item.box), bottom(other.box)) - Math.max(item.box[1], other.box[1]);
    if (overlap <= 0 || overlap < 0.2 * Math.min(item.box[3], other.box[3])) continue;
    if (right(other.box) > bestRight) {
      best = o;
      bestRight = right(other.box);
    }
  }
  return best;
}

// Visible in-scope items whose centre lies inside the box and that are smaller than it.
function insideOf(ctx, box) {
  const [x, y, w, h] = ctx.src[box].box;
  const out = [];
  for (const i of ctx.ordered) {
    if (i === box || !ctx.isVisible.has(i)) continue;
    const item = ctx.src[i];
    if (areaOf(item.box) >= areaOf(ctx.src[box].box)) continue;
    const [cx, cy] = centre(item.box);
    if (cx >= x && cx <= x + w && cy >= y && cy <= y + h) out.push(i);
  }
  return out;
}

// Source box of a container, and its build box (box partner, or the frame's component root,
// else the source frame moved by its offset). Null when the build has no partner.
function containerSrcBox(ctx, cont) {
  if (!cont) return null;
  return cont.box != null ? ctx.src[cont.box].box : ctx.frameById.get(cont.frame)?.box ?? null;
}

// The bottom space of a picture follows the height of its container when that is a box that fails its height (the
// picture stays where it is, the container grew). Otherwise it is a root (point U).
function pictureBottomRule(ctx, cont) {
  return (byId) => (cont?.box != null && failed(byId, cid(cont.box, "size", "h")) ? cid(cont.box, "size", "h") : null);
}

// The height of the container of an overflow, when the overflow is as large (within 3 px): the box's height, or the
// height of the section.
function containerHeightRule(ctx, overflowId, cont) {
  return (byId) => {
    const me = byId.get(overflowId);
    if (!me || me.ok !== false || me.diff == null) return null;
    const own = cont.box != null ? cid(cont.box, "size", "h") : cid(`frame:${cont.frame}`, "section-height", "");
    const h = byId.get(own);
    return h && h.ok === false && h.diff != null && Math.abs(Math.abs(h.diff) - Math.abs(me.diff)) <= 3 ? own : null;
  };
}

// A picture whose drawing on the source is 10 % smaller in width or height than its box (point 6).
function drawnSmaller(ctx, s) {
  const d = ctx.closeUps?.[String(s)]?.drawn?.s;
  const b = ctx.src[s].box;
  return Boolean(d) && (d[2] <= 0.9 * b[2] || d[3] <= 0.9 * b[3]);
}

// The right padding of a box X follows the width of X when the left padding of a thing inside X (its container is X)
// failed by the same amount and follows that width (point V: the left side is measured on the text, the right on the box).
function rightFollowsWidthRule(ctx, s) {
  return (byId) => {
    const sw = cid(s, "size", "w");
    const right = byId.get(cid(s, "padding", "right"));
    if (!failed(byId, sw) || !right || right.ok !== false || right.diff == null) return null;
    for (const [k, cont] of ctx.cont) {
      if (cont?.box !== s || !ctx.pairOf.has(k)) continue;
      const left = byId.get(cid(k, "padding", "left"));
      if (!left || left.ok !== false || left.diff == null || Math.abs(left.diff - right.diff) > 2) continue;
      // The target of the left padding: set when it was resolved, else its own rule.
      const target = left._target ?? (left._dyn ? left._dyn(byId) : null);
      if (target === sw) return sw;
    }
    return null;
  };
}

// A picture whose box ends within 2 px of the bottom edge of its container on the source (point U). Source.json only.
function drawnBottomEdge(ctx, s) {
  const item = ctx.src[s];
  if (item?.kind !== "graphic") return false;
  const cBox = containerSrcBox(ctx, ctx.cont.get(s) ?? null);
  return Boolean(cBox) && Math.abs(cBox[1] + cBox[3] - (item.box[1] + item.box[3])) <= 2;
}

function containerBuildBox(ctx, cont) {
  if (!cont) return null;
  if (cont.box != null) return ctx.bOf(cont.box)?.box ?? null;
  return buildFrameBox(ctx, cont.frame);
}

function buildFrameBox(ctx, id) {
  const result = ctx.matched.frames?.[id];
  if (result?.box) return result.box;
  const frame = ctx.frameById.get(id);
  return frame ? moved(frame.box, result?.offset ?? [0, 0]) : null;
}

function containerDeps(cont) {
  return cont && cont.box != null ? [cont.box] : [];
}

// ---------------------------------------------------------------- one item

function itemChecks(ctx, s) {
  const item = ctx.src[s];
  thereCheck(ctx, s);
  if (item.approx) {
    if (item.kind === "text") wordsCheck(ctx, s);
    return;
  }
  if (item.kind === "text") textChecks(ctx, s);
  if (item.kind === "graphic") graphicChecks(ctx, s);
  if (item.kind === "field") fieldChecks(ctx, s);
  if (item.kind === "box") boxChecks(ctx, s);
  spaceChecks(ctx, s);
}

function thereCheck(ctx, s) {
  const item = ctx.src[s];
  put(ctx, {
    s, measure: `${item.kind}-there`, expected: describe(item), because: becauseOfPart(ctx, s),
    fn: () => {
      const pair = ctx.pairObj.get(s);
      if (!pair) return { ok: false, actual: "missing", note: "not on the page", unseen: unseenOf(ctx, s) };
      const build = ctx.bld[pair.b];
      const empty = emptyGraphic(ctx, s);
      if (empty) return { ok: false, actual: "draws nothing", note: `in the build, but ${empty}`, unseen: { b: pair.b, box: build.box, why: empty } };
      if (flatGraphic(ctx, s)) {
        const why = "it has the same colour as its background";
        return { ok: false, actual: "one colour", note: `in the build, but ${why}`, unseen: { b: pair.b, box: build.box, why } };
      }
      if (item.kind === "text") {
        if (pair.how === "replaced") {
          return { ok: false, actual: short(build.text), note: `another text is here: "${short(build.text, 50)}"` };
        }
        return { ok: true, actual: short(build.text) };
      }
      return { ok: true, actual: describe(build) };
    },
  });
}

// A picture that the source draws and the build draws as one flat colour, and that the close-up does not match: the
// colour of its background hides it (agent M's `flat` in pixels.json, point Z).
function flatGraphic(ctx, s) {
  const entry = ctx.closeUps?.[String(s)];
  return Boolean(entry?.flat) && (entry.closeUp ?? 0) < CLOSE_UP;
}

// Why a visitor sees nothing of a picture or icon that is in the build, or null when the visitor sees it. The file does
// not load, or the graphic draws nothing when it stands alone. The close-up must not pass: one bad picture of the
// graphic alone is no proof.
function emptyGraphic(ctx, s) {
  if (ctx.src[s].kind !== "graphic" || ctx.src[s].broken || !ctx.pairOf.has(s)) return null;
  const entry = ctx.closeUps?.[String(s)];
  if (entry?.closeUp != null && entry.closeUp >= CLOSE_UP) return null;
  if (ctx.bOf(s).broken) return "its picture file does not load";
  return entry?.note === DRAWS_NOTHING && entry.closeUp != null ? "it draws nothing" : null;
}

// A text that the visitor sees only after an action gets only text-there.
function hiddenTextChecks(ctx, s) {
  put(ctx, {
    s, measure: "text-there", expected: describe(ctx.src[s]),
    fn: () => (ctx.matched.hiddenText?.[String(s)] === true
      ? { ok: true, actual: "seen after an action" }
      : { ok: null, actual: "not seen at rest", note: "a visitor sees this only after an action; look in the variants of the component" }),
  });
}

// The words are the same but not the text: only capitals, or other characters the matching key ignores.
function sameWordsNote(actual, expected) {
  if (actual === expected || matchKey(actual) !== matchKey(expected)) return null;
  if (actual.toLowerCase() === expected.toLowerCase()) return "same words, other capitals";
  return "same words, other punctuation or spaces";
}

function wordsCheck(ctx, s) {
  const item = ctx.src[s];
  const isField = item.kind === "field";
  const expected = isField ? labelOf(item) : norm(item.text);
  put(ctx, {
    s, measure: "words", expected: short(expected), deps: [s],
    causes: [cid(s, `${item.kind}-there`)],
    fn: () => {
      const pair = ctx.pairObj.get(s);
      const build = ctx.bld[pair.b];
      if (isField) {
        const actual = labelOf(build);
        return { ok: norm(actual) === expected, actual: short(actual), note: sameWordsNote(norm(actual), expected) };
      }
      if (pair.how === "joined") {
        const joined = joinedText(ctx, pair);
        return { ok: joined === expected, actual: short(joined), note: sameWordsNote(joined, expected) };
      }
      const actual = norm(build.text);
      return { ok: actual === expected, actual: short(actual), note: sameWordsNote(actual, expected) };
    },
  });
}

// ---------------------------------------------------------------- text

function textChecks(ctx, s) {
  const item = ctx.src[s];
  const st = item.style ?? null;
  const deps = [s];
  const base = ["font", "font-size", "font-weight", "letter-spacing", "words"].map((m) => cid(s, m));
  const bStyle = () => ctx.bOf(s).style ?? null;
  const split = () => isJoined(ctx, s);
  const splitNull = { ok: null, actual: null, note: SPLIT };

  wordsCheck(ctx, s);
  put(ctx, {
    s, measure: "font", deps, expected: st?.family ?? "none",
    fn: () => fontResult(ctx, st, bStyle()),
  });
  put(ctx, {
    s, measure: "font-size", deps, expected: px(st?.size),
    fn: () => numberResult(st?.size, bStyle()?.size, measureOf("font-size").tolerance, px),
  });
  put(ctx, {
    s, measure: "font-weight", deps, expected: String(st?.weightSeen ?? "none"),
    fn: () => weightResult(ctx, st, bStyle()),
  });
  // A line height or letter spacing that changed by the same factor as the text size is set as a part of that size.
  const withSize = (field) => (byId) => {
    const factor = bStyle()?.size / st?.size, own = bStyle()?.[field] / st?.[field];
    return failed(byId, cid(s, "font-size")) && Math.abs(own / factor - 1) <= 0.02 ? cid(s, "font-size") : null;
  };
  put(ctx, {
    s, measure: "line-height", deps, expected: px(st?.lineHeight), dyn: withSize("lineHeight"),
    fn: () => numberResult(st?.lineHeight, bStyle()?.lineHeight, measureOf("line-height").tolerance, px),
  });
  put(ctx, {
    s, measure: "letter-spacing", deps, expected: px(st?.letterSpacing), dyn: withSize("letterSpacing"),
    fn: () => numberResult(st?.letterSpacing, bStyle()?.letterSpacing, measureOf("letter-spacing").tolerance, px),
  });
  put(ctx, {
    s, measure: "text-colour", deps, expected: colourText(st?.colour),
    fn: () => colourResult(st?.colour, bStyle()?.colour, measureOf("text-colour").tolerance, ctx.src[s].opacity ?? 1, ctx.bOf(s).opacity ?? 1),
  });
  put(ctx, {
    s, measure: "text-width", deps, expected: px(item.wordsWidth), causes: [cid(s, "words"), cid(s, "wrap"), ...base],
    fn: () => (split() ? splitNull : numberResult(item.wordsWidth, ctx.bOf(s).wordsWidth, widthLimit(item.wordsWidth), px)),
  });
  put(ctx, {
    s, measure: "wrap", deps, expected: linesText(item),
    // Fewer lines in a box at least 20 % wider is a problem of its own: it does not follow the font (point Y).
    dyn: (byId) => (failed(byId, cid(s, "words")) ? cid(s, "words") : wrapFollows(ctx, s, fewerWider(ctx, s) ? [] : base)(byId)),
    fn: () => (split() ? splitNull : linesResult(item, ctx.bOf(s), wordsDiffer(item, ctx.bOf(s)))),
  });
  put(ctx, {
    s, measure: "opacity", deps, expected: opacityText(item), dyn: opacityRule(ctx, s),
    fn: () => opacityCheck(ctx, s),
  });
  put(ctx, {
    s, measure: "close-up", deps, expected: `at least ${CLOSE_UP}`,
    causes: [...closeUpCauses(ctx, s), ...base, cid(s, "wrap"), cid(s, "text-colour"), cid(s, "opacity")],
    fn: () => (split() ? splitNull : withCover(ctx, s, pictureResult(ctx, s, "closeUp"))),
  });
  put(ctx, {
    s, measure: "clipping", deps, expected: pct(item.shown),
    causes: [cid(s, "wrap"), cid(s, "text-width")],
    fn: () => numberResult(item.shown, ctx.bOf(s).shown, measureOf("clipping").tolerance, pct),
  });
  overlapCheck(ctx, s, [cid(s, "wrap"), cid(s, "text-width")]);
  overflowCheck(ctx, s, [cid(s, "wrap"), cid(s, "text-width")]);
  put(ctx, {
    s, measure: "heading", deps, expected: headingText(item.heading),
    fn: () => {
      const actual = headingText(ctx.bOf(s).heading);
      return { ok: actual === headingText(item.heading), actual };
    },
  });
  styleNameCheck(ctx, s, "text-style", "textStyle");
  styleNameCheck(ctx, s, "colour-style", "colourStyle");
  layerNameCheck(ctx, s, item.text);
  linkCheck(ctx, s);
}

function joinedText(ctx, pair) {
  return pair.bs ? pair.bs.map((b) => norm(ctx.bld[b].text)).join(" ") : norm(ctx.bld[pair.b].text);
}

// ---------------------------------------------------------------- graphic

function graphicChecks(ctx, s) {
  const item = ctx.src[s];
  const deps = [s];
  const bBox = () => ctx.bOf(s).box;
  put(ctx, {
    s, measure: "graphic-right", deps, expected: `at least ${SAME_PICTURE}`,
    dyn: (byId) => (failed(byId, thereId(ctx, s)) ? thereId(ctx, s) : squeezedRule(ctx, s)(byId)),
    fn: () => (emptyGraphic(ctx, s) ? { ok: false, actual: "draws nothing" } : pictureResult(ctx, s, "samePicture")),
  });
  // A drawn box comes from pixels: a cut edge changes it by up to 2 % (point U).
  const sizeTol = (v) => (ctx.drawnSrc.has(s) ? Math.max(measureOf("size").tolerance, 0.02 * v) : measureOf("size").tolerance);
  put(ctx, {
    s, measure: "size", part: "w", deps, expected: px(ctx.numSrc(s)[2]),
    fn: () => numberResult(ctx.numSrc(s)[2], ctx.numBld(s)[2], sizeTol(ctx.numSrc(s)[2]), px),
  });
  put(ctx, {
    s, measure: "size", part: "h", deps, expected: px(ctx.numSrc(s)[3]),
    fn: () => numberResult(ctx.numSrc(s)[3], ctx.numBld(s)[3], sizeTol(ctx.numSrc(s)[3]), px),
  });
  if (["img", "background", "video"].includes(item.sub)) {
    put(ctx, {
      s, measure: "radius", deps, expected: radiusText(item.radius),
      fn: () => softRadius(ctx, s, item),
    });
  }
  put(ctx, {
    s, measure: "opacity", deps, expected: opacityText(item), dyn: opacityRule(ctx, s),
    fn: () => opacityCheck(ctx, s),
  });
  // The picture alone decides where the cause is. Drawn wrong: only its own checks. Drawn right: what stands around it.
  const own = [cid(s, "graphic-right"), cid(s, "size", "w"), cid(s, "size", "h"), cid(s, "radius"), cid(s, "opacity")];
  const alone = aloneScore(ctx, s);
  const drawnWrong = alone != null && alone < CLOSE_UP;
  put(ctx, {
    s, measure: "close-up", deps, expected: `at least ${CLOSE_UP}`,
    causes: drawnWrong ? [thereId(ctx, s), ...own] : [thereId(ctx, s), ...closeUpCauses(ctx, s), ...own],
    fn: () => withAround(ctx, s, withCover(ctx, s, pictureResult(ctx, s, "closeUp"))),
  });
  put(ctx, {
    s, measure: "clipping", deps, expected: pct(item.shown),
    fn: () => numberResult(item.shown, ctx.bOf(s).shown, measureOf("clipping").tolerance, pct),
  });
  overlapCheck(ctx, s, []);
  overflowCheck(ctx, s, []);
  layerNameCheck(ctx, s, null);
  linkCheck(ctx, s);
}

// ---------------------------------------------------------------- field

function fieldChecks(ctx, s) {
  const item = ctx.src[s];
  const st = item.style ?? null;
  const deps = [s];
  const bStyle = () => ctx.bOf(s).style ?? null;
  wordsCheck(ctx, s);
  put(ctx, {
    s, measure: "size", part: "w", deps, expected: px(item.box[2]),
    fn: () => numberResult(item.box[2], ctx.bOf(s).box[2], measureOf("size").tolerance, px),
  });
  put(ctx, {
    s, measure: "size", part: "h", deps, expected: px(item.box[3]),
    fn: () => numberResult(item.box[3], ctx.bOf(s).box[3], measureOf("size").tolerance, px),
  });
  paintCheck(ctx, s, item);
  put(ctx, {
    s, measure: "radius", deps, expected: radiusText(item.radius),
    fn: () => softRadius(ctx, s, item),
  });
  put(ctx, {
    s, measure: "font", deps, expected: st?.family ?? "none",
    fn: () => fontResult(ctx, st, bStyle()),
  });
  put(ctx, {
    s, measure: "font-size", deps, expected: px(st?.size),
    fn: () => numberResult(st?.size, bStyle()?.size, measureOf("font-size").tolerance, px),
  });
  put(ctx, {
    s, measure: "text-colour", deps, expected: colourText(st?.colour),
    fn: () => colourResult(st?.colour, bStyle()?.colour, measureOf("text-colour").tolerance, ctx.src[s].opacity ?? 1, ctx.bOf(s).opacity ?? 1),
  });
  put(ctx, {
    s, measure: "clipping", deps, expected: pct(item.shown),
    fn: () => numberResult(item.shown, ctx.bOf(s).shown, measureOf("clipping").tolerance, pct),
  });
  overlapCheck(ctx, s, []);
  overflowCheck(ctx, s, []);
}

// ---------------------------------------------------------------- box

function boxChecks(ctx, s) {
  const item = ctx.src[s];
  const deps = [s];
  put(ctx, {
    s, measure: "size", part: "w", deps, expected: px(item.box[2]),
    fn: () => numberResult(item.box[2], ctx.bOf(s).box[2], measureOf("size").tolerance, px),
    dyn: boxSizeWidthRule(ctx, s),
  });
  put(ctx, {
    s, measure: "size", part: "h", deps, expected: px(item.box[3]),
    fn: () => numberResult(item.box[3], ctx.bOf(s).box[3], measureOf("size").tolerance, px),
    dyn: boxSizeHeightRule(ctx, s),
  });
  paintCheck(ctx, s, item);
  put(ctx, {
    s, measure: "radius", deps, expected: radiusText(item.radius),
    fn: () => softRadius(ctx, s, item),
  });
  put(ctx, {
    s, measure: "opacity", deps, expected: opacityText(item), dyn: opacityRule(ctx, s),
    fn: () => opacityCheck(ctx, s),
  });
  put(ctx, {
    s, measure: "shadow", deps, expected: shadowLayers(item.shadow).length ? short(shadowText(item.shadow)) : "none",
    fn: () => shadowResult(item.shadow, ctx.bOf(s).shadow),
  });
  put(ctx, {
    s, measure: "shadow", part: "blur", deps, expected: blurText(item.blur),
    fn: () => blurResult(item.blur, ctx.bOf(s).blur),
  });
  put(ctx, {
    s, measure: "clipping", deps, expected: pct(item.shown),
    fn: () => numberResult(item.shown, ctx.bOf(s).shown, measureOf("clipping").tolerance, pct),
  });
  overflowCheck(ctx, s, []);
  if (item.fill || item.gradient || hasBorder(item)) {
    styleNameCheck(ctx, s, "colour-style", "colourStyle");
  }
  layerNameCheck(ctx, s, null);
}

// ---------------------------------------------------------------- fill, border, shadow, radius

function fillCheck(ctx, s, item) {
  const kind = (gradient, fill) => (gradient ? gradientText(gradient, fill) : colourText(fill));
  put(ctx, {
    s, measure: "fill", deps: [s], expected: kind(item.gradient, item.fill),
    fn: () => {
      const build = ctx.bOf(s);
      if (item.gradient || build.gradient) return gradientResult(ctx, s, item.gradient, build.gradient, kind(build.gradient, build.fill));
      return { ok: sameColourLook(item.fill, item.opacity ?? 1, build.fill, build.opacity ?? 1, measureOf("fill").tolerance), actual: colourText(build.fill) };
    },
  });
}

// A gradient is compared by its picture: the part of the box that nothing covers (`fill` in closeUps).
// Without a picture, equal CSS text passes and other text is not known.
function gradientResult(ctx, s, sourceGradient, buildGradient, actual) {
  if (sameGradient(ctx, s, sourceGradient, buildGradient)) {
    return { ok: true, actual, note: "the same gradient: kind, angle, places and colours" };
  }
  const score = ctx.closeUps?.[String(s)]?.fill;
  if (score == null) {
    const equal = Boolean(sourceGradient && buildGradient) && norm(sourceGradient) === norm(buildGradient);
    return equal ? { ok: true, actual } : { ok: null, actual, note: "needs pictures" };
  }
  const limit = pixels.SAME_FILL;
  if (limit == null) return { ok: null, actual, note: "pixels.mjs has no SAME_FILL limit yet" };
  return { ok: score >= limit, actual, note: `picture score ${round2(score)}` };
}

function alphaOf(colour) {
  return colour == null ? 0 : (colour[3] ?? 1);
}

// The three channels within the channel tolerance, and the same look: the same alpha, or the same
// alpha times opacity. Black at 40 % opacity and rgba(0,0,0,.4) pass; a different alpha on both counts fails.
function sameColourLook(a, opA, b, opB, tol) {
  const x = a ?? TRANSPARENT;
  const y = b ?? TRANSPARENT;
  if (![0, 1, 2].every((i) => Math.abs(x[i] - y[i]) <= tol.channel)) return false;
  const sameAlpha = Math.abs(alphaOf(x) - alphaOf(y)) <= tol.alpha;
  const sameLook = Math.abs(alphaOf(x) * (opA ?? 1) - alphaOf(y) * (opB ?? 1)) <= tol.alpha;
  return sameAlpha || sameLook;
}

// A thing in a see-through box is as see-through as that box: the box is the cause when both changed by the same share.
function opacityRule(ctx, s) {
  const share = (i) => (ctx.bOf(i)?.opacity ?? 1) / Math.max(ctx.src[i].opacity ?? 1, 0.01);
  return (byId) => {
    const box = ctx.cont.get(s)?.box ?? null;
    if (box === null || !failed(byId, cid(box, "opacity")) || !ctx.pairOf.has(box)) return null;
    return Math.abs(share(s) - share(box)) <= 0.02 ? cid(box, "opacity") : null;
  };
}

// Opacity passes when the look is the same (texts: the text colour; boxes: the fill). Brightness (the filters) is
// checked too: "brightness 40 %" is part of the expected and the actual text when one side is darker than 100 %.
function opacityCheck(ctx, s) {
  const item = ctx.src[s];
  const build = ctx.bOf(s);
  const opA = item.opacity ?? 1;
  const opB = build.opacity ?? 1;
  const plain = numberResult(opA, opB, measureOf("opacity").tolerance, pct);
  const brightOk = !brightDiffers(ctx, s);
  const actual = `${pctSpaced(opB)}${brightPart(brightOf(item), brightOf(build))}`;
  const [colourA, colourB] = item.kind === "text"
    ? [item.style?.colour ?? null, build.style?.colour ?? null]
    : item.kind === "box" ? [item.fill ?? null, build.fill ?? null] : [null, null];
  const look = plain.ok === false && colourA != null && colourB != null
    && Math.abs(alphaOf(colourA) * opA - alphaOf(colourB) * opB) <= measureOf("fill").tolerance.alpha;
  const opacityOk = look ? true : plain.ok;
  const ok = brightOk ? opacityOk : false;
  return { ...plain, actual, ok, ...(look ? { note: "the same look: colour alpha times opacity is the same" } : {}) };
}

function brightOf(item) {
  return item.bright ?? 1;
}

// The brightness differs when the two sides differ by more than the brightness tolerance.
function brightDiffers(ctx, s) {
  if (!ctx.pairOf.has(s)) return false;
  return Math.abs(brightOf(ctx.src[s]) - brightOf(ctx.bOf(s))) > measureOf("opacity").brightTolerance;
}

// " brightness 40 %" when one side is not 100 %, else nothing.
function brightPart(a, b) {
  if (a === 1 && b === 1) return "";
  return `, brightness ${pctSpaced(b)}`;
}

function opacityText(item) {
  return `${pctSpaced(item.opacity ?? 1)}${brightPart(brightOf(item), brightOf(item))}`;
}

function pctSpaced(value) {
  return `${Math.round((value ?? 1) * 100)} %`;
}

// The checks that a darker item changes: its colours and its close-up. They follow its own opacity check (point S).
const BRIGHT_FOLLOWERS = new Set(["text-colour", "fill", "border", "shadow", "close-up"]);

// A line is checked as the line a visitor sees, not as a fill and a border (point J).
function paintCheck(ctx, s, item) {
  if (item.line && !item.gradient) {
    put(ctx, {
      s, measure: "border", part: "line", deps: [s], expected: lineText(lineOf(item)),
      fn: () => lineResult(lineOf(item), lineOf(ctx.bOf(s)), item.opacity ?? 1, ctx.bOf(s).opacity ?? 1),
    });
    return;
  }
  fillCheck(ctx, s, item);
  borderCheck(ctx, s, item);
}

// The line of an item: the widest border side, else the short side of the box in the fill colour, else none.
function lineOf(item) {
  const list = sides(item.border);
  const widest = list.reduce((a, b) => (b.w > a.w ? b : a), list[0]);
  if (widest.w > 0) return { w: widest.w, style: widest.style, colour: widest.colour };
  if (item.fill) return { w: Math.min(item.box[2], item.box[3]), style: "solid", colour: item.fill };
  return { w: 0, style: "none", colour: null };
}

function lineText(line) {
  if (!line.w) return "none";
  return `${px(line.w)} ${line.style} ${colourTextAny(line.colour)}`;
}

function lineResult(a, b, opA, opB) {
  const tol = measureOf("border").tolerance;
  const colourTol = { channel: tol.colour, alpha: measureOf("fill").tolerance.alpha };
  const ok = !a.w && !b.w ? true
    : Math.abs(a.w - b.w) <= tol.width && fam(a.style) === fam(b.style) && sameColourLook(a.colour, opA, b.colour, opB, colourTol);
  return { ok, actual: lineText(b) };
}

function borderCheck(ctx, s, item) {
  put(ctx, {
    s, measure: "border", deps: [s], expected: borderText(item.border),
    fn: () => borderResult(item.border, ctx.bOf(s).border, item.opacity ?? 1, ctx.bOf(s).opacity ?? 1),
  });
}

// The corner of a blurred thing: with a right blur nobody sees the corner, so the corner passes (point W).
function softRadius(ctx, s, item) {
  const r = radiusResult(item, ctx.bOf(s));
  if (r.ok || !item.blur || !blurResult(item.blur, ctx.bOf(s).blur).ok) return r;
  return { ok: true, actual: r.actual, note: "the soft edge hides the corner" };
}

function radiusResult(a, b) {
  const x = a.radius ?? [];
  const y = b.radius ?? [];
  const ok = [0, 1, 2, 3].every((i) => Math.abs((x[i] ?? 0) - (y[i] ?? 0)) <= measureOf("radius").tolerance);
  // Two fully round ends look the same at every size: a pill of another height is a size problem, not a corner problem.
  if (!ok && fullyRound(a) && fullyRound(b)) return { ok: true, actual: radiusText(y), note: "fully round on both sides" };
  return { ok, actual: radiusText(y) };
}

function fullyRound(item) {
  const half = Math.min(item.box[2], item.box[3]) / 2;
  return half > 0 && [0, 1, 2, 3].every((i) => (item.radius?.[i] ?? 0) >= half - 0.5);
}

function radiusText(r) {
  return `${(r ?? [0, 0, 0, 0]).map((v) => round2(v ?? 0)).join(" ")}px`;
}

function borderResult(a, b, opA = 1, opB = 1) {
  const x = sides(a);
  const y = sides(b);
  const tol = measureOf("border").tolerance;
  const colourTol = { channel: tol.colour, alpha: measureOf("fill").tolerance.alpha };
  let ok = true;
  for (let i = 0; i < 4; i++) {
    const sameColour = Array.isArray(x[i].colour) && Array.isArray(y[i].colour)
      ? sameColourLook(x[i].colour, opA, y[i].colour, opB, colourTol)
      : colourSame(x[i].colour, y[i].colour, tol.colour);
    if (Math.abs(x[i].w - y[i].w) > tol.width) ok = false;
    else if (x[i].w > 0 && (fam(x[i].style) !== fam(y[i].style) || !sameColour)) ok = false;
  }
  return { ok, actual: borderText(b) };
}

function sides(border) {
  return SIDES.map((side) => {
    const value = border?.[side];
    return { w: value?.w ?? 0, style: value?.style ?? "none", colour: value?.colour ?? null };
  });
}

function borderText(border) {
  const list = sides(border);
  if (list.every((x) => !x.w)) return "none";
  const first = list[0];
  const same = list.every((x) => x.w === first.w && fam(x.style) === fam(first.style) && colourSame(x.colour, first.colour, 0));
  return same ? `${px(first.w)} ${first.style} ${colourTextAny(first.colour)}` : "sides differ";
}

function hasBorder(item) {
  return SIDES.some((side) => (item.border?.[side]?.w ?? 0) > 0);
}

// A shadow is a computed CSS string, possibly with several layers. Layers with an alpha of 0.02 or
// less are dropped. Layers are compared in order: lengths within 1 px, `inset` equal, colour text equal.
function shadowLayers(css) {
  if (!css || typeof css !== "string") return [];
  const layers = [];
  let depth = 0;
  let current = "";
  for (const ch of css) {
    if (ch === "(") depth++;
    if (ch === ")") depth--;
    if (ch === "," && depth === 0) {
      layers.push(current);
      current = "";
    } else {
      current += ch;
    }
  }
  layers.push(current);
  return layers
    .map((text) => text.trim())
    .filter(Boolean)
    .map((text) => {
      const colour = (text.match(/rgba?\([^)]*\)|#[0-9a-f]{3,8}\b|\btransparent\b/i) || [""])[0];
      const rest = colour ? text.replace(colour, " ") : text;
      return {
        text,
        inset: /\binset\b/i.test(text),
        lengths: (rest.match(/-?\d+(\.\d+)?/g) || []).map(Number),
        colour: colour ? parseColour(colour) : null,
        alpha: colour ? parseColour(colour)[3] : 1,
      };
    })
    .filter((layer) => layer.alpha > 0.02);
}

// The blur of a box in px (0 when none; `blur` from collect.mjs). Right within 2 px or 20 %.
function blurText(blur) {
  return blur ? px(blur) : "none";
}

function blurResult(a, b) {
  const x = a ?? 0;
  const y = b ?? 0;
  const tol = measureOf("shadow").tolerance.blur;
  const ok = Math.abs(x - y) <= tol.px || Math.abs(x - y) <= (tol.percent / 100) * Math.max(x, y);
  return { ok, actual: blurText(y), diff: round4(y - x) };
}

function shadowText(css) {
  return shadowLayers(css).map((layer) => layer.text).join(", ");
}

function sameShadowColour(a, b) {
  if (!a || !b) return a === b;
  return colourClose(a, b, measureOf("shadow").tolerance.colour);
}

function shadowResult(a, b) {
  const x = shadowLayers(a);
  const y = shadowLayers(b);
  const actual = y.length ? short(shadowText(b)) : "none";
  if (!x.length && !y.length) return { ok: true, actual: "none" };
  if (x.length !== y.length) return { ok: false, actual };
  const ok = x.every((layer, i) => {
    const other = y[i];
    return layer.inset === other.inset
      && layer.lengths.length === other.lengths.length
      && layer.lengths.every((v, k) => Math.abs(v - other.lengths[k]) <= measureOf("shadow").tolerance.length)
      && sameShadowColour(layer.colour, other.colour);
  });
  return { ok, actual };
}

// ---------------------------------------------------------------- gradients (point AB)

// A CSS gradient read into its parts: kind, angle (linear, in degrees) or direction words, and stops with their
// colour and place in percent (null when not written). Null when the text is not a gradient.
function parseGradient(css) {
  const m = /^\s*(repeating-)?(linear|radial|conic)-gradient\(([\s\S]*)\)\s*$/i.exec(css ?? "");
  if (!m) return null;
  const kind = m[2].toLowerCase();
  const args = splitArgs(m[3]);
  let angle = kind === "linear" ? 180 : null;
  let direction = null;
  if (args.length && !colourList(args[0]).length) {
    const first = args.shift().trim();
    if (/^-?[\d.]+deg$/i.test(first)) angle = Number.parseFloat(first);
    else direction = first.toLowerCase();
  }
  const stops = args.map((arg) => {
    const pct = /(-?[\d.]+)%/.exec(arg);
    return { colour: colourList(arg)[0] ?? null, place: pct ? Number.parseFloat(pct[1]) : null };
  });
  return { kind, angle, direction, stops };
}

// Splits the arguments of a function at the commas that are not inside brackets.
function splitArgs(text) {
  const out = [];
  let depth = 0, current = "";
  for (const ch of text) {
    if (ch === "(") depth++;
    if (ch === ")") depth--;
    if (ch === "," && depth === 0) { out.push(current); current = ""; } else current += ch;
  }
  out.push(current);
  return out.map((x) => x.trim()).filter((x) => x.length);
}

// The places of the stops as CSS gives them: a first stop without a place is 0 %, a last one 100 %, the others
// evenly between the places around them.
function stopPlaces(stops) {
  const places = stops.map((st, i) => (st.place ?? (i === 0 ? 0 : i === stops.length - 1 ? 100 : null)));
  let known = places.findIndex((p) => p !== null);
  for (let i = known + 1; i < places.length; i++) {
    if (places[i] === null) continue;
    for (let k = known + 1; k < i; k++) places[k] = places[known] + ((places[i] - places[known]) * (k - known)) / (i - known);
    known = i;
  }
  return places;
}

function angleSame(a, b) {
  const d = Math.abs(a - b) % 360;
  return Math.min(d, 360 - d) <= 1;
}

// Two gradients are the same when kind, angle (within 1 degree), stop places (within 2 %) and stop colours look the
// same at the opacity of the item. Then no picture is needed (point AB).
function sameGradient(ctx, s, a, b) {
  const x = parseGradient(a), y = parseGradient(b);
  if (!x || !y || x.kind !== y.kind || x.direction !== y.direction || x.stops.length !== y.stops.length) return false;
  if (x.angle !== null && y.angle !== null && !angleSame(x.angle, y.angle)) return false;
  if ((x.angle === null) !== (y.angle === null)) return false;
  const px = stopPlaces(x.stops), py = stopPlaces(y.stops);
  const tol = measureOf("fill").tolerance;
  const colourTol = { channel: tol.channel, alpha: tol.alpha };
  const opA = ctx.src[s].opacity ?? 1, opB = ctx.bOf(s).opacity ?? 1;
  return x.stops.every((st, i) => Math.abs(px[i] - py[i]) <= 2
    && sameColourLook(st.colour, opA, y.stops[i].colour, opB, colourTol));
}

// One stop as words: "#000000 10 %", with the opacity when it is not 100 %: "#000000 (0 % opacity) 100 %".
function stopText(stop, place) {
  const colour = stop.colour ?? TRANSPARENT;
  const hex = "#" + colour.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
  const alpha = colour[3] ?? 1;
  const opacity = alpha < 1 ? ` (${Math.round(alpha * 100)} % opacity)` : "";
  return `${hex}${opacity} ${Math.round(place)} %`;
}

// The values of a gradient as words: `linear 0°: #000000 10 % to #000000 (0 % opacity) 100 %`. A radial or conic
// gradient names its shape, `radial, circle farthest-side at 0% 0%: ...`, and a solid fill of the same item is named
// after it, `, on #000000` (point 5).
function gradientText(css, fill = null) {
  const g = parseGradient(css);
  if (!g) return String(css ?? "none");
  let head;
  if (g.kind === "linear") head = `linear ${g.angle !== null ? `${Math.round(g.angle)}°` : g.direction}`;
  else head = g.direction ? `${g.kind}, ${g.direction}` : g.kind;
  const places = stopPlaces(g.stops);
  const on = fill ? `, on ${colourText(fill)}` : "";
  return `${head}: ${g.stops.map((st, i) => stopText(st, places[i])).join(" to ")}${on}`;
}

// Colour stops of a gradient. A computed CSS string gives its colours in order.
function stops(gradient) {
  if (!gradient) return [];
  if (typeof gradient === "string") return colourList(gradient);
  const list = Array.isArray(gradient) ? gradient : gradient.stops ?? gradient.colours ?? gradient.colors ?? [];
  return list.map((stop) => (Array.isArray(stop) ? stop : stop.colour ?? stop.color ?? stop.rgba ?? null)).filter(Boolean);
}

function colourList(css) {
  return (css.match(/rgba?\([^)]*\)|#[0-9a-f]{3,8}\b|\btransparent\b/gi) || []).map(parseColour);
}

// Reads a CSS colour (rgb, rgba, #hex or transparent) as [r, g, b, alpha].
function parseColour(text) {
  const t = text.trim().toLowerCase();
  if (t === "transparent") return [0, 0, 0, 0];
  if (t.startsWith("#")) {
    let hex = t.slice(1);
    if (hex.length === 3 || hex.length === 4) hex = hex.split("").map((c) => c + c).join("");
    const rgb = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
    const alpha = hex.length === 8 ? parseInt(hex.slice(6, 8), 16) / 255 : 1;
    return [...rgb, alpha];
  }
  const parts = t.replace(/^rgba?\(|\)$/g, "").split(/[\s,/]+/).filter(Boolean).map(Number);
  return [parts[0] ?? 0, parts[1] ?? 0, parts[2] ?? 0, parts.length > 3 ? parts[3] : 1];
}

// ---------------------------------------------------------------- neighbours, containers, padding

// The space and order checks: to the neighbour above and left, or to the container edge when there
// is none; and for a box with children, the bottom and right padding to the lowest and furthest right child.
function spaceChecks(ctx, s) {
  const item = ctx.src[s];
  const up = aboveOf(ctx, s);
  const left = leftOf(ctx, s);
  const cont = ctx.cont.get(s) ?? null;
  const edge = drawnBottomEdge(ctx, s);
  if (up !== null) {
    if (!edge) gapCheck(ctx, s, up, "above");
    orderCheck(ctx, s, up, "above");
  } else if (cont) {
    paddingCheck(ctx, s, "top", cont);
  }
  if (edge) paddingCheck(ctx, s, "bottom", cont);
  if (left !== null) {
    gapCheck(ctx, s, left, "left");
    orderCheck(ctx, s, left, "left");
  } else if (cont) {
    paddingCheck(ctx, s, "left", cont);
  }
  if (item.kind === "box") {
    const children = ctx.groups.get(`b${s}`) || [];
    if (children.length) {
      let lowest = children[0];
      let rightmost = children[0];
      for (const c of children) {
        if (bottom(ctx.src[c].box) > bottom(ctx.src[lowest].box)) lowest = c;
        if (right(ctx.src[c].box) > right(ctx.src[rightmost].box)) rightmost = c;
      }
      boxPaddingCheck(ctx, s, "bottom", lowest);
      boxPaddingCheck(ctx, s, "right", rightmost);
    }
  }
}

function gapCheck(ctx, s, nb, side) {
  const vertical = side === "above";
  const gapOf = (a, b) => (vertical ? a[1] - (b[1] + b[3]) : a[0] - (b[0] + b[2]));
  const sourceGap = gapOf(ctx.numSrc(s), ctx.numSrc(nb));
  // The edge of a drawn picture moves with its drawn size, which may differ by 2 % (point U).
  const dn = ctx.drawnSrc.has(s) ? ctx.numSrc(s) : ctx.drawnSrc.has(nb) ? ctx.numSrc(nb) : null;
  const gapTol = dn ? Math.max(measureOf("gap").tolerance, 0.02 * (vertical ? dn[3] : dn[2])) : measureOf("gap").tolerance;
  put(ctx, {
    s, measure: "gap", part: side, deps: [s, nb], expected: px(sourceGap), dyn: followGap(ctx, s, nb, side), with: nb,
    fn: () => (splitEither(ctx, [s, nb])
      ? { ok: null, actual: null, note: SPLIT }
      : numberResult(sourceGap, gapOf(ctx.numBld(s), ctx.numBld(nb)), gapTol, px)),
  });
}

// Two items are no longer neighbours when the build gap is less than minus half the smaller item,
// or more than 300 px larger than on the source. Then the order fails.
function orderCheck(ctx, s, nb, side) {
  const vertical = side === "above";
  put(ctx, {
    s, measure: "order", part: side, deps: [s, nb], expected: vertical ? "neighbour above" : "neighbour left",
    causes: [cid(s, "wrap"), cid(s, "text-width"), cid(nb, "wrap"), cid(nb, "text-width")], with: nb,
    fn: () => {
      if (splitEither(ctx, [s, nb])) return { ok: null, actual: null, note: SPLIT };
      const own = ctx.bOf(s).box;
      const other = ctx.bOf(nb).box;
      const size = vertical ? 3 : 2;
      const gap = vertical ? own[1] - bottom(other) : own[0] - right(other);
      const sourceGap = vertical
        ? ctx.src[s].box[1] - bottom(ctx.src[nb].box)
        : ctx.src[s].box[0] - right(ctx.src[nb].box);
      if (gap < -0.5 * Math.min(own[size], other[size]) || gap - sourceGap > 300) {
        return { ok: false, actual: "somewhere else on the page" };
      }
      const ok = vertical
        ? bottom(other) <= own[1] + Math.max(4, 0.25 * Math.min(own[3], other[3]))
        : right(other) <= own[0] + Math.max(4, 0.25 * Math.min(own[2], other[2]));
      return { ok, actual: ok ? (vertical ? "neighbour above" : "neighbour left") : (vertical ? "neighbour below" : "neighbour right") };
    },
  });
}

// Content that sticks out of its box on the source has no padding to check: the overflow check covers it (point K).
function sticksOut(sourceValue) {
  return sourceValue < -2;
}

function paddingCheck(ctx, s, side, cont) {
  const item = ctx.src[s];
  const vertical = side === "top" || side === "bottom";
  const cBox = containerSrcBox(ctx, cont);
  if (!cBox) return;
  const nSrc = ctx.numSrc(s);
  const sourceValue = side === "bottom" ? cBox[1] + cBox[3] - (nSrc[1] + nSrc[3])
    : vertical ? nSrc[1] - cBox[1] : nSrc[0] - cBox[0];
  if (sticksOut(sourceValue)) return;
  put(ctx, {
    s, measure: "padding", part: side, deps: [s, ...containerDeps(cont)], expected: px(sourceValue),
    dyn: side === "bottom" && ctx.src[s].kind === "graphic" ? pictureBottomRule(ctx, cont) : followPadding(ctx, s, side, cont),
    with: cont?.box ?? null,
    fn: () => {
      if (isJoined(ctx, s)) return { ok: null, actual: null, note: SPLIT };
      const built = containerBuildBox(ctx, cont);
      if (!built) return { ok: false, actual: "no container" };
      const own = ctx.numBld(s);
      const value = side === "bottom" ? built[1] + built[3] - (own[1] + own[3]) : vertical ? own[1] - built[1] : own[0] - built[0];
      // The edge of a drawn picture may be 2 % of its drawing off (point U), like its size and its gaps.
      const dn = ctx.drawnSrc.has(s) ? ctx.numSrc(s) : null;
      const tol = dn ? Math.max(measureOf("padding").tolerance, 0.02 * (vertical ? dn[3] : dn[2])) : measureOf("padding").tolerance;
      const r = numberResult(sourceValue, value, tol, px);
      return side === "bottom" && ctx.src[s].kind === "graphic" ? { ...r, drawnEdge: true } : r;
    },
  });
}

function boxPaddingCheck(ctx, s, side, child) {
  const item = ctx.src[s];
  const childItem = ctx.src[child];
  const bottomSide = side === "bottom";
  const measureOfPadding = (box, childBox) => (bottomSide
    ? bottom(box) - bottom(childBox)
    : right(box) - right(childBox));
  const sourceValue = measureOfPadding(item.box, childItem.box);
  if (sticksOut(sourceValue)) return;
  put(ctx, {
    s, measure: "padding", part: side, deps: [s, child], expected: px(sourceValue),
    dyn: followBoxPadding(ctx, s, side, child), with: child,
    fn: () => {
      if (isJoined(ctx, child)) return { ok: null, actual: null, note: SPLIT };
      return numberResult(sourceValue, measureOfPadding(ctx.bOf(s).box, ctx.bOf(child).box), measureOf("padding").tolerance, px);
    },
  });
}

// ---------------------------------------------------------------- frames and families

// For a section completely in scope: the bottom padding (to its lowest item) and the height.
function sectionChecks(ctx) {
  for (const frame of ctx.frameList) {
    if (frame.type !== "section") continue;
    if (ctx.scopeSet && !ctx.scopeSet.has(frame.id)) continue;
    const items = ctx.sectionItems.get(frame.id) || [];
    if (!items.length) continue;
    let lowest = items[0];
    for (const i of items) if (bottom(ctx.src[i].box) > bottom(ctx.src[lowest].box)) lowest = i;
    const sourceValue = bottom(frame.box) - bottom(ctx.src[lowest].box);
    const prefix = `frame:${frame.id}`;
    put(ctx, {
      prefix, frame: frame.id, measure: "padding", part: "bottom", deps: [lowest],
      expected: px(sourceValue), dyn: sectionRule(ctx, frame.id, cid(prefix, "padding", "bottom")),
      fn: () => {
        if (isJoined(ctx, lowest)) return { ok: null, actual: null, note: SPLIT };
        const built = buildFrameBox(ctx, frame.id);
        return numberResult(sourceValue, bottom(built) - bottom(ctx.bOf(lowest).box), measureOf("padding").tolerance, px);
      },
    });
    put(ctx, {
      prefix, frame: frame.id, measure: "section-height", part: "", expected: px(frame.box[3]),
      dyn: sectionRule(ctx, frame.id, cid(prefix, "section-height")),
      fn: () => {
        const built = ctx.matched.frames?.[frame.id]?.box;
        if (!built) return { ok: null, actual: null, note: "the build has no component root for this section" };
        return numberResult(frame.box[3], built[3], measureOf("section-height").tolerance, px);
      },
    });
  }
}

// One check per member of a family of two or more buttons, cards or fields: all in the same component class.
function onePartChecks(ctx) {
  const families = new Map();
  for (const frame of ctx.frameList) {
    if (frame.type !== "component" || !["button", "card", "field"].includes(frame.what)) continue;
    if (!(ctx.frameLeaves.get(frame.id) > 0)) continue;
    if (!families.has(frame.family)) families.set(frame.family, []);
    families.get(frame.family).push(frame);
  }
  for (const family of [...families.keys()].sort()) {
    const members = families.get(family);
    if (members.length < 2) continue;
    // A copy of which nothing is in the build is missing: it is no component, and it follows its first missing part.
    const partsOf = (id) => ctx.visLeaves.filter((i) => (ctx.src[i].components ?? []).includes(id)).map((i) => thereId(ctx, i));
    const isThere = (m) => (ctx.matched.frames?.[m.id]?.matched ?? 0) > 0;
    const present = members.filter(isThere);
    const scopes = present.map((m) => layerScopeOf(ctx, m.id)).filter((x) => x !== null);
    const counts = new Map();
    for (const sc of scopes) counts.set(sc, (counts.get(sc) || 0) + 1);
    const mode = [...counts.entries()].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))[0]?.[0] ?? null;
    // A copy without a component counts as a component of its own.
    const different = new Set(present.map((m) => layerScopeOf(ctx, m.id) ?? `none:${m.id}`)).size;
    for (const member of members) {
      put(ctx, {
        prefix: `frame:${member.id}`, frame: member.id, measure: "one-part", part: "",
        expected: members.length, causes: isThere(member) ? [] : partsOf(member.id),
        fn: () => {
          if (!isThere(member)) return { ok: false, actual: "missing", note: "not on the page" };
          const scope = layerScopeOf(ctx, member.id);
          return { ok: scope !== null && scope === mode, actual: different, diff: different - members.length };
        },
      });
    }
  }
}

function layerScopeOf(ctx, id) {
  const layer = ctx.matched.frames?.[id]?.layer;
  if (layer == null) return null;
  return ctx.layers[layer]?.scope ?? null;
}

function nativeCheck(ctx) {
  put(ctx, {
    prefix: "page", measure: "native", part: "", expected: "no code parts",
    fn: () => {
      if (!ctx.bld.length) return { ok: null, actual: "nothing on the page", note: "the build has no items to judge" };
      return ctx.codeParts.length
        ? { ok: false, actual: ctx.codeParts.join(", ") }
        : { ok: true, actual: "no code parts" };
    },
  });
}

// ---------------------------------------------------------------- overlap, overflow, layer name, link, style

// Fails when the build has an overlap with a leaf whose partner did not overlap on the source,
// and only the later one of two newly overlapping leaves (in source order) fails.
function overlapCheck(ctx, s, causes) {
  const item = ctx.src[s];
  const deps = [s];
  put(ctx, {
    s, measure: "overlap", deps, expected: "no new overlap", causes,
    fn: () => {
      if (isJoined(ctx, s)) return { ok: null, actual: null, note: SPLIT };
      const own = ctx.pairOf.get(s);
      const built = ctx.bld[own].box;
      const sourceOverlaps = new Set(ctx.allVisLeaves.filter((o) => o !== s && overlaps(item.box, ctx.src[o].box)));
      // Missing things that overlapped here on the source too: what stands in their place now is no new overlap.
      const gone = [...sourceOverlaps].filter((o) => !ctx.pairOf.has(o));
      for (const c of ctx.bVisLeaves) {
        if (c === own || !overlaps(built, ctx.bld[c].box)) continue;
        const other = ctx.sOfB.get(c);
        if (other === s) continue;
        if (other !== undefined && (sourceOverlaps.has(other) || other > s)) continue;
        if (other === undefined && gone.some((o) => ctx.src[o].kind === ctx.bld[c].kind && inPlaceOf(ctx, o, ctx.bld[c].box))) continue;
        const textPair = other != null && ctx.src[s].kind === "text" && ctx.src[other]?.kind === "text";
        return { ok: false, actual: `overlaps ${describe(ctx.bld[c])}`, with: other ?? null, textPair };
      }
      return { ok: true, actual: "no new overlap", with: null };
    },
  });
}

// True when a box of the build stands where a missing source item should be: they share half of the smaller one.
function inPlaceOf(ctx, s, box) {
  const item = ctx.src[s];
  const ids = [...(item.components ?? [])].reverse().concat(item.section ?? []);
  const known = ids.map((id) => ctx.matched.frames?.[id]).find((f) => f && f.matched > 0);
  const [x, y, w, h] = moved(item.box, known?.offset ?? [0, 0]);
  const ox = Math.min(x + w, box[0] + box[2]) - Math.max(x, box[0]);
  const oy = Math.min(y + h, box[1] + box[3]) - Math.max(y, box[1]);
  return ox > 0 && oy > 0 && ox * oy >= 0.5 * Math.min(w * h, areaOf(box));
}

function overflowCheck(ctx, s, causes) {
  const item = ctx.src[s];
  const cont = ctx.cont.get(s) ?? null;
  const frameEdges = !cont || cont.box == null;
  const sourceAmount = outside(item.box, containerSrcBox(ctx, cont), frameEdges, ctx.srcWidth);
  put(ctx, {
    s, measure: "overflow", deps: [s, ...containerDeps(cont)], expected: px(sourceAmount), causes,
    dyn: followOverflow(ctx, s, cont), with: cont?.box ?? null,
    fn: () => {
      if (isJoined(ctx, s)) return { ok: null, actual: null, note: SPLIT };
      const built = containerBuildBox(ctx, cont);
      if (!frameEdges && !built) return { ok: false, actual: "no container" };
      const amount = outside(ctx.bOf(s).box, built, frameEdges, ctx.bldWidth);
      // The limit is the larger of 2 px and 10 % of what sticks out on the source (point K).
      const limit = Math.max(measureOf("overflow").tolerance, 0.1 * sourceAmount);
      return { ok: amount <= sourceAmount + limit, actual: px(amount), diff: round4(amount - sourceAmount) };
    },
  });
}

// How far the box sticks out of its container: all four sides, or only the left and right page edges for a frame.
function outside(box, container, pageEdges, pageWidth) {
  const [x, y, w, h] = box;
  if (pageEdges) {
    const left = Math.max(0, -x);
    const right_ = pageWidth != null ? Math.max(0, x + w - pageWidth) : 0;
    return Math.max(left, right_);
  }
  if (!container) return 0;
  return Math.max(0, container[0] - x, x + w - (container[0] + container[2]), container[1] - y, y + h - (container[1] + container[3]));
}

function overlaps(a, b) {
  const ox = Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0]);
  const oy = Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1]);
  return ox > 2 && oy > 2;
}

// A text whose own words are the layer name passes. Otherwise the name must still have two letters in a row
// after removing `n-<digits>`, and must not be a generic word.
function layerNameCheck(ctx, s, text) {
  put(ctx, {
    s, measure: "layer-name", deps: [s], expected: "a readable name",
    fn: () => {
      const build = ctx.bOf(s);
      const layer = build.layer >= 0 ? ctx.layers[build.layer] : null;
      const name = layer?.name ?? "";
      if (!name) return { ok: false, actual: "no layer" };
      if (text != null && norm(name).toLowerCase() === norm(text).toLowerCase()) return { ok: true, actual: name };
      return { ok: readableLayerName(name), actual: name };
    },
  });
}

// A layer name a person can read: two letters in a row after the generated `n-<digits>` parts are removed, and not a
// generic word.
function readableLayerName(name) {
  const cleaned = name.replace(/n-\d+\S*/gi, " ").replace(/^[\s\-_.]+|[\s\-_.]+$/g, "");
  return /[a-z]{2}/i.test(cleaned) && !GENERIC.test(cleaned);
}

// A Framer style on the build item: the text or colour uses one. Only the build is looked at.
function styleNameCheck(ctx, s, measure, field) {
  const expected = field === "textStyle" ? "a Framer text style" : "a Framer colour style";
  put(ctx, {
    s, measure, deps: [s], expected,
    fn: () => {
      const used = Boolean(ctx.bOf(s)[field]);
      return { ok: used, actual: used ? "uses one" : "no style" };
    },
  });
}

function linkCheck(ctx, s) {
  const item = ctx.src[s];
  if (item.href) {
    put(ctx, {
      s, measure: "link", deps: [s], expected: short(item.href),
      fn: () => {
        const href = ctx.bOf(s).href;
        if (!href) return { ok: false, actual: "no link" };
        return { ok: linkNorm(href) === linkNorm(item.href), actual: short(href) };
      },
    });
  }
  if (item.links?.length) linkWordsCheck(ctx, s);
}

// A link on some of the words of a text (item.links). Every source link needs a build link on these words to the same address; the
// build links are those of the partner texts (all of them when one text became several) and the address of a build
// text that is a link as a whole. A missing link is "no link", or the other address when the same words go elsewhere.
function linkWordsCheck(ctx, s) {
  const item = ctx.src[s];
  const pair = ctx.pairObj.get(s);
  const pairsText = (rows) => rows.map(([words, addr]) => `"${words}" to ${addr}`).join("; ");
  put(ctx, {
    s, measure: "link", part: "words", deps: [s],
    expected: item.links.length === 1 ? short(item.links[0].href) : pairsText(item.links.map((l) => [l.words, short(l.href)])),
    fn: () => {
      const built = [];
      for (const b of [...new Set([pair.b, ...(pair.bs ?? [])])]) {
        const bt = ctx.bld[b];
        for (const l of bt.links ?? []) built.push(l);
        if (bt.href) built.push({ words: norm(bt.text), href: bt.href });
      }
      const key = (words) => norm(words).toLowerCase();
      // one row per source link: its words, the address on the source, the address on the build (full), and whether it is right
      const rows = item.links.map((l) => {
        const same = built.find((x) => linkNorm(x.href) === linkNorm(l.href) && (key(x.words).includes(key(l.words)) || key(l.words).includes(key(x.words))));
        if (same) return { ok: true, words: l.words, want: l.href, addr: same.href };
        const other = built.find((x) => key(x.words) === key(l.words));
        return { ok: false, words: l.words, want: l.href, addr: other ? other.href : "no link" };
      });
      const ok = rows.every((r) => r.ok);
      const shownAddr = (r) => (r.addr === "no link" ? r.addr : short(r.addr));
      const actual = rows.length === 1 ? shownAddr(rows[0]) : pairsText(rows.map((r) => [r.words, shownAddr(r)]));
      return { ok, actual, links: rows };
    },
  });
}

// Lower-case host, no trailing slash, decoded, no empty hash.
function linkNorm(href) {
  const text = String(href).trim();
  try {
    const url = new URL(text);
    const host = url.host ? `//${url.host.toLowerCase()}` : "";
    const path = safeDecode(url.pathname).replace(/\/+$/, "");
    const hash = url.hash && url.hash !== "#" ? safeDecode(url.hash) : "";
    return `${url.protocol}${host}${path}${url.search}${hash}`;
  } catch {
    return safeDecode(text).replace(/\/+$/, "").replace(/#$/, "");
  }
}

function safeDecode(text) {
  try {
    return decodeURIComponent(text);
  } catch {
    return text;
  }
}

// Picture scores come from lib/pixels.mjs: a check passes at the limit or above. A score that
// could not be measured gives null, never a pass.
function pictureResult(ctx, s, field) {
  const limit = field === "samePicture" ? SAME_PICTURE : CLOSE_UP;
  if (ctx.src[s].broken) return { ok: null, actual: null, note: "the picture is missing in the frozen copy" };
  if (ctx.bOf(s)?.broken) return { ok: false, actual: "broken picture" };
  if (!ctx.closeUps) return { ok: null, actual: null, note: "pictures were not compared" };
  const entry = ctx.closeUps[String(s)];
  if (!entry) return { ok: null, actual: null, note: "pictures were not compared" };
  const score = entry[field] ?? (field === "closeUp" ? aloneScore(ctx, s) : null);
  if (score == null) return { ok: null, actual: null, note: entry.note ?? "picture could not be measured" };
  const ok = score >= limit;
  return { ok, actual: String(round2(score)), note: ok || field !== "closeUp" ? null : (entry.why ?? null) };
}

// The close-up of the picture alone (pixels.mjs, `alone`), or null when it could not be measured.
function aloneScore(ctx, s) {
  return ctx.closeUps?.[String(s)]?.alone?.closeUp ?? null;
}

// A close-up that fails while the picture alone is right: what stands around the picture is the difference. When no cause
// of it failed, the check is a problem of its own (`around`, see report.mjs).
function withAround(ctx, s, result) {
  if (result.ok !== false) return result;
  const alone = aloneScore(ctx, s);
  return alone != null && alone >= CLOSE_UP ? { ...result, around: true } : result;
}

// A failed close-up is covered when the build item is covered at least 0.1 more than the source item (`covered` from
// collect.mjs: the share of the visible part that opaque things hide). The cover is then the reason, not a cause.
function withCover(ctx, s, result) {
  if (result.ok !== false) return result;
  const cover = coverOf(ctx, s);
  return cover ? { ...result, cover } : result;
}

// The cover of the build item: the percent it is covered, the build item that covers it (or null) and the layer name
// of that item when it reads as a name. Null when the cover is not 0.1 more than on the source.
function coverOf(ctx, s) {
  const build = ctx.bOf(s);
  if (!build || (build.covered ?? 0) - (ctx.src[s].covered ?? 0) < 0.1) return null;
  const by = build.coveredBy ?? null;
  const item = by != null ? ctx.bld[by] : null;
  const layer = item && item.layer >= 0 ? ctx.layers[item.layer] : null;
  const name = layer?.name && readableLayerName(layer.name) ? layer.name : null;
  const pct = Math.round(build.covered * 100);
  const who = name ? `the layer "${name}"` : "another box";
  return { pct, by, name, why: `${who} covers ${pct} % of it` };
}

// ---------------------------------------------------------------- follows-rules

// Causes of a failed close-up, first: the container box, then the earlier visible source graphics
// that hold the centre of this item. A wrong background photo is one problem, not ten.
function closeUpCauses(ctx, s) {
  const ids = [];
  const item = ctx.src[s];
  const area = areaOf(item.box);
  const covers = [];
  if (area > 0) {
    for (const k of ctx.visBoxes) {
      const box = ctx.src[k].box;
      const ox = Math.max(0, Math.min(box[0] + box[2], item.box[0] + item.box[2]) - Math.max(box[0], item.box[0]));
      const oy = Math.max(0, Math.min(box[1] + box[3], item.box[1] + item.box[3]) - Math.max(box[1], item.box[1]));
      if (ox * oy >= 0.9 * area) covers.push(k);
    }
  }
  covers.sort((a, b) => areaOf(ctx.src[a].box) - areaOf(ctx.src[b].box) || a - b);
  for (const k of covers) ids.push(cid(k, "box-there"), cid(k, "fill"), cid(k, "opacity"), cid(k, "radius"));
  const [cx, cy] = centre(ctx.src[s].box);
  for (const g of ctx.visLeaves) {
    if (g >= s || ctx.src[g].kind !== "graphic") continue;
    const [x, y, w, h] = ctx.src[g].box;
    if (cx < x || cx > x + w || cy < y || cy > y + h) continue;
    ids.push(cid(g, "graphic-there"), cid(g, "graphic-right"), cid(g, "close-up"));
  }
  return ids;
}

// Rule 4a: a gap or padding of a text whose font, font size or line height failed, when the gap's difference
// is at most 0.4 times the source font size.
// ---------------------------------------------------------------- one cause, one problem

// The number of lines of a text differs from the source: its wrap is the cause of its width, its overflow
// and its vertical padding, whatever the amount.
function linesDiffer(ctx, s) {
  const item = ctx.src[s];
  const build = ctx.bOf(s);
  return item.kind === "text" && Boolean(build) && linesOf(item).length !== linesOf(build).length;
}

function wrapFirstOf(ctx, s) {
  return (byId) => (linesDiffer(ctx, s) && failed(byId, cid(s, "wrap")) ? cid(s, "wrap") : null);
}

function wrapAny(ctx, list) {
  return (byId) => {
    for (const s of list) {
      if (linesDiffer(ctx, s) && failed(byId, cid(s, "wrap"))) return cid(s, "wrap");
    }
    return null;
  };
}

// wrap follows the font, size, weight, spacing or words of its text; else the width of its container, when
// that width is not explained by a text inside it (so there is no circle).
function wrapFollows(ctx, s, base) {
  const cont = ctx.cont.get(s) ?? null;
  return (byId) => {
    const own = base.find((id) => failed(byId, id));
    if (own) return own;
    if (!cont || cont.box == null) return null;
    const width = cid(cont.box, "size", "w");
    if (!failed(byId, width)) return null;
    return boxSizeWidthRule(ctx, cont.box)(byId) == null ? width : null;
  };
}

// A squeezed picture: its shape changed by more than 10 % and it is still the same picture (score 0.4 or more).
// The size check that failed is the cause. Below 0.4 it is a problem of its own.
function squeezedRule(ctx, s) {
  return (byId) => {
    const score = ctx.closeUps?.[String(s)]?.samePicture;
    const build = ctx.bOf(s);
    if (score == null || score < 0.4 || !build) return null;
    const a = ctx.src[s].box;
    const b = build.box;
    if (!(a[2] > 0 && a[3] > 0 && b[2] > 0 && b[3] > 0)) return null;
    const change = (b[2] / b[3]) / (a[2] / a[3]) - 1;
    if (!(Math.abs(change) > 0.1)) return null;
    for (const part of ["w", "h"]) if (failed(byId, cid(s, "size", part))) return cid(s, "size", part);
    return null;
  };
}

// One gap counted twice: failed gap checks with the same neighbour (`with`), side, source value (within 1 px)
// and difference (within 1 px). The item with the smallest index keeps it; the others follow it.
function dedupeGaps(list) {
  const groups = new Map();
  for (const c of list) {
    if (c.measure !== "gap" || c.ok !== false || c.with == null || c.diff == null || c.s == null) continue;
    const key = `${c.with}|${c.part}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(c);
  }
  const forced = new Map();
  for (const members of groups.values()) {
    members.sort((a, b) => a.s - b.s);
    const keepers = [];
    for (const c of members) {
      const value = parseFloat(c.expected);
      const keeper = keepers.find((k) => Math.abs(parseFloat(k.expected) - value) <= 1 && Math.abs(k.diff - c.diff) <= 1);
      if (keeper) forced.set(c.id, keeper.id);
      else keepers.push(c);
    }
  }
  return forced;
}

// The build items that are not seen (shown below 0.02) are searched for the missing source items: texts by the
// same key as in the matching (the nearest in size and order); then the other missing items by their kind and
// place: where a found text beside them, their component or their section says they must be. Half of the joint
// area must be the same, or they have the same size and lie near that place.
function unseenOf(ctx, s) {
  if (!ctx.unseen) ctx.unseen = findUnseen(ctx);
  return ctx.unseen.get(s) ?? null;
}

function findUnseen(ctx) {
  const out = new Map();
  const bld = ctx.bld;
  const unseenB = [];
  bld.forEach((b, j) => {
    if (b.shown < VIS && !ctx.sOfB.has(j)) unseenB.push(j);
  });
  const missing = ctx.ordered.filter((s) => ctx.isVisible.has(s) && !ctx.pairOf.has(s) && LEAF.has(ctx.src[s].kind) || (ctx.isVisible.has(s) && !ctx.pairOf.has(s) && ctx.src[s].kind === "box"));
  const claimed = new Set();
  const found = new Map();
  for (const s of missing) {
    if (ctx.src[s].kind !== "text") continue;
    const key = matchKey(ctx.src[s].text);
    const cands = unseenB.filter((j) => !claimed.has(j) && bld[j].kind === "text" && matchKey(bld[j].text) === key);
    if (!cands.length) continue;
    const size = (item) => item.style?.size ?? 0;
    cands.sort((x, y) => Math.abs(size(bld[x]) - size(ctx.src[s])) - Math.abs(size(bld[y]) - size(ctx.src[s])) || Math.abs(x - s) - Math.abs(y - s));
    found.set(s, cands[0]);
    claimed.add(cands[0]);
  }
  for (const s of missing) {
    const item = ctx.src[s];
    if (item.kind === "text" || found.has(s)) continue;
    const comp = componentOfSrc(item);
    const besideText = comp == null ? [] : [...found].filter(([t]) => ctx.src[t].kind === "text" && componentOfSrc(ctx.src[t]) === comp)
      .map(([t, j]) => [bld[j].box[0] - ctx.src[t].box[0], bld[j].box[1] - ctx.src[t].box[1]]);
    const ofFrames = [...(item.components ?? []).slice().reverse(), item.section].map((id) => ctx.matched.frames?.[id])
      .filter((f) => f && f.matched > 0).map((f) => f.offset);
    const places = [...besideText, ...ofFrames].map(([dx, dy]) => [item.box[0] + dx, item.box[1] + dy, item.box[2], item.box[3]]);
    // the same size may lie a little further away: up to 1.5 times its longest side, at most 40 px
    const reach = Math.max(6, Math.min(40, 1.5 * Math.max(item.box[2], item.box[3])));
    let best = null, bestShare = 0;
    for (const j of unseenB) {
      const box = bld[j].box;
      if (claimed.has(j) || bld[j].kind !== item.kind || !likeArea(item.box, box)) continue;
      for (const p of places) {
        const away = Math.max(Math.abs(p[0] - box[0]), Math.abs(p[1] - box[1]));
        const share = Math.max(jointShare(p, box), sameSize(item.box, box) && away <= reach ? 0.5 + 0.01 * (1 - away / reach) : 0);
        if (share >= 0.5 && share > bestShare) { best = j; bestShare = share; }
      }
    }
    if (best !== null) {
      found.set(s, best);
      claimed.add(best);
    }
  }
  for (const [s, j] of found) {
    // A hidden part has no measured cover: the thing painted on top of its whole box is its cover (point T).
    const cover = bld[j].coveredBy ?? hiddenCover(ctx, j);
    const why = unseenWhy(bld[j], ctx.bldWidth, cover != null);
    const by = cover != null ? (ctx.sOfB.get(cover) ?? null) : null;
    out.set(s, { b: j, box: bld[j].box, why, by });
  }
  return out;
}

function componentOfSrc(item) {
  return (item.components || []).at(-1) ?? null;
}

// Same size: width and height within 10 %.
function sameSize(a, b) {
  return Math.abs(a[2] - b[2]) <= 0.1 * Math.max(a[2], 1) && Math.abs(a[3] - b[3]) <= 0.1 * Math.max(a[3], 1);
}

// ---------------------------------------------------------------- because (point T)

// The first failed check of a cover's source partner: its overflow, then a gap, a padding, a size.
function coverCause(ctx, partner) {
  const ids = [cid(partner, "overflow", ""), cid(partner, "gap", "above"), cid(partner, "gap", "left"),
    cid(partner, "padding", "top"), cid(partner, "padding", "left"), cid(partner, "padding", "right"),
    cid(partner, "padding", "bottom"), cid(partner, "size", "w"), cid(partner, "size", "h")];
  return (byId) => ids.find((id) => failed(byId, id)) ?? null;
}

// The fill of the smallest source box that holds the centre of item s and whose fill check fails (point 3).
function fillHolderRule(ctx, s) {
  const [x, y, w, h] = ctx.src[s].box;
  const cx = x + w / 2, cy = y + h / 2;
  const holders = [];
  ctx.src.forEach((box, i) => {
    if (i === s || box.kind !== "box" || box.line) return;
    const [bx, by, bw, bh] = box.box;
    if (cx >= bx && cx <= bx + bw && cy >= by && cy <= by + bh) holders.push({ i, area: bw * bh });
  });
  holders.sort((a, b) => a.area - b.area);
  return (byId) => {
    for (const { i } of holders) if (failed(byId, cid(i, "fill", ""))) return cid(i, "fill", "");
    return null;
  };
}

// The side on which a build box sticks out of the page, or null.
function pageSide(ctx, b) {
  if (!b) return null;
  if (b.box[0] < 0) return "left";
  if (b.box[0] + b.box[2] > (ctx.bldWidth ?? Infinity)) return "right";
  if (b.box[1] < 0) return "top";
  return null;
}

// Side null: any side. The overflow of the smallest source box that holds this item, whose build partner sticks out and
// whose overflow check fails. A box inside a container is measured against the container, so a box that sticks out
// of the page only because its container does has no failing overflow: the container is the holder then (point T).
function holderCause(ctx, s, side) {
  const [x, y, w, h] = ctx.src[s].box;
  const cx = x + w / 2, cy = y + h / 2;
  const holders = [];
  ctx.src.forEach((box, i) => {
    if (i === s || box.kind !== "box" || !ctx.pairOf.has(i)) return;
    if (side == null ? pageSide(ctx, ctx.bOf(i)) == null : pageSide(ctx, ctx.bOf(i)) !== side) return;
    const [bx, by, bw, bh] = box.box;
    if (cx >= bx && cx <= bx + bw && cy >= by && cy <= by + bh) holders.push({ i, area: bw * bh });
  });
  holders.sort((a, b) => a.area - b.area);
  return (byId) => {
    for (const { i } of holders) if (failed(byId, cid(i, "overflow", ""))) return cid(i, "overflow", "");
    return null;
  };
}

// The cause of a part that is not seen: a covered part follows its cover; a part outside the page follows the box
// that sticks out with it.
function becauseOfPart(ctx, s) {
  // A picture in the colour of its background: the fill of the box behind it, when that fill fails (point 3).
  if (flatGraphic(ctx, s)) return fillHolderRule(ctx, s);
  const u = unseenOf(ctx, s);
  if (!u) return () => null;
  if (u.why === "covered") return u.by != null ? coverCause(ctx, u.by) : () => null;
  const side = /outside the page on the (left|right)|outside the page at the top/.exec(u.why);
  if (!side) return () => null;
  return holderCause(ctx, s, side[1] ?? "top");
}

function unseenWhy(b, pageWidth, covered) {
  const [x, y, w, h] = b.box;
  if (x + w <= 0) return "outside the page on the left";
  if (x >= (pageWidth ?? Infinity)) return "outside the page on the right";
  if (y + h <= 0) return "outside the page at the top";
  if ((b.opacity ?? 1) < 0.02) return "fully see-through";
  return covered ? "covered" : "cut off";
}

// The build item that is painted on top of the whole box of a hidden build item j, or null. Painted on top: a later
// layer, opaque, and visible somewhere. Only used where the measure found no cover (its shown share is 0).
function hiddenCover(ctx, j) {
  const b = ctx.bld[j];
  if (b.layer == null || b.layer < 0) return null;
  const [x, y, w, h] = b.box;
  const area = w * h;
  let best = null;
  ctx.bld.forEach((k, i) => {
    if (i === j || k.layer == null || k.layer <= b.layer || k.shown < 0.2 || (k.opacity ?? 1) < 0.98) return;
    const [kx, ky, kw, kh] = k.box;
    const ox = Math.min(x + w, kx + kw) - Math.max(x, kx), oy = Math.min(y + h, ky + kh) - Math.max(y, ky);
    if (ox <= 0 || oy <= 0 || ox * oy < 0.9 * area) return;
    if (!best || k.layer > ctx.bld[best].layer) best = i;
  });
  return best;
}

function fontRule(ctx, myId, texts) {
  return (byId) => {
    const me = byId.get(myId);
    if (!me || me.ok !== false || me.diff == null) return null;
    for (const t of texts) {
      const size = ctx.src[t].style?.size;
      if (size == null || !ctx.pairOf.has(t)) continue;
      for (const m of ["font", "font-size", "line-height"]) {
        const id = cid(t, m);
        if (failed(byId, id) && Math.abs(me.diff) <= 0.4 * size) return id;
      }
    }
    return null;
  };
}

// Rule 5, size h of a box: the failed vertical checks inside it. Its own padding is not one: that follows size h.
function boxSizeHeightRule(ctx, s) {
  const ids = [];
  for (const x of insideOf(ctx, s)) {
    if (tallAs(ctx, x, ctx.src[s].box[3])) continue;
    const kind = ctx.src[x].kind;
    if (kind === "text") ids.push(cid(x, "wrap"));
    else ids.push(cid(x, "size", "h"));
    ids.push(cid(x, "gap", "above"), cid(x, "padding", "top"));
  }
  const texts = insideOf(ctx, s).filter((x) => ctx.src[x].kind === "text");
  const own = cid(s, "size", "h");
  const lenient = insideOf(ctx, s).some((x) => tallAs(ctx, x, ctx.src[s].box[3]));
  return (byId) => pushRule(ctx, texts, own, lenient)(byId) ?? largestFailed(byId, ids);
}

// An item as tall as its container (within 2 px) explains no height of that container: the container's height is
// the item's own height (point 6).
function tallAs(ctx, x, height) {
  return Math.abs(ctx.src[x].box[3] - height) <= 2;
}

// Point 6, the second half: an item as tall as its container on the source (same top and same bottom, within 2 px) whose
// height changed by the same amount as the container's follows the container's failed size h. A container without a
// box is the section: its section-height is followed. The container never follows such an item (boxSizeHeightRule
// and sectionRule skip it), so there is no circle.
function tallContainerRule(ctx, s, cont) {
  return (byId) => {
    const me = byId.get(cid(s, "size", "h"));
    if (!me || me.ok !== false || me.diff == null || !cont) return null;
    const c = containerSrcBox(ctx, cont);
    const box = ctx.src[s].box;
    if (!c || !box || Math.abs(box[3] - c[3]) > 2 || Math.abs(box[1] - c[1]) > 2 || Math.abs(box[1] + box[3] - c[1] - c[3]) > 2) return null;
    const own = cont.box != null ? cid(cont.box, "size", "h") : cid(`frame:${cont.frame}`, "section-height", "");
    const h = byId.get(own);
    return h && h.ok === false && h.diff != null && Math.abs(h.diff - me.diff) <= 2 ? own : null;
  };
}

// Rule 5, size w of a box: a failed text width inside it with the same change (within 4 px). Never a padding.
function boxSizeWidthRule(ctx, s) {
  const texts = insideOf(ctx, s).filter((x) => ctx.src[x].kind === "text");
  return (byId) => {
    const me = byId.get(cid(s, "size", "w"));
    if (!me || me.ok !== false || me.diff == null) return null;
    for (const x of texts) {
      const id = cid(x, "text-width");
      const other = byId.get(id);
      if (!other || other.ok !== false || other.diff == null) continue;
      // The words or the text box changed by the same amount as the button (point O).
      if (Math.abs(me.diff - other.diff) <= 4 || Math.abs(me.diff - growthOf(ctx, x, "w")) <= 4) return id;
    }
    return null;
  };
}

// ---------------------------------------------------------------- rule 1: the same shift

const TEXT_LENGTH = { w: ["text-width", "wrap"], h: ["wrap", "line-height", "font-size", "font"] };
const LENGTH_INDEX = { w: 2, h: 3 };
const WITH_MEASURES = new Set(["gap", "order", "padding", "overlap", "overflow"]);

// One place to look for the change: the item at `idx` on `axis`. The part is (byId, d) => check id or null.
// A change of at least 2 px that equals d within 1 px (half of the change when `half`).
// The check: a text's first failed length check; otherwise the item's size check on that axis.
function shiftPart(ctx, idx, axis, half) {
  return (byId, d, signed) => {
    if (idx == null || !ctx.pairOf.has(idx)) return null;
    if (axis === "h" && explainedByPush(ctx, idx, signed)) {
      const wrap = cid(idx, "wrap");
      if (failed(byId, wrap)) return wrap;
    }
    const k = LENGTH_INDEX[axis];
    const change = ctx.bOf(idx).box[k] - ctx.src[idx].box[k];
    if (Math.abs(change) < 2) return null;
    const same = Math.abs(d - Math.abs(change)) <= 1 || (half && Math.abs(d - Math.abs(change) / 2) <= 1);
    if (!same) return null;
    if (ctx.src[idx].kind === "text") return TEXT_LENGTH[axis].map((m) => cid(idx, m)).find((id) => failed(byId, id)) ?? null;
    const id = cid(idx, "size", axis);
    return failed(byId, id) ? id : null;
  };
}

// The container's own length, when it is a box (a frame has none).
function containerParts(ctx, cont, axis) {
  return cont && cont.box != null ? [shiftPart(ctx, cont.box, axis, false)] : [];
}

// The other items of one group: siblings in a container, or the children of a box.
function groupParts(ctx, key, skip, axis) {
  return (ctx.groups.get(key) || []).filter((i) => !skip.includes(i)).map((i) => shiftPart(ctx, i, axis, false));
}

// The first part that explains the difference of the check `myId`.
function shiftRule(myId, parts) {
  return (byId) => {
    const me = byId.get(myId);
    if (!me || me.ok !== false || me.diff == null) return null;
    const d = Math.abs(me.diff);
    for (const part of parts) {
      const id = part(byId, d, me.diff);
      if (id) return id;
    }
    return null;
  };
}

// A gap: the failed order of the same pair first; then the shift (item, neighbour, container for a
// horizontal gap, other items of the container); then the font.
function followGap(ctx, s, nb, side) {
  const axis = side === "above" ? "h" : "w";
  const myId = cid(s, "gap", side);
  const cont = ctx.cont.get(s) ?? null;
  const parts = [shiftPart(ctx, s, axis, true), shiftPart(ctx, nb, axis, true)];
  if (axis === "w") parts.push(...containerParts(ctx, cont, axis));
  parts.push(...groupParts(ctx, containerKey(cont), [s, nb], axis));
  const shift = shiftRule(myId, parts);
  const font = fontRule(ctx, myId, [s, nb]);
  const orderId = cid(s, "order", side);
  const wrap = side === "above" ? wrapAny(ctx, [s, nb]) : () => null;
  return (byId) => (failed(byId, orderId) ? orderId : null) ?? shift(byId) ?? font(byId) ?? wrap(byId);
}

// A text's padding. Left: outside decides, so the container counts. Top: the container is left out (a box's
// height follows the checks inside it, so a container here would make a circle).
function followPadding(ctx, s, side, cont) {
  const vertical = side === "top" || side === "bottom";
  const axis = vertical ? "h" : "w";
  const myId = cid(s, "padding", side);
  const parts = [shiftPart(ctx, s, axis, true)];
  if (!vertical) parts.push(...containerParts(ctx, cont, axis));
  parts.push(...groupParts(ctx, containerKey(cont), [s], axis));
  const shift = shiftRule(myId, parts);
  const font = fontRule(ctx, myId, [s]);
  const wrap = side === "top" ? wrapFirstOf(ctx, s) : () => null;
  return (byId) => wrap(byId) ?? shift(byId) ?? font(byId);
}

// A box's padding to its lowest (bottom) or rightmost (right) child: the child, the box itself, the other children.
function followBoxPadding(ctx, s, side, child) {
  const axis = side === "bottom" ? "h" : "w";
  const myId = cid(s, "padding", side);
  const parts = [shiftPart(ctx, child, axis, true), shiftPart(ctx, s, axis, false), ...groupParts(ctx, `b${s}`, [child], axis)];
  const shift = shiftRule(myId, parts);
  const font = fontRule(ctx, myId, [child]);
  return (byId) => shift(byId) ?? font(byId);
}

// Overflow: the item, its container, the other items of the container; either axis.
function followOverflow(ctx, s, cont) {
  const myId = cid(s, "overflow", "");
  const key = containerKey(cont);
  const rules = ["w", "h"].map((axis) => shiftRule(myId, [
    shiftPart(ctx, s, axis, true),
    ...containerParts(ctx, cont, axis),
    ...groupParts(ctx, key, [s], axis),
  ]));
  const wrap = wrapFirstOf(ctx, s);
  return (byId) => wrap(byId) ?? rules[0](byId) ?? rules[1](byId);
}

// Rule 6, section-height and the section's bottom padding: the failed vertical check inside it with the largest difference.
function sectionRule(ctx, sectionId, ownId) {
  const texts = (ctx.sectionItems.get(sectionId) || []).filter((x) => ctx.src[x].kind === "text");
  const height = ctx.frameById.get(sectionId)?.box[3];
  return (byId) => {
    const tall = height != null && [...byId.values()].some((c) => c.section === sectionId && c.s != null && c.ok === false
      && c.measure === "size" && c.part === "h" && tallAs(ctx, c.s, height));
    return pushRule(ctx, texts, ownId, tall)(byId) ?? largestVertical(ctx, byId, sectionId, height);
  };
}

// The failed vertical check with the largest difference inside the section, of an item that is not as tall as the
// section (point 6).
function largestVertical(ctx, byId, sectionId, height) {
  let best = null;
  let bestSize = -1;
  for (const c of byId.values()) {
    if (c.section !== sectionId || c.s == null || c.ok !== false || !isVertical(c)) continue;
    if (height != null && tallAs(ctx, c.s, height)) continue;
    const size = c.diff == null ? 0 : Math.abs(c.diff);
    if (size > bestSize) {
      best = c.id;
      bestSize = size;
    }
  }
  return best;
}

// The line push of a text: the extra lines it has in the build, times the line height of the source (px).
// Zero when the number of lines is the same, or when the text has no partner or no line height.
function linePush(ctx, t) {
  const build = ctx.bOf(t);
  const lineHeight = ctx.src[t].style?.lineHeight;
  if (!build || isJoined(ctx, t) || !(lineHeight > 0)) return 0;
  return (linesOf(build).length - linesOf(ctx.src[t]).length) * lineHeight;
}

// True when a text's line push explains a signed difference: the same sign, within 4 px.
function explainedByPush(ctx, t, signed) {
  const push = linePush(ctx, t);
  return push !== 0 && signed != null && Math.sign(signed) === Math.sign(push) && Math.abs(signed - push) <= 4;
}

// The texts whose number of lines changed explain a vertical difference. When the push of one of them, or the sum of
// all of them, equals the signed difference of the check (within 4 px), the cause is the wrap check of the text with the
// largest push. Null otherwise, or when that wrap did not fail.
// `lenient`: a tall item explains none of the height (point 6), so a text whose lines push the same way counts too.
function pushRule(ctx, texts, ownId, lenient = false) {
  return (byId) => {
    const me = byId.get(ownId);
    if (!me || me.ok !== false || me.diff == null) return null;
    const pushes = texts.map((t) => [t, linePush(ctx, t)]).filter(([, push]) => push !== 0);
    if (!pushes.length) return null;
    const sum = pushes.reduce((total, [, push]) => total + push, 0);
    const sameWay = lenient && pushes.some(([, push]) => Math.sign(push) === Math.sign(me.diff));
    const explains = sameWay || pushes.some(([t]) => explainedByPush(ctx, t, me.diff)) || Math.abs(sum - me.diff) <= 4;
    if (!explains) return null;
    const [largest] = pushes.reduce((best, x) => (Math.abs(x[1]) > Math.abs(best[1]) ? x : best));
    const wrap = cid(largest, "wrap");
    return failed(byId, wrap) ? wrap : null;
  };
}

function isVertical(c) {
  return c.measure === "wrap"
    || (c.measure === "size" && c.part === "h")
    || (c.measure === "gap" && c.part === "above")
    || (c.measure === "padding" && (c.part === "top" || c.part === "bottom"));
}

function largestFailed(byId, ids) {
  let best = null;
  let bestSize = -1;
  for (const id of ids) {
    const c = byId.get(id);
    if (!c || c.ok !== false) continue;
    const size = c.diff == null ? 0 : Math.abs(c.diff);
    if (size > bestSize) {
      best = id;
      bestSize = size;
    }
  }
  return best;
}

// ---------------------------------------------------------------- putting one check together

// Adds one check. When a needed item has no partner, the check fails and follows that item's -there check.
// ---------------------------------------------------------------- causes L to Q

// The change of an item's width ("w") or height ("h") from the source to the build.
function growthOf(ctx, idx, axis) {
  return ctx.bOf(idx).box[LENGTH_INDEX[axis]] - ctx.src[idx].box[LENGTH_INDEX[axis]];
}

// A check explained by the failed size of `box`: its change is `share` times the growth of the box minus the growth of
// `other` (the item itself, a neighbour or a child), within `tol` px.
function growthRule(ctx, myId, box, other, axis, share, tol) {
  return (byId) => {
    const me = byId.get(myId);
    if (!me || me.ok !== false || me.diff == null || !ctx.pairOf.has(box)) return null;
    const sizeId = cid(box, "size", axis);
    if (!failed(byId, sizeId)) return null;
    const otherGrowth = other != null && ctx.pairOf.has(other) ? growthOf(ctx, other, axis) : 0;
    const change = share * (growthOf(ctx, box, axis) - otherGrowth);
    return Math.abs(me.diff - change) <= tol ? sizeId : null;
  };
}

// The first line starts further: a padding or gap that grew by the amount the text box got narrower (4 px).
function narrowRule(ctx, s, myId) {
  return (byId) => {
    const me = byId.get(myId);
    if (!me || me.ok !== false || me.diff == null || !ctx.pairOf.has(s)) return null;
    return Math.abs(growthOf(ctx, s, "w") + me.diff) <= 4 ? myId : null;
  };
}

// A text's overflow follows its own failed width when its box grew by at least the overflow (2 px less is fine).
function textOverflowRule(ctx, s) {
  return (byId) => {
    const me = byId.get(cid(s, "overflow", ""));
    const width = cid(s, "text-width");
    if (!me || me.ok !== false || me.diff == null || !failed(byId, width) || !ctx.pairOf.has(s)) return null;
    return growthOf(ctx, s, "w") >= me.diff - 2 ? width : null;
  };
}

// The overflow of an item and of the box that holds it: the causes of its clipping.
function overflowIds(ctx, s) {
  const cont = ctx.cont.get(s) ?? null;
  return [cid(s, "overflow", ""), ...(cont?.box != null ? [cid(cont.box, "overflow", "")] : [])];
}

// A picture and a background with the same box on the source (2 px on four sides), else -1.
function twinOf(ctx, s) {
  if (!ctx.twinCache) ctx.twinCache = new Map();
  if (!ctx.twinCache.has(s)) ctx.twinCache.set(s, findTwin(ctx, s));
  return ctx.twinCache.get(s);
}

function findTwin(ctx, s) {
  const item = ctx.src[s];
  if (item.kind !== "graphic") return null;
  const t = ctx.src.findIndex((o, i) => i !== s && o.kind === "box" && ctx.pairOf.has(i)
    && o.box.every((v, k) => Math.abs(v - item.box[k]) <= 2));
  return t >= 0 ? t : null;
}

// The same check of the twin changed by the same amount (1 px): the cause of a picture's check.
function twinRule(ctx, s, measure, part) {
  return (byId) => {
    const t = twinOf(ctx, s);
    const me = byId.get(cid(s, measure, part));
    const other = t == null ? null : byId.get(cid(t, measure, part));
    if (!failed(byId, cid(s, measure, part)) || !other || other.ok !== false || me.diff == null || other.diff == null) return null;
    return Math.abs(me.diff - other.diff) <= 1 ? cid(t, measure, part) : null;
  };
}

// A text that the build sets on fewer lines, in a box at least 20 % wider than on the source (point Y).
function fewerWider(ctx, s) {
  if (s == null || !ctx.pairOf.has(s) || ctx.src[s].kind !== "text") return false;
  const build = ctx.bOf(s);
  return linesOf(build).length < linesOf(ctx.src[s]).length && build.box[2] >= 1.2 * ctx.src[s].box[2];
}

// Two texts that overlap are a problem of their own: a wrap explains the overlap only when no font check of that
// text failed (a font that Framer cannot load stays a problem) (point X).
const FONT_CAUSES = ["font", "font-size", "font-weight", "text-width", "letter-spacing", "line-height"];

function overlapWrapRule(ctx, s, other) {
  return (byId) => {
    for (const t of [s, other]) {
      if (t == null || ctx.src[t]?.kind !== "text" || !failed(byId, cid(t, "wrap"))) continue;
      if (FONT_CAUSES.some((m) => failed(byId, cid(t, m)))) continue;
      return cid(t, "wrap");
    }
    return null;
  };
}

// The wrap of the texts that a check is about: the text itself and the text it is with (point Y).
const WRAP_FOLLOWERS = new Set(["clipping", "overlap", "text-width", "overflow", "gap", "size"]);

function wrapCauseRule(ctx, s, other) {
  return (byId) => {
    for (const t of [s, other]) {
      if (t != null && fewerWider(ctx, t) && failed(byId, cid(t, "wrap"))) return cid(t, "wrap");
    }
    return null;
  };
}

const TWIN_MEASURES = new Set(["size", "padding"]);

// The rules that name a cause for one check (L to Q). They are tried before the old causes.
function extraRules(ctx, o) {
  const s = o.s;
  if (s == null || !ctx.pairOf.has(s)) return [];
  const id = cid(o.prefix ?? String(s), o.measure, o.part ?? "");
  const cont = ctx.cont.get(s) ?? null;
  const rules = [];
  if (WRAP_FOLLOWERS.has(o.measure)) rules.push(wrapCauseRule(ctx, s, o.with));
  if (o.measure === "overlap" && o.textPair) rules.push(overlapWrapRule(ctx, s, o.with));
  if (o.measure === "padding" && o.part === "left" && cont?.box != null) rules.push(growthRule(ctx, id, cont.box, s, "w", 0.5, 2));
  if (o.measure === "padding" && o.part === "right" && o.with != null) rules.push(growthRule(ctx, id, s, o.with, "w", 1, 1));
  // The right side of a box follows its width like the left side does (point V): the left padding failed and follows
  // the width, and the right padding failed by the same amount (within 2 px).
  if (o.measure === "padding" && o.part === "right") rules.unshift(rightFollowsWidthRule(ctx, s));
  if (o.measure === "gap" && o.part === "left" && cont?.box != null) rules.push(growthRule(ctx, id, cont.box, o.with, "w", 1, 1));
  if (o.measure === "size" && o.part === "h") rules.unshift(tallContainerRule(ctx, s, cont));
  if (o.measure === "overflow" && ctx.src[s].kind === "text") rules.push(textOverflowRule(ctx, s));
  // The corner of a blurred thing follows its blur when the blur is wrong (point W).
  if (o.measure === "radius" && ctx.src[s].blur) rules.unshift((byId) => (failed(byId, cid(s, "shadow", "blur")) ? cid(s, "shadow", "blur") : null));
  if (o.measure === "overlap" || o.measure === "close-up") {
    for (const x of [s, o.with]) {
      if (x == null || !drawnBottomEdge(ctx, x)) continue;
      rules.unshift((byId) => (failed(byId, cid(x, "padding", "bottom")) ? cid(x, "padding", "bottom") : null));
    }
  }
  if (o.measure === "clipping" && pageSide(ctx, ctx.bOf(s))) rules.push(holderCause(ctx, s, pageSide(ctx, ctx.bOf(s))));
  // point 6: an overflow as large as its container (within 3 px) is too short: it follows the container's height; a
  // clipping of the same item follows the overflow; a picture whose drawing is 10 % smaller than its box follows its
  // own clipping, since the drawings cannot be compared.
  if (o.measure === "overflow" && (cont?.box != null || cont?.frame != null)) rules.unshift(containerHeightRule(ctx, id, cont));
  if (o.measure === "clipping") rules.unshift((byId) => (failed(byId, cid(s, "overflow", "")) ? cid(s, "overflow", "") : null));
  if ((o.measure === "size") && ctx.src[s].kind === "graphic" && drawnSmaller(ctx, s)) {
    rules.unshift((byId) => (failed(byId, cid(s, "clipping", "")) ? cid(s, "clipping", "") : null));
  }
  // A thing in a box that sticks out of the page overlaps others because of that box (point T and point 2).
  if (o.measure === "overlap") rules.push(holderCause(ctx, s, null));
  if (o.measure === "clipping") rules.push(...overflowIds(ctx, s).map((x) => (byId) => (failed(byId, x) ? x : null)));
  if (o.measure === "close-up" && ctx.src[s].kind === "text") {
    rules.push((byId) => (failed(byId, cid(s, "clipping")) ? cid(s, "clipping") : null));
    rules.push(narrowRule(ctx, s, cid(s, "padding", "left")), narrowRule(ctx, s, cid(s, "gap", "left")));
  }
  if (TWIN_MEASURES.has(o.measure) && twinOf(ctx, s) != null) rules.push(twinRule(ctx, s, o.measure, o.part ?? ""));
  // A darker item explains its colours and its close-up first (point S).
  if (BRIGHT_FOLLOWERS.has(o.measure) && brightDiffers(ctx, s)) rules.unshift((byId) => (failed(byId, cid(s, "opacity")) ? cid(s, "opacity") : null));
  return rules;
}

function put(ctx, o) {
  const prefix = o.prefix ?? String(o.s);
  const id = cid(prefix, o.measure, o.part ?? "");
  const missing = (o.deps || []).filter((d) => !ctx.pairOf.has(d));
  let causes = (o.causes || []).slice();
  let dyn = o.dyn || null;
  let result;
  if (measureOf(o.measure).group === "edit" && !ctx.isFramer) {
    result = { ok: null, actual: null, note: "the build is not a Framer page" };
  } else if (missing.length) {
    result = { ok: false, actual: "missing", note: "not on the page" };
    causes = missing.map((d) => thereId(ctx, d));
    dyn = null;
  } else {
    result = o.fn ? o.fn() : { ok: null, actual: null };
  }
  // A close-up that a cover explains follows the failed check of the cover's source partner (point T).
  if (result.cover && result.ok === false) {
    causes = [];
    const partner = ctx.sOfB.get(result.cover.by) ?? null;
    dyn = partner != null ? coverCause(ctx, partner) : null;
  }
  // Two texts that overlap follow a wrap or nothing, never the font (point X): their causes are the rule only.
  if (result.textPair) causes = [];
  const rules = result.ok === false && !missing.length ? extraRules(ctx, { ...o, with: result.with ?? o.with, textPair: result.textPair }) : [];
  if (rules.length) {
    const own = dyn ?? ((byId) => causes.find((x) => failed(byId, x) && x !== id && canCause(byId.get(x), o)));
    dyn = (byId) => rules.map((rule) => rule(byId)).find(Boolean) ?? own(byId);
  }
  const entry = {
    ...meta(ctx, o),
    id,
    measure: o.measure,
    part: o.part ?? "",
    expected: o.expected ?? null,
    actual: result.actual ?? null,
    diff: result.diff ?? null,
    ok: result.ok ?? null,
    note: result.note ?? null,
    follows: null,
    _causes: causes,
    _dyn: dyn,
    _because: result.ok === false ? o.because ?? null : null,
    _target: null,
    _replaced: o.s != null && ctx.pairObj.get(o.s)?.how === "replaced",
  };
  if (WITH_MEASURES.has(o.measure)) entry.with = result.with !== undefined ? result.with : (o.with ?? null);
  if (result.unseen) entry.unseen = result.unseen;
  if (result.cover) entry.cover = result.cover;
  if (result.around) entry.around = true;
  if (result.textPair) entry.textPair = true;
  if (result.links) entry.links = result.links;
  if (result.drawnEdge) entry.drawnEdge = true;
  if (fewerWider(ctx, o.s)) entry.fewer = true;
  ctx.list.push(entry);
}

function meta(ctx, o) {
  if (o.s != null) {
    const item = ctx.src[o.s];
    const component = (item.components || []).at(-1) ?? null;
    return {
      s: o.s, b: ctx.pairOf.get(o.s) ?? null, section: item.section ?? null, component,
      family: component ? ctx.frameById.get(component)?.family ?? null : null, slot: item.slot ?? null,
    };
  }
  if (o.frame != null) {
    const frame = ctx.frameById.get(o.frame);
    return {
      s: null, b: null,
      section: frame?.type === "section" ? frame.id : frame?.section ?? null,
      component: frame?.type === "component" ? frame.id : null,
      family: frame?.family ?? null, slot: null,
    };
  }
  return { s: null, b: null, section: null, component: null, family: null, slot: null };
}

// Turns the causes into `follows`: the first failed cause, then the root of its own chain.
function resolve(list) {
  const byId = new Map();
  for (const c of list) {
    if (byId.has(c.id)) throw new Error(`Duplicate check id ${c.id}`);
    byId.set(c.id, c);
  }
  const forced = dedupeGaps(list);
  for (const c of list) {
    if (c.ok !== false) continue;
    const usable = (id) => failed(byId, id) && id !== c.id && canCause(byId.get(id), c);
    let target = forced.get(c.id) ?? (c._dyn ? c._dyn(byId) : (c._causes.find(usable) ?? null));
    if (target && !usable(target)) target = null;
    c._target = target;
  }
  // `because` is no follows: a missing thing keeps its own problem line in the score (point T).
  for (const c of list) c.because = c._because ? c._because(byId) ?? null : null;
  orderFollows(list, byId);
  sameMovementRoots(list, byId);
  for (const c of list) {
    if (c._target && !halfExplained(byId, c, byId.get(c._target))) c._target = null;
    if (c._target && c.measure === "clipping" && isFontOfSameText(byId, c)) c._target = null;
  }
  for (const c of list) c.follows = c._target ? rootOf(byId, c._target, c.id) : null;
  return list.map(({ _causes, _dyn, _target, _replaced, _because, ...rest }) => rest);
}

// One movement is one cause. A failed order of two items explains the failed gap, padding, overlap, overflow and
// clipping that has one of the two as its item or its neighbour (only where nothing else explained the check).
function orderFollows(list, byId) {
  const orders = list.filter((c) => c.measure === "order" && c.ok === false && c.s != null && c.with != null);
  if (!orders.length) return;
  for (const c of list) {
    if (c.ok !== false || c._target || c.s == null || !ORDER_FOLLOWERS.has(c.measure)) continue;
    // Two texts that overlap do not follow an order that a font moved (point X).
    if (c.textPair) continue;
    const order = orders.find((o) => [o.s, o.with].some((x) => x === c.s || (x != null && x === c.with)));
    if (order) c._target = order.id;
  }
}

const ORDER_FOLLOWERS = new Set(["gap", "padding", "overlap", "overflow", "clipping"]);
const FONT_MEASURES = new Set(["font", "font-size", "font-weight", "letter-spacing", "line-height"]);

// Failed gap and padding checks on the same axis that share an item and have the same size of difference (at least
// 2 px, within 1 px) are one cause. The root: gap, then padding top or left, then padding bottom or right; then the
// smallest index. An overflow of one of these items follows the root when its difference is not larger than the root's.
function sameMovementRoots(list, byId) {
  const cands = list.filter((c) => c.ok === false && !c._target && (c.measure === "gap" || c.measure === "padding") && c.diff != null && c.s != null);
  const axisOf = (c) => (c.measure === "gap" ? c.part === "above" ? "v" : "h" : ["top", "bottom"].includes(c.part) ? "v" : "h");
  const rank = (c) => (c.measure === "gap" ? 0 : ["top", "left"].includes(c.part) ? 1 : 2);
  const parent = new Map(cands.map((c) => [c.id, c.id]));
  const find = (x) => (parent.get(x) === x ? x : (parent.set(x, find(parent.get(x))), parent.get(x)));
  const itemsOf = (c) => [c.s, c.with].filter((x) => x != null);
  for (let i = 0; i < cands.length; i++) {
    for (let j = i + 1; j < cands.length; j++) {
      const a = cands[i], b = cands[j];
      if (axisOf(a) !== axisOf(b)) continue;
      if (Math.abs(Math.abs(a.diff)) < 2 || Math.abs(Math.abs(b.diff) - Math.abs(a.diff)) > 1) continue;
      if (!itemsOf(a).some((x) => itemsOf(b).includes(x))) continue;
      parent.set(find(a.id), find(b.id));
    }
  }
  const groups = new Map();
  for (const c of cands) {
    const root = find(c.id);
    if (!groups.has(root)) groups.set(root, []);
    groups.get(root).push(c);
  }
  for (const members of groups.values()) {
    if (members.length < 2) continue;
    members.sort((x, y) => rank(x) - rank(y) || x.s - y.s);
    const head = members[0];
    const items = new Set(members.flatMap(itemsOf));
    for (const c of members.slice(1)) c._target = head.id;
    for (const c of list) {
      if (c.ok !== false || c._target || c.measure !== "overflow" || c.diff == null || c.s == null || !items.has(c.s)) continue;
      if (c.diff <= Math.abs(head.diff) + 1) c._target = head.id;
    }
  }
}

// A check with an amount follows another check with an amount only when that amount explains at least half of it.
function halfExplained(byId, c, target) {
  if (!target || c.diff == null || target.diff == null || FONT_MEASURES.has(target.measure)) return true;
  // A picture's size that follows its own clipping (point 6): the clipping is a share, not a size.
  if (c.measure === "size" && target.measure === "clipping" && target.s === c.s) return true;
  return Math.abs(target.diff) >= Math.abs(c.diff) / 2;
}

// A clipping never follows a font check of the same text.
function isFontOfSameText(byId, c) {
  const root = rootOf(byId, c._target, c.id);
  const check = root ? byId.get(root) : null;
  return Boolean(check) && check.s === c.s && FONT_MEASURES.has(check.measure);
}

// A text that is replaced is the cause of nothing except its own words.
function canCause(target, requester) {
  if (!target._replaced) return true;
  return requester.s === target.s && requester.measure === "words" && target.measure === "text-there";
}

function rootOf(byId, start, self) {
  const seen = new Set();
  let current = start;
  while (byId.get(current)?._target) {
    if (seen.has(current)) return null;
    seen.add(current);
    current = byId.get(current)._target;
  }
  return current === self ? null : current;
}

// ---------------------------------------------------------------- values

// Numbers within a limit; diff is actual - expected.
function numberResult(sourceValue, buildValue, limit, format) {
  if (sourceValue == null || buildValue == null) {
    return { ok: null, actual: buildValue == null ? null : format(buildValue), diff: null, note: "not set on one side" };
  }
  const d = buildValue - sourceValue;
  return { ok: Math.abs(d) <= limit, actual: format(buildValue), diff: round4(d) };
}

// The text may differ by 1 px or 0.5 %, whichever is larger.
function widthLimit(sourceWidth) {
  const { px: absolute, percent } = measureOf("text-width").tolerance;
  return Math.max(absolute, (percent / 100) * Math.abs(sourceWidth ?? 0));
}

function colourClose(a, b, tol) {
  if (!a || !b) return false;
  return [0, 1, 2].every((i) => Math.abs(a[i] - b[i]) <= tol.channel) && Math.abs((a[3] ?? 1) - (b[3] ?? 1)) <= tol.alpha;
}

function colourSame(a, b, channel) {
  if (a == null && b == null) return true;
  if (Array.isArray(a) && Array.isArray(b)) return colourClose(a, b, { channel: channel || 2, alpha: measureOf("fill").tolerance.alpha });
  return String(a) === String(b);
}

function colourResult(sourceColour, buildColour, tol, sourceOpacity = 1, buildOpacity = 1) {
  if (!sourceColour || !buildColour) return { ok: null, actual: colourText(buildColour), note: "not set on one side" };
  return { ok: sameColourLook(sourceColour, sourceOpacity, buildColour, buildOpacity, tol), actual: colourText(buildColour) };
}

function colourText(colour) {
  if (!colour) return "none";
  const alpha = colour[3] ?? 1;
  const text = "#" + colour.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
  return alpha < 1 ? `${text} at ${Math.round(alpha * 100)}%` : text;
}

function colourTextAny(colour) {
  return Array.isArray(colour) ? colourText(colour) : String(colour ?? "none");
}

// The words differ: the line breaks cannot be compared, only the number of lines.
function wordsDiffer(item, build) {
  return norm(item.text ?? "") !== norm(build.text ?? "");
}

function linesResult(item, build, countOnly = false) {
  const expected = linesOf(item);
  const actual = linesOf(build);
  const same = expected.length === actual.length && (countOnly || expected.every((x, i) => x === actual[i]));
  return { ok: same, actual: linesText(build) };
}

function linesOf(item) {
  return (item.lines ?? [item.text]).map(norm);
}

function linesText(item) {
  const lines = linesOf(item);
  return `${lines.length} ${lines.length === 1 ? "line" : "lines"}: ${short(lines.join(" / "), 120)}`;
}

function headingText(level) {
  return level ? `h${level}` : "no heading";
}

function describe(item) {
  if (item.kind === "text") return `"${short(item.text, 60)}"`;
  if (item.kind === "field") return `field "${labelOf(item)}"`;
  if (item.kind === "graphic") return item.name || item.sub || "picture";
  return item.line ? "line" : "box";
}

function labelOf(item) {
  return norm(item.label ?? "");
}

function isJoined(ctx, s) {
  return ctx.pairObj.get(s)?.how === "joined";
}

function splitEither(ctx, list) {
  return list.some((s) => isJoined(ctx, s));
}

function thereId(ctx, s) {
  return cid(s, `${ctx.src[s].kind}-there`);
}

function cid(prefix, measure, part = "") {
  return `${prefix}|${measure}|${part}`;
}

function failed(byId, id) {
  return byId.get(id)?.ok === false;
}

function norm(text) {
  return String(text ?? "").replace(/\s+/g, " ").trim();
}

function fam(text) {
  return String(text ?? "").toLowerCase().replace(/[\s"'\-_]/g, "");
}

// ---------------------------------------------------------------- fonts: known by their letters

// The same font file gives equal letters under every name. The next weight of a family differs by about 2 px and 10 % ink.
const LETTER_PX = 0.5;
const INK_SHARE = 0.02;

const lettersOf = (page, style) => (page?.letters ?? []).find((r) => r.family === style.family && r.weight === style.weightSeen && r.italic === (style.italic === true)) ?? null;

// True or false when both are known, else null.
function sameLetters(a, b) {
  if (!a || !b) return null;
  return a.widths.every((w, i) => Math.abs(w - b.widths[i]) <= LETTER_PX) && Math.abs(a.ink - b.ink) <= INK_SHARE * Math.max(a.ink, b.ink);
}

// Two families are the same one when their names are the same, or when a weight of one has the letters of a weight of the other.
export function sameFamily(pageA, familyA, pageB, familyB) {
  if (fam(familyA) === fam(familyB)) return true;
  const rows = (page, family) => (page?.letters ?? []).filter((r) => fam(r.family) === fam(family));
  const b = rows(pageB, familyB);
  return rows(pageA, familyA).some((x) => b.some((y) => sameLetters(x, y)));
}

// The font check of a text or a field: the family is the same one, and its file loaded. `st` is the source style, `b` the build style.
function fontResult(ctx, st, b) {
  if (!st || !b) return { ok: null, actual: b?.family ?? "none", note: "no text style on one side" };
  const loaded = b.loaded !== false;
  const sameName = fam(st.family) === fam(b.family);
  const sameOne = sameName || sameFamily(ctx.srcPage, st.family, ctx.bldPage, b.family);
  return {
    ok: sameOne && loaded,
    actual: b.family + (loaded ? "" : " (file not loaded)"),
    ...(!sameName && sameOne ? { note: "another name, the same letters" } : {}),
  };
}

// The weight check of a text. Without letters on both sides it is the number, as it always was.
function weightResult(ctx, st, b) {
  const result = numberResult(st?.weightSeen, b?.weightSeen, 0, String);
  const fake = st?.fakeBold === true && b && b.fakeBold !== true;
  const plain = fake ? { ...result, note: "the source font has no bold file, the browser makes it bold" } : result;
  if (!st || !b) return plain;
  const letters = sameLetters(lettersOf(ctx.srcPage, st), lettersOf(ctx.bldPage, b));
  if (letters === null) return plain;
  const numbersDiffer = String(st.weightSeen) !== String(b.weightSeen);
  if (letters === true) {
    return { ...plain, ok: true, ...(numbersDiffer ? { note: "another number, the same letters" } : {}) };
  }
  // Other letters. A number of one font file says nothing about another file: the same family with another name, or the
  // browser making only one of the two bold, is a mistake even when the numbers are the same.
  const namesDiffer = fam(st.family) !== fam(b.family);
  const oneBold = (st.fakeBold === true) !== (b.fakeBold === true);
  if ((namesDiffer || oneBold) && sameFamily(ctx.srcPage, st.family, ctx.bldPage, b.family)) {
    const why = oneBold
      ? (b.fakeBold === true ? "the browser makes this bold, the source has a font file for it" : "the source font has no bold file, the browser makes it bold")
      : "the same number, but other letters";
    return { ...plain, ok: false, note: numbersDiffer ? plain.note : why };
  }
  return plain;
}

function short(text, n = 60) {
  const value = String(text ?? "");
  return value.length > n ? `${value.slice(0, n - 1)}…` : value;
}

function px(value) {
  return value == null ? "none" : `${round2(value)}px`;
}

function pct(value) {
  return value == null ? "none" : `${Math.round(value * 100)}%`;
}

function round2(value) {
  return Math.round(value * 100) / 100;
}

function round4(value) {
  return Math.round(value * 10000) / 10000;
}

function moved(box, offset) {
  return [box[0] + offset[0], box[1] + offset[1], box[2], box[3]];
}

function centre(box) {
  return [box[0] + box[2] / 2, box[1] + box[3] / 2];
}

function bottom(box) {
  return box[1] + box[3];
}

function right(box) {
  return box[0] + box[2];
}

function areaOf(box) {
  return box[2] * box[3];
}
