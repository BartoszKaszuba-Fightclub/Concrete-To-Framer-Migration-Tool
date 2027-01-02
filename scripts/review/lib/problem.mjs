// Shared by the problem scripts: where the data is, the spots of a problem (one part in one section, with all its
// copies), the state of each spot in each build, the folders of a problem and its tests, the next step, and the
// block of PROBLEM.md. The rules are in the specification and in scripts/review/CONTRACT.md. This file imports no
// other script of scripts/review, so that compare.mjs, record.mjs and present.mjs can import it.
//
//   import { PLACES, readProblem, makeList, spotStates, nextStep } from "./lib/problem.mjs";

import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { basename, dirname, isAbsolute, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { check } from "./checks.mjs";
import { match } from "./match.mjs";
import { MEASURES } from "./measures.mjs";
import { nameOf } from "./report.mjs";
import { evidenceOf, evidenceText } from "./evidence.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(HERE, "../../..");

// A lane has its own benchmark and its own problems, in review-runs/lanes/<name>/, so that a second agent (with another
// builder model) can run the whole pipeline beside the main one. REVIEW_LANE names it. Without it, nothing changes.
export const LANE = process.env.REVIEW_LANE ?? "";
if (LANE && !/^[a-z][a-z0-9-]*$/.test(LANE)) throw new Error(`REVIEW_LANE "${LANE}" is not a lane name: use small letters, digits and "-".`);
export const RUNS = LANE ? `review-runs/lanes/${LANE}` : "review-runs";

// Where the data is. A self-test passes its own folders as `places`.
export const PLACES = {
  repo: REPO,
  problems: join(REPO, RUNS, "problems"),
  register: join(REPO, RUNS, "REGISTER.md"),
  frozen: join(REPO, "Database", "review"),
  capture: join(REPO, "Database", "digest", "nesting"),
};

export const WRITE = "[WRITE";
export const LIST_START = "<!-- list:start -->";
export const LIST_END = "<!-- list:end -->";
export const NAME_PATTERN = /^[a-z][a-z0-9-]*$/;
const RECORD_START = "<!-- record:start -->";
const RECORD_END = "<!-- record:end -->";
const TEST_PATTERN = /^(pass-\d+|full-test-\d+)$/;
const PROBLEM_TEST = /^[a-z][a-z0-9-]*\/(pass-\d+|full-test-\d+)$/; // <problem>/<test>, inside the problems folder
const FILTER_WORDS = ["any", "box", "text", "picture", "field", "photo", "icon", "pseudo", "gradient", "see-through",
  "on a picture", "bold", "border", "shadow", "blur", "link", "heading", "rounded", "wrong now"];
const NUMBER_WORDS = ["width", "height", "size", "weight", "letter-spacing", "line-height", "lines", "radius", "opacity"];
const COMPARE = /^([a-z-]+)\s*(<=|>=|<|>|=)\s*(-?\d+(?:\.\d+)?)$/;
const KIND_OF_WORD = { box: "box", text: "text", picture: "graphic", field: "field" };
const SMALLEST_PICTURE = 50; // a picture for "on a picture" is at least this many px wide and high
const NEAR = 2; // px: the heading of a section and its frame in the frozen copy must agree this closely

const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const byId = (a, b) => cmp(a.id, b.id);
const valueText = (v) => (v === null || v === undefined || v === "" ? "not set" : String(v));

// ---------- places and small helpers ----------

// The folder as text: relative to the repository root, or absolute when it lies outside it.
export function shown(path, places) {
  const full = resolve(places.repo, path);
  const rel = relative(places.repo, full);
  return rel && !rel.startsWith("..") && !isAbsolute(rel) ? rel : full;
}

// True when two lists hold the same words, in any order.
export function sameSet(a, b) {
  return JSON.stringify([...a].sort()) === JSON.stringify([...b].sort());
}

// The name a person reads for a measure (measures.mjs), or the id when there is none.
export function measureName(id) {
  return MEASURES.find((m) => m.id === id)?.name ?? id;
}

// The next step number of a problem: one more than the highest step of its tests.
export function nextTestStep(problem) {
  return problem.tests.reduce((top, t) => Math.max(top, t.step ?? 0), 0) + 1;
}

// ---------- the record and the reviews ----------

// The folders of one line of the record block, such as "--old a,b", as absolute paths; null when the line is missing.
function folderLine(lines, prefix, places) {
  const line = lines.find((l) => l.startsWith(prefix));
  if (line === undefined) return null;
  return line.slice(prefix.length).split(",").map((p) => p.trim()).filter(Boolean).map((p) => resolve(places.repo, p));
}

// The record block of a register text: from its start marker to its end marker, both included; null when there is none.
export function recordBlock(text) {
  const a = text.indexOf(RECORD_START);
  const b = text.indexOf(RECORD_END);
  if (a < 0 || b < a) return null;
  return text.slice(a, b + RECORD_END.length);
}

// The record block of the register: its --old and --start folders, as absolute paths.
export function readRegister(places) {
  if (!existsSync(places.register)) {
    return { old: [], start: [], problems: [`The register ${shown(places.register, places)} does not exist.`] };
  }
  const block = recordBlock(readFileSync(places.register, "utf8"));
  if (block === null) return { old: [], start: [], problems: ["The register has no record block. Put its markers back by hand."] };
  const lines = block.split("\n");
  const old = folderLine(lines, "--old ", places);
  const start = folderLine(lines, "--start ", places);
  const problems = old === null ? ["The record block of the register has no --old line. Put it back by hand."] : [];
  return { old: old ?? [], start: start ?? [], problems };
}

const sourceCache = new Map();

// The frozen copy of one site at one width (its source.json), read once.
export function loadSource(site, width, places) {
  const file = join(places.frozen, site, String(width), "source.json");
  if (!sourceCache.has(file)) sourceCache.set(file, JSON.parse(readFileSync(file, "utf8")));
  return sourceCache.get(file);
}

// One review folder for the problem scripts: { dir, site, scope, meta, byId, checks }, or { dir, problem } when it
// cannot be used. The scope is a list of frame ids as text, or null for the whole page.
export function readReview(dir) {
  const file = join(dir, "review.json");
  let data;
  try {
    data = JSON.parse(readFileSync(file, "utf8"));
  } catch (e) {
    const why = e.code === "ENOENT" ? "file not found" : e.message;
    return { dir, problem: `Cannot read ${file} (${why}). Review that build again.` };
  }
  const meta = data.meta ?? {};
  if (meta.valid !== true) return { dir, problem: `${file} is not a valid review: ${meta.reason ?? "no reason given"}. Review that build again.` };
  if (typeof meta.site !== "string" || !Array.isArray(data.checks)) {
    return { dir, problem: `${file} has no site or no checks list. Review that build again.` };
  }
  const ids = new Map(data.checks.map((c) => [c.id, c]));
  if (ids.size !== data.checks.length) return { dir, problem: `${file} has check ids that appear twice. Review that build again.` };
  const scope = Array.isArray(meta.scope) ? meta.scope.map(String) : null;
  return { dir, site: meta.site, scope, meta, byId: ids, checks: data.checks };
}

// The reviews of some folders (relative to the repository or absolute), as readReview gives them.
export function reviewsOf(folders, places) {
  return folders.map((f) => readReview(resolve(places.repo, f)));
}

// The reviews of the record, in the order of the register.
export function recordReviews(places) {
  return reviewsOf(readRegister(places).old, places);
}

const checksCache = new WeakMap();

// Every check of one frozen copy, made from the frozen copy alone. These are the check ids of every review of its site.
export function allChecksOf(src) {
  if (!checksCache.has(src)) checksCache.set(src, check(src, src, match(src, src, null), null, null));
  return checksCache.get(src);
}

// ---------- section names ----------

const headingCache = new Map();

// The headings of sections-prompt.md with their Bounds lines, as { name, top, bottom } in file order.
function headingsOf(site, width, places) {
  const file = join(places.capture, site, String(width), "default", "sections-prompt.md");
  if (!headingCache.has(file)) headingCache.set(file, readHeadings(file));
  return headingCache.get(file);
}

// Reads the headings of one sections-prompt.md file; an empty list when it does not exist.
function readHeadings(file) {
  if (!existsSync(file)) return [];
  const out = [];
  for (const line of readFileSync(file, "utf8").split("\n")) {
    if (line.startsWith("### ")) out.push({ name: line.slice(4).trim(), top: null, bottom: null });
    const bounds = /^Bounds: .*y (-?[\d.]+) to (-?[\d.]+)/.exec(line);
    if (bounds && out.length) Object.assign(out[out.length - 1], { top: Number(bounds[1]), bottom: Number(bounds[2]) });
  }
  return out;
}

// True when two numbers are within NEAR px of each other (a missing number is never near).
const near = (a, b) => a !== null && Math.abs(a - b) <= NEAR;

// The full name of one section. It is the heading of sections-prompt.md (the n-th heading for section n) when the heading's
// place is the section's place in the frozen copy. Otherwise the frozen name, with a note to check the number.
export function sectionNameOf(site, width, id, places) {
  const frame = loadSource(site, width, places).frames.find((f) => f.type === "section" && f.id === id);
  if (!frame) return id;
  const heading = headingsOf(site, width, places)[Number(id) - 1];
  const top = frame.box[1];
  const bottom = frame.box[1] + frame.box[3];
  if (heading && near(heading.top, top) && near(heading.bottom, bottom)) return heading.name;
  return `${frame.name ?? id} (the name in sections-prompt.md differs: check the number)`;
}

// ---------- the filter ----------

// The words of one --find: "box, gradient" gives ["box", "gradient"].
export function wordsOf(find) {
  return find.split(",").map((w) => w.trim().toLowerCase()).filter(Boolean);
}

// True when a word is one the filter knows.
export function isKnownWord(word) {
  const compare = COMPARE.exec(word);
  return FILTER_WORDS.includes(word) || Boolean(compare && NUMBER_WORDS.includes(compare[1]));
}

// The plain-field words: each is true when the part has the field set.
const FIELD_WORDS = {
  any: () => true,
  photo: (it) => it.kind === "graphic" && ["img", "background"].includes(it.sub),
  icon: (it) => it.kind === "graphic" && ["svg", "glyph"].includes(it.sub),
  pseudo: (it) => it.sub === "pseudo",
  gradient: (it) => Boolean(it.gradient),
  bold: (it) => it.kind === "text" && (it.style?.weightSeen ?? it.style?.weight ?? 0) >= 600,
  border: (it) => Object.values(it.border ?? {}).some((side) => side && side.w > 0),
  shadow: (it) => Boolean(it.shadow),
  blur: (it) => (it.blur ?? 0) > 0,
  link: (it) => Boolean(it.href) || (it.links ?? []).length > 0,
  heading: (it) => (it.heading ?? 0) > 0,
  rounded: (it) => (it.radius ?? []).some((r) => r > 0),
};

// Look = opacity times the alpha of the colour; see-through when it is above 0 and below 0.98.
function seeThrough(item) {
  let alpha = 1;
  if (item.kind === "text") alpha = item.style?.colour?.[3] ?? 1;
  if (item.kind === "box" && item.fill) alpha = item.fill[3] ?? 1;
  const look = (item.opacity ?? 1) * alpha;
  return look > 0 && look < 0.98;
}

// The area two boxes [x, y, w, h] share, or 0.
function overlapOf(a, b) {
  const w = Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0]);
  const h = Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1]);
  return w > 0 && h > 0 ? w * h : 0;
}

// True when at least half of the part's box lies on one picture (not itself) of the picture size.
function onPicture(item, pictures) {
  const area = item.box[2] * item.box[3];
  if (!(area > 0)) return false;
  return pictures.some((p) => p.i !== item.i && overlapOf(item.box, p.box) >= area / 2);
}

// The number that a filter compares (width, opacity in percent, ...), or false when the part has no such field.
function fieldOf(name, item) {
  if (name === "width") return item.box[2];
  if (name === "height") return item.box[3];
  if (name === "opacity") return (item.opacity ?? 1) * 100;
  if (name === "radius") return item.radius ? Math.max(...item.radius) : false;
  if (item.kind !== "text") return false;
  if (name === "lines") return item.lines ? item.lines.length : false;
  const st = item.style;
  if (!st) return false;
  const values = { size: st.size, weight: st.weightSeen ?? st.weight, "letter-spacing": st.letterSpacing, "line-height": st.lineHeight };
  return values[name] ?? false;
}

// True when the part's field compares true with the number of a word such as "size >= 16".
function compareField(compare, item) {
  const [, name, op, text] = compare;
  const value = fieldOf(name, item);
  if (value === false) return false;
  const want = Number(text);
  const results = { "<": value < want, "<=": value <= want, ">": value > want, ">=": value >= want, "=": value === want };
  return Boolean(results[op]);
}

// True when one part has one filter word. ctx: { pictures: items of picture size, wrongNow: Set of item indexes }.
export function matchWord(word, item, ctx) {
  if (KIND_OF_WORD[word]) return item.kind === KIND_OF_WORD[word];
  if (word === "see-through") return seeThrough(item);
  if (word === "on a picture") return onPicture(item, ctx.pictures);
  if (word === "wrong now") return ctx.wrongNow.has(item.i);
  if (FIELD_WORDS[word]) return FIELD_WORDS[word](item);
  const compare = COMPARE.exec(word);
  return compare ? compareField(compare, item) : false;
}

// True when the part has all the words of one --find, or of any one of several --find.
export function matchesFinds(item, finds, ctx) {
  return finds.some((find) => wordsOf(find).every((word) => matchWord(word, item, ctx)));
}

// ---------- the spots ----------

// The problems of the filter that are known before anything is read: unknown words and unknown measures.
function filterProblemsOf(finds, measures) {
  const out = [];
  if (!finds.length) out.push("Give at least one --find with the words of the filter.");
  if (!measures.length) out.push("Give at least one measure with --measures.");
  for (const find of finds) {
    for (const word of wordsOf(find)) {
      if (!isKnownWord(word)) out.push(unknownWordText(word));
    }
  }
  for (const m of measures) {
    if (!MEASURES.some((x) => x.id === m)) out.push(`Unknown measure "${m}". Use a measure id from scripts/review/lib/measures.mjs.`);
  }
  return out;
}

// The message for a filter word that the filter does not know: it lists the words it does know.
function unknownWordText(word) {
  const known = `${FILTER_WORDS.join(", ")}, and ${NUMBER_WORDS.join(", ")} (each followed by <, <=, >, >= or = and a number)`;
  return `Unknown filter word "${word}". Known words: ${known}. A filter describes the kind of part, not one website: `
    + "there is no word for a section, a text, a class, an id or a component.";
}

// The parts that are not right in at least one build of the record that holds their section: Map(site, Set(item index)).
function wrongNowOf(reviews, measures) {
  const map = new Map();
  for (const r of reviews) {
    if (r.problem) continue;
    if (!map.has(r.site)) map.set(r.site, new Set());
    for (const c of r.checks) {
      if (c.s == null || !measures.has(c.measure) || c.ok === true) continue;
      if (r.scope && !r.scope.includes(c.section)) continue;
      map.get(r.site).add(c.s);
    }
  }
  return map;
}

// The checks of one source in the measures of the problem, grouped by part: Map(item index, [checks]).
function checksByPart(checks, measures) {
  const map = new Map();
  for (const c of checks) {
    if (c.s == null || !measures.has(c.measure)) continue;
    if (!map.has(c.s)) map.set(c.s, []);
    map.get(c.s).push(c);
  }
  return map;
}

// The parts of one site that match the filter and have a check in the measures.
function partsOfSite(site, width, places, finds, measures, wrongNow) {
  const src = loadSource(site, width, places);
  const pictures = src.items.filter((it) => it.kind === "graphic" && it.box[2] >= SMALLEST_PICTURE && it.box[3] >= SMALLEST_PICTURE);
  const ctx = { pictures, wrongNow };
  const parts = [];
  for (const [i, checks] of checksByPart(allChecksOf(src), measures)) {
    const item = src.items[i];
    if (!item || item.outside || item.section == null) continue;
    if (!matchesFinds(item, finds, ctx)) continue;
    checks.sort(byId);
    parts.push({ site, i, item, checks, family: checks[0].family ?? null, slot: checks[0].slot ?? null });
  }
  return { src, parts };
}

// One spot from the parts it groups: its section, family, slot, what it is, its parts and its check ids.
function spotOf(group, src, site, width, places) {
  const sorted = [...group].sort((a, b) => a.i - b.i);
  const first = sorted[0];
  return {
    id: null,
    site,
    section: first.item.section,
    sectionName: sectionNameOf(site, width, first.item.section, places),
    family: first.family,
    slot: first.slot,
    what: nameOf(first.item, src),
    items: sorted.map((p) => p.i),
    checks: sorted.flatMap((p) => p.checks.map((c) => c.id)).sort(),
  };
}

// The spots of one site: the parts with the same family and slot in one section are one spot; a part without a family is its own.
function spotsOfParts(parts, src, site, width, places) {
  const groups = new Map();
  for (const part of parts) {
    const key = part.family != null ? [site, part.item.section, part.family, part.slot].join("|") : `item|${part.i}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(part);
  }
  return [...groups.values()].map((group) => spotOf(group, src, site, width, places));
}

// True when a new spot is the same as an old one: the same site and section with the same family and slot, or a shared part.
function sameSpot(old, spot) {
  if (old.site !== spot.site || old.section !== spot.section) return false;
  if (old.family != null && old.family === spot.family && old.slot === spot.slot) return true;
  return old.items.some((i) => spot.items.includes(i));
}

// The highest number ever given to a spot of this site and section, plus one.
function nextNumberOf(spot, usedIds) {
  const prefix = `${spot.site}-${spot.section}-`;
  let top = 0;
  for (const id of usedIds) {
    const rest = id.startsWith(prefix) ? id.slice(prefix.length) : "";
    if (/^\d+$/.test(rest)) top = Math.max(top, Number(rest));
  }
  return top + 1;
}

// Gives the ids: a spot of the previous list keeps its id; a new spot gets the next free number of its section,
// so the number of a removed spot is never given again.
function giveIds(spots, previous, history) {
  const oldSpots = previous?.spots ?? [];
  const usedIds = new Set([...oldSpots.map((s) => s.id), ...history.flatMap((h) => [...(h.added ?? []), ...(h.removed ?? [])])]);
  const taken = new Set();
  for (const spot of spots) {
    const old = oldSpots.find((o) => !taken.has(o.id) && sameSpot(o, spot));
    if (old) {
      spot.id = old.id;
      taken.add(old.id);
    }
  }
  for (const spot of spots) {
    if (spot.id) continue;
    spot.id = `${spot.site}-${spot.section}-${nextNumberOf(spot, usedIds)}`;
    usedIds.add(spot.id);
  }
  return spots;
}

// The history of the list: one entry for each change of the filter or of the spots, with what was added and removed.
function historyOf(previous, spots, finds, measures, now) {
  const history = [...(previous?.history ?? [])];
  const before = new Set((previous?.spots ?? []).map((s) => s.id));
  const after = new Set(spots.map((s) => s.id));
  const added = [...after].filter((id) => !before.has(id)).sort();
  const removed = [...before].filter((id) => !after.has(id)).sort();
  const last = history.at(-1);
  const filterChanged = !last || JSON.stringify([last.find, last.measures]) !== JSON.stringify([finds, measures]);
  if (filterChanged || added.length || removed.length) {
    history.push({ at: now, find: finds, measures, spots: spots.length, added, removed });
  }
  return history;
}

// The spots in their order: site, section, then the first part.
const bySpotOrder = (a, b) => cmp(a.site, b.site) || cmp(a.section, b.section) || a.items[0] - b.items[0];

// The content of spots.json for one filter: the parts of the record's sites that match it, with ids and history.
// Returns { list } or { problems } (the caller then writes nothing).
export function makeList({ name, find, measures, previous, places }) {
  const problems = filterProblemsOf(find, measures);
  const reg = readRegister(places);
  problems.push(...reg.problems);
  const reviews = reviewsOf(reg.old, places);
  problems.push(...reviews.filter((r) => r.problem).map((r) => r.problem));
  if (problems.length) return { problems };
  const widths = [...new Set(reviews.map((r) => r.meta.width))];
  if (widths.length !== 1) return { problems: ["The reviews of the record do not have one width. Review them again at the same width."] };
  try {
    return buildList({ name, find, measures, previous, places, reg, reviews, width: widths[0] });
  } catch (e) {
    return { problems: [`Cannot read a frozen copy: ${e.message}. Check Database/review by hand.`] };
  }
}

// The list itself, once the record and the filter are known to be good. { list } or { problems }.
function buildList({ name, find, measures, previous, places, reg, reviews, width }) {
  const sites = [...new Set(reviews.map((r) => r.site))].sort(cmp);
  const copies = Object.fromEntries(sites.map((site) => [site, reviews.find((r) => r.site === site).meta.copyId]));
  const wrongNow = wrongNowOf(reviews, new Set(measures));
  const allParts = [];
  const spots = [];
  for (const site of sites) {
    const { src, parts } = partsOfSite(site, width, places, find, new Set(measures), wrongNow.get(site) ?? new Set());
    allParts.push(...parts);
    spots.push(...spotsOfParts(parts, src, site, width, places));
  }
  const have = new Set(allParts.flatMap((p) => p.checks.map((c) => c.measure)));
  const empty = measures.filter((m) => !have.has(m));
  if (empty.length) {
    return { problems: [`No part of the filter has the measure "${empty.join('", "')}". Pick another measure, or another filter.`] };
  }
  spots.sort(bySpotOrder);
  giveIds(spots, previous, previous?.history ?? []);
  const history = historyOf(previous, spots, find, measures, new Date().toISOString());
  const list = { name, width, find, measures, record: reg.old.map((p) => shown(p, places)), copies, spots, history };
  return { list };
}

// ---------- the state of a spot ----------

// The state of one spot in one review: right, not built, or wrong with the reason in words.
export function spotState(spot, review) {
  if (review.scope && !review.scope.includes(spot.section)) return { state: "not built", why: "" };
  const bad = spot.checks.filter((id) => review.byId.get(id)?.ok !== true);
  if (!bad.length) return { state: "right", why: "" };
  return { state: "wrong", why: reasonOf(spot, review, bad) };
}

// The number of the spot's parts that have at least one check not right.
function wrongCopies(spot, review) {
  return spot.items.filter((i) => spot.checks.some((id) => id.startsWith(`${i}|`) && review.byId.get(id)?.ok !== true)).length;
}

// The reason in words: "missing" when a presence check failed; else at most two measures with their values.
// "in 4 of 6 copies: " comes first when only some copies are wrong.
function reasonOf(spot, review, bad) {
  const checks = bad.map((id) => review.byId.get(id) ?? { id, measure: id.split("|")[1], ok: null });
  const missing = checks.some((c) => c.ok === false && /-there$/.test(c.measure));
  const words = missing ? "missing" : [...new Set(checks.map(describe))].slice(0, 2).join(", ");
  const copies = wrongCopies(spot, review);
  const prefix = copies > 0 && copies < spot.items.length ? `in ${copies} of ${spot.items.length} copies: ` : "";
  return `${prefix}${words}`;
}

// One check as words: its measure with the value in the build and on the website, or "not measured".
function describe(c) {
  if (c.ok === false) return `${measureName(c.measure)} ${valueText(c.actual)} (website ${valueText(c.expected)})`;
  return `${measureName(c.measure)} not measured`;
}

// The states of every spot in every review of its site: Map(spot id, [{ dir, state, why }]). Invalid reviews are left out.
export function spotStates(spots, reviews) {
  const out = new Map();
  for (const spot of spots) {
    const mine = reviews.filter((r) => !r.problem && r.site === spot.site);
    out.set(spot.id, mine.map((r) => ({ dir: r.dir, ...spotState(spot, r) })));
  }
  return out;
}

// True when there is at least one state and every one is right.
export function isFixed(states) {
  return states.length > 0 && states.every((s) => s.state === "right");
}

// The reviews the list is judged against now: the new builds of the newest pass with HELPS, else the record.
function baseReviews(problem, places) {
  const helps = newestHelps(problem);
  return helps ? reviewsOf(helps.result.builds, places) : recordReviews(places);
}

// The ids of the spots that are right in every build the list is judged against now.
function fixedIds(problem, places) {
  const states = spotStates(problem.list.spots, baseReviews(problem, places));
  return new Set(problem.list.spots.filter((s) => isFixed(states.get(s.id) ?? [])).map((s) => s.id));
}

// ---------- reading a problem ----------

// The cells of one table line. An escaped pipe (\|) stays in its cell.
function cellsOf(line) {
  const inner = line.trim().replace(/^\|/, "").replace(/\|$/, "");
  return inner.split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, "|"));
}

// The spot ids of one "Spots" cell, split on commas. Backticks around an id are ignored.
function splitSpots(text) {
  return text.replace(/`/g, "").split(",").map((s) => s.trim()).filter(Boolean);
}

// The answer of the person in the text of a page: the first line with text under "## Answer", or "" when there is none
// or it still holds [ANSWER.
export function answerIn(text) {
  const lines = text.split("\n");
  const at = lines.findIndex((l) => l.trim() === "## Answer");
  if (at < 0) return "";
  const rest = lines.slice(at + 1);
  const end = rest.findIndex((l) => l.startsWith("## "));
  const answer = (end < 0 ? rest : rest.slice(0, end)).map((l) => l.trim()).find(Boolean) ?? "";
  return answer.includes("[ANSWER") ? "" : answer;
}

// The text of PROBLEM.md before its list block, without the title line.
export function introOf(text) {
  const lines = text.split("\n");
  const body = lines.slice(lines.findIndex((l) => l.startsWith("# ")) + 1).join("\n");
  const end = body.indexOf(LIST_START);
  return (end < 0 ? body : body.slice(0, end)).trim();
}

// The rows of the causes table, read by the names of its header: { rows: [{ letter, spots, cause, evidence }], problems }.
export function causesOf(text) {
  const lines = text.split("\n");
  const at = lines.findIndex((l) => l.trim() === "## Causes");
  if (at < 0) return { rows: [], problems: ['PROBLEM.md has no "## Causes" table. Add it with the columns Cause, Spots, Suspected cause and Evidence.'] };
  const table = [];
  for (const line of lines.slice(at + 1)) {
    if (line.startsWith("|")) table.push(line);
    else if (table.length) break;
  }
  if (table.length < 2) return { rows: [], problems: ["The causes table in PROBLEM.md has no rows."] };
  const head = cellsOf(table[0]).map((h) => h.toLowerCase());
  const needed = ["cause", "spots", "suspected cause", "evidence"];
  const missing = needed.filter((n) => !head.includes(n));
  if (missing.length) return { rows: [], problems: [`The causes table in PROBLEM.md has no column ${missing.map((n) => `"${n}"`).join(", ")}.`] };
  const col = (name) => head.indexOf(name);
  const rows = table.slice(1).filter((l) => !/^\|\s*-{3,}/.test(l)).map((line) => {
    const cells = cellsOf(line);
    return {
      letter: cells[col("cause")] ?? "",
      spots: splitSpots(cells[col("spots")] ?? ""),
      cause: cells[col("suspected cause")] ?? "",
      evidence: cells[col("evidence")] ?? "",
    };
  });
  return { rows: rows.filter((r) => /^[A-Z]$/.test(r.letter)), problems: [] };
}

// The tests of a problem: each folder pass-<n> or full-test-<n> with a test.json, by step.
function testsOf(dir) {
  const tests = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory() || !TEST_PATTERN.test(entry.name)) continue;
    const file = join(dir, entry.name, "test.json");
    if (!existsSync(file)) continue;
    tests.push({ ...JSON.parse(readFileSync(file, "utf8")), name: entry.name, dir: join(dir, entry.name) });
  }
  return tests.sort((a, b) => a.step - b.step);
}

// One problem: its list, the text, the causes table and its tests. { problems } when its files cannot be read.
export function readProblem(name, places) {
  const dir = join(places.problems, name);
  if (!NAME_PATTERN.test(name) || !existsSync(dir)) {
    return { problems: [`There is no problem "${name}". Make it first with --measures and --find.`] };
  }
  try {
    const spotsFile = join(dir, "spots.json");
    const list = existsSync(spotsFile) ? JSON.parse(readFileSync(spotsFile, "utf8")) : null;
    const problemFile = join(dir, "PROBLEM.md");
    const text = existsSync(problemFile) ? readFileSync(problemFile, "utf8") : "";
    return { name, dir, list, intro: introOf(text), causes: causesOf(text), tests: testsOf(dir) };
  } catch (e) {
    return { problems: [`Cannot read the files of "${name}" (${e.message}). Fix that file by hand.`] };
  }
}

// The problem and the test of one test folder, or { problems } when the folder is not a test.
// The folder is given as <problem>/<test> inside the problems folder, a path from the repository, or an absolute path.
export function openTest(testDir, places) {
  const inProblems = PROBLEM_TEST.test(testDir) && existsSync(join(places.problems, testDir));
  const dir = inProblems ? join(places.problems, testDir) : resolve(places.repo, testDir);
  if (resolve(dirname(dirname(dir))) !== resolve(places.problems)) {
    return { problems: [`${shown(dir, places)} is not a test folder of a problem.`] };
  }
  const problem = readProblem(basename(dirname(dir)), places);
  if (problem.problems) return problem;
  const test = problem.tests.find((t) => t.name === basename(dir));
  if (!test) return { problems: [`${shown(dir, places)} has no test.json. Start the test first.`] };
  return { problem, test };
}

// The review folders of one test by site, in the order of their number, and the other folders of the test (they do not count).
export function buildsOf(testDir, sites) {
  const bySite = new Map(sites.map((s) => [s, []]));
  const left = [];
  if (!existsSync(testDir)) return { bySite, left };
  const found = [];
  for (const entry of readdirSync(testDir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const site = sites.find((s) => entry.name.startsWith(`${s}-`) && /^\d+$/.test(entry.name.slice(s.length + 1)));
    if (!site) {
      left.push(entry.name);
      continue;
    }
    found.push({ site, number: Number(entry.name.slice(site.length + 1)), dir: join(testDir, entry.name, "review") });
  }
  for (const site of sites) {
    const mine = found.filter((f) => f.site === site).sort((a, b) => a.number - b.number);
    bySite.set(site, mine.map((f) => f.dir));
  }
  return { bySite, left: left.sort(cmp) };
}

// What is wrong with the list of a problem: a record that moved, or a list that was changed by hand. Empty when all is well.
export function listProblems(problem, places) {
  if (!problem.list) return [];
  const reg = readRegister(places);
  if (!sameSet(problem.list.record, reg.old.map((p) => shown(p, places)))) {
    return [`The record moved since this list was made, so the list is out of date. Run: node scripts/review/problem.mjs --name ${problem.name}`];
  }
  const made = makeList({ name: problem.name, find: problem.list.find, measures: problem.list.measures, previous: problem.list, places });
  if (made.problems) return made.problems;
  // The history is compared too: a find or measures changed by hand makes the history differ from the one made again.
  const changed = JSON.stringify(made.list.spots) !== JSON.stringify(problem.list.spots)
    || JSON.stringify(made.list.history) !== JSON.stringify(problem.list.history);
  return changed ? [`The list in spots.json was changed by hand. Run: node scripts/review/problem.mjs --name ${problem.name}`] : [];
}

// True when the register's --old line holds the builds of one of this problem's full tests: the problem is closed.
export function isClosed(problem, places) {
  if (problem.tests.some((t) => t.kind === "full" && t.closedAt)) return true;
  const old = new Set(readRegister(places).old);
  return problem.tests.some((t) => t.kind === "full" && t.result && t.result.builds.length > 0
    && t.result.builds.every((b) => old.has(resolve(places.repo, b))));
}

// The newest pass with HELPS, or null.
export function newestHelps(problem) {
  const helps = problem.tests.filter((t) => t.kind === "pass" && t.result?.verdict === "HELPS");
  return helps.length ? helps[helps.length - 1] : null;
}

// The step from which tests count: the step of the newest test with an approval, or 0.
function windowStart(problem) {
  const approved = problem.tests.filter((t) => t.approved);
  return approved.length ? approved[approved.length - 1].step : 0;
}

// The passes with a result that name a spot in their repairs, counted from the window start.
export function passesNaming(problem, spotId) {
  const from = windowStart(problem);
  return problem.tests.filter((t) => t.kind === "pass" && t.result && t.step >= from && t.repairs.includes(spotId)).length;
}

// The full tests with a result, counted from the window start.
function fullTestsCounted(problem) {
  const from = windowStart(problem);
  return problem.tests.filter((t) => t.kind === "full" && t.result && t.step >= from).length;
}

// The sections that a test must build for each site: Map(site, [section ids] or null for the whole page).
export function neededSections(problem, kind, places) {
  const spotSections = new Map();
  for (const spot of problem.list.spots) {
    if (!spotSections.has(spot.site)) spotSections.set(spot.site, new Set());
    spotSections.get(spot.site).add(spot.section);
  }
  if (kind === "pass") {
    return sortedMap([...spotSections].map(([site, set]) => [site, [...set].sort(cmp)]));
  }
  const out = new Map();
  for (const [site, scope] of recordScopes(places)) {
    if (scope === null) out.set(site, null);
    else out.set(site, [...new Set([...scope, ...(spotSections.get(site) ?? [])])].sort(cmp));
  }
  return sortedMap([...out]);
}

// A map with its entries sorted by site.
function sortedMap(entries) {
  return new Map(entries.sort((a, b) => cmp(a[0], b[0])));
}

// The scope of the record for each site: its sections, or null when one of its builds has the whole page.
function recordScopes(places) {
  const scopes = new Map();
  for (const r of recordReviews(places)) {
    if (r.problem) continue;
    if (!scopes.has(r.site)) scopes.set(r.site, r.scope);
    else if (r.scope === null || scopes.get(r.site) === null) scopes.set(r.site, null);
    else scopes.set(r.site, [...new Set([...scopes.get(r.site), ...r.scope])]);
  }
  return scopes;
}

// The builds that a test is compared with: the new builds of the newest earlier pass with HELPS on the same record, else the record.
// A full test also has its start builds, unless they are the record's builds.
export function beforeOf(problem, test, places) {
  const record = readRegister(places);
  if (test.kind === "full") {
    return { old: record.old, start: sameSet(record.start, record.old) ? null : record.start, from: "the record" };
  }
  const earlier = problem.tests.filter((t) => t.kind === "pass" && t.step < test.step && t.result?.verdict === "HELPS"
    && sameSet(t.result.record.map((p) => resolve(places.repo, p)), record.old));
  const found = earlier[earlier.length - 1];
  if (!found) return { old: record.old, start: null, from: "the record" };
  return { old: found.result.builds.map((p) => resolve(places.repo, p)), start: null, from: found.name };
}

// The repairs of a pass when none are given: the spots of the cause that are not right in the builds judged now.
export function defaultRepairs(problem, cause, places) {
  const row = problem.causes.rows.find((r) => r.letter === cause);
  if (!row || !problem.list) return [];
  const fixed = fixedIds(problem, places);
  return problem.list.spots.map((s) => s.id).filter((id) => row.spots.includes(id) && !fixed.has(id));
}

// What is wrong with the causes table as a whole: a spot in no row or in two rows, an id that is not a spot.
export function tableProblems(problem) {
  const out = [...problem.causes.problems];
  if (!problem.list) return out;
  for (const spot of problem.list.spots) {
    const letters = problem.causes.rows.filter((r) => r.spots.includes(spot.id)).map((r) => r.letter);
    if (letters.length === 0) out.push(`Spot ${spot.id} is in no row of the causes table. Put it in the row of its cause.`);
    if (letters.length > 1) out.push(`Spot ${spot.id} is in ${letters.length} rows (${letters.join(", ")}). Keep it in one row.`);
  }
  const ids = new Set(problem.list.spots.map((s) => s.id));
  for (const row of problem.causes.rows) {
    for (const id of row.spots) {
      if (!ids.has(id)) out.push(`Row ${row.letter} names ${id}, which is not a spot of the list. Remove it from the row.`);
    }
  }
  return out;
}

// What is wrong with the row of one cause: empty, or still [WRITE. With checkEvidence, "Not known" is wrong too, since a
// pass repairs a cause and needs its evidence first. nextStep reads the table without that check.
export function causeRowLines(row, checkEvidence = true) {
  const c = row.letter;
  if (!row.spots.length) return [`Cause ${c} has no spots in the causes table. Put its spots in its row first.`];
  if ((row.cause + " " + row.evidence).includes(WRITE)) {
    return [`The row of cause ${c} in the causes table still holds [WRITE. Write its suspected cause and its evidence first.`];
  }
  const notKnown = row.cause.includes("Not known") || row.evidence.includes("Not known");
  if (checkEvidence && notKnown) {
    return [`The row of cause ${c} says "Not known". A pass repairs a cause, so find the evidence first: `
      + "the builders' notes for its spots (see PROBLEM.md). Then write it in the row."];
  }
  return [];
}

// The causes table as nextStep needs it: the whole table, and the row of each cause that still has a spot to repair.
// A row that says "Not known" is right here; nextStep handles it on its own.
export function causeProblems(problem, places) {
  const fixed = fixedIds(problem, places);
  const out = [...tableProblems(problem)];
  const ids = new Set((problem.list?.spots ?? []).map((s) => s.id));
  for (const row of problem.causes.rows) {
    if (row.spots.some((id) => ids.has(id) && !fixed.has(id))) out.push(...causeRowLines(row, false));
  }
  return out;
}

// The reasons why a pass or a full test cannot start, each with what to do. Empty when it can start.
// start: { kind: "pass" | "full", cause, repairs, approval: { page, answer } or null }. Writes nothing.
export function startRefusals(problem, start, places) {
  const lines = [];
  if (problem.intro.includes(WRITE)) {
    lines.push("The problem text at the top of PROBLEM.md still holds [WRITE. Describe the problem at the top of PROBLEM.md first.");
  }
  // A list that is not right (changed by hand, or the record moved) is refused before any test starts.
  lines.push(...listProblems(problem, places));
  const open = problem.tests.find((t) => !t.result);
  if (open) lines.push(openTestText(open, places));
  lines.push(...(start.kind === "pass" ? passLines(problem, start, places) : fullLines(problem, start, places)));
  const used = start.approval && problem.tests.some((t) => t.approved?.page === start.approval.page && t.approved?.answer === start.approval.answer);
  if (used) lines.push(`The page ${start.approval.page} with this answer was used for another test already. Ask the person for a new answer.`);
  return lines;
}

// The line that says which test is still open, and how to finish it.
function openTestText(test, places) {
  const folder = shown(test.dir, places);
  return `${test.name} has no result yet. Finish it first: fill in its bet.md, make the builds, then run: node scripts/review/compare.mjs --test ${folder}`;
}

// The reasons a pass cannot start.
function passLines(problem, start, places) {
  const row = problem.causes.rows.find((r) => r.letter === start.cause);
  if (!row) return [`There is no row ${start.cause} in the causes table of PROBLEM.md. Add the row for it first.`];
  const out = [...tableProblems(problem), ...causeRowLines(row)];
  const repairs = start.repairs ?? [];
  const fixed = fixedIds(problem, places);
  const spotIds = new Set((problem.list?.spots ?? []).map((s) => s.id));
  for (const id of repairs) {
    if (!spotIds.has(id)) out.push(`${id} is not a spot of this problem.`);
    else if (!row.spots.includes(id)) out.push(`${id} belongs to another cause, not ${start.cause}. A pass repairs one cause.`);
  }
  const open = row.spots.filter((id) => spotIds.has(id) && !fixed.has(id));
  if (!open.length || !repairs.length) {
    out.push(`Every spot of cause ${start.cause} is already right in every new build of ${helpsName(problem)}. There is nothing for a pass to repair.`);
  }
  const tired = repairs.filter((id) => passesNaming(problem, id) >= 3);
  if (tired.length && !start.approval) {
    out.push(`${tired.join(", ")} ${tired.length === 1 ? "has" : "have"} had 3 passes already. The person decides whether to go on: show them the problem, and run again with --approved <page> when they say yes.`);
  }
  out.push(...notBuiltLines(problem, repairs, places));
  return out;
}

// The name of the newest pass with HELPS, or "the record".
function helpsName(problem) {
  return newestHelps(problem)?.name ?? "the record";
}

// The spots to repair that no build before holds: their section is not built in any of them.
function notBuiltLines(problem, repairs, places) {
  if (!repairs.length) return [];
  const before = beforeOf(problem, { kind: "pass", step: nextTestStep(problem) }, places);
  const states = spotStates(problem.list.spots, reviewsOf(before.old, places));
  const missing = repairs.filter((id) => !(states.get(id) ?? []).some((s) => s.state !== "not built"));
  // One spot that a build before holds is enough: the pass may start, and the others are judged without counting.
  if (missing.length < repairs.length) return [];
  return [`None of the spots to repair is built in any build before: ${missing.join(", ")}. So this test cannot show `
    + "that the change repaired anything. Repair another cause first, whose builds hold these sections. If no other cause is left, "
    + "tell the person that the record does not hold these sections."];
}

// The reasons a full test cannot start.
function fullLines(problem, start, places) {
  const helps = newestHelps(problem);
  if (!helps) return [`No pass has helped yet, so a full test cannot start. Run a pass first: node scripts/review/problem.mjs --name ${problem.name} --pass --cause <letter>`];
  const out = [];
  const fixed = fixedIds(problem, places);
  const open = problem.list.spots.filter((s) => !fixed.has(s.id)).map((s) => s.id);
  if (open.length) out.push(`These spots are not right in every new build of ${helps.name}: ${open.join(", ")}. Repair them first, with a pass.`);
  if (fullTestsCounted(problem) >= 3 && !start.approval) {
    out.push("Three full tests have run already. The person decides whether to go on: show them the problem, and run again with --approved <page> when they say yes.");
  }
  return out;
}

// The person's answer on the page of a test (its PRESENT.md), or "" when there is no page or no answer yet.
function pageAnswer(test) {
  const file = join(test.dir, "PRESENT.md");
  return existsSync(file) ? answerIn(readFileSync(file, "utf8")) : "";
}

// The text for an answer that is not yes: the work stops until the person asks for more.
function notYesText(test, answer) {
  return `The person did not say yes to ${test.name}. Their answer: ${answer}. The work on this problem stops until they ask for more.`;
}

// The text of rule 5: the newest test is a full test with KEEP; its page shows the person's answer, or none yet.
function keepText(test, places) {
  const answer = pageAnswer(test);
  if (!answer) {
    return `Present the change to the person: node scripts/review/present.mjs --test ${shown(test.dir, places)}. Only their yes keeps it and moves the record.`;
  }
  if (/^Yes\b/.test(answer)) {
    return `The person said yes. Move the record: node scripts/review/record.mjs --test ${shown(test.dir, places)} --approved ${shown(join(test.dir, "PRESENT.md"), places)}`;
  }
  return notYesText(test, answer);
}

// The command that starts the next test, with the approval when there is one: a full test when every spot is right,
// else a pass on the first cause that can start. Null when none can start.
function startCommandOf(problem, fixed, approval, places) {
  const ids = new Set(problem.list.spots.map((s) => s.id));
  const allFixed = problem.list.spots.every((s) => fixed.has(s.id));
  if (newestHelps(problem) && allFixed) {
    const full = { kind: "full", cause: null, repairs: [], approval };
    return startRefusals(problem, full, places).length === 0 ? `node scripts/review/problem.mjs --name ${problem.name} --full-test` : null;
  }
  for (const row of problem.causes.rows) {
    if (!row.spots.some((id) => ids.has(id) && !fixed.has(id))) continue;
    const repairs = defaultRepairs(problem, row.letter, places);
    const start = { kind: "pass", cause: row.letter, repairs, approval };
    if (startRefusals(problem, start, places).length === 0) {
      return `node scripts/review/problem.mjs --name ${problem.name} --pass --cause ${row.letter}`;
    }
  }
  return null;
}

// The rows with a spot to repair: each cause that is still open.
function openRowsOf(problem, fixed) {
  const ids = new Set(problem.list.spots.map((s) => s.id));
  return problem.causes.rows.filter((row) => row.spots.some((id) => ids.has(id) && !fixed.has(id)));
}

// The one next step for the agent, as text. The first rule that fits; see the specification (eleven rules).
export function nextStep(problem, places) {
  if (isClosed(problem, places)) return "This problem is closed: a person approved its change, and the record moved to its builds.";
  if (!problem.list || !problem.list.spots.length) return "The filter finds nothing. Choose another filter.";
  if (problem.intro.includes(WRITE)) return "Describe the problem at the top of PROBLEM.md.";
  const drift = listProblems(problem, places);
  if (drift.length) return drift[0];
  const open = problem.tests.find((t) => !t.result);
  if (open) return openTestText(open, places);
  const last = problem.tests[problem.tests.length - 1];
  if (last?.kind === "full" && last.result.verdict === "KEEP") return keepText(last, places);
  const table = causeProblems(problem, places);
  if (table.length) return `The causes table is not right: ${table.join(" ")}`;
  const prefix = last?.kind === "full" ? `Repair what ${last.name} found, with one change. ` : "";
  const helps = newestHelps(problem);
  const fixed = fixedIds(problem, places);
  const allFixed = problem.list.spots.every((s) => fixed.has(s.id));
  if (helps && allFixed && fullTestsCounted(problem) < 3) {
    return `${prefix}Start the full test: node scripts/review/problem.mjs --name ${problem.name} --full-test`;
  }
  const pass = causePassText(problem, fixed, prefix, places);
  if (pass) return pass;
  // Rule 9: the page of the newest pass with HELPS (else of the newest test) holds an answer that no test has used yet.
  const folder = helps ?? last;
  const answer = folder ? pageAnswer(folder) : "";
  const page = folder ? shown(join(folder.dir, "PRESENT.md"), places) : null;
  if (folder && answer && !problem.tests.some((t) => t.approved?.page === page && t.approved?.answer === answer)) {
    if (!/^Yes\b/.test(answer)) return notYesText(folder, answer);
    const command = startCommandOf(problem, fixed, { page, answer }, places);
    if (command) return `The person wants to go on. Start the next test with their page: ${command} --approved ${page}`;
  }
  // Rule 10: a cause that says "Not known" still has a spot that is not right, also when another cause has used up its passes.
  const openRows = openRowsOf(problem, fixed);
  const unknown = openRows.find((row) => row.cause.includes("Not known") || row.evidence.includes("Not known"));
  if (unknown) {
    const base = `Look for the evidence of cause ${unknown.letter}: a pass repairs a cause, and its row says "Not known". `
      + "When no file shows the cause, stop and show the person what is left";
    return folder ? `${base}: node scripts/review/present.mjs --test ${shown(folder.dir, places)}` : `${base}.`;
  }
  // Rule 11: the passes are used up, or no cause can be tested.
  if (folder) return `Stop: the passes are used up. Show the person what is left: node scripts/review/present.mjs --test ${shown(folder.dir, places)}`;
  const reasons = openRows.length
    ? startRefusals(problem, { kind: "pass", cause: openRows[0].letter, repairs: defaultRepairs(problem, openRows[0].letter, places), approval: null }, places)
    : [];
  return ["Stop: no cause can be tested. Show the person the list in PROBLEM.md.", ...reasons].join(" ");
}

// The first cause with a spot to repair that a pass can start on, as the next step; null when none can.
// Rows that say "Not known" refuse here, so the other causes go on first.
function causePassText(problem, fixed, prefix, places) {
  const command = startCommandOf(problem, fixed, null, places);
  if (!command || !command.includes("--pass")) return null;
  return `${prefix}Start a pass: ${command}`;
}

// ---------- the block of PROBLEM.md ----------

// One cell of a table: the pipe is escaped, so that the cell stays one cell.
const cell = (text) => String(text).replace(/\|/g, "\\|");

// One table in Markdown: a head row, a line of dashes, and the rows.
function tableOf(head, rows) {
  return [
    `| ${head.map(cell).join(" | ")} |`,
    `|${head.map(() => " --- ").join("|")}|`,
    ...rows.map((r) => `| ${r.map(cell).join(" | ")} |`),
  ];
}

// The states of one spot in words, for every table. No states: "-". The same text in every build is said once, with the builds
// in front ("both builds: missing", "all 4 builds: right"); one build gives only the text; "not built" everywhere gives "not built".
// Otherwise each text has its build in front ("build 1: right; build 2: missing").
export function statesText(states) {
  if (!states || !states.length) return "-";
  const texts = states.map((s) => (s.state === "wrong" ? s.why : s.state));
  if (texts.every((t) => t === "not built")) return "not built";
  if (texts.every((t) => t === texts[0])) {
    if (texts.length === 1) return texts[0];
    return `${texts.length === 2 ? "both builds" : `all ${texts.length} builds`}: ${texts[0]}`;
  }
  return states.map((s, i) => `build ${buildNumberOf(s.dir)}: ${texts[i]}`).join("; ");
}

// The part numbers of the wrong parts of one review: Set of item indexes, for the measures of the problem.
function wrongPartsOf(review, measures) {
  const out = new Set();
  for (const c of review.checks) {
    if (c.s == null || !measures.has(c.measure) || c.ok === true) continue;
    if (review.scope && !review.scope.includes(c.section)) continue;
    out.add(c.s);
  }
  return out;
}

// The parts that are wrong in the same measures in every build of their site, and not on the list. At most ten names.
export function notOnListLine(problem, record, places) {
  const list = problem.list;
  const onList = new Set(list.spots.flatMap((s) => s.items.map((i) => `${s.site}|${i}`)));
  const measures = new Set(list.measures);
  const names = [];
  for (const site of [...new Set(record.filter((r) => !r.problem).map((r) => r.site))].sort(cmp)) {
    const builds = record.filter((r) => !r.problem && r.site === site);
    const sets = builds.map((r) => wrongPartsOf(r, measures));
    const src = loadSource(site, list.width, places);
    for (const i of sets[0]) {
      if (sets.every((set) => set.has(i)) && !onList.has(`${site}|${i}`)) {
        names.push(`${site} ${src.items[i].section}: ${nameOf(src.items[i], src)}`);
      }
    }
  }
  if (!names.length) return null;
  const more = names.length > 10 ? ` and ${names.length - 10} more` : "";
  return `Not on the list, but wrong in the same measures in every build of the record: ${names.slice(0, 10).join("; ")}${more}.`;
}

// The other measures still wrong at the spots in the newest judged test, as one line. Null when none is.
export function stillWrongLine(problem, judgedReviews) {
  const list = problem.list;
  const measures = new Set(list.measures);
  const parts = [];
  for (const spot of list.spots) {
    const names = new Set();
    for (const r of judgedReviews) {
      if (r.problem || r.site !== spot.site) continue;
      if (r.scope && !r.scope.includes(spot.section)) continue;
      for (const c of r.checks) {
        // A check that failed only because another one failed (follows) says nothing new.
        if (spot.items.includes(c.s) && !measures.has(c.measure) && c.ok === false && !c.follows) names.add(measureName(c.measure));
      }
    }
    if (names.size) parts.push(`${spot.id}: ${[...names].join(", ")}`);
  }
  return parts.length ? `Also still wrong at these spots, in other measures: ${parts.join("; ")}.` : null;
}

// One line for each change of the list after the first list, oldest first. The first list is no change.
export function changedLines(list) {
  return list.history.slice(1).map((h) => `List changed on ${h.at.slice(0, 10)}: added ${h.added.join(", ") || "none"}, removed ${h.removed.join(", ") || "none"}.`);
}

// The number of a record build from its review folder: "towmotive-1/review" gives "1".
function buildNumberOf(dir) {
  return basename(dirname(dir)).split("-").at(-1);
}

// The bullets of the evidence for the spots that are wrong in the states given. A build that does not hold the section
// is left out, and so is a right spot: none of them says anything.
function evidenceBullets(problem, states, places) {
  const out = [];
  for (const spot of problem.list.spots) {
    for (const state of states.get(spot.id) ?? []) {
      if (state.state !== "wrong") continue;
      const text = evidenceText(evidenceOf({ src: loadSource(spot.site, problem.list.width, places), section: spot.section, items: spot.items, reviewDir: state.dir }));
      out.push(`- ${spot.id}, build ${buildNumberOf(state.dir)}: ${text}`);
    }
  }
  return out;
}

// The lines of the block between the two markers, markers included.
function blockLines(problem, places) {
  const list = problem.list;
  const record = recordReviews(places);
  const recordStates = spotStates(list.spots, record);
  const judged = problem.tests.filter((t) => t.result).at(-1) ?? null;
  const judgedReviews = judged ? reviewsOf(judged.result.builds, places) : null;
  const judgedStates = judged ? spotStates(list.spots, judgedReviews) : null;
  const head = ["Spot", "Section", "Part", "Copies", "In the record", ...(judged ? [judged.name] : [])];
  const rows = list.spots.map((s) => [
    s.id, `${s.section} "${s.sectionName}"`, s.what, s.items.length, statesText(recordStates.get(s.id)),
    ...(judged ? [statesText(judgedStates.get(s.id))] : []),
  ]);
  const lines = [
    LIST_START,
    "_Written by the review scripts. Do not type in this block._",
    "",
    `Find: ${list.find.map((f) => `\`${f}\``).join(" or ")}. Measures: ${list.measures.map(measureName).join(", ")}.`,
    "",
    `${list.spots.length} spots. A spot is one part in one section, with all its copies.`,
    "",
    ...tableOf(head, rows),
    "",
  ];
  for (const extra of [notOnListLine(problem, record, places), judged && stillWrongLine(problem, judgedReviews), ...changedLines(list)]) {
    if (extra) lines.push(extra, "");
  }
  if (problem.tests.length) {
    const testRows = problem.tests.map((t) => [
      t.name, t.cause ?? "-", t.repairs?.length ? t.repairs.join(", ") : "-", t.result?.verdict ?? "not judged yet",
      t.result ? (t.result.right?.length ? t.result.right.join(", ") : "none") : "-",
    ]);
    lines.push(...tableOf(["Test", "Cause", "Repairs", "Verdict", "Right in every new build"], testRows), "");
  }
  // A list with no line left has no heading either.
  const recordBullets = evidenceBullets(problem, recordStates, places);
  if (recordBullets.length) {
    lines.push("What the builders' files say about the spots that are not right in the record:", ...recordBullets);
  }
  // The second list is only for the newest judged test, and only for its spots that are not right.
  const judgedBullets = judged ? evidenceBullets(problem, judgedStates, places) : [];
  if (judgedBullets.length) {
    lines.push("", `What the builders' files say about the spots that are not right in ${judged.name}:`, ...judgedBullets);
  }
  lines.push(LIST_END);
  return lines;
}

// Writes the block of PROBLEM.md again. Everything outside the two markers stays as it is. Returns the problems (none when written).
export function writeBlock(problem, places) {
  const file = join(problem.dir, "PROBLEM.md");
  const text = existsSync(file) ? readFileSync(file, "utf8") : "";
  const a = text.indexOf(LIST_START);
  const b = text.indexOf(LIST_END);
  if (a < 0 || b < a) return [`${shown(file, places)} needs the markers ${LIST_START} and ${LIST_END}. Put them back by hand.`];
  const block = blockLines(problem, places).join("\n");
  writeFileSync(file, text.slice(0, a) + block + text.slice(b + LIST_END.length));
  return [];
}

// Writes the result of a test into its test.json. The rest of the file stays as it is.
export function saveResult(test, result, places) {
  const rest = { ...test };
  delete rest.name;
  delete rest.dir;
  const path = join(test.dir, "test.json");
  writeFileSync(path, `${JSON.stringify({ ...rest, result }, null, 2)}\n`);
  return shown(path, places);
}

// Writes closedAt (the ISO time) in the test.json of an approved full test. Every other field stays as it is.
export function closeTest(test, places) {
  const path = join(test.dir, "test.json");
  const rest = JSON.parse(readFileSync(path, "utf8"));
  writeFileSync(path, `${JSON.stringify({ ...rest, closedAt: new Date().toISOString() }, null, 2)}\n`);
  return shown(path, places);
}
