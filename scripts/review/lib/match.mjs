// Pairs the source items with the build items, in the ten steps of scripts/review/CONTRACT.md
// ("Match result") and the brief. Pure functions on JSON: no browser, no files.
//
//   import { match } from "./lib/match.mjs";
//   const result = match(source, build, scope);   // scope: null or a list of frame ids
//
// Matching never uses layer names or node ids of the build. Every tie is resolved by the lower
// source index, then the lower build index. Every step recomputes the offsets from the pairs
// made so far (refreshOffsets), so a step always sees the latest place of the frames.

const VISIBLE = 0.02;
const LEAF_KINDS = new Set(["text", "graphic", "field"]);

// The whole page is matched first. A scope only filters the result, and the whole-page result is kept
// as `whole` so that the checks are built from the whole page. When under half of the scope's texts pair
// that way (a preview with one component), the scope is matched alone, at the offset found by votes.
export function match(source, build, scope) {
  // The whole page is matched first. When under half of its visible texts pair that way, it is matched again with
  // offsets anchored by votes on the whole page, if that pairs more texts. The result does not depend on the scope.
  let whole = matchCore(source, build, null, null);
  const allTexts = scopeTexts(source, scopeFilter(source, null));
  if (allTexts.length && pairedCount(whole, allTexts) * 2 < allTexts.length) {
    const anchor = findAnchor(source, build, null);
    if (anchor) {
      const anchored = matchCore(source, build, null, anchor);
      if (pairedVisible(anchored, source, null) > pairedVisible(whole, source, null)) whole = anchored;
    }
  }
  if (!scope) return whole;
  const sf = scopeFilter(source, scope);
  const texts = scopeTexts(source, sf);
  const first = filterResult(whole, source, build, scope);
  if (texts.length && pairedCount(whole, texts) * 2 >= texts.length) return first;
  const anchor = findAnchor(source, build, scope);
  if (!anchor) return first;
  const local = matchCore(source, build, scope, anchor);
  // The checks are always built from the whole-page pairs (`whole`); the scope only chooses what is reported.
  return pairedVisible(local, source, sf) > pairedVisible(whole, source, sf) ? { ...local, whole } : first;
}

function matchCore(source, build, scope, anchor) {
  const st = prepare(source, build, scope);
  st.noLimit = new Set();
  st.anchorFrames = anchor ? new Map(st.frameList.filter((f) => frameInScope(st, f)).map((f) => [f.id, anchor])) : null;
  stepUniqueWords(st);
  stepRepeatedWords(st);
  stepMovedWords(st);
  stepJoined(st);
  stepChangedOrReplaced(st);
  stepHiddenText(st);
  stepGraphics(st);
  stepFields(st);
  stepRows(st);
  stepBoxes(st);
  stepOutside(st);
  stepLeftover(st);
  const joined = joinBoxes(st);
  const frames = stepFrames(st);
  const extra = stepExtra(st, frames);
  return finish(st, frames, extra, joined);
}

// Visible texts in scope, excluding the cookie button (outside: true).
function scopeTexts(source, sf) {
  const out = [];
  source.items.forEach((item, i) => {
    if (item.kind === "text" && !item.outside && item.shown >= VISIBLE && sf.item(item)) out.push(i);
  });
  return out;
}

function pairedCount(result, list) {
  const paired = new Set(result.pairs.map((p) => p.s));
  return list.filter((s) => paired.has(s)).length;
}

// The result for a scope: the pairs, missing items, hidden texts and frames in scope; the extra items near a
// scope frame that has a pair. The whole-page result is kept as `whole`.
// The number of visible source items (texts, graphics, boxes, fields) that are paired, in the scope (all when null).
function pairedVisible(result, source, sf) {
  let n = 0;
  for (const p of result.pairs) {
    const item = source.items[p.s];
    if (!item || item.outside || item.shown < VISIBLE) continue;
    if (sf && !sf.item(item)) continue;
    n++;
  }
  return n;
}

function filterResult(whole, source, build, scope) {
  const sf = scopeFilter(source, scope);
  const frameList = Array.isArray(source.frames) ? source.frames : Object.values(source.frames || {});
  const frames = {};
  for (const frame of frameList) {
    if (sf.frame(frame) && whole.frames[frame.id]) frames[frame.id] = whole.frames[frame.id];
  }
  const hiddenText = {};
  for (const key of Object.keys(whole.hiddenText)) {
    if (sf.item(source.items[Number(key)])) hiddenText[key] = whole.hiddenText[key];
  }
  const areas = [];
  for (const frame of frameList) {
    const result = frames[frame.id];
    if (!sf.frame(frame) || !result || result.matched === 0) continue;
    areas.push(result.box ?? moveBox(frame.box, result.offset));
  }
  const extra = whole.extra.filter((b) => {
    const [cx, cy] = centre(build.items[b].box);
    return areas.some(([x, y, w, h]) => cx >= x - 4 && cx <= x + w + 4 && cy >= y - 4 && cy <= y + h + 4);
  });
  return {
    pairs: whole.pairs.filter((p) => sf.item(source.items[p.s])),
    missing: whole.missing.filter((s) => sf.item(source.items[s])),
    extra,
    joined: whole.joined,
    hiddenText,
    frames,
    whole,
  };
}

// The offset that most source items agree on: votes from the texts in scope (same words), or from the
// graphics and boxes in scope when there are no texts. Offsets within 40 px are one group. The group with the
// most distinct source items wins; ties go to the group where most graphics and boxes in scope find an item
// of the same kind and size at that offset.
function findAnchor(source, build, scope) {
  const sf = scopeFilter(source, scope);
  const bItems = build.items || [];
  const sTexts = scopeTexts(source, sf);
  const votes = [];
  const byKey = new Map();
  bItems.forEach((b, j) => {
    if (b.kind !== "text" || b.shown < VISIBLE) return;
    const key = matchKey(b.text);
    if (!byKey.has(key)) byKey.set(key, []);
    byKey.get(key).push(j);
  });
  for (const s of sTexts) {
    for (const j of byKey.get(matchKey(source.items[s].text)) ?? []) {
      votes.push({ s, dx: bItems[j].box[0] - source.items[s].box[0], dy: bItems[j].box[1] - source.items[s].box[1] });
    }
  }
  const leaves = source.items.map((item, i) => i).filter((i) => ["graphic", "box"].includes(source.items[i].kind) && source.items[i].shown >= VISIBLE && sf.item(source.items[i]));
  if (!sTexts.length) {
    for (const g of leaves) {
      for (const b of bItems) {
        if (b.kind !== source.items[g].kind || b.shown < VISIBLE || !similarSizeBox(source.items[g].box, b.box)) continue;
        votes.push({ s: g, dx: b.box[0] - source.items[g].box[0], dy: b.box[1] - source.items[g].box[1] });
      }
    }
  }
  if (!votes.length) return null;
  const groups = [];
  for (const v of votes) {
    const group = groups.find((g) => Math.hypot(g.rep.dx - v.dx, g.rep.dy - v.dy) <= 40);
    if (group) group.votes.push(v);
    else groups.push({ rep: v, votes: [v] });
  }
  let best = null;
  let bestScore = null;
  for (const group of groups) {
    const distinct = new Set(group.votes.map((v) => v.s)).size;
    const [ox, oy] = [median(group.votes.map((v) => v.dx)), median(group.votes.map((v) => v.dy))];
    const agree = leaves.filter((g) => {
      const gb = source.items[g].box;
      const target = [gb[0] + ox, gb[1] + oy, gb[2], gb[3]];
      return bItems.some((b) => b.kind === source.items[g].kind && b.shown >= VISIBLE && similarSizeBox(gb, b.box) && Math.hypot(centre(b.box)[0] - centre(target)[0], centre(b.box)[1] - centre(target)[1]) <= 40);
    }).length;
    const score = [distinct, agree];
    if (!bestScore || score[0] > bestScore[0] || (score[0] === bestScore[0] && score[1] > bestScore[1])) {
      best = [ox, oy];
      bestScore = score;
    }
  }
  return best;
}

// Same kind of box: width and height within 10 %.
function similarSizeBox(a, b) {
  return Math.abs(a[2] - b[2]) <= 0.1 * Math.max(a[2], 1) && Math.abs(a[3] - b[3]) <= 0.1 * Math.max(a[3], 1);
}

// Source items with outside: true (a cookie button) are paired with their build twin, so the twin is not
// extra. They take part in nothing else.
function stepOutside(st) {
  const byKey = new Map();
  st.bld.forEach((b, j) => {
    if (b.kind !== "text" || st.usedB.has(j)) return;
    const key = matchKey(b.text);
    if (!byKey.has(key)) byKey.set(key, []);
    byKey.get(key).push(j);
  });
  st.src.forEach((s, i) => {
    if (!s.outside || s.kind !== "text") return;
    const b = (byKey.get(matchKey(s.text)) ?? []).find((j) => !st.usedB.has(j));
    if (b !== undefined) addPair(st, i, b, "outside");
  });
}

// ---------------------------------------------------------------- set-up

// Tests for the scope list: `item(item)` says if a source item is in scope, `frame(frame)` if a
// section or component is. A family id in the list puts all its components in scope.
export function scopeFilter(source, scope) {
  const frameById = new Map((Array.isArray(source.frames) ? source.frames : Object.values(source.frames || {})).map((f) => [f.id, f]));
  const set = scope ? new Set(scope) : null;
  return {
    item(item) {
      if (!set) return true;
      if (set.has(item.section)) return true;
      return (item.components || []).some((id) => set.has(id) || set.has(frameById.get(id)?.family));
    },
    frame(frame) {
      if (!set) return true;
      return set.has(frame.id) || Boolean(frame.family && set.has(frame.family));
    },
  };
}

function prepare(source, build, scope) {
  const frameList = Array.isArray(source.frames) ? source.frames : Object.values(source.frames || {});
  const frameById = new Map(frameList.map((frame) => [frame.id, frame]));
  const scopeSet = scope ? new Set(scope) : null;
  const src = source.items;
  const bld = build.items || [];

  const { item: inScope } = scopeFilter(source, scope);
  const visible = (item) => item.shown >= VISIBLE;
  const tokens = (item) => (item.kind === "text" ? words(item.text) : []);

  const st = {
    src, bld, layers: build.layers || [], frameList, frameById, scopeSet,
    pairs: [], pairS: new Map(), usedB: new Set(), joinedB: new Set(),
    offsets: new Map(), expected: new Map(),
    sTok: src.map(tokens), bTok: bld.map(tokens),
    sTexts: [], sHidden: [], sLeaves: [], sBoxes: [], srcVisLeaves: [], allSrcTexts: [],
    bAllTexts: [], bTexts: [], bLeaves: [], bBoxes: [],
    leavesByFrame: new Map(),
  };
  src.forEach((item, i) => {
    if (item.outside) return;
    if (LEAF_KINDS.has(item.kind) && visible(item)) st.srcVisLeaves.push(i);
    if (item.kind === "text" && visible(item)) st.allSrcTexts.push(i);
    if (!inScope(item)) return;
    if (item.kind === "text") (visible(item) ? st.sTexts : st.sHidden).push(i);
    if (!visible(item)) return;
    if (LEAF_KINDS.has(item.kind)) st.sLeaves.push(i);
    if (item.kind === "box") st.sBoxes.push(i);
    for (const id of frameIds(item)) {
      if (!st.leavesByFrame.has(id)) st.leavesByFrame.set(id, []);
      if (LEAF_KINDS.has(item.kind)) st.leavesByFrame.get(id).push(i);
    }
  });
  bld.forEach((item, i) => {
    if (item.kind === "text") st.bAllTexts.push(i);
    if (!visible(item)) return;
    if (item.kind === "text") st.bTexts.push(i);
    if (LEAF_KINDS.has(item.kind)) st.bLeaves.push(i);
    if (item.kind === "box") st.bBoxes.push(i);
  });
  return st;
}

function frameIds(item) {
  return [item.section, ...(item.components || [])].filter((id) => id != null && id !== "");
}

function words(text) {
  return matchKey(text).split(/\s+/).filter(Boolean);
}

// The key used for matching: no capitals, curly quotes as straight, long dashes as "-", "…" as "...",
// special spaces as a normal space. Only the matching uses it; the words check compares exact text.
export function matchKey(text) {
  return String(text ?? "")
    .replace(/[\u2018\u2019\u201a\u201b\u2032]/g, "'")
    .replace(/[\u201c\u201d\u201e\u201f\u2033]/g, '"')
    .replace(/[\u2012\u2013\u2014\u2015\u2212]/g, "-")
    .replace(/\u2026/g, "...")
    .replace(/[\u00a0\u2000-\u200a\u202f\u205f\u3000]/g, " ")
    .toLowerCase();
}

// ---------------------------------------------------------------- pairs, offsets, expected place

function addPair(st, s, b, how, bs) {
  const pair = { s, b, how };
  if (bs) pair.bs = bs;
  st.pairs.push(pair);
  st.pairS.set(s, pair);
  for (const x of bs || [b]) st.usedB.add(x);
  if (how === "joined") st.joinedB.add(b);
}

// Removes every pair made after the first `count` pairs.
function rollback(st, count) {
  for (const pair of st.pairs.splice(count)) {
    st.pairS.delete(pair.s);
    for (const x of pair.bs || [pair.b]) st.usedB.delete(x);
  }
}

// Sets the offsets of every frame from the leaf pairs made so far.
function refreshOffsets(st) {
  st.offsets = computeOffsets(st);
  st.expected = new Map();
}

// The offset of a frame is the median of b - s (top-left corners) over its leaf pairs.
function computeOffsets(st) {
  const acc = new Map();
  for (const pair of st.pairs) {
    const s = st.src[pair.s];
    if (!LEAF_KINDS.has(s.kind) || pair.how === "outside") continue;
    const b = st.bld[pair.b];
    const dx = b.box[0] - s.box[0];
    const dy = b.box[1] - s.box[1];
    for (const id of frameIds(s)) {
      if (!acc.has(id)) acc.set(id, { x: [], y: [] });
      acc.get(id).x.push(dx);
      acc.get(id).y.push(dy);
    }
  }
  const offsets = new Map();
  st.offsetCount = new Map();
  for (const [id, values] of acc) {
    offsets.set(id, [median(values.x), median(values.y)]);
    st.offsetCount.set(id, values.x.length);
  }
  if (st.anchorFrames) {
    for (const [id, offset] of st.anchorFrames) {
      offsets.set(id, offset);
      st.offsetCount.set(id, Infinity);
    }
  }
  return offsets;
}

// Expected place: the box moved by the offset of the innermost component with a pair, else the
// next outer one, else the section, else the nearest section with a pair, else no move.
function expectedBox(st, s) {
  if (st.expected.has(s)) return st.expected.get(s);
  const item = st.src[s];
  let offset = null;
  const reliable = (id) => st.offsets.has(id) && (st.offsetCount?.get(id) ?? 0) >= 2;
  for (const id of [...(item.components || [])].reverse()) {
    if (reliable(id)) { offset = st.offsets.get(id); break; }
  }
  if (!offset && item.section != null && reliable(item.section)) offset = st.offsets.get(item.section);
  if (!offset) offset = nearestSectionOffset(st, item);
  if (!offset && st.anchorFrames) {
    // No known offset: the anchor is used and the distance limits are left out for this item.
    offset = st.anchorFrames.values().next().value ?? null;
    if (offset) st.noLimit.add(s);
  }
  const box = offset
    ? [item.box[0] + offset[0], item.box[1] + offset[1], item.box[2], item.box[3]]
    : item.box.slice();
  st.expected.set(s, box);
  return box;
}

// Largest distance an item may move from its expected place. An offset backed by two or more pairs is
// trusted; one backed by a single pair (or only the nearest section's guess) may only move 40 px, so a guess
// cannot take another item's place. Anchor offsets are trusted.
function distanceCap(st, s) {
  if (st.anchorFrames || st.noLimit.has(s)) return Infinity;
  const item = st.src[s];
  const ids = [...(item.components || []), item.section].filter((id) => id != null && st.offsets.has(id));
  const support = Math.max(0, ...ids.map((id) => st.offsetCount?.get(id) ?? 0));
  return support >= 2 ? Infinity : 40;
}

function nearestSectionOffset(st, item) {
  const [cx, cy] = centre(item.box);
  let best = null;
  let bestDistance = Infinity;
  let bestId = null;
  for (const [id, offset] of st.offsets) {
    const frame = st.frameById.get(id);
    if (!frame || frame.type !== "section") continue;
    // A section offset from a single pair is a guess: it must not place items.
    if ((st.offsetCount?.get(id) ?? 0) < 2) continue;
    const [fx, fy, fw, fh] = frame.box;
    const d = Math.hypot(cx - (fx + fw / 2), cy - (fy + fh / 2));
    if (d < bestDistance || (d === bestDistance && id < bestId)) {
      best = offset;
      bestDistance = d;
      bestId = id;
    }
  }
  return best;
}

// Takes the candidates cheapest first (ties: lower s, then lower b) and pairs each item once.
function greedy(st, candidates, how) {
  candidates.sort((x, y) => x.cost - y.cost || x.s - y.s || x.b - y.b);
  for (const c of candidates) {
    if (st.pairS.has(c.s) || st.usedB.has(c.b)) continue;
    addPair(st, c.s, c.b, how);
  }
}

// ---------------------------------------------------------------- step 1: unique words

function stepUniqueWords(st) {
  refreshOffsets(st);
  const sBy = groupByText(st, st.sTexts, st.src);
  const allSourceCount = groupByText(st, st.allSrcTexts, st.src);
  const bBy = groupByText(st, st.bTexts, st.bld);
  for (const [text, sList] of sBy) {
    const bList = bBy.get(text);
    if (sList.length !== 1 || allSourceCount.get(text).length !== 1 || !bList || bList.length !== 1) continue;
    if (st.pairS.has(sList[0]) || st.usedB.has(bList[0])) continue;
    addPair(st, sList[0], bList[0], "words");
  }
}

function groupByText(st, indices, items) {
  const map = new Map();
  for (const i of indices) {
    const text = matchKey(items[i].text);
    if (!map.has(text)) map.set(text, []);
    map.get(text).push(i);
  }
  return map;
}

// ---------------------------------------------------------------- step 2: repeated words

// Run twice: the second run starts from the step-1 pairs again, with the offsets the first run gave.
function stepRepeatedWords(st) {
  refreshOffsets(st);
  const base = st.pairs.length;
  assignRepeated(st);
  st.offsets = computeOffsets(st);
  st.expected = new Map();
  rollback(st, base);
  assignRepeated(st);
}

function assignRepeated(st) {
  const sLeft = st.sTexts.filter((s) => !st.pairS.has(s));
  const bLeft = st.bTexts.filter((b) => !st.usedB.has(b));
  const sBy = groupByText(st, sLeft, st.src);
  const bBy = groupByText(st, bLeft, st.bld);
  const candidates = [];
  for (const [text, sList] of sBy) {
    const bList = bBy.get(text);
    if (!bList) continue;
    for (const s of sList) {
      const [ex, ey] = expectedBox(st, s);
      const sectionHeight = st.frameById.get(st.src[s].section)?.box?.[3] ?? 0;
      const limit = Math.min(Math.max(400, sectionHeight / 2), distanceCap(st, s));
      for (const b of bList) {
        const cost = Math.hypot(ex - st.bld[b].box[0], ey - st.bld[b].box[1]);
        if (cost > limit && !st.noLimit.has(s)) continue;
        candidates.push({ s, b, cost });
      }
    }
  }
  greedy(st, candidates, "words");
}

// The same words left over on both sides, inside the place of the same section, are the same text that moved. It is
// not missing. The nearest one first.
function stepMovedWords(st) {
  refreshOffsets(st);
  const bBy = groupByText(st, st.bTexts.filter((b) => !st.usedB.has(b)), st.bld);
  const candidates = [];
  for (const s of st.sTexts) {
    const bList = st.pairS.has(s) ? null : bBy.get(matchKey(st.src[s].text));
    const place = bList ? sectionPlace(st, st.src[s].section) : null;
    if (!place) continue;
    const [ex, ey] = expectedBox(st, s);
    for (const b of bList) {
      if (centreInside(st.bld[b].box, place)) candidates.push({ s, b, cost: Math.hypot(ex - st.bld[b].box[0], ey - st.bld[b].box[1]) });
    }
  }
  greedy(st, candidates, "words");
}

// The box of a section moved to its place on the build, or null when nothing of the section is paired.
function sectionPlace(st, id) {
  const frame = st.frameById.get(id);
  if (!frame || frame.type !== "section" || !st.offsets.has(id)) return null;
  return moveBox(frame.box, st.offsets.get(id));
}

function centreInside(box, [x, y, w, h]) {
  const [cx, cy] = centre(box);
  return cx >= x && cx <= x + w && cy >= y && cy <= y + h;
}

// ---------------------------------------------------------------- step 3: joined

function stepJoined(st) {
  refreshOffsets(st);
  joinSourceToBuild(st);
  refreshOffsets(st);
  joinBuildToSource(st);
}

// A source text whose words sit inside a longer build text near its expected place.
function joinSourceToBuild(st) {
  for (const s of st.sTexts) {
    if (st.pairS.has(s)) continue;
    const need = st.sTok[s];
    if (!need.length) continue;
    const [ex, ey] = expectedBox(st, s);
    const text = st.src[s].text;
    let best = null;
    let bestCost = Infinity;
    for (const b of st.bTexts) {
      if (st.usedB.has(b) && !st.joinedB.has(b)) continue;
      const build = st.bld[b];
      if (build.text.length <= text.length) continue;
      if (Math.abs(build.box[1] - ey) > 80) continue;
      if (!containsRun(st.bTok[b], need)) continue;
      const cost = Math.hypot(build.box[0] - ex, build.box[1] - ey);
      if (cost < bestCost) { best = b; bestCost = cost; }
    }
    if (best !== null) addPair(st, s, best, "joined");
  }
}

// Left-over build texts that, read in reading order, together give one source text.
function joinBuildToSource(st) {
  for (const s of st.sTexts) {
    if (st.pairS.has(s)) continue;
    const need = st.sTok[s];
    if (!need.length) continue;
    const item = st.src[s];
    const [ex, ey] = expectedBox(st, s);
    const near = st.bTexts.filter((b) => {
      if (st.usedB.has(b)) return false;
      const build = st.bld[b];
      return build.box[1] >= ey - 80 && build.box[1] <= ey + item.box[3] + 80 &&
        build.box[0] >= ex - 80 && build.box[0] <= ex + item.box[2] + 80;
    });
    const reading = [...near].sort((a, b) => st.bld[a].box[1] - st.bld[b].box[1] || st.bld[a].box[0] - st.bld[b].box[0] || a - b);
    const starts = [...reading].sort((a, b) =>
      Math.hypot(st.bld[a].box[0] - ex, st.bld[a].box[1] - ey) - Math.hypot(st.bld[b].box[0] - ex, st.bld[b].box[1] - ey) || a - b);
    for (const first of starts) {
      const used = readingRun(st, reading, reading.indexOf(first), need);
      if (used) {
        addPair(st, s, used[0], "joined", used);
        break;
      }
    }
  }
}

// Walks the build texts from `start` in reading order; they must give the source words in turn.
function readingRun(st, reading, start, need) {
  const used = [];
  let pos = 0;
  for (let j = start; j < reading.length && pos < need.length; j++) {
    const tokens = st.bTok[reading[j]];
    if (!tokens.length) continue;
    if (pos + tokens.length > need.length) break;
    if (!tokens.every((token, k) => token === need[pos + k])) break;
    pos += tokens.length;
    used.push(reading[j]);
  }
  return pos === need.length && used.length ? used : null;
}

// True when `needle` occurs as a whole run of words inside `hay`.
function containsRun(hay, needle) {
  if (!needle.length || needle.length > hay.length) return false;
  for (let i = 0; i + needle.length <= hay.length; i++) {
    if (needle.every((token, k) => hay[i + k] === token)) return true;
  }
  return false;
}

// ---------------------------------------------------------------- step 4: changed or replaced

function stepChangedOrReplaced(st) {
  refreshOffsets(st);
  const sLeft = st.sTexts.filter((s) => !st.pairS.has(s));
  const bLeft = st.bTexts.filter((b) => !st.usedB.has(b));
  const changed = [];
  const replaced = [];
  for (const s of sLeft) {
    const item = st.src[s];
    const limit = Math.min(Math.max(40, item.box[3]), distanceCap(st, s));
    const [ex, ey] = expectedBox(st, s);
    for (const b of bLeft) {
      const build = st.bld[b];
      const d = Math.hypot(ex - build.box[0], ey - build.box[1]);
      if (d > limit && !st.noLimit.has(s)) continue;
      const similar = similarity(matchKey(item.text), matchKey(build.text));
      if (similar >= 0.5) changed.push({ s, b, cost: d });
      else if (replacedAlike(item, build)) replaced.push({ s, b, cost: d });
    }
  }
  greedy(st, changed, "changed");
  greedy(st, replaced, "replaced");
}

// A replaced text: font size within 10 %, weight seen within 100, both headings or neither,
// both links or neither. Otherwise the source text is missing and the build text is extra.
function replacedAlike(item, build) {
  const a = item.style;
  const b = build.style;
  if (typeof a?.size !== "number" || typeof b?.size !== "number") return false;
  if (Math.abs(b.size - a.size) > 0.1 * a.size) return false;
  if (typeof a.weightSeen !== "number" || typeof b.weightSeen !== "number") return false;
  if (Math.abs(b.weightSeen - a.weightSeen) > 100) return false;
  return Boolean(item.heading) === Boolean(build.heading) && Boolean(item.href) === Boolean(build.href);
}

// 1 - Levenshtein distance / longest length.
function similarity(a, b) {
  const longest = Math.max(a.length, b.length);
  if (longest === 0) return 1;
  return 1 - levenshtein(a, b) / longest;
}

function levenshtein(a, b) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let previous = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const current = [i];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      current[j] = Math.min(previous[j] + 1, current[j - 1] + 1, previous[j - 1] + cost);
    }
    previous = current;
  }
  return previous[b.length];
}

// ---------------------------------------------------------------- step 5: texts seen only after an action

function stepHiddenText(st) {
  st.hiddenText = new Map();
  const byWords = new Map();
  for (const b of st.bAllTexts) {
    if (st.usedB.has(b)) continue;
    const key = st.bTok[b].join(" ");
    if (!byWords.has(key)) byWords.set(key, []);
    byWords.get(key).push(b);
  }
  const claimed = new Set();
  for (const s of st.sHidden) {
    const key = st.sTok[s].join(" ");
    const list = key ? byWords.get(key) : null;
    const found = list ? list.find((b) => !claimed.has(b)) : undefined;
    if (found !== undefined) claimed.add(found);
    st.hiddenText.set(s, found !== undefined);
  }
}

// ---------------------------------------------------------------- step 6: graphics

function stepGraphics(st) {
  const sGraphics = st.sLeaves.filter((s) => st.src[s].kind === "graphic");
  const bGraphics = st.bLeaves.filter((b) => st.bld[b].kind === "graphic");
  placeRounds(st, sGraphics, bGraphics, "place");
}

// Two rounds: distance at most 12 first, then offsets are recomputed and the full tolerance is used.
function placeRounds(st, sList, bList, how) {
  refreshOffsets(st);
  placeRound(st, sList, bList, 12, how);
  refreshOffsets(st);
  placeRound(st, sList, bList, null, how);
}

// The offset of the nearest paired text in the same section, or null. A part of a section can move while the rest
// stays; then an icon goes with the text beside it, not with the section.
function besideOffset(st, s) {
  const item = st.src[s];
  const [cx, cy] = centre(item.box);
  let best = null;
  let bestDistance = Infinity;
  for (const pair of st.pairs) {
    const text = st.src[pair.s];
    if (text.kind !== "text" || text.section !== item.section || pair.bs) continue;
    const [x, y, w, h] = text.box;
    const d = Math.hypot(Math.max(x - cx, 0, cx - x - w), Math.max(y - cy, 0, cy - y - h));
    if (d < bestDistance) { best = pair; bestDistance = d; }
  }
  if (!best) return null;
  const a = st.src[best.s].box, b = st.bld[best.b].box;
  return [b[0] - a[0], b[1] - a[1]];
}

function placeRound(st, sList, bList, fixedLimit, how) {
  const candidates = [];
  for (const s of sList) {
    if (st.pairS.has(s)) continue;
    const item = st.src[s];
    const centres = [centre(expectedBox(st, s))];
    const beside = besideOffset(st, s);
    if (beside) centres.push(centre(moveBox(item.box, beside)));
    const limit = st.noLimit.has(s) ? Infinity : Math.min(fixedLimit ?? Math.max(40, 0.75 * Math.max(item.box[2], item.box[3])), distanceCap(st, s));
    for (const b of bList) {
      if (st.usedB.has(b)) continue;
      const build = st.bld[b];
      const [bcx, bcy] = centre(build.box);
      const d = Math.min(...centres.map(([cx, cy]) => Math.hypot(cx - bcx, cy - bcy)));
      if (d > limit) continue;
      // Farther than 40 px, only the same size counts: a picture of another size is not the one moved.
      if (d > 40 && !sameSizeBox(item.box, build.box)) continue;
      if (!likeArea(item.box, build.box)) continue;
      const cost = d + Math.abs(build.box[2] - item.box[2]) + Math.abs(build.box[3] - item.box[3]);
      candidates.push({ s, b, cost });
    }
  }
  greedy(st, candidates, how);
}

// ---------------------------------------------------------------- step 7: fields

function stepFields(st) {
  refreshOffsets(st);
  const sFields = st.sLeaves.filter((s) => st.src[s].kind === "field");
  const bFields = st.bLeaves.filter((b) => st.bld[b].kind === "field");
  const candidates = [];
  for (const s of sFields) {
    const label = String(st.src[s].label ?? "").trim();
    if (!label || st.pairS.has(s)) continue;
    const [ecx, ecy] = centre(expectedBox(st, s));
    for (const b of bFields) {
      if (st.usedB.has(b) || String(st.bld[b].label ?? "").trim() !== label) continue;
      const [bcx, bcy] = centre(st.bld[b].box);
      candidates.push({ s, b, cost: Math.hypot(ecx - bcx, ecy - bcy) });
    }
  }
  greedy(st, candidates, "label");
  placeRounds(st, sFields, bFields, "place");
}

// ---------------------------------------------------------------- step 7b: rows of equal boxes

// Three or more source boxes with nothing inside, in one section, of the same size and look, in one row (centres
// level within 2 px) or one column: the dots of a slider. When the build has a row (or column) of the same number of
// equal boxes, near the expected place (60 px), they are paired in order, first to first. Otherwise nothing changes.
function stepRows(st) {
  refreshOffsets(st);
  for (const s of st.sBoxes) {
    if (st.pairS.has(s)) continue;
    for (const axis of [1, 0]) {
      const group = equalRow(st, s, axis);
      if (group.length < 3) continue;
      pairRow(st, group, axis);
      break;
    }
  }
}

// The unpaired source boxes that stand in one row (axis 1: centres level) or column (axis 0) with `s`, in order.
function equalRow(st, s, axis) {
  const item = st.src[s];
  const [cx, cy] = centre(item.box);
  const level = axis === 1 ? cy : cx;
  const members = st.sBoxes.filter((t) => {
    if (st.pairS.has(t) || st.src[t].section !== item.section) return false;
    const other = st.src[t];
    const [tx, ty] = centre(other.box);
    const sameLevel = Math.abs((axis === 1 ? ty : tx) - level) <= 2;
    return sameLevel && sameSize1(item.box, other.box) && sameLook(item, other)
      && !st.srcVisLeaves.some((l) => centreInside(st.src[l].box, other.box));
  });
  return members.sort((a, b) => st.src[a].box[axis === 1 ? 0 : 1] - st.src[b].box[axis === 1 ? 0 : 1] || a - b);
}

// Pairs the group with a build row or column of the same number of equal boxes near the expected place.
function pairRow(st, group, axis) {
  const first = group[0];
  const expected = expectedCentres(st, first);
  const near = (b) => expected.some(([x, y]) => Math.hypot(x - centre(st.bld[b].box)[0], y - centre(st.bld[b].box)[1]) <= 60);
  const pool = st.bBoxes.filter((b) => !st.usedB.has(b) && sameSize1(st.src[first].box, st.bld[b].box)
    && sameLook(st.src[first], st.bld[b]) && near(b));
  const rows = [];
  for (const b of pool) {
    const level = centre(st.bld[b].box)[axis === 1 ? 1 : 0];
    const row = rows.find((r) => Math.abs(r.level - level) <= 2);
    if (row) row.items.push(b);
    else rows.push({ level, items: [b] });
  }
  const sameCount = rows.filter((r) => r.items.length === group.length);
  if (sameCount.length !== 1) return;
  const boxes = sameCount[0].items.sort((a, b) => st.bld[a].box[axis === 1 ? 0 : 1] - st.bld[b].box[axis === 1 ? 0 : 1] || a - b);
  group.forEach((s, i) => {
    if (!st.pairS.has(s) && !st.usedB.has(boxes[i])) addPair(st, s, boxes[i], "place");
  });
}

// Same width and height within 1 px.
function sameSize1(a, b) {
  return Math.abs(a[2] - b[2]) <= 1 && Math.abs(a[3] - b[3]) <= 1;
}

// ---------------------------------------------------------------- step 8: boxes

function stepBoxes(st) {
  refreshOffsets(st);
  const heldBySource = new Map();
  for (const s of st.sBoxes) heldBySource.set(s, heldLeaves(st.src[s], st.srcVisLeaves, st.src));
  const pairedLeaves = st.bLeaves.filter((l) => st.usedB.has(l));
  const heldByBuild = new Map();
  for (const b of st.bBoxes) heldByBuild.set(b, new Set(heldLeaves(st.bld[b], pairedLeaves, st.bld)));

  // Every (source box, build box) pair gets the better of two scores: place (the same size, the centre near the
  // expected place) and contents (the Jaccard of the leaves they hold, when the source box holds paired leaves).
  const scored = [];
  for (const s of st.sBoxes) {
    if (st.pairS.has(s)) continue;
    const item = st.src[s];
    const mapped = new Set();
    for (const leaf of heldBySource.get(s)) {
      const pair = st.pairS.get(leaf);
      if (!pair) continue;
      mapped.add(pair.b);
      for (const x of pair.bs || []) mapped.add(x);
    }
    const centres = expectedCentres(st, s);
    for (const b of st.bBoxes) {
      const build = st.bld[b];
      const ratio = areaOf(build.box) / Math.max(areaOf(item.box), 1e-9);
      if (ratio < 1 / 3 || ratio > 3) continue;
      const [bcx, bcy] = centre(build.box);
      const d = Math.min(...centres.map(([cx, cy]) => Math.hypot(cx - bcx, cy - bcy)));
      const place = sameSizeBox(item.box, build.box) ? Math.max(0, Math.min(1, 1 - (d - 4) / 36)) : 0;
      const contents = mapped.size ? jaccard(mapped, heldByBuild.get(b)) : 0;
      const score = Math.max(place, contents);
      if (score >= 0.5) scored.push({ s, b, score, how: contents > place ? "contents" : "place", look: sameLook(item, build), d });
    }
  }
  scored.sort((x, y) => y.score - x.score || Number(y.look) - Number(x.look) || x.d - y.d || x.s - y.s || x.b - y.b);
  for (const c of scored) {
    if (st.pairS.has(c.s) || st.usedB.has(c.b)) continue;
    addPair(st, c.s, c.b, c.how);
  }

  // A box that did not score is moved when it has the same size, the same fill or border, and its centre is within 60 px.
  const moved = [];
  for (const s of st.sBoxes) {
    if (st.pairS.has(s)) continue;
    const item = st.src[s];
    const centres = expectedCentres(st, s);
    for (const b of st.bBoxes) {
      if (st.usedB.has(b)) continue;
      const build = st.bld[b];
      if (!sameSizeBox(item.box, build.box) || !sameLook(item, build)) continue;
      const [bcx, bcy] = centre(build.box);
      const d = Math.min(...centres.map(([cx, cy]) => Math.hypot(cx - bcx, cy - bcy)));
      if (d <= 60) moved.push({ s, b, d });
    }
  }
  moved.sort((x, y) => x.d - y.d || x.s - y.s || x.b - y.b);
  for (const c of moved) {
    if (st.pairS.has(c.s) || st.usedB.has(c.b)) continue;
    addPair(st, c.s, c.b, "moved");
  }
}

// The places a source item may be expected at: moved by the offset of each component with a pair (innermost
// first), by the section's offset, and the expected place.
function expectedPlaces(st, s) {
  const item = st.src[s];
  const ids = [...[...(item.components || [])].reverse(), item.section].filter((id) => id != null && st.offsets.has(id));
  return [...ids.map((id) => moveBox(item.box, st.offsets.get(id))), expectedBox(st, s)];
}

const expectedCentres = (st, s) => expectedPlaces(st, s).map(centre);

// Same size within 10 % or 4 px.
function sameSizeBox(a, b) {
  return Math.abs(a[2] - b[2]) <= Math.max(4, 0.1 * a[2]) && Math.abs(a[3] - b[3]) <= Math.max(4, 0.1 * a[3]);
}

// The area two boxes share.
function sharedArea(a, b) {
  const ix = Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0]);
  const iy = Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1]);
  return Math.max(0, ix) * Math.max(0, iy);
}

// The area two boxes share, of the area they cover together: 1 is the same box, 0 is no overlap.
export function jointShare(a, b) {
  const both = sharedArea(a, b);
  const all = areaOf(a) + areaOf(b) - both;
  return all > 0 ? both / all : 0;
}

// Between a quarter and four times the area: a small icon is never the large decoration behind it.
export function likeArea(a, b) {
  const ratio = areaOf(b) / Math.max(areaOf(a), 1e-9);
  return ratio >= 0.25 && ratio <= 4;
}

// A 1 px line drawn as a border on the source and as a fill on the build (or the other way round): the same colour.
function sameDrawnColour(a, b) {
  const drawn = (x) => Object.values(x.border ?? {}).filter((side) => side && side.w > 0 && side.colour).map((side) => JSON.stringify(side.colour));
  const fillOf = (x) => (x.fill ? JSON.stringify(x.fill) : null);
  const aFill = fillOf(a), bFill = fillOf(b);
  return (aFill !== null && drawn(b).includes(aFill)) || (bFill !== null && drawn(a).includes(bFill));
}

// The same fill or the same border.
function sameLook(a, b) {
  const same = (x, y) => (x == null || y == null ? x === y : JSON.stringify(x) === JSON.stringify(y));
  return same(a.fill, b.fill) || same(a.border, b.border);
}

// Visible leaves (from `pool`) whose centre is inside the box, with the same `fixed` and at most 1.05 x the box area.
function heldLeaves(box, pool, items) {
  const [x, y, w, h] = box.box;
  const limit = 1.05 * areaOf(box.box);
  const held = [];
  for (const i of pool) {
    const leaf = items[i];
    if (leaf.fixed !== box.fixed) continue;
    const [cx, cy] = centre(leaf.box);
    if (cx < x || cx > x + w || cy < y || cy > y + h) continue;
    if (areaOf(leaf.box) > limit) continue;
    held.push(i);
  }
  return held;
}

function jaccard(set, other) {
  let both = 0;
  for (const x of set) if (other.has(x)) both++;
  const either = set.size + other.size - both;
  return either ? both / either : 0;
}

// ---------------------------------------------------------------- step 9: frames

function stepFrames(st) {
  refreshOffsets(st);
  const frames = new Map();
  for (const frame of st.frameList) {
    const leaves = st.leavesByFrame.get(frame.id);
    if (!leaves || !leaves.length) continue;
    const leafSet = new Set(leaves);
    const matched = leaves.filter((s) => st.pairS.has(s)).length;
    const offset = st.offsets.get(frame.id) || [0, 0];
    const layer = matched ? frameLayer(st, leafSet, leaves) : null;
    frames.set(frame.id, {
      offset,
      matched,
      of: leaves.length,
      layer,
      box: layer !== null ? st.layers[layer].box : null,
    });
  }
  return frames;
}

// The outermost component root in the build that holds all of the frame's paired build leaves and no build leaf
// paired with a source leaf outside the frame.
function frameLayer(st, leafSet, leaves) {
  const paired = new Set();
  for (const s of leaves) {
    const pair = st.pairS.get(s);
    if (!pair) continue;
    paired.add(pair.b);
    for (const x of pair.bs || []) paired.add(x);
  }
  // Only a component root that holds every paired leaf can be the one. Usually there is none, and that ends it here.
  let common = null;
  for (const b of paired) {
    const chain = layerChain(st, b);
    common = common === null ? chain.filter((L) => st.layers[L]?.scope != null) : common.filter((L) => chain.includes(L));
    if (!common.length) return null;
  }
  const bad = new Set();
  for (const pair of st.pairs) {
    if (!LEAF_KINDS.has(st.src[pair.s].kind) || leafSet.has(pair.s)) continue;
    for (const b of [pair.b, ...(pair.bs || [])]) for (const L of layerChain(st, b)) bad.add(L);
  }
  const counts = new Map();
  for (const b of paired) for (const L of layerChain(st, b)) counts.set(L, (counts.get(L) || 0) + 1);
  const unrelated = new Map();
  for (const b of st.bLeaves) {
    if (paired.has(b)) continue;
    for (const L of layerChain(st, b)) unrelated.set(L, (unrelated.get(L) || 0) + 1);
  }

  let best = null;
  for (const [L, count] of counts) {
    const layer = st.layers[L];
    if (!layer || layer.scope == null || bad.has(L)) continue;
    if (count < paired.size) continue;
    if ((unrelated.get(L) || 0) > 2 + paired.size / 2) continue;
    const outer = layerDepth(st, L);
    if (best === null || outer < best.outer || (outer === best.outer && L < best.L)) best = { L, outer };
  }
  return best ? best.L : null;
}

// How many ancestors a layer has: 0 for a root.
function layerDepth(st, L) {
  let depth = 0;
  let current = st.layers[L]?.parent ?? -1;
  while (current != null && current >= 0 && depth < 1000) {
    depth++;
    current = st.layers[current]?.parent ?? -1;
  }
  return depth;
}

// The build layer of an item and all its ancestors, nearest first. Kept, because every frame asks for them again.
function layerChain(st, b) {
  st.chains ??= new Map();
  if (st.chains.has(b)) return st.chains.get(b);
  const chain = [];
  st.chains.set(b, chain);
  let current = st.bld[b].layer;
  while (current != null && current >= 0 && chain.length < 1000) {
    chain.push(current);
    current = st.layers[current]?.parent ?? -1;
  }
  return chain;
}

// ---------------------------------------------------------------- last step: leftovers

// What is left over on both sides in the same section is the same thing, moved or resized. A source box or picture
// and a build box or picture that are both left over, inside the same section (the section's place on the build),
// are paired (the centre of the build item inside the section's place): boxes by size and look, nearest first; pictures first by the overlap at the expected place (at least
// half of the smaller one), then by the same size within 10 %. The shape nearest first, then the nearest. Never
// across a section border, and never a thing of 24 px or smaller with one more than twice its size.
function stepLeftover(st) {
  refreshOffsets(st);
  const left = (it) => it.shown >= VISIBLE && !it.outside;
  const sBoxLeft = st.sBoxes.filter((s) => !st.pairS.has(s) && left(st.src[s]));
  const sGraphLeft = st.sLeaves.filter((s) => !st.pairS.has(s) && st.src[s].kind === "graphic" && left(st.src[s]));
  const bBoxLeft = st.bBoxes.filter((b) => !st.usedB.has(b) && left(st.bld[b]));
  const bGraphLeft = st.bLeaves.filter((b) => !st.usedB.has(b) && st.bld[b].kind === "graphic" && left(st.bld[b]));
  const tooSmallApart = (a, b) => {
    const ma = Math.max(a[2], a[3]), mb = Math.max(b[2], b[3]);
    const small = Math.min(ma, mb), big = Math.max(ma, mb);
    return small <= 24 && big > 2 * small;
  };
  const offsetOf = (sec) => st.offsets.get(sec) ?? [0, 0];
  const candidatesFor = (s, bList, sameKind) => {
    const item = st.src[s];
    const place = sectionPlace(st, item.section);
    if (!place) return [];
    return bList.filter((b) => {
      const build = st.bld[b];
      return sameKind(build) && !st.usedB.has(b) && centreInside(build.box, place) && !tooSmallApart(item.box, build.box);
    });
  };

  // Boxes: the same size within 10 % or 4 px and the same fill or border; nearest first.
  const boxCands = [];
  for (const s of sBoxLeft) {
    const item = st.src[s];
    const [ox, oy] = offsetOf(item.section);
    const [cx, cy] = centre(item.box);
    for (const b of candidatesFor(s, bBoxLeft, (build) => build.kind === "box")) {
      const build = st.bld[b];
      if (!sameSizeBox(item.box, build.box) || !(sameLook(item, build) || sameDrawnColour(item, build))) continue;
      const [bx, by] = centre(build.box);
      boxCands.push({ s, b, d: Math.hypot(cx + ox - bx, cy + oy - by) });
    }
  }
  boxCands.sort((x, y) => x.d - y.d || x.s - y.s || x.b - y.b);
  for (const c of boxCands) {
    if (st.pairS.has(c.s) || st.usedB.has(c.b)) continue;
    addPair(st, c.s, c.b, "moved");
  }

  // Boxes at the expected place with the same look and another size: they share at least half of their joint area.
  const placeCands = [];
  for (const s of sBoxLeft) {
    if (st.pairS.has(s)) continue;
    const item = st.src[s];
    for (const b of candidatesFor(s, bBoxLeft, (build) => build.kind === "box")) {
      const build = st.bld[b];
      if (!(sameLook(item, build) || sameDrawnColour(item, build))) continue;
      const share = Math.max(...expectedPlaces(st, s).map((place) => jointShare(place, build.box)));
      if (share >= 0.5) placeCands.push({ s, b, share });
    }
  }
  placeCands.sort((x, y) => y.share - x.share || x.s - y.s || x.b - y.b);
  for (const c of placeCands) {
    if (st.pairS.has(c.s) || st.usedB.has(c.b)) continue;
    addPair(st, c.s, c.b, "moved");
  }

  // Pictures, first by the overlap at the expected place (at least half of the smaller one).
  const shapeDiff = (a, b) => Math.abs(Math.log((a[2] / Math.max(a[3], 1e-9)) / (b[2] / Math.max(b[3], 1e-9))));
  const overlapCands = [];
  for (const s of sGraphLeft) {
    if (st.pairS.has(s)) continue;
    const item = st.src[s];
    for (const b of candidatesFor(s, bGraphLeft, (build) => build.kind === "graphic")) {
      const build = st.bld[b];
      if (!likeArea(item.box, build.box)) continue;
      const [bcx, bcy] = centre(build.box);
      for (const place of expectedPlaces(st, s)) {
        const smaller = Math.min(areaOf(place), areaOf(build.box));
        if (!(smaller > 0) || sharedArea(place, build.box) < 0.5 * smaller) continue;
        const [ecx, ecy] = centre(place);
        overlapCands.push({ s, b, shape: shapeDiff(item.box, build.box), d: Math.hypot(ecx - bcx, ecy - bcy) });
      }
    }
  }
  overlapCands.sort((x, y) => x.shape - y.shape || x.d - y.d || x.s - y.s || x.b - y.b);
  for (const c of overlapCands) {
    if (st.pairS.has(c.s) || st.usedB.has(c.b)) continue;
    addPair(st, c.s, c.b, "moved");
  }

  // Pictures left: the same size within 10 % anywhere in the section; the shape nearest first, then the nearest.
  const sizeCands = [];
  for (const s of sGraphLeft) {
    if (st.pairS.has(s)) continue;
    const item = st.src[s];
    const [ox, oy] = offsetOf(item.section);
    const [cx, cy] = centre(item.box);
    for (const b of candidatesFor(s, bGraphLeft, (build) => build.kind === "graphic")) {
      const build = st.bld[b];
      if (!sameSizeBox(item.box, build.box)) continue;
      const [bx, by] = centre(build.box);
      sizeCands.push({ s, b, shape: shapeDiff(item.box, build.box), d: Math.hypot(cx + ox - bx, cy + oy - by) });
    }
  }
  sizeCands.sort((x, y) => x.shape - y.shape || x.d - y.d || x.s - y.s || x.b - y.b);
  for (const c of sizeCands) {
    if (st.pairS.has(c.s) || st.usedB.has(c.b)) continue;
    addPair(st, c.s, c.b, "moved");
  }
}

// ---------------------------------------------------------------- step 10: extra

// Visible build leaves and boxes in no pair. With a scope: only those near a frame in the scope
// list that has a pair (4 px margin).
function stepExtra(st, frames) {
  const areas = [];
  if (st.scopeSet) {
    for (const frame of st.frameList) {
      if (!frameInScope(st, frame)) continue;
      const result = frames.get(frame.id);
      if (!result || result.matched === 0) continue;
      const box = result.box ?? moveBox(frame.box, result.offset);
      areas.push(box);
    }
  }
  const extra = [];
  for (const b of [...st.bLeaves, ...st.bBoxes]) {
    if (st.usedB.has(b)) continue;
    if (st.scopeSet) {
      const [cx, cy] = centre(st.bld[b].box);
      const near = areas.some(([x, y, w, h]) => cx >= x - 4 && cx <= x + w + 4 && cy >= y - 4 && cy <= y + h + 4);
      if (!near) continue;
    }
    extra.push(b);
  }
  return extra.sort((x, y) => x - y);
}

function frameInScope(st, frame) {
  if (!st.scopeSet) return true;
  return st.scopeSet.has(frame.id) || Boolean(frame.family && st.scopeSet.has(frame.family));
}

function moveBox(box, offset) {
  return [box[0] + offset[0], box[1] + offset[1], box[2], box[3]];
}

// ---------------------------------------------------------------- step 11: one box in several parts

// A background that the source draws as one box can be built as several boxes of the same colour, one per section.
// Each paired plain box gets the plain boxes that continue it: same left edge and width (or same top edge and height
// for a row), touching the edge of the group, while the group gets closer to the size of the source box.
// Result: { "<build box>": [the other build boxes of that group] }, only for groups with more than one part.
const AXES = [
  { pos: 1, size: 3, cross: 0, crossSize: 2 }, // stacked: same left edge and width
  { pos: 0, size: 2, cross: 1, crossSize: 3 }, // in a row: same top edge and height
];

function joinBoxes(st) {
  const joined = {};
  const taken = new Set();
  const pairs = st.pairs.filter((p) => !p.bs && st.src[p.s].kind === "box" && st.bld[p.b].kind === "box");
  for (const p of pairs) {
    const source = st.src[p.s];
    const first = st.bld[p.b];
    if (!isPlainBox(source) || !isPlainBox(first) || taken.has(p.b)) continue;
    const pool = st.bBoxes.filter((c) => c !== p.b && !st.usedB.has(c) && !taken.has(c)
      && isPlainBox(st.bld[c]) && sameFillLook(first, st.bld[c]));
    for (const axis of AXES) {
      const group = growBox(st, p.b, pool, axis, source.box[axis.size]);
      if (group.length < 2) continue;
      joined[String(p.b)] = group.slice(1);
      for (const c of group) taken.add(c);
      break;
    }
  }
  return joined;
}

// A box with no gradient, border, shadow or round corners.
function isPlainBox(item) {
  const hasBorder = Object.values(item.border ?? {}).some((side) => (side?.w ?? 0) > 0);
  const round = (item.radius ?? []).some((r) => r > 0);
  return !item.gradient && !hasBorder && !round && (!item.shadow || item.shadow === "none");
}

// The same colour and opacity as the other box (fill as [r, g, b, a], opacity 0 to 1).
function sameFillLook(a, b) {
  if (!Array.isArray(a.fill) || !Array.isArray(b.fill)) return false;
  const same = [0, 1, 2, 3].every((i) => Math.abs((a.fill[i] ?? 1) - (b.fill[i] ?? 1)) < 0.5);
  return same && Math.abs((a.opacity ?? 1) - (b.opacity ?? 1)) <= 0.02;
}

// The group that starts at the box `first`: pool boxes that continue it along the axis, one at a time, nearest to the
// size `target`, as long as the group gets closer to it. Returns the build box indexes, `first` first.
function growBox(st, first, pool, axis, target) {
  const base = st.bld[first].box;
  const group = [first];
  let extent = base.slice();
  for (;;) {
    const size = extent[axis.size];
    let best = null;
    for (const c of pool) {
      const box = st.bld[c].box;
      if (group.includes(c) || !sameCross(base, box, axis) || !touches(extent, box, axis)) continue;
      const lo = Math.min(extent[axis.pos], box[axis.pos]);
      const hi = Math.max(extent[axis.pos] + size, box[axis.pos] + box[axis.size]);
      const next = Math.abs(hi - lo - target);
      if (next < Math.abs(size - target) && (!best || next < best.gap)) best = { c, lo, hi, gap: next };
    }
    if (!best) return group;
    group.push(best.c);
    extent = extent.slice();
    extent[axis.pos] = best.lo;
    extent[axis.size] = best.hi - best.lo;
  }
}

// Same left edge and width (or top and height), within 2 px.
function sameCross(a, b, axis) {
  return Math.abs(a[axis.cross] - b[axis.cross]) <= 2 && Math.abs(a[axis.crossSize] - b[axis.crossSize]) <= 2;
}

// The box lies at the start or the end of the group, within 2 px.
function touches(extent, box, axis) {
  const lo = extent[axis.pos];
  const hi = lo + extent[axis.size];
  return Math.abs(box[axis.pos] - hi) <= 2 || Math.abs(box[axis.pos] + box[axis.size] - lo) <= 2;
}

// ---------------------------------------------------------------- result

function finish(st, frames, extra, joined) {
  const pairs = st.pairs
    .map((p) => (p.bs ? { s: p.s, b: p.b, how: p.how, bs: p.bs } : { s: p.s, b: p.b, how: p.how }))
    .sort((x, y) => x.s - y.s || x.b - y.b);
  const missing = [...st.sLeaves, ...st.sBoxes].filter((s) => !st.pairS.has(s)).sort((x, y) => x - y);
  const hiddenText = {};
  for (const s of [...st.hiddenText.keys()].sort((x, y) => x - y)) hiddenText[String(s)] = st.hiddenText.get(s);
  const frameOut = {};
  for (const id of [...frames.keys()].sort()) frameOut[id] = frames.get(id);
  return { pairs, missing, extra, joined, hiddenText, frames: frameOut };
}

// ---------------------------------------------------------------- geometry helpers

function centre(box) {
  return [box[0] + box[2] / 2, box[1] + box[3] / 2];
}

function areaOf(box) {
  return box[2] * box[3];
}

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const n = sorted.length;
  return n % 2 ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
}
