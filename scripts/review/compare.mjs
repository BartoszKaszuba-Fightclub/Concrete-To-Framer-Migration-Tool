#!/usr/bin/env node
// Says whether a change made the tool better, worse, or whether there is no proof.
// It works on places: copies of one part count once. Luck is measured from the builds themselves:
// the old builds were made with the same kit, so every place that differs between them is luck.
//
//   node scripts/review/compare.mjs --test <problem>/<test> [--all]
//        (a pass or a full test of a problem) judges one test: writes its verdict.md, its result in test.json and the
//        block of PROBLEM.md. NOT COMPARABLE writes nothing. judgeTest(testDir, options) is the same judgement; it writes nothing.
//   node scripts/review/compare.mjs --target speed --old <dir>,<dir> --new <dir>,<dir> [--in <ids>] [--start <dir>,<dir>] [--out <file.md>]
//        (a change for speed). --target takes only speed. A measure is judged by the list of its problem (--test, when it exists).
//   node scripts/review/compare.mjs --self-test
//   main(argv, options) returns the exit code; options.guard replaces reviewGuard (for the self-tests).
//   node scripts/review/compare.mjs --must-target [rounds] [--share <normal share> --must <must-have share>]
//   node scripts/review/compare.mjs --luck [rounds] [--share <normal share> --must <must-have share>] [--no-power]
//        rounds defaults to 60. One round is two sites with 2 builds per group, about 2 to 4 s on one core,
//        so 60 rounds take about 2 to 4 minutes. (400 rounds with four runs in parallel took about 30 minutes.)
//        Progress is printed to stderr every 10 rounds; the result is one JSON line on stdout.
//
// Each dir holds review.json (see scripts/review/CONTRACT.md). Every site needs at least 2 builds in each
// group. Exit 0 = KEEP or HELPS, 1 = REVERT, 2 = NOT COMPARABLE, 3 = NO PROOF, 4 = crash, 5 = NOT FIXED (--test only).

import { readFileSync, writeFileSync, mkdtempSync, mkdirSync, rmSync, existsSync, cpSync, realpathSync, symlinkSync } from "node:fs";
import { createHash } from "node:crypto";
import { join, dirname, resolve, relative, sep } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath, pathToFileURL } from "node:url";
import { execFileSync, spawnSync } from "node:child_process";
import { nameOf } from "./lib/report.mjs";
import { brokenFileText } from "./lib/broken.mjs";
import {
  PLACES,
  LANE,
  RUNS,
  WRITE,
  beforeOf,
  buildsOf,
  isFixed,
  isClosed,
  listProblems,
  loadSource,
  nextStep,
  neededSections,
  openTest,
  readRegister,
  recordBlock,
  reviewsOf,
  saveResult,
  sameSet,
  shown,
  spotStates,
  statesText,
  writeBlock,
} from "./lib/problem.mjs";

// Named numbers. Chances are the chance that luck alone gives the result.
const ALPHA_NORMAL = 0.002; // normal measure: net lost (or won) places that luck alone gives
const ALPHA_MUST = 0.05; // must-have group: REVERT when luck alone gives this many lost places or more, at most this chance
const ALPHA_POOL = 0.002; // all normal measures together: REVERT when luck alone gives this many lost places or more, at most this chance
const ALPHA_POOL_BLOCK = 0.15; // all normal measures together: no KEEP when luck alone gives the lost places at most this chance
const ALPHA_TARGET = 0.1; // target: won places that luck alone gives
const HALF = 0.5; // share of the places wrong in every old build that the target must win
// Chance of a place lost by luck is taken as at most 1/16 (the 1/16 is kept as the safe upper limit, not computed).
// With k old and n new builds the chance that one place is right in all k old and wrong in all n new builds is q^k(1-q)^n.
// For k >= 2 and n >= 2 this is at most (q(1-q))^2 <= 1/16, so 1/16 is an upper limit for every group of two or more builds.
const LUCK_DIV = 16;
const EXTRA_MIN = 3; // extra things: smallest new - largest old must be at least this
export const TARGET_RULE =
  "A change is judged by the list of its problem: use --test <problem>/<test>. --target takes only speed.";
const USAGE = [
  "Usage:",
  "  node scripts/review/compare.mjs --test <problem>/<test> [--all]   (a pass or a full test of a problem)",
  "  node scripts/review/compare.mjs --target speed --old <dir>,<dir> --new <dir>,<dir> [--in <ids>] [--start <dir>,<dir>] [--out <file.md>]   (a change for speed)",
  "  node scripts/review/compare.mjs --self-test",
].join("\n");

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(HERE, "../..");
const EXIT = { KEEP: 0, REVERT: 1, NOT_COMPARABLE: 2, NO_PROOF: 3, CRASH: 4, NOT_FIXED: 5 };
const GROUP_FLAG = { old: "--old", new: "--new", start: "--start" };
const COPY_FIELDS = ["copyId", "ruler", "width", "scope"];
const COPY_HINT = {
  copyId: "Every build of one site must come from the same frozen copy.",
  ruler: "Review every build with the same review scripts.",
  width: "Review every build at the same width.",
  scope: "Review every build with the same scope.",
};
const GUARD_PATHS = [
  "scripts/review",
  "Database/review",
  "docs/requirements.md",
  "docs/improvement-pipeline.md",
  "docs/review-framework.md",
];
const REGISTER = "review-runs/REGISTER.md";
// The name of the register in a refusal. Only record.mjs writes its record block, and only after the yes of a person.
const REGISTER_FILE = "review-runs/REGISTER.md (the record block: only record.mjs writes it, after the yes of a person)";
const FALLBACK_MUST = new Set([
  "text-there",
  "words",
  "graphic-there",
  "graphic-right",
  "box-there",
  "field-there",
  "link",
  "native",
]);

const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
const placeWord = (n) => (n === 1 ? "place" : "places");
const copyWord = (n) => `${n} ${n === 1 ? "copy" : "copies"}`;
const fmt = (x) => x.toFixed(1);
const list = (v) =>
  v.length === 2
    ? `${v[0]} and ${v[1]}`
    : v.length > 2
      ? `${v.slice(0, -1).join(", ")} and ${v[v.length - 1]}`
      : String(v[0] ?? "");
const unitOf = (m) => (m === "speed" ? " minutes" : m === "extra" ? " extra things" : "");
const ofOrUnit = (row) => (row.of != null ? ` of ${row.of}` : unitOf(row.m));
const short = (v) => {
  const s = v == null ? "none" : String(v);
  return s.length > 120 ? `${s.slice(0, 117)}...` : s;
};
const where = (c) =>
  [c.section != null && `section ${c.section}`, c.component && `component ${c.component}`].filter(Boolean).join(", ") ||
  c.id;
const byBuild = (a, b) =>
  cmp(String(a.meta.publishedAt ?? ""), String(b.meta.publishedAt ?? "")) || cmp(a.path, b.path);
const fieldKey = (field, v) =>
  JSON.stringify(field === "scope" && Array.isArray(v) ? v.map(String).sort(cmp) : (v ?? null));

// ---- chances ----

// P(X >= n) for X ~ Poisson(lam)
function poisTail(lam, n) {
  if (n <= 0) return 1;
  if (lam <= 0) return 0;
  let p = Math.exp(-lam);
  let cdf = p;
  for (let i = 1; i < n; i++) {
    p *= lam / i;
    cdf += p;
  }
  return Math.max(0, 1 - cdf);
}

// P(X - Y >= n) for independent X, Y ~ Poisson(lam): net lost places that luck alone gives
function skelTail(lam, n) {
  if (n <= 0) return 1;
  if (lam <= 0) return 0;
  let total = 0;
  let pw = Math.exp(-lam);
  for (let w = 0; w < 400; w++) {
    if (w > 0) pw *= lam / w;
    total += pw * poisTail(lam, n + w);
    if (w > lam && pw < 1e-15) break;
  }
  return Math.min(1, total);
}

// ---- review files ----

// A check in one build: right, neutral (fails only because it follows another check), or wrong.
export const stateOf = (c) => (c.ok === true ? "right" : c.ok === false && c.follows ? "neutral" : "wrong");

// Copies of one part share a family, slot and measure. A check without a family is its own place.
export function placeKeyOf(c) {
  return c.family ? `${c.measure}|${c.part ?? ""}|${c.family}|${c.slot ?? ""}` : `${c.measure}|${c.id}`;
}

// Counts the places of one site per measure, from the old builds: wrong (in every build), right (in every build),
// differ (right in some builds), or follow. Must-haves: right when all copies are right, wrong when one copy is wrong.
// Normal: right when at least half the copies are right, wrong when at least half are wrong. present.mjs uses differ as luck.
export function tally(builds, mustHave) {
  const places = new Map();
  for (const id of builds[0].ids) {
    const c = builds[0].byId.get(id), key = placeKeyOf(c);
    if (!places.has(key)) places.set(key, { m: c.measure, ids: [] });
    places.get(key).ids.push(id);
  }
  const rows = new Map();
  for (const { m, ids } of places.values()) {
    const must = mustHave.has(m);
    const count = (b, state) => ids.filter((id) => stateOf(b.byId.get(id)) === state).length;
    const right = builds.map((b) => (must ? count(b, "right") === ids.length : 2 * count(b, "right") >= ids.length));
    const wrongEvery = builds.every((b) => (must ? count(b, "wrong") >= 1 : 2 * count(b, "wrong") >= ids.length));
    const row = rows.get(m) ?? { places: 0, right: 0, wrong: 0, differ: 0, follow: 0 };
    const kind = wrongEvery ? "wrong" : right.every(Boolean) ? "right" : right.some(Boolean) ? "differ" : "follow";
    row.places++;
    row[kind]++;
    rows.set(m, row);
  }
  return rows;
}

// True when the check is in one of the ids of --in (its section, component or family).
export function inScope(c, set) {
  const ids = [
    c.section,
    c.component,
    c.family,
    ...(Array.isArray(c.component) ? c.component : []),
    ...(Array.isArray(c.components) ? c.components : []),
  ];
  return ids.some((x) => x != null && set.has(String(x)));
}

export function loadItem(dir) {
  const path = join(dir, "review.json");
  try {
    return { path, data: JSON.parse(readFileSync(path, "utf8")) };
  } catch (e) {
    return { path, error: e.code === "ENOENT" ? "file not found" : e.message };
  }
}

// Turns one review into the parts the decision needs, or into problems that stop the run.
export function prepare(item, group) {
  if (item.error) {
    return {
      problems: [
        `Cannot read the review in ${item.path} (${item.error}). Run review.mjs on that build, then compare again.`,
      ],
    };
  }
  const data = item.data ?? {};
  const meta = data.meta ?? {};
  if (meta.valid !== true) {
    return {
      problems: [
        `A review is not valid: ${item.path}. Reason: ${meta.reason ?? "none given"}. Review that build again.`,
      ],
    };
  }
  const problems = [];
  if (typeof meta.site !== "string" || !meta.site) {
    problems.push(`${item.path}: meta.site is missing. Review that build again.`);
  }
  if (!Array.isArray(data.checks)) problems.push(`${item.path}: there is no checks list. Review that build again.`);
  if (problems.length) return { problems };

  const byId = new Map();
  const count = new Map();
  const rightBy = new Map();
  let bad = 0;
  let dup = 0;
  for (const c of data.checks) {
    if (!c || typeof c.id !== "string" || typeof c.measure !== "string") {
      bad++;
      continue;
    }
    if (byId.has(c.id)) {
      dup++;
      continue;
    }
    byId.set(c.id, c);
    count.set(c.measure, (count.get(c.measure) ?? 0) + 1);
    if (stateOf(c) === "right") rightBy.set(c.measure, (rightBy.get(c.measure) ?? 0) + 1);
  }
  if (bad) problems.push(`${item.path}: ${plural(bad, "check")} has no id or measure. Review that build again.`);
  if (dup) problems.push(`${item.path}: ${plural(dup, "check id")} appear twice. Review that build again.`);
  if (problems.length) return { problems };

  const minutes =
    meta.minutes != null && meta.minutes !== "" && Number.isFinite(Number(meta.minutes)) ? Number(meta.minutes) : null;
  return {
    rev: {
      path: item.path,
      group,
      site: meta.site,
      meta,
      byId,
      count,
      rightBy,
      ids: [...byId.keys()].sort(cmp),
      minutes,
      extra: Array.isArray(data.extra) ? data.extra : [],
      extraCount: Array.isArray(data.extra) ? data.extra.length : 0,
    },
  };
}

// Counts: every group needs at least two builds. One message for each group that has fewer.
function countProblems(site, g, groups) {
  const out = [];
  for (const group of groups) {
    const n = g[group].length;
    if (n >= 2) continue;
    const flag = GROUP_FLAG[group];
    if (n === 0) {
      out.push(
        `Site ${site} has no ${group} review, so it cannot be compared. Add at least 2 ${group} builds of ${site} with ${flag}.`,
      );
    } else {
      out.push(
        `Site ${site} has only ${n} ${group} review, and it needs at least 2. Add another ${group} build of ${site} with ${flag}.`,
      );
    }
  }
  return out;
}

// Copy fields (frozen copy, ruler, width, scope) that differ between the reviews given.
function copyProblems(site, all, fields) {
  const out = [];
  for (const f of fields) {
    const distinct = [...new Set(all.map((r) => fieldKey(f, r.meta[f])))].sort(cmp);
    if (distinct.length > 1) out.push(`Site ${site}: reviews differ in ${f} (${distinct.join(" and ")}). ${COPY_HINT[f]}`);
  }
  return out;
}

// The same build twice inside one group. Measuring one build twice is not two builds.
function duplicateProblems(site, g, groups) {
  const out = [];
  for (const group of groups) {
    const list = g[group];
    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) {
        const a = list[i];
        const b = list[j];
        if (a.meta.url === b.meta.url && a.meta.publishedAt === b.meta.publishedAt) {
          out.push(
            `Site ${site}: ${a.path} and ${b.path} are the same ${group} build (${a.meta.url}, published ${a.meta.publishedAt}). Measuring one build twice is not two builds. Give each review its own build.`,
          );
        }
      }
    }
  }
  return out;
}

// A new build must not be an old or start build again. Only the first such pair is named.
function newIsEarlierProblem(site, g, earlier) {
  const earlierBuilds = earlier.flatMap((k) => g[k]);
  for (const b of g.new) {
    const a = earlierBuilds.find((x) => x.meta.url === b.meta.url && x.meta.publishedAt === b.meta.publishedAt);
    if (a) {
      return [
        `Site ${site}: ${b.path} is not a new build. It is the same build as ${a.path} (${b.meta.url}, published ${b.meta.publishedAt}). Build the site again with the change.`,
      ];
    }
  }
  return [];
}

// Check ids: every build of one list must have the same ids as the first one.
function idProblems(site, all) {
  const out = [];
  const ref = all[0];
  for (const r of all.slice(1)) {
    const missing = ref.ids.filter((id) => !r.byId.has(id)).length;
    const extra = r.ids.filter((id) => !ref.byId.has(id)).length;
    if (missing || extra) {
      out.push(
        `Site ${site}: check ids differ between ${ref.path} and ${r.path} (${missing} missing, ${extra} extra). Every build of one site needs the same checks. Review that build again with the same scripts and the same frozen copy.`,
      );
    }
  }
  return out;
}

// The strict checks of one site: counts, copy fields, same builds, and the same check ids in the groups given.
export function siteProblems(site, g, groups) {
  const all = groups.flatMap((k) => g[k]);
  const earlier = groups.filter((k) => k !== "new");
  const newCheck = groups.includes("new") ? newIsEarlierProblem(site, g, earlier) : [];
  return [
    ...countProblems(site, g, groups),
    ...(all.length ? copyProblems(site, all, COPY_FIELDS) : []),
    ...duplicateProblems(site, g, groups),
    ...newCheck,
    ...(all.length ? idProblems(site, all) : []),
  ];
}

// Problems of the start builds: at least two, the same copy, ruler and width as the new builds, the same scope and
// check ids among themselves, no duplicates, and no new build that is a start build. Their scope and ids against the
// new builds are cut to the common sections (cutToCommon), so they are not checked here.
export function startProblems(site, g) {
  return [
    ...countProblems(site, g, ["start"]),
    ...copyProblems(site, [...g.new, ...g.start], ["copyId", "ruler", "width"]),
    ...copyProblems(site, g.start, ["scope"]),
    ...duplicateProblems(site, g, ["start"]),
    ...newIsEarlierProblem(site, g, ["start"]),
    ...(g.start.length ? idProblems(site, g.start) : []),
  ];
}

// The scope two groups share: the sections both hold, or null when both hold the whole page.
export function commonScopeOf(scopeA, scopeB) {
  if (scopeA == null && scopeB == null) return null;
  if (scopeA == null) return scopeB.map(String);
  if (scopeB == null) return scopeA.map(String);
  const inB = new Set(scopeB.map(String));
  return scopeA.map(String).filter((id) => inB.has(id));
}

// A check with no section (the page-wide native check): compared only when both groups have it.
const sectionless = (c) => c.section == null;

// The check ids two groups compare: the ones in the common sections that both have. Also the ids that only one group
// has, when they are not neighbour checks (a check with `with` may point outside the scope).
function keptIds(a, b, common) {
  const kept = new Set();
  const missingFromA = [];
  const missingFromB = [];
  const commonSet = common === null ? null : new Set(common);
  for (const id of new Set([...a.ids, ...b.ids])) {
    const rev = a.byId.get(id) ?? b.byId.get(id);
    const both = a.byId.has(id) && b.byId.has(id);
    if (sectionless(rev)) {
      if (both) kept.add(id);
    } else if (commonSet === null || inScope(rev, commonSet)) {
      if (both) kept.add(id);
      else if (rev.with == null) (a.byId.has(id) ? missingFromB : missingFromA).push(id);
    }
  }
  return { kept, missingFromA, missingFromB };
}

// The message for checks in the common sections that only one group has.
function missingProblems(site, nameA, nameB, missingFromA, missingFromB) {
  const n = missingFromA.length + missingFromB.length;
  if (!n) return [];
  return [
    `Site ${site}: ${plural(n, "check")} in the sections both groups hold ${n === 1 ? "is" : "are"} in one group only (missing in the ${nameA} builds: ${missingFromA.length}, in the ${nameB} builds: ${missingFromB.length}). Only a neighbour check may differ between groups. Review those builds again with the same scripts and the same frozen copy.`,
  ];
}

// One review with only the kept checks and extra things; the counts are made again. The minutes are given.
function cutReview(rev, kept, keepExtra, minutes) {
  const byId = new Map([...rev.byId].filter(([id]) => kept.has(id)));
  const count = new Map();
  const rightBy = new Map();
  for (const c of byId.values()) {
    count.set(c.measure, (count.get(c.measure) ?? 0) + 1);
    if (stateOf(c) === "right") rightBy.set(c.measure, (rightBy.get(c.measure) ?? 0) + 1);
  }
  const extra = rev.extra.filter(keepExtra);
  return { ...rev, byId, ids: [...byId.keys()].sort(cmp), count, rightBy, minutes, extra, extraCount: extra.length };
}

// Cuts two groups of one site to what both hold: the common sections, the check ids both have, the extra things of
// those sections, and the minutes only when the scopes are equal. Gives the problems of the checks only one group has.
export function cutToCommon(site, nameA, a, nameB, b) {
  const common = commonScopeOf(a[0].meta.scope, b[0].meta.scope);
  const { kept, missingFromA, missingFromB } = keptIds(a[0], b[0], common);
  const sameScope = fieldKey("scope", a[0].meta.scope) === fieldKey("scope", b[0].meta.scope);
  const keepExtra = (e) => (e.section == null ? sameScope : common === null || common.includes(String(e.section)));
  const cutAll = (list) => list.map((r) => cutReview(r, kept, keepExtra, sameScope ? r.minutes : null));
  return {
    problems: missingProblems(site, nameA, nameB, missingFromA, missingFromB),
    a: cutAll(a),
    b: cutAll(b),
  };
}

function targetProblems(target, revs, sites, catalogue) {
  const known = new Set([...(catalogue?.ids ?? []), "speed", "extra"]);
  for (const r of revs) for (const m of r.count.keys()) known.add(m);
  if (!known.has(target)) {
    return [`Target "${target}" is not a known measure. Use one of: ${[...known].sort(cmp).join(", ")}.`];
  }
  if (target === "speed") {
    const measurable = [...sites.values()].some((g) => [...g.old, ...g.new].every((r) => r.minutes !== null));
    return measurable
      ? []
      : [
          "Target speed has nothing to measure: no site has meta.minutes in every build. Put the minutes in each review.json, then compare again.",
        ];
  }
  if (target === "extra") return [];
  return revs.some((r) => r.count.has(target))
    ? []
    : [
        `Target ${target} has nothing to measure in this scope: no build has a check for it. Pick a measure the review checks, or review again with a scope that includes it.`,
      ];
}

// ---- places ----

// Chance that two builds of one group disagree, for one place: 2r(k-r)/(k(k-1)), r = builds where it is right.
function groupChance(states) {
  const k = states.length;
  if (k < 2) return 0;
  const r = states.filter(Boolean).length;
  return (2 * r * (k - r)) / (k * (k - 1));
}

// base = builds the change is measured from, next = builds it is measured against.
// Normal measures: a place is right in a build when at least half its copies are right.
// Must-haves: a place is right when all its copies are right, and it is lost when one copy is lost.
// A must-have place is wrong before when one copy is wrong in every old build, and won when no copy is lost and at
// least half of its copies that were wrong before are right in every new build (at least one).
function placeStats(ref, base, next, mustHave, inIds = null) {
  const inSet = inIds ? new Set(inIds) : null;
  const groups = new Map();
  for (const id of ref.ids) {
    const c = ref.byId.get(id);
    const key = placeKeyOf(c);
    let gr = groups.get(key);
    if (!gr) groups.set(key, (gr = { m: c.measure, first: c, ids: [], key }));
    gr.ids.push(id);
  }
  const stats = new Map();
  for (const p of groups.values()) {
    if (inSet && !inScope(p.first, inSet)) continue;
    const must = mustHave.has(p.m);
    let st = stats.get(p.m);
    if (!st) {
      const empty = { places: 0, D: 0, L: 0, W: 0, S: 0, X0: 0, lost: [], won: [], shaky: [], steadier: [], wrongFams: new Set() };
      stats.set(p.m, (st = empty));
    }
    st.places++;
    const ids = p.ids;
    const copies = ids.length;
    const rightIn = (b, id) => stateOf(b.byId.get(id)) === "right";
    const placeRight = (b) =>
      must ? ids.every((id) => rightIn(b, id)) : 2 * ids.filter((id) => rightIn(b, id)).length >= copies;
    if (must) {
      // A must-have place differs in a group when one of its copies is right in some builds of the group and wrong in others.
      const splits = (group) =>
        ids.some((id) => group.some((b) => rightIn(b, id)) && group.some((b) => !rightIn(b, id))) ? 1 : 0;
      st.D += splits(base) + splits(next);
    } else {
      st.D += groupChance(base.map(placeRight)) + groupChance(next.map(placeRight));
    }

    let lostN = 0;
    let wonN = 0;
    let wrongN = 0; // must-haves: copies wrong in every old build
    let firstLost = null;
    let firstWon = null;
    for (const id of ids) {
      const wrongEvery = base.every((b) => stateOf(b.byId.get(id)) === "wrong");
      const lost = base.every((b) => rightIn(b, id)) && next.every((b) => stateOf(b.byId.get(id)) === "wrong");
      const won = wrongEvery && next.every((b) => rightIn(b, id));
      if (wrongEvery) wrongN++;
      if (lost) {
        lostN++;
        firstLost ??= id;
      } else if (won) {
        wonN++;
        firstWon ??= id;
      }
    }
    const wrongBefore = must
      ? wrongN >= 1
      : base.every((b) => 2 * ids.filter((id) => stateOf(b.byId.get(id)) === "wrong").length >= copies);
    if (wrongBefore) {
      st.X0++;
      if (p.first.family) st.wrongFams.add(p.first.family);
    }
    const lostPlace = must ? lostN >= 1 : 2 * lostN >= copies && lostN > wonN;
    const wonPlace = !lostPlace && (must ? wonN >= 1 && 2 * wonN >= wrongN : 2 * wonN >= copies && wonN > lostN);
    // S: the place broke in some new builds (right in every old build, wrong in one or more new ones), and it is not lost.
    const brokenIds = ids.filter((id) => base.every((b) => rightIn(b, id)) && next.some((b) => stateOf(b.byId.get(id)) === "wrong"));
    if (!lostPlace && (must ? brokenIds.length >= 1 : 2 * brokenIds.length >= copies)) st.S++;
    // Must-haves only: shaky = right in every old build, wrong in some new one; steadier = right in every new build, wrong in some old one but not all.
    const shakyIds = [];
    const steadyIds = [];
    if (must) {
      for (const id of ids) {
        if (base.every((b) => rightIn(b, id)) && next.some((b) => stateOf(b.byId.get(id)) === "wrong")) shakyIds.push(id);
        const wrongOld = base.filter((b) => stateOf(b.byId.get(id)) === "wrong").length;
        if (next.every((b) => rightIn(b, id)) && wrongOld >= 1 && wrongOld < base.length) steadyIds.push(id);
      }
    }
    const detail = (sample, extra) => ({
      m: p.m, where: where(p.first), s: p.first.s, section: p.first.section ?? null, id: sample, expected: p.first.expected,
      oldActual: base[0].byId.get(sample).actual, actual: next[0].byId.get(sample).actual, copies, lostN, wonN,
      oldDir: base[0].path, newDir: next[0].path, ...extra,
    });
    if (must && !lostPlace && shakyIds.length) {
      const builds = next.filter((b) => shakyIds.some((id) => stateOf(b.byId.get(id)) === "wrong")).map((b) => b.path);
      st.shaky.push(detail(shakyIds[0], { key: p.key, builds, of: next.length, shakyN: shakyIds.length }));
    }
    if (must && !wonPlace && steadyIds.length) st.steadier.push(detail(steadyIds[0], { key: p.key }));
    if (lostPlace || wonPlace) {
      const sample = lostPlace ? firstLost : firstWon;
      const entry = detail(sample, {});
      if (lostPlace) {
        st.L++;
        st.lost.push(entry);
      } else {
        st.W++;
        st.won.push(entry);
      }
    }
  }
  return stats;
}

// Luck rate per place for one group of one comparison, over all sites: the must-haves when `must`, else the normal measures.
function luckRate(full, mustHave, must = false) {
  let d = 0;
  let p = 0;
  for (const stats of full.values()) {
    for (const [m, x] of stats) {
      if (mustHave.has(m) !== must) continue;
      d += x.D;
      p += x.places;
    }
  }
  return p ? d / p : 0;
}

// Extra things and speed, as before.
function extraResult(oldV, newV) {
  const margin = Math.max(EXTRA_MIN, Math.max(...oldV) - Math.min(...oldV));
  if (Math.min(...newV) - Math.max(...oldV) >= margin) return "worse";
  if (Math.min(...oldV) - Math.max(...newV) >= margin) return "better";
  return "same";
}

// Speed: less is better. Margin = largest of spread, 1 minute, 5 % of the smallest old value.
// Better: the slowest new build beats the fastest old build by the margin. Worse: the other way round.
function compareMinutes(oldV, newV) {
  const margin = Math.max(Math.max(...oldV) - Math.min(...oldV), 1, 0.05 * Math.min(...oldV));
  let result = "same";
  if (Math.min(...oldV) - Math.max(...newV) >= margin) result = "better";
  else if (Math.min(...newV) - Math.max(...oldV) >= margin) result = "worse";
  return { result, margin };
}

// The extra things and the speed of one site. cut is the start comparison's cut of this site (or null): its start and new builds.
function extraSpeedRows(label, g, cut) {
  const oldX = g.old.map((r) => r.extraCount);
  const newX = g.new.map((r) => r.extraCount);
  const startX = cut ? cut.a.map((r) => r.extraCount) : [];
  const startNewX = cut ? cut.b.map((r) => r.extraCount) : [];
  const rows = [
    {
      label,
      m: "extra",
      kind: "extra",
      must: false,
      of: null,
      oldV: oldX,
      newV: newX,
      result: extraResult(oldX, newX),
      startWorse: cut !== null && extraResult(startX, startNewX) === "worse",
      startV: startX,
    },
  ];
  const all = [...g.old, ...g.new];
  if (all.some((r) => r.minutes === null)) {
    rows.push({
      label,
      m: "speed",
      kind: "speed",
      must: false,
      of: null,
      notMeasured: true,
      result: "not measured",
      oldV: [],
      newV: [],
      startWorse: false,
    });
  } else {
    const oldV = g.old.map((r) => r.minutes);
    const newV = g.new.map((r) => r.minutes);
    const c = compareMinutes(oldV, newV);
    rows.push({ label, m: "speed", kind: "speed", must: false, of: null, oldV, newV, result: c.result, margin: c.margin, startWorse: false });
  }
  return rows;
}

// Places of one comparison: sums per measure, luck per row, the normal results, and the must-have test.
// sites: [{ site, g, ref }]. baseKey = "old" or "start". inSet = ids for the target (or null).
function comparison(sites, baseKey, mustHave, target, inSet) {
  const full = new Map();
  const inFull = new Map();
  for (const { site, g, ref } of sites) {
    full.set(site, placeStats(ref, g[baseKey], g.new, mustHave));
    if (inSet && baseKey === "old") inFull.set(site, placeStats(ref, g[baseKey], g.new, mustHave, inSet));
  }
  const rho = luckRate(full, mustHave);
  const rows = [];
  const allByM = new Map();
  for (const { site, g, ref } of sites) {
    for (const [m, x] of full.get(site)) {
      const must = mustHave.has(m);
      const lam = must ? x.D / LUCK_DIV : Math.max(x.D, rho * x.places) / LUCK_DIV;
      const N = x.L - x.W;
      const row = {
        label: site,
        m,
        must,
        kind: "place",
        of: ref.count.get(m),
        oldV: g.old.map((r) => r.rightBy.get(m) ?? 0),
        newV: g.new.map((r) => r.rightBy.get(m) ?? 0),
        places: x.places,
        D: x.D,
        lam,
        L: x.L,
        W: x.W,
        S: x.S,
        X0: x.X0,
        wrongFams: x.wrongFams,
        N,
        lost: x.lost,
        won: x.won,
        shaky: x.shaky,
        steadier: x.steadier,
        result: "same",
      };
      if (!must) {
        if (N >= 1 && skelTail(lam, N) <= ALPHA_NORMAL) row.result = "worse";
        else if (-N >= 1 && skelTail(lam, -N) <= ALPHA_NORMAL) row.result = "better";
      }
      rows.push(row);
      if (!allByM.has(m)) allByM.set(m, []);
      allByM.get(m).push(row);
    }
  }

  // All sites together, normal measures: sums of net loss and luck
  const allRows = [];
  for (const [m, list] of [...allByM].sort((a, b) => cmp(a[0], b[0]))) {
    const sum = (k) => list.reduce((n, r) => n + r[k], 0);
    const must = mustHave.has(m);
    const row = {
      label: "all sites together",
      m,
      must,
      kind: "place",
      of: sum("of"),
      oldV: null,
      newV: null,
      places: sum("places"),
      D: sum("D"),
      lam: sum("lam"),
      L: sum("L"),
      W: sum("W"),
      S: sum("S"),
      X0: sum("X0"),
      N: sum("N"),
      lost: [],
      won: [],
      result: "same",
    };
    if (!must) {
      if (row.N >= 1 && skelTail(row.lam, row.N) <= ALPHA_NORMAL) row.result = "worse";
      else if (-row.N >= 1 && skelTail(row.lam, -row.N) <= ALPHA_NORMAL) row.result = "better";
    }
    allRows.push(row);
  }

  // Must-haves: one test for all of them on all sites together
  const mustSite = rows.filter((r) => r.must);
  const mustL = mustSite.reduce((n, r) => n + r.L, 0);
  const mustD = mustSite.reduce((n, r) => n + r.D, 0);
  const mustLam = (mustD + 1) / LUCK_DIV;
  const mustFire = mustL >= 1 && poisTail(mustLam, mustL) <= ALPHA_MUST;
  for (const r of [...rows, ...allRows]) {
    if (!r.must) continue;
    if (r.label === "all sites together") r.lam = mustLam;
    r.result = mustFire && r.L >= 1 ? "worse" : "same";
  }

  // Target: wins, losses and luck for the target (only the places in --in when given). Its luck rate is the rate of
  // its own group, normal or must-have. A passed must-have target shows as better, so the table agrees with the verdict.
  if (target && baseKey === "old") {
    const rhoT = luckRate(full, mustHave, mustHave.has(target));
    let tW = 0;
    let tL = 0;
    let tX0 = 0;
    let tLam = 0;
    for (const { site } of sites) {
      const st = (inSet ? inFull.get(site) : full.get(site))?.get(target) ?? null;
      const row = rows.find((r) => r.label === site && r.m === target);
      if (!row) continue;
      const t = st ?? { places: 0, D: 0, L: 0, W: 0, X0: 0 };
      const lam = Math.max(t.D, rhoT * t.places) / LUCK_DIV;
      row.tst = { places: t.places, L: t.L, W: t.W, X0: t.X0 };
      row.tLam = lam;
      row.tOk = t.W >= 1 && t.L === 0 && t.W >= HALF * t.X0 && poisTail(lam, t.W) <= ALPHA_TARGET;
      if (row.tOk && row.must && row.result !== "worse") row.result = "better";
      tW += t.W;
      tL += t.L;
      tX0 += t.X0;
      tLam += lam;
    }
    const allRow = allRows.find((r) => r.m === target);
    if (allRow) {
      allRow.tst = { places: 0, L: tL, W: tW, X0: tX0 };
      allRow.tLam = tLam;
      allRow.tOk = tW >= 1 && tL === 0 && tW >= HALF * tX0 && poisTail(tLam, tW) <= ALPHA_TARGET;
      if (allRow.tOk && allRow.must && allRow.result !== "worse") allRow.result = "better";
    }
  }

  return { rows, allRows, mustFire, mustL, mustLam, rho, mustDetail: mustSite.filter((r) => r.L >= 1).map((r) => `${r.m} on ${r.label}`) };
}

function mustText(c) {
  const detail = c.mustDetail.join(", ");
  return `${c.mustL} must-have ${placeWord(c.mustL)} lost on all sites together (${detail}; luck explains about ${fmt(c.mustLam)})`;
}

function changeLine(row, target) {
  const note = row.result === "worse" && row.kind === "speed" && target !== "speed" ? " (not a reason to revert)" : "";
  if (row.kind === "extra") return `${row.label}, extra: old ${list(row.oldV)}, new ${list(row.newV)}: ${row.result}.`;
  if (row.kind === "speed") {
    return `${row.label}, speed: old ${list(row.oldV)} minutes, new ${list(row.newV)} minutes: ${row.result}${note}.`;
  }
  const tail = row.must ? " (must-have)" : "";
  return `${row.label}, ${row.m}${tail}: ${row.L} ${placeWord(row.L)} lost, ${row.W} won, luck explains about ${fmt(row.lam)}, result ${row.result}.`;
}

function exampleLines(entries, kind) {
  return entries.slice(0, 5).map((e) => {
    const head = `${e.label}, ${e.m}, ${e.where} (${e.id}): expected ${short(e.expected)}`;
    const tail = `${copyWord(e.copies)}, ${e.lostN} lost, ${e.wonN} won.`;
    return kind === "won"
      ? `example: ${head}, was ${short(e.oldActual)}, ${tail}`
      : `example: ${head}, actual ${short(e.actual)}, ${tail}`;
  });
}

function tableFor(rows, target) {
  const order = { worse: 0, better: 1, same: 2, "not measured": 3 };
  const body = [...rows]
    .sort((a, b) => order[a.result] - order[b.result] || cmp(a.m, b.m))
    .map((r) => {
      let result = r.result;
      if (r.result === "worse" && r.kind === "speed" && target !== "speed") result = "worse (not a reason to revert)";
      const name = r.kind === "speed" ? "speed (minutes)" : r.must ? `${r.m} (must-have)` : r.m;
      if (r.kind === "place") {
        return [name, r.of ?? "-", list(r.oldV ?? []) || "-", list(r.newV ?? []) || "-", r.L, r.W, fmt(r.lam), result];
      }
      if (r.kind === "extra") return [name, "-", list(r.oldV), list(r.newV), "-", "-", "-", result];
      if (r.notMeasured) return [name, "-", "not measured", "not measured", "-", "-", "-", result];
      return [name, "-", list(r.oldV), list(r.newV), "-", "-", "-", result];
    });
  return { head: ["Measure", "Of", "Old right", "New right", "Lost", "Won", "Luck", "Result"], rows: body };
}

// A place in words: the measure, the site, the section (with its name) and the item by its name.
// `sources` holds the frozen copy of each site; without one the check's own text is used.
function sectionText(S, id) {
  const f = S && id != null ? S.frames.find((x) => x.id === id && x.type === "section") : null;
  if (!f) return id != null ? `section ${id}` : "the whole page";
  return f.name ? `section ${id} "${clip(f.name, 40)}"` : `section ${id}`;
}

// The place without its measure: the site, the section and the item. Used by the page and by placeText.
export function whereText(label, e, sources) {
  const S = sources?.get(label);
  if (S && e.s != null && S.items[e.s]) return `${label}, ${sectionText(S, e.section)}: ${nameOf(S.items[e.s], S)}`;
  return `${label}, ${e.where}: ${short(e.expected)}`;
}

// The words for one place: the measure, then where it is. Used by the verdict and by present.mjs.
export function placeText(label, m, e, sources) {
  return `${m} on ${whereText(label, e, sources)}`;
}

const clip = (text, max) => {
  const s = String(text ?? "");
  return s.length > max ? `${s.slice(0, max - 3)}...` : s;
};

// One measure's table: the rows that changed (lost, won, luck 0.5 or more, or the target), then one line for the rest.
function tableBlock(title, rows, target, all, note = null) {
  const changed = (r) =>
    r.kind === "place"
      ? r.m === target || r.L > 0 || r.W > 0 || r.lam >= 0.5 || r.result !== "same"
      : r.result !== "same" && r.result !== "not measured";
  const shown = all ? rows : rows.filter(changed);
  const hidden = all ? [] : rows.filter((r) => r.kind === "place" && !changed(r));
  const items = hidden.length ? [`The other ${hidden.length} ${hidden.length === 1 ? "measure" : "measures"}: no place lost or won.`] : [];
  return { title, note, items, table: shown.length ? tableFor(shown, target) : null };
}

// Reasons that count against a change, in the order the verdict names them: must-have and normal places of the old
// builds, extra things and speed, then the start builds.
function reasonsOf(ctx) {
  const { oldC, startC, extraRows, target, multi } = ctx;
  const reasons = [];
  if (oldC.mustFire) reasons.push({ kind: "must-have", text: mustText(oldC) });
  for (const r of oldC.rows) {
    if (!r.must && r.result === "worse") {
      reasons.push({
        kind: "normal",
        text: `${r.m} got worse on ${r.label} (${r.L} ${placeWord(r.L)} lost, ${r.W} won; luck explains about ${fmt(r.lam)})`,
      });
    }
  }
  if (multi) {
    for (const r of oldC.allRows) {
      if (!r.must && r.result === "worse") {
        reasons.push({
          kind: "normal",
          text: `${r.m} got worse on all sites together (${r.L} ${placeWord(r.L)} lost, ${r.W} won; luck explains about ${fmt(r.lam)})`,
        });
      }
    }
  }
  for (const r of extraRows) {
    if (r.result === "worse" && (r.kind !== "speed" || target === "speed")) {
      const text =
        r.kind === "extra"
          ? `extra got worse on ${r.label} (${list(r.newV)} extra things, was ${list(r.oldV)})`
          : `speed got worse on ${r.label} (${list(r.newV)} minutes, was ${list(r.oldV)})`;
      reasons.push({ kind: r.kind, text });
    }
  }
  if (startC) reasons.push(...startReasons(startC, extraRows));
  return reasons;
}

// Reasons from the start builds: must-haves lost since the start, normal places and extra things worse than at the start.
function startReasons(startC, extraRows) {
  const reasons = [];
  if (startC.mustFire) {
    reasons.push({
      kind: "must-have",
      text: `${startC.mustL} must-have ${placeWord(startC.mustL)} lost since the start (${startC.mustDetail.join(", ")}; luck explains about ${fmt(startC.mustLam)}), worse than at the start`,
    });
  }
  for (const r of [...startC.rows, ...startC.allRows]) {
    if (!r.must && r.result === "worse") {
      reasons.push({
        kind: "normal",
        text: `${r.m} is worse than at the start on ${r.label} (${r.L} ${placeWord(r.L)} lost since the start, ${r.W} won; luck explains about ${fmt(r.lam)})`,
      });
    }
  }
  for (const r of extraRows) {
    if (r.startWorse) {
      reasons.push({
        kind: "extra",
        text: `extra is worse than at the start on ${r.label} (${list(r.newV)} extra things, at the start ${list(r.startV)})`,
      });
    }
  }
  return reasons;
}

// The lost places of the old comparison: must-haves (each one blocks KEEP), and normal places counted together (the pool test).
function lostPlaces(oldC) {
  const lostMust = [];
  const lostNormal = [];
  for (const r of oldC.rows) for (const e of r.lost) (r.must ? lostMust : lostNormal).push({ label: r.label, m: r.m, e });
  const Lall = lostNormal.length;
  const Dall = oldC.rows.filter((r) => !r.must).reduce((n, r) => n + r.D, 0);
  const lamAll = (Dall + 1) / LUCK_DIV;
  const tailAll = Lall ? poisTail(lamAll, Lall) : 1;
  const measuresLost = new Set(lostNormal.map((x) => x.m)).size;
  return {
    lostMust,
    lostNormal,
    Lall,
    lamAll,
    measuresLost,
    poolFires: Lall > 0 && tailAll <= ALPHA_POOL,
    poolBlock: Lall > 0 && tailAll <= ALPHA_POOL_BLOCK,
  };
}

// The words of the pool test: small losses in many measures together.
function pooledText({ Lall, measuresLost, lamAll }) {
  return `small losses in many measures together: ${Lall} ${placeWord(Lall)} lost in ${measuresLost} ${measuresLost === 1 ? "measure" : "measures"}; luck explains about ${fmt(lamAll)}`;
}

// The sites where the target got better: its normal and must-have rows (all sites together too, when there are several), then extra things or speed.
function betterOnOf({ oldC, extraRows, multi, target }) {
  const betterOn = [];
  for (const r of [...oldC.rows, ...(multi ? oldC.allRows : [])]) if (r.m === target && r.tOk) betterOn.push(r.label);
  for (const r of extraRows) if (r.m === target && r.result === "better") betterOn.push(r.label);
  return betterOn;
}

// The blocks of the lost places: must-haves first (they block KEEP), then the normal ones.
function lostBlocks({ lostMust, lostNormal }, sources) {
  const blocks = [];
  if (lostMust.length) {
    blocks.push({
      title: "Lost must-have places",
      note: "Look at these first: did your change cause this?",
      items: lostMust.map(({ label, m, e }) => `${placeText(label, m, e, sources)}. Right in ${e.oldDir}, wrong in ${e.newDir}.`),
    });
  }
  if (lostNormal.length) {
    const shownLost = lostNormal
      .slice(0, 10)
      .map(({ label, m, e }) => `${placeText(label, m, e, sources)}. Right in ${e.oldDir}, wrong in ${e.newDir}.`);
    if (lostNormal.length > 10) shownLost.push(`and ${lostNormal.length - 10} more`);
    blocks.push({ title: "Lost places", items: shownLost });
  }
  return blocks;
}

// Up to max shaky places, the most wrong first, with the new builds they are wrong in.
function shakyItems(list, max, sources) {
  const txt = (x) => placeText(x.label, x.m, x.e, sources);
  const sorted = [...list].sort(
    (a, b) => b.e.builds.length - a.e.builds.length || b.e.shakyN - a.e.shakyN || cmp(txt(a), txt(b)),
  );
  const items = sorted
    .slice(0, max)
    .map((x) => `${txt(x)}: wrong in ${x.e.builds.length} of ${x.e.of} new builds (${x.e.builds.join(", ")}), ${x.e.shakyN} of ${copyWord(x.e.copies)}.`);
  if (sorted.length > max) items.push(`and ${sorted.length - max} more`);
  return items;
}

// Must-haves right in every old build and wrong in some new builds: luck can do this, and so can a change.
function shakyBlocks(shakyList, steadyN, sources) {
  const n = shakyList.length;
  if (!n) return [];
  return [
    {
      title: `Right before, now wrong in some builds: ${n} must-have ${placeWord(n)}`,
      note: `Right in every old build, wrong in a part of the new builds. Luck can do this, and your change can do this.${steadyN ? ` ${steadyN} ${placeWord(steadyN)} went the other way.` : ""}`,
      items: shakyItems(shakyList, 10, sources),
    },
  ];
}

// Must-haves right at the start and wrong in some new builds, without the ones already named against the old builds.
function startBlocks(startC, shakyList, sources) {
  if (!startC) return [];
  const seen = new Set(shakyList.map((x) => `${x.label}|${x.e.key}`));
  const startList = startC.rows
    .flatMap((r) => r.shaky.map((e) => ({ label: r.label, m: r.m, e })))
    .filter((x) => !seen.has(`${x.label}|${x.e.key}`));
  const startSteady = startC.rows.reduce((n, r) => n + r.steadier.length, 0);
  if (!startList.length) return [];
  return [
    {
      title: `Right at the start, now wrong in some builds: ${startList.length} must-have ${placeWord(startList.length)}`,
      note: `Earlier changes can have caused this too. When this number grows from change to change, the tool gets less steady.${startSteady ? ` ${startSteady} ${placeWord(startSteady)} went the other way.` : ""}`,
      items: shakyItems(startList, 5, sources),
    },
  ];
}

// Weighs one comparison: the reasons against it, the lost places and luck, the shaky places, and their blocks.
// Used by decide() and, in judgeTest, by the verdict of a test.
function weigh(ctx) {
  const { oldC, startC, sources } = ctx;
  const lost = lostPlaces(oldC);
  const reasons = reasonsOf(ctx);
  if (lost.poolFires) reasons.push({ kind: "pooled", text: pooledText(lost) });
  const betterOn = betterOnOf(ctx);
  const shakyList = oldC.rows.flatMap((r) => r.shaky.map((e) => ({ label: r.label, m: r.m, e })));
  const steadyN = oldC.rows.reduce((n, r) => n + r.steadier.length, 0);
  const blocks = [
    ...lostBlocks(lost, sources),
    ...shakyBlocks(shakyList, steadyN, sources),
    ...startBlocks(startC, shakyList, sources),
  ];
  return { reasons, lost, betterOn, nShaky: shakyList.length, blocks };
}

// The verdict of one comparison for its target, and its next step. Takes what weigh() found.
function verdictOf(w, ctx) {
  const { target, newN, sources } = ctx;
  const { reasons, lost, betterOn, nShaky } = w;
  const won = betterOn.length > 0;
  // After a loss: when the target was won, more new builds can tell luck from a real loss. revert: the REVERT text when not won.
  const lossNext = (revert) =>
    won && newN < 4
      ? `Next step: ${target} did get better, and luck can lose a place. If your change caused a loss, repair or undo it. If not, or if you are not sure, make one more new build per site with the same change, and compare again with all new builds.`
      : won
        ? `Next step: this is still lost with ${newN} new builds per site, so luck is unlikely. Undo the change, or the part of it that caused this.`
        : revert
          ? "Next step: undo the change that caused this, or the part of it named above, then review again."
          : `Next step: ${target} did not get clearly better, so more builds do not help. Undo the change, or repair it and test it as a new change.`;
  if (reasons.length) {
    return {
      exit: EXIT.REVERT,
      verdict: `REVERT: ${reasons[0].text}.${reasons.length > 1 ? ` ${plural(reasons.length - 1, "more reason")} below.` : ""}`,
      next: lossNext(true),
    };
  }
  if (lost.lostMust.length) {
    const n = lost.lostMust.length;
    const names = lost.lostMust.map(({ label, m, e }) => placeText(label, m, e, sources)).join("; ");
    const it = n === 1 ? "it" : "them";
    return {
      exit: EXIT.NO_PROOF,
      verdict: `NO PROOF: ${n} must-have ${n === 1 ? "place was" : "places were"} lost: ${names}. Look at ${it} first. If your change caused ${it}, undo the change.`,
      next: lossNext(false),
    };
  }
  if (lost.poolBlock) {
    const named = lost.lostNormal.slice(0, 3).map(({ label, m, e }) => placeText(label, m, e, sources));
    const more = lost.Lall - named.length;
    return {
      exit: EXIT.NO_PROOF,
      verdict: `NO PROOF: ${lost.Lall} ${placeWord(lost.Lall)} got worse and luck does not explain it well (about ${fmt(lost.lamAll)}): ${named.join("; ")}${more > 0 ? ` and ${more} more` : ""}.`,
      next: lossNext(false),
    };
  }
  if (betterOn.length) {
    return {
      exit: EXIT.KEEP,
      verdict: `KEEP: ${target} got better on ${betterOn.join(" and ")}${nShaky ? `. Nothing is lost in every new build, but ${shakyWords(nShaky)}.` : "; nothing got worse."}`,
      next: nShaky
        ? 'Next step: look at the list "Right before, now wrong in some builds". If your change can have caused one of these places, repair it and test it as a new change. If not, present the change to the person, as "Present" in .cursor/SKILLS/REVIEW-CHANGE.md says, and name these places.'
        : 'Next step: present the change to the person, as "Present" in .cursor/SKILLS/REVIEW-CHANGE.md says. Only their yes keeps the change and moves the record.',
    };
  }
  return {
    exit: EXIT.NO_PROOF,
    verdict: `NO PROOF: ${target} did not get clearly better on any site or on all sites together, and ${nShaky ? `nothing is lost in every new build, but ${shakyWords(nShaky)}.` : "nothing got worse."}`,
    next: "Next step: more builds do not help. Undo the change, or repair it and test it as a new change. Name the part you expect to gain with --in before you build.",
  };
}

// The words for "n must-haves are wrong in some of the new builds".
const shakyWords = (n) => `${n} must-have ${placeWord(n)} ${n === 1 ? "is" : "are"} wrong in some of them`;

// The target block: one line for each site, the extra things or speed, and a tip about the families.
function targetBlock({ target, inSet, oldC, extraRows, multi }) {
  const scope = inSet ? ` (in ${inSet.join(", ")})` : "";
  const targetItems = [];
  for (const r of [...oldC.rows, ...(multi ? oldC.allRows : [])].filter((x) => x.m === target)) {
    if (!r.tst) {
      targetItems.push(`${r.label}${scope}: no place has this measure.`);
      continue;
    }
    const t = r.tst;
    let verdictText;
    if (t.X0 === 0) {
      verdictText = inSet ? "Nothing to improve: no place in those ids was wrong before." : "Nothing to improve: no place was wrong before.";
    } else if (r.tOk) {
      verdictText = "Better.";
    } else {
      verdictText = `Not better: needs at least 1 won, no lost, won at least ${HALF} times the places wrong before, and luck must explain at most ${ALPHA_TARGET * 100} % of those wins.`;
    }
    targetItems.push(`${r.label}${scope}: places lost ${t.L}, won ${t.W}, wrong before ${t.X0}; luck explains about ${fmt(r.tLam)} wins. ${verdictText}`);
  }
  for (const r of extraRows.filter((x) => x.m === target)) {
    targetItems.push(
      r.notMeasured
        ? `${r.label}: not measured (meta.minutes is missing in some build).`
        : `${r.label}: old ${list(r.oldV)}, new ${list(r.newV)}: ${r.result}.`,
    );
  }
  const families = new Set();
  for (const r of oldC.rows) if (r.m === target && r.wrongFams) for (const f of r.wrongFams) families.add(f);
  if (!inSet && families.size > 1) {
    targetItems.push(
      `Tip: ${target} is wrong in ${families.size} families (${[...families].sort(cmp).slice(0, 6).join(", ")}). For the next change, name the one you expect to gain with --in <family> before you build.`,
    );
  }
  return targetItems.length ? { title: `Target: ${target}`, items: targetItems } : null;
}

// The blocks after the verdict: the target (when withTarget), what got worse and better, and the measure tables.
function restBlocks(ctx, withTarget) {
  const { target, oldC, startC, extraRows, all, multi, sources } = ctx;
  const blocks = [];
  const tb = withTarget ? targetBlock(ctx) : null;
  if (tb) blocks.push(tb);
  // What got worse and better: one line per measure
  const worseRows = [...oldC.rows, ...(multi ? oldC.allRows : []), ...extraRows].filter((r) => r.result === "worse");
  const worseLines = [
    ...worseRows.map((r) => changeLine(r, target)),
    ...(startC
      ? [...startC.rows, ...startC.allRows]
          .filter((r) => r.result === "worse")
          .map((r) => `${r.label}, ${r.m}: worse than at the start (${r.L} lost since the start, ${r.W} won).`)
      : []),
  ];
  if (worseLines.length) blocks.push({ title: "What got worse", items: worseLines });
  const betterRows = [...oldC.rows, ...(multi ? oldC.allRows : [])].filter(
    (r) => r.kind === "place" && !r.must && r.result === "better",
  );
  const betterMeasures = new Set(betterRows.map((r) => r.m));
  const wonExamples = oldC.rows
    .filter((r) => betterMeasures.has(r.m))
    .flatMap((r) => r.won.map((e) => ({ label: r.label, m: r.m, e })))
    .slice(0, 2)
    .map(({ label, m, e }) => `e.g. ${placeText(label, m, e, sources)}: was ${short(e.oldActual)}, now ${short(e.actual)}.`);
  // The table shows the counts, so the summary lines are left out when there are examples.
  const betterLines = wonExamples.length ? wonExamples : betterRows.map((r) => changeLine(r, target));
  if (betterLines.length) blocks.push({ title: "What got better", items: betterLines });
  // Tables: only what changed, unless --all
  const siteNames = [...new Set(oldC.rows.map((r) => r.label))];
  const note = "Only places that changed in all builds count. Totals also move by luck.";
  siteNames.forEach((site, i) => {
    const rows = [...oldC.rows.filter((r) => r.label === site), ...extraRows.filter((r) => r.label === site)];
    blocks.push(tableBlock(`Measures: ${site}`, rows, target, all, i === 0 ? note : null));
  });
  if (multi) blocks.push(tableBlock("Measures: all sites together", oldC.allRows, target, all));
  return blocks;
}

// The whole decision for one target: the verdict, the reasons and the blocks.
function decide(ctx) {
  const full = { ...ctx, multi: ctx.sites > 1 };
  const w = weigh(full);
  const v = verdictOf(w, full);
  return {
    ...v,
    blocks: [...w.blocks, ...restBlocks(full, true)],
    reasons: w.reasons,
    betterOn: w.betterOn,
    rows: ctx.oldC.rows,
    sources: ctx.sources,
  };
}

function notComparable(
  problems,
  title = "What to fix",
  verdict = null,
  next = "Next step: fix the problems listed below, then run the comparison again.",
) {
  return {
    exit: EXIT.NOT_COMPARABLE,
    verdict: verdict ?? `NOT COMPARABLE: ${plural(problems.length, "problem")}. Fix them, then run again.`,
    next,
    blocks: [{ title, items: problems }],
    reasons: [],
    betterOn: [],
    rows: [],
    sources: new Map(),
  };
}

// The frozen copy of each site, for the names of places. Only used when its copyId is the one the reviews name.
function loadSources(sites) {
  const out = new Map();
  for (const [site, g] of sites) {
    const rev = g.old[0] ?? g.new[0];
    const path = join(REPO, "Database", "review", site, String(rev.meta.width), "source.json");
    if (!existsSync(path)) continue;
    try {
      const data = JSON.parse(readFileSync(path, "utf8"));
      if (data.meta?.copyId === rev.meta.copyId) out.set(site, data);
    } catch {
      // A frozen copy that cannot be read gives no names; the check's own text is used instead.
    }
  }
  return out;
}

// The whole decision. Items are { path, data } or { path, error }. catalogue is { ids, mustHave } or null.
// Old against new is strict (same scope and check ids). Start against new is cut to the common sections.
export function judge({ oldItems, newItems, startItems = null, target, inIds = null, catalogue = null, all = false }) {
  const problems = [];
  const revs = [];
  const groups = [
    ["old", oldItems],
    ["new", newItems],
  ];
  if (startItems) groups.push(["start", startItems]);
  for (const [group, items] of groups) {
    for (const item of items) {
      const out = prepare(item, group);
      if (out.problems) problems.push(...out.problems);
      else revs.push(out.rev);
    }
  }
  const sites = new Map();
  for (const r of revs) {
    if (!sites.has(r.site)) sites.set(r.site, { old: [], new: [], start: [] });
    sites.get(r.site)[r.group].push(r);
  }
  const siteNames = [...sites.keys()].sort(cmp);
  const startCuts = new Map();
  for (const site of siteNames) {
    const g = sites.get(site);
    for (const k of ["old", "new", "start"]) g[k].sort(byBuild);
    problems.push(...siteProblems(site, g, ["old", "new"]));
    if (startItems) problems.push(...cutStart(site, g, startCuts));
  }
  problems.push(...targetProblems(target, revs, sites, catalogue));
  if (problems.length) return notComparable(problems);

  const mustHave = catalogue ? catalogue.mustHave : FALLBACK_MUST;
  const inSet = inIds ? [...inIds] : null;
  const hasStart = Boolean(startItems);
  const list = siteNames.map((site) => ({ site, g: sites.get(site), ref: sites.get(site).old[0] }));
  const oldC = comparison(list, "old", mustHave, target, inSet);
  const startC = hasStart
    ? comparison(
        siteNames.map((site) => startEntry(site, sites.get(site), startCuts.get(site))),
        "start",
        mustHave,
        target,
        null,
      )
    : null;
  const extraRows = siteNames.flatMap((site) => extraSpeedRows(site, sites.get(site), startCuts.get(site) ?? null));
  const newN = Math.min(...siteNames.map((site) => sites.get(site).new.length));
  return decide({
    target,
    inSet,
    oldC,
    startC,
    extraRows,
    sources: loadSources(sites),
    all,
    sites: siteNames.length,
    newN,
  });
}

// The start builds of one site against its new builds, cut to the common sections. Returns the problems;
// the cut is kept in cuts when there are none. A site without start builds has its problem named already.
function cutStart(site, g, cuts) {
  const problemsOfStart = startProblems(site, g);
  if (problemsOfStart.length || !g.new.length) return problemsOfStart;
  const cut = cutToCommon(site, "start", g.start, "new", g.new);
  cuts.set(site, cut);
  return cut.problems;
}

// One site as the start comparison reads it: the old builds as they are, the start and new builds cut to the common sections.
function startEntry(site, g, cut) {
  return { site, g: { old: g.old, new: cut.b, start: cut.a }, ref: cut.a[0] };
}

function alignTable(head, rows) {
  const widths = head.map((h, i) => Math.max(String(h).length, ...rows.map((r) => String(r[i]).length)));
  const line = (cells) =>
    cells
      .map((c, i) => String(c).padEnd(widths[i]))
      .join("  ")
      .trimEnd();
  return [line(head), line(widths.map((w) => "-".repeat(w))), ...rows.map(line)];
}

export function toText(report) {
  const out = [report.verdict, report.next, ""];
  for (const b of report.blocks) {
    if (!b.items.length && !b.table) continue;
    out.push(b.title);
    if (b.note) out.push(`  ${b.note}`);
    if (b.table) out.push(...alignTable(b.table.head, b.table.rows).map((l) => `  ${l}`));
    for (const it of b.items) out.push(`  - ${it}`);
    out.push("");
  }
  return out.join("\n");
}

function toMarkdown(report) {
  const out = [report.verdict, "", report.next, ""];
  for (const b of report.blocks) {
    if (!b.items.length && !b.table) continue;
    out.push(`## ${b.title}`, "");
    if (b.note) out.push(b.note, "");
    if (b.table) {
      out.push(`| ${b.table.head.join(" | ")} |`, `|${b.table.head.map(() => "---").join("|")}|`);
      for (const r of b.table.rows) out.push(`| ${r.join(" | ")} |`);
      out.push("");
    }
    for (const it of b.items) out.push(`- ${it}`);
    out.push("");
  }
  return out.join("\n");
}

// ---- guard: the branch may not change the review itself ----

const gitRun = (cwd, args) =>
  execFileSync("git", ["--no-optional-locks", "-C", cwd, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
const gitTry = (cwd, args) => {
  try {
    return gitRun(cwd, args);
  } catch {
    return null;
  }
};
const gitLines = (s) => (s ? s.split("\n").filter(Boolean) : []);

// The main the guard compares with: main on GitHub, else the local main. A commit on the local main is not approved by
// a person. Full names, because a tag named main would win over the branch.
export const mainRef = (top) =>
  gitTry(top, ["rev-parse", "--verify", "--quiet", "refs/remotes/origin/main^{commit}"]) === null ? "refs/heads/main" : "refs/remotes/origin/main";

// True when the record block of the register is not the one of the common ancestor. Text outside the block is free.
// An ancestor without the register has nothing to check.
function recordChanged(top, base, register) {
  const was = gitTry(top, ["show", `${base}:${register}`]);
  if (was === null) return false;
  const now = existsSync(join(top, register)) ? readFileSync(join(top, register), "utf8") : "";
  const block = (text) => recordBlock(text.replace(/\r/g, ""));
  return block(now) === null || block(now) !== block(was);
}

// Read-only. Returns { status: "ok" | "refused" | "skipped", files?, note? }. recordDirs are the folders of the builds that
// are compared with: a branch may add a build there, but may not change or delete one that is on main.
export function reviewGuard(cwd, recordDirs = []) {
  const skip = (note) => ({ status: "skipped", note: `Guard skipped: ${note}` });
  if (gitTry(cwd, ["rev-parse", "--is-inside-work-tree"]) !== "true") return skip("this is not a git repository.");
  // Git reads the paths after -- from the folder it runs in, so every other call runs at the top of the repository.
  const top = gitTry(cwd, ["rev-parse", "--show-toplevel"]);
  const main = mainRef(top);
  if (gitTry(top, ["rev-parse", "--verify", "--quiet", `${main}^{commit}`]) === null) {
    return skip("there is no main branch to compare with.");
  }
  if (!gitTry(top, ["ls-tree", "--name-only", main, "--", "scripts/review/lib"])) {
    return skip("main has no scripts/review/lib/ yet, so there is no review on main to compare with.");
  }
  const base = gitTry(top, ["merge-base", main, "HEAD"]);
  if (!base) return skip("this branch has no common ancestor with main.");
  // Folders outside the repository are left out. The real paths decide, so a link counts as its target.
  const real = (p) => (existsSync(p) ? realpathSync(p) : resolve(p));
  const records = recordDirs
    .map((d) => relative(real(top), real(d)).split(sep).join("/"))
    .filter((r) => r && r.split("/")[0] !== "..");
  // A new file in a record folder is fine, so the record folders are left out of the guard paths (the record rule decides).
  const guardPaths = [...GUARD_PATHS, ...records.map((r) => `:(exclude)${r}`)];
  const changed = new Set([
    ...gitLines(gitTry(top, ["diff", "--name-only", base, "--", ...guardPaths])),
    ...gitLines(gitTry(top, ["ls-files", "--others", "--exclude-standard", "--", ...guardPaths])),
    ...records.flatMap((r) => gitLines(gitTry(top, ["diff", "--name-only", "--no-renames", "--diff-filter=a", base, "--", r]))),
  ]);
  if (recordChanged(top, base, REGISTER)) changed.add(REGISTER_FILE);
  // The register of a lane is guarded too, once it is on main.
  if (LANE && recordChanged(top, base, `${RUNS}/REGISTER.md`)) changed.add(`${RUNS}/REGISTER.md (the record block)`);
  if (changed.size) return { status: "refused", files: [...changed].sort(cmp) };
  return { status: "ok" };
}

const SPEED_VERDICT = "NOT COMPARABLE: --old and --start do not name the builds of the record.";
const SPEED_NEXT = "Next step: copy these two lines from the record block of review-runs/REGISTER.md into the command.";

// The speed commands: the folders must be the builds of the record, or the page would show KEEP for other builds.
// The guard answers first. Then --old must name the --old folders of the record, and --start (left out: the --old
// folders) the --start folders of the record. Read-only. options: places, guard.
export function speedGuard(oldDirs, startDirs, options = {}) {
  const places = options.places ?? PLACES;
  const answer = (options.guard ?? reviewGuard)(HERE, [...oldDirs, ...startDirs].map((d) => resolve(d)));
  if (answer.status === "refused") return answer;
  const reg = readRegister(places);
  if (reg.problems.length) {
    return { status: "refused", title: "What to fix", verdict: "NOT COMPARABLE: the record block of the register cannot be read.", next: "Next step: fix the record block of the register by hand, then run again.", files: reg.problems };
  }
  const old = oldDirs.map((d) => resolve(d));
  const start = startDirs.length ? startDirs.map((d) => resolve(d)) : old;
  if (sameSet(old, reg.old) && sameSet(start, reg.start)) return answer;
  const line = (flag, folders) => `--${flag} ${folders.map((p) => shown(p, places)).join(",")}`;
  return {
    status: "refused",
    title: "The lines to copy",
    verdict: SPEED_VERDICT,
    next: SPEED_NEXT,
    files: [line("old", reg.old), line("start", reg.start)],
  };
}

// The measure ids and the must-have ids of lib/measures.mjs, or null when that file is missing.
export async function loadCatalogue() {
  const path = join(HERE, "lib", "measures.mjs");
  if (!existsSync(path)) return null;
  const mod = await import(pathToFileURL(path).href);
  if (!Array.isArray(mod.MEASURES)) throw new Error(`${path} has no MEASURES array`);
  return {
    ids: mod.MEASURES.map((m) => m.id),
    mustHave: new Set(mod.MEASURES.filter((m) => m.group === "missing" || m.id === "native").map((m) => m.id)),
  };
}

// ---- judging a test: the spots of a problem, the builds before, and the new builds ----

const GROUP_KEYS = ["old", "new", "start"];
const WHERE = { old: "before this test", new: "in this test", start: "at the start" };
const RIGHT = "right";
const TEST_RULE = "The command --test takes one test folder and --all, and no other flag.";
const TEST_USAGE = "Usage: node scripts/review/compare.mjs --test <problem>/<test> [--all]";
const GUARD_VERDICT =
  "NOT COMPARABLE: this branch changes the review itself or the record (files). Only a person can approve that, in a merge of its own.";
const GUARD_NEXT =
  "Next step: take the changes to the review files and the record out of this branch, or ask a person to approve them in a merge of their own. If a person approved and merged them already, push main to GitHub first.";
const EXIT_OF = { HELPS: EXIT.KEEP, KEEP: EXIT.KEEP, REVERT: EXIT.REVERT, "NO PROOF": EXIT.NO_PROOF, "NOT FIXED": EXIT.NOT_FIXED };

// A report for a test that cannot be judged: NOT COMPARABLE, with what to fix. Its lists stay empty.
function testNotComparable(problems, problem = null, test = null, verdict = null, next = null) {
  const report = notComparable(problems, "What to fix", verdict, next ?? "Next step: fix the problems listed below, then run the test again.");
  return {
    ...report,
    problem,
    test,
    kind: test ? test.kind : null,
    from: null,
    spots: [],
    proof: { counted: 0, repaired: 0, chance: 1 },
    groups: [],
    left: [],
    result: null,
    guardNote: null,
    word: "NOT COMPARABLE",
  };
}

// The guard of a test: the folders of the record may not change on this branch. Read-only, as reviewGuard.
function testGuardOf(options, places) {
  const reg = readRegister(places);
  return (options.guard ?? reviewGuard)(HERE, [...reg.old, ...reg.start]);
}

// The builds of the record as the builds before, the start as in a full test.
function recordBefore(places) {
  const record = readRegister(places);
  const start = sameSet(record.start, record.old) ? null : record.start;
  return { old: record.old, start, from: "the record" };
}

// The builds a test is judged against: as beforeOf gives them, or the record's builds when against is "record". No start builds when empty.
function beforeFor(problem, test, places, against) {
  const found = against === "record" ? recordBefore(places) : beforeOf(problem, test, places);
  return { ...found, start: found.start && found.start.length ? found.start : null };
}

// What is wrong with the files of the test itself: its bet.md, its repairs, the record and the list. Empty when all is well.
function testFileProblems(problem, test, places) {
  const out = [];
  const bet = join(test.dir, "bet.md");
  if (!existsSync(bet)) out.push(`${shown(test.dir, places)} has no bet.md. Write the bet first, then make the builds.`);
  else if (readFileSync(bet, "utf8").includes(WRITE)) out.push(`The bet.md in ${shown(test.dir, places)} still holds [WRITE. Write the bet first.`);
  for (const id of test.repairs ?? []) {
    if (!problem.list.spots.some((s) => s.id === id)) out.push(`${id} is a repair of ${test.name}, but it is not a spot of this problem. Take it out of test.json.`);
  }
  return [...out, ...readRegister(places).problems, ...listProblems(problem, places)];
}

// Adds one prepared review to the group of its site.
function addPrepared(sites, rev) {
  if (!sites.has(rev.site)) sites.set(rev.site, { old: [], new: [], start: [] });
  sites.get(rev.site)[rev.group].push(rev);
}

// The prepared reviews of the three groups, by site: Map(site, { old, new, start }), oldest first, and the problems of the reviews that cannot be used.
function preparedSites(groupDirs) {
  const problems = [];
  const sites = new Map();
  for (const group of GROUP_KEYS) {
    for (const dir of groupDirs[group]) {
      const out = prepare(loadItem(dir), group);
      if (out.problems) problems.push(...out.problems);
      else addPrepared(sites, out.rev);
    }
  }
  for (const g of sites.values()) for (const k of GROUP_KEYS) g[k].sort(byBuild);
  return { problems, sites };
}

// The prepared groups of one site: empty lists when the site has no review in a group.
function groupsOf(sites, site) {
  return sites.get(site) ?? { old: [], new: [], start: [] };
}

// The sections a review holds, as text; null when its scope is the whole page.
function scopeOf(rev) {
  return Array.isArray(rev.meta.scope) ? rev.meta.scope.map(String) : null;
}

// What a build lacks of the sections a test needs, as text; "" when it has them all. needed null means the whole page.
function lackOf(scope, needed) {
  if (needed === null) return scope === null ? "" : "the whole page";
  if (scope === null) return "";
  const lacking = needed.filter((s) => !scope.includes(s));
  if (!lacking.length) return "";
  return `${lacking.length === 1 ? "section" : "sections"} ${list(lacking)}`;
}

// One message for each group of a site that has fewer than two builds.
function fewProblems(site, g, keys) {
  return keys
    .filter((k) => g[k].length < 2)
    .map((k) => `Site ${site} has ${plural(g[k].length, "build")} ${WHERE[k]}, and it needs at least 2 to be compared. Give ${site} at least 2 builds ${WHERE[k]}.`);
}

// The new builds of a site must hold the sections that the test needs: each build that lacks one is named.
function sectionProblems(revs, needed, places) {
  const out = [];
  for (const r of revs) {
    const lack = lackOf(scopeOf(r), needed);
    if (lack) out.push(`${shown(dirname(r.path), places)} does not hold ${lack}, which this test needs. Build that site again with them.`);
  }
  return out;
}

// The strict checks inside one group of a site: the same copy, scope and ruler, no build twice, and the same check ids.
function withinProblems(site, g, group) {
  return [...copyProblems(site, g[group], COPY_FIELDS), ...duplicateProblems(site, g, [group]), ...idProblems(site, g[group])];
}

// The problems of one site before the cut: enough builds, the sections, the strict checks inside each group, and the copies of all of them.
function strictSiteProblems(site, g, needed, hasStart, places) {
  const keys = hasStart ? GROUP_KEYS : ["old", "new"];
  const builds = keys.flatMap((k) => g[k]);
  return [
    ...fewProblems(site, g, keys),
    ...sectionProblems(g.new, needed, places),
    ...keys.flatMap((k) => withinProblems(site, g, k)),
    ...copyProblems(site, builds, ["copyId", "ruler", "width"]),
    ...newIsEarlierProblem(site, g, keys.filter((k) => k !== "new")),
  ];
}

// The cut of one site: its old builds and its start builds, each against its new builds and cut to what both hold.
function cutSite(site, g, hasStart) {
  const old = cutToCommon(site, "old", g.old, "new", g.new);
  const start = hasStart ? cutToCommon(site, "start", g.start, "new", g.new) : null;
  return { problems: [...old.problems, ...(start ? start.problems : [])], old, start };
}

// Problems for new builds that also stand in another test of this problem: the same address and the same publishing time.
function sharedBuildProblems(problem, test, newDirs, siteNames, places) {
  const mine = reviewsOf(newDirs, places).filter((r) => !r.problem);
  const out = [];
  for (const other of problem.tests) {
    if (other.dir === test.dir) continue;
    const theirDirs = [...buildsOf(other.dir, siteNames).bySite.values()].flat();
    for (const r of reviewsOf(theirDirs, places)) {
      if (r.problem) continue;
      for (const m of mine) {
        if (r.meta.url === m.meta.url && r.meta.publishedAt === m.meta.publishedAt) {
          out.push(`${shown(m.dir, places)} is also a build of ${other.name} (same address and publishing time). Make a new build with the change.`);
        }
      }
    }
  }
  return out;
}

// The state of a spot in a build is built when it is not "not built".
const builtFlags = (states) => states.filter((s) => s.state !== "not built").map((s) => s.state === RIGHT);

// The luck rate of the spots: the larger of the rate of the comparison and the share of the counted spots that differ inside a group.
function spotRho(oldC, counted) {
  if (!counted.length) return oldC.rho;
  const inside = counted.reduce((n, s) => n + groupChance(builtFlags(s.before)) + groupChance(builtFlags(s.now)), 0);
  return Math.max(oldC.rho, inside / counted.length);
}

// The chance that luck alone makes a counted spot right in every new build: rho / 16 when no build before had it right, else ((r + 1) / (k + 2)) ^ n.
// Hand check: right in 1 of 2 builds before (k = 2, r = 1) and in 2 new builds (n = 2): (2 / 4) ^ 2 = 0.25.
function spotChance(s, rho) {
  const flags = builtFlags(s.before);
  const r = flags.filter(Boolean).length;
  if (r === 0) return rho / LUCK_DIV;
  return ((r + 1) / (flags.length + 2)) ** s.now.length;
}

// The rows of the spots: the states in the builds before and in the new builds, and what each one counts for.
function spotRowsOf(problem, test, beforeStates, nowStates) {
  const named = (id) => test.kind === "full" || (test.repairs ?? []).includes(id);
  return problem.list.spots.map((spot) => {
    const before = beforeStates.get(spot.id) ?? [];
    const now = nowStates.get(spot.id) ?? [];
    const built = before.some((s) => s.state !== "not built");
    const rightBefore = before.length > 0 && before.every((s) => s.state === RIGHT);
    const counted = named(spot.id) && built && !rightBefore;
    return {
      spot,
      before,
      now,
      named: named(spot.id),
      built,
      rightBefore,
      counted,
      repaired: counted && isFixed(now),
      broken: rightBefore && now.length > 0 && now.every((s) => s.state === "wrong"),
    };
  });
}

// The proof: luck alone repairs the repaired spots with the chance `chance`. It holds when one spot is repaired and that chance is at most ALPHA_TARGET.
// Hand check: one counted spot, right in 1 of 2 builds before and in 2 of 2 new builds: lam = 0.25, poisTail(0.25, 1) = 1 - e^-0.25 = 22 %, so no proof.
function proofOf(rows, rho) {
  const counted = rows.filter((r) => r.counted);
  const repaired = counted.filter((r) => r.repaired).length;
  const lam = counted.reduce((n, r) => n + spotChance(r, rho), 0);
  const chance = poisTail(lam, repaired);
  return { counted: counted.length, repaired, chance, holds: repaired >= 1 && chance <= ALPHA_TARGET };
}

// The table of the spots: one row for each spot, with its section, part, copies and the states before and now.
function spotsBlock(rows) {
  const head = ["Spot", "Section", "Part", "Copies", "Before", "Now"];
  const data = rows.map((r) => [
    r.spot.id,
    `${r.spot.section} "${r.spot.sectionName}"`,
    r.spot.what,
    r.spot.items.length,
    statesText(r.before) || "-",
    statesText(r.now) || "-",
  ]);
  return { title: "Spots", items: [], table: { head, rows: data } };
}

// The sections a review holds: its scope, or every section of its frozen copy when its scope is the whole page.
function heldBy(rev, places) {
  if (scopeOf(rev) !== null) return scopeOf(rev);
  const frames = loadSource(rev.site, rev.meta.width, places).frames;
  return frames.filter((f) => f.type === "section").map((f) => String(f.id));
}

// The sections that the new builds hold and no build before holds.
function firstBuiltOf(oldRevs, newRevs, places) {
  const held = new Set(oldRevs.flatMap((r) => heldBy(r, places)));
  return [...new Set(newRevs.flatMap((r) => heldBy(r, places)))].filter((s) => !held.has(s)).sort(cmp);
}

// One entry of the report for each site: the cut reviews before and now, their common sections, and the first built sections.
function groupEntry(site, cut, g, places) {
  return {
    site,
    before: cut.a,
    now: cut.b,
    common: commonScopeOf(cut.a[0].meta.scope, cut.b[0].meta.scope),
    firstBuilt: firstBuiltOf(g.old, g.new, places),
  };
}

// The text of a REVERT for listed spots that were right in every build before and are wrong in every new build.
function brokenText(ids) {
  if (ids.length === 1) return `REVERT: ${ids[0]} was right in every build before and is wrong in every new build.`;
  return `REVERT: ${list(ids)} were right in every build before and are wrong in every new build.`;
}

// The text of NOT FIXED: the listed spots that are not right in every new build, with how many new builds are right.
function notFixedText(rows) {
  const bad = rows.filter((r) => !isFixed(r.now));
  const parts = bad.map((r) => `${r.spot.id} (right in ${r.now.filter((s) => s.state === RIGHT).length} of ${r.now.length})`);
  return `NOT FIXED: ${bad.length} of ${rows.length} spots ${bad.length === 1 ? "is" : "are"} not right in every new build: ${parts.join(", ")}.`;
}

// The sentence for the named spots that no build before held: they cannot count as repaired. Empty when there are none.
function notCountedText(rows) {
  const ids = rows.filter((r) => r.named && !r.built).map((r) => r.spot.id);
  return ids.length ? ` Not counted, because no build before held its section: ${list(ids)}.` : "";
}

// The sentence for listed spots that are right in every new build, but that no build before held and the pass does not name.
function rightTooText(rows) {
  const ids = rows.filter((r) => !r.named && !r.built && isFixed(r.now)).map((r) => r.spot.id);
  return ids.length ? ` Right too, but no build before held its section: ${list(ids)}.` : "";
}

// The text of a NO PROOF from the proof: nothing repaired, or repaired but luck can do that.
function proofText(c) {
  const repaired = c.proof.repaired;
  const notCounted = notCountedText(c.rows);
  if (repaired === 0) {
    const named = c.full ? "" : " that it names";
    return `NO PROOF: ${c.test.name} repaired no spot${named}.${notCounted}`;
  }
  const pct = Math.round(c.proof.chance * 100);
  return `NO PROOF: ${plural(repaired, "spot")} ${repaired === 1 ? "is" : "are"} repaired, but luck alone can do that (chance ${pct} %).${notCounted}`;
}

// The text of HELPS: what the pass repaired, what is right now, the spots no build before held, and the broken spots luck can explain.
function helpsText(c) {
  const n = c.rows.length;
  const repaired = c.rows.filter((r) => r.repaired).map((r) => r.spot.id);
  const right = c.rows.filter((r) => isFixed(r.now)).map((r) => r.spot.id);
  const notYet = c.rows.filter((r) => !isFixed(r.now)).map((r) => r.spot.id);
  const head = `HELPS: ${c.test.name} repaired ${plural(repaired.length, "spot")} (${repaired.join(", ")}).`;
  const status = notYet.length
    ? `Of the ${plural(n, "spot")} on the list, ${right.length} ${right.length === 1 ? "is" : "are"} right in every new build. Not yet: ${notYet.join(", ")}.`
    : `${n === 1 ? "The only spot on the list is" : `All ${n} spots on the list are`} right in every new build.`;
  const broken = c.brokenIds.length ? ` Broken in every new build, and luck can do that: ${c.brokenIds.join(", ")}.` : "";
  return `${head}${notCountedText(c.rows)}${rightTooText(c.rows)} ${status}${broken}`;
}

// The text of KEEP: every listed spot is right in every new build, with the spots of each site.
function keepText(c) {
  const n = c.rows.length;
  const perSite = c.siteNames.map((site) => `${site} ${c.rows.filter((r) => r.spot.site === site).length || "none"}`);
  const tail = c.w.nShaky ? `. Nothing is lost in every new build, but ${shakyWords(c.w.nShaky)}.` : "; nothing got worse.";
  return `KEEP: ${n === 1 ? "the only spot is" : `all ${n} spots are`} right in every new build (${perSite.join(", ")})${tail}`;
}

// The verdict word and text of a test, in the order of the table "The verdict of a test".
function testVerdict(c) {
  if (c.w.reasons.length) return { word: "REVERT", verdict: verdictOf(c.w, c.ctx).verdict };
  if (c.brokenLuck) return { word: "REVERT", verdict: brokenText(c.brokenIds) };
  if (c.full && c.rows.some((r) => !isFixed(r.now))) return { word: "NOT FIXED", verdict: notFixedText(c.rows) };
  if (c.w.lost.lostMust.length || c.w.lost.poolBlock) return { word: "NO PROOF", verdict: verdictOf(c.w, c.ctx).verdict };
  if (!c.proof.holds) return { word: "NO PROOF", verdict: proofText(c) };
  return c.full ? { word: "KEEP", verdict: keepText(c) } : { word: "HELPS", verdict: helpsText(c) };
}

// The next step: HELPS commits first, KEEP and NOT FIXED name nextStep (of the problem with this result), REVERT and NO PROOF say what to try.
function testNext(c, word, memProblem, places) {
  if (word === "HELPS") return `Next step: commit this change on your branch. ${nextStep(memProblem, places)}`;
  if (word === "KEEP" || word === "NOT FIXED") return `Next step: ${nextStep(memProblem, places)}`;
  const repaired = c.proof.repaired > 0;
  if (repaired && c.newN < 4) {
    return "Next step: spots were repaired, and luck can lose a place. If your change caused a loss, undo or repair it. If not, or if you are not sure, make one more new build per site with the same change, and compare again with all new builds.";
  }
  if (repaired) return `Next step: this is still so with ${c.newN} new builds per site, so luck is unlikely. Undo the change, or the part of it that caused this.`;
  return c.full
    ? "Next step: more builds do not help. Undo the change, and write in PROBLEM.md what you learned."
    : "Next step: more builds do not help. Undo the change of this pass, and write in PROBLEM.md what you learned.";
}

// The comparison, the verdict and the report of a test whose builds are cut to what they share.
function judgedReport(t) {
  const { problem, test, places, before, siteNames, newDirs, cuts, hasStart, builds, sites } = t;
  const mustHave = t.catalogue ? t.catalogue.mustHave : FALLBACK_MUST;
  const oldList = siteNames.map((site) => ({
    site,
    g: { old: cuts.get(site).old.a, new: cuts.get(site).old.b, start: [] },
    ref: cuts.get(site).old.a[0],
  }));
  const oldC = comparison(oldList, "old", mustHave, "speed", null);
  const startList = hasStart
    ? siteNames.map((site) => ({
        site,
        g: { old: cuts.get(site).old.a, new: cuts.get(site).start.b, start: cuts.get(site).start.a },
        ref: cuts.get(site).start.a[0],
      }))
    : null;
  const startC = hasStart ? comparison(startList, "start", mustHave, "speed", null) : null;
  const extraRows = siteNames.flatMap((site) =>
    extraSpeedRows(site, { old: cuts.get(site).old.a, new: cuts.get(site).old.b, start: [] }, cuts.get(site).start),
  );
  const newN = Math.min(...siteNames.map((site) => groupsOf(sites, site).new.length));
  const ctx = {
    target: "speed",
    inSet: null,
    oldC,
    startC,
    extraRows,
    sources: loadSources(sites),
    all: t.all,
    sites: siteNames.length,
    multi: siteNames.length > 1,
    newN,
  };
  const w = weigh(ctx);
  const rows = spotRowsOf(
    problem,
    test,
    spotStates(problem.list.spots, reviewsOf(before.old, places)),
    spotStates(problem.list.spots, reviewsOf(newDirs, places)),
  );
  const rho = spotRho(oldC, rows.filter((r) => r.counted));
  const proof = proofOf(rows, rho);
  const brokenIds = rows.filter((r) => r.broken).map((r) => r.spot.id);
  const safe = rows.filter((r) => r.rightBefore).length;
  const brokenLuck = brokenIds.length > 0 && poisTail((safe * rho) / LUCK_DIV, brokenIds.length) <= ALPHA_TARGET;
  const c = { w, ctx, test, full: test.kind === "full", rows, proof, brokenIds, brokenLuck, newN, siteNames };
  const v = testVerdict(c);
  const result = {
    verdict: v.word,
    exit: EXIT_OF[v.word],
    record: readRegister(places).old.map((p) => shown(p, places)),
    builds: newDirs.map((d) => shown(d, places)),
    right: rows.filter((r) => isFixed(r.now)).map((r) => r.spot.id),
  };
  const memProblem = { ...problem, tests: problem.tests.map((x) => (x.name === test.name ? { ...x, result } : x)) };
  const groups = siteNames.map((site) => groupEntry(site, cuts.get(site).old, groupsOf(sites, site), places));
  const blocks = [
    spotsBlock(rows),
    ...w.blocks,
    ...restBlocks(ctx, false),
    { title: "Built for the first time", items: groups.flatMap((g) => g.firstBuilt.map((s) => `${g.site} section ${s}: no build before holds it, so its spots cannot count as repaired.`)) },
    { title: "Builds that did not count", items: builds.left.map((n) => `${n}: not judged. Only folders <site>-<number> count.`) },
  ];
  return {
    exit: EXIT_OF[v.word],
    verdict: v.verdict,
    next: testNext({ ...c, proof, newN }, v.word, memProblem, places),
    blocks,
    reasons: w.reasons,
    rows: oldC.rows,
    sources: ctx.sources,
    problem,
    test,
    kind: test.kind,
    from: before.from,
    spots: rows.map((r) => ({ spot: r.spot, before: r.before, now: r.now, counted: r.counted, repaired: r.repaired, broken: r.broken })),
    proof: { counted: proof.counted, repaired: proof.repaired, chance: proof.chance },
    groups,
    left: builds.left,
    result,
    guardNote: t.guardNote,
    word: v.word,
  };
}

// Judges one test: its verdict, its report, and the reasons. Writes nothing. options: places, guard, all, catalogue, against.
// Returns the report of decide() with the fields of "The report of judgeTest" in the specification.
export async function judgeTest(testDir, options = {}) {
  const places = options.places ?? PLACES;
  const opened = openTest(testDir, places);
  if (opened.problems) return testNotComparable(opened.problems);
  const { problem, test } = opened;
  if (isClosed(problem, places)) {
    return testNotComparable([`${problem.name} is closed: a person approved its change, and the record moved to its builds. A new problem needs another name.`], problem, test);
  }
  if (!problem.list) return testNotComparable([`${problem.name} has no spots.json. Run problem.mjs --name ${problem.name} first.`], problem, test);
  const guard = testGuardOf(options, places);
  if (guard.status === "refused") return testNotComparable(guard.files, problem, test, GUARD_VERDICT, GUARD_NEXT);
  const before = beforeFor(problem, test, places, options.against);
  const needed = neededSections(problem, test.kind, places);
  const siteNames = [...needed.keys()];
  if (!siteNames.length) return testNotComparable(["The list has no spots, so there is no site to judge."], problem, test);
  const builds = buildsOf(test.dir, siteNames);
  const newDirs = siteNames.flatMap((site) => builds.bySite.get(site));
  const hasStart = before.start !== null;
  const prep = preparedSites({ old: before.old, new: newDirs, start: before.start ?? [] });
  const problems = [...testFileProblems(problem, test, places), ...prep.problems];
  for (const site of siteNames) {
    problems.push(...strictSiteProblems(site, groupsOf(prep.sites, site), needed.get(site), hasStart, places));
  }
  problems.push(...sharedBuildProblems(problem, test, newDirs, siteNames, places));
  if (problems.length) return testNotComparable(problems, problem, test);
  const cuts = new Map(siteNames.map((site) => [site, cutSite(site, groupsOf(prep.sites, site), hasStart)]));
  problems.push(...[...cuts.values()].flatMap((c) => c.problems));
  if (problems.length) return testNotComparable(problems, problem, test);
  const catalogue = options.catalogue === undefined ? await loadCatalogue() : options.catalogue;
  return judgedReport({
    problem, test, places, before, siteNames, newDirs, cuts, hasStart, builds, sites: prep.sites,
    catalogue, all: options.all ?? false, guardNote: guard.note ?? null,
  });
}

// The command --test: judges one test, then writes its verdict.md, its result in test.json and the block of PROBLEM.md.
// NOT COMPARABLE writes nothing. Returns the exit code.
async function testCommand(argv, options) {
  const folder = argv[argv.indexOf("--test") + 1];
  if (!folder || folder.startsWith("--")) {
    console.error(TEST_USAGE);
    return EXIT.NOT_COMPARABLE;
  }
  if (argv.some((a) => a.startsWith("--") && a !== "--test" && a !== "--all")) {
    console.error(TEST_RULE);
    return EXIT.NOT_COMPARABLE;
  }
  const places = options.places ?? PLACES;
  const report = await judgeTest(folder, { places, guard: options.guard, all: argv.includes("--all") });
  if (report.guardNote) console.log(`${report.guardNote}\n`);
  console.log(toText(report));
  if (report.exit === EXIT.NOT_COMPARABLE) return report.exit;
  writeFileSync(join(report.test.dir, "verdict.md"), toMarkdown(report));
  // BROKEN.md: every broken place of the test, for the agent, written next to the verdict.
  const catalogue = await loadCatalogue();
  writeFileSync(join(report.test.dir, "BROKEN.md"), brokenFileText(report.groups, report.sources, catalogue.mustHave));
  saveResult(report.test, { ...report.result, at: new Date().toISOString() }, places);
  const reopened = openTest(report.test.dir, places);
  const problems = reopened.problems ?? writeBlock(reopened.problem, places);
  for (const p of problems) console.error(`PROBLEM.md was not written: ${p}`);
  return report.exit;
}

// ---- self-test: synthetic reviews written to a temp folder, then judged by the real code ----

const T = true;
const F = false;
const SITE_A = "zeppelin-cat";
const SITE_B = "towmotive";

const chk = (m, id, ok, o = {}) => ({
  id,
  measure: m,
  part: "p",
  family: o.fam ?? null,
  slot: o.fam ? (o.slot ?? 0) : null,
  section: "04",
  component: null,
  expected: `${m} ${id}`,
  actual: ok === true ? `${m} ${id}` : "missing",
  ok,
  follows: o.follows ?? null,
});
const plain = (m, arr) =>
  arr.map((x, i) =>
    x !== null && typeof x === "object" ? chk(m, `${m}|${i}`, x.ok, { follows: x.follows }) : chk(m, `${m}|${i}`, x),
  );
const fam = (m, famName, slot, arr) =>
  arr.map((x, i) => chk(m, `${m}|${famName}|${slot}|${i}`, x, { fam: famName, slot }));

// A check in section `sec`, for the cases of different sections (chk puts every check in section 04).
const inSec = (sec, m, id, ok, o = {}) => ({ ...chk(m, id, ok, o), section: sec });

const DEFAULT_ARRAYS = () => ({
  gap: [T, T, T, T],
  "text-there": [T, T, T],
  size: [T, T, T, T, T],
  "text-colour": [T, T, T, T, T, T, T, T, T, T],
});

function review(site, n, checks, o = {}) {
  const meta = {
    site,
    width: 1440,
    scope: null,
    copyId: "c1",
    ruler: "r1",
    url: `https://ex.test/${site}/${n}`,
    publishedAt: `2026-12-26T1${n}:00`,
    valid: true,
    reason: null,
    ...(o.meta ?? {}),
  };
  if (o.minutes !== undefined) meta.minutes = o.minutes;
  return { meta, totals: o.totals ?? {}, checks, findings: [], extra: o.extra ?? [], couldNotCheck: [] };
}

// o: arr (measure -> ok list, overrides defaults), add (extra checks), minutes, extra, totals, meta
function std(site, n, o = {}) {
  const arrays = { ...DEFAULT_ARRAYS(), ...(o.arr ?? {}) };
  const checks = Object.entries(arrays).flatMap(([m, a]) => plain(m, a));
  checks.push(...(o.add ?? []));
  return review(site, n, checks, o);
}

// A normal measure with 30 places that differ inside each group (luck is high). Builds 1 and 3 are one
// group's first build, 2 and 4 the second: places 0..29 alternate between the two builds. Places 60..62 are
// lost in the new builds (right in the old builds, wrong in the new ones).
function shade(n, side) {
  const out = [];
  for (let i = 0; i < 100; i++) {
    let ok = T;
    if (i < 30) ok = n % 2 === 1 ? i % 2 === 0 : i % 2 === 1;
    if (side === "new" && i >= 60 && i <= 62) ok = F;
    out.push(chk("shade", `shade|${i}`, ok));
  }
  return out;
}

function selfCases() {
  const OLD = [1, 2];
  const NEW = [3, 4];
  const grid = (ns, gen = () => ({})) => [SITE_A, SITE_B].flatMap((site) => ns.map((n) => std(site, n, gen(site, n))));
  const gapOld = () => ({ arr: { gap: [F, F, F, F] } });
  const cases = [
    {
      name: "clear gain on both sites",
      want: 0,
      target: "gap",
      old: grid(OLD, gapOld),
      neu: grid(NEW),
      expect: ["nothing got worse"],
      absent: ["now wrong in some builds"],
    },
    {
      name: "target better, text-colour lost 5 of 10",
      want: 1,
      target: "gap",
      old: grid(OLD, gapOld),
      neu: grid(NEW, () => ({ arr: { "text-colour": [T, T, T, T, T, F, F, F, F, F] } })),
      expect: ["make one more new build per site"],
    },
    {
      name: "up on one site, down on the other",
      want: 1,
      target: "gap",
      old: grid(OLD, (s) => (s === SITE_A ? gapOld() : {})),
      neu: grid(NEW, (s) => (s === SITE_B ? { arr: { gap: [F, F, F, F] } } : {})),
    },
    {
      name: "gain too small: 1 of 4 wrong places won",
      want: 3,
      target: "gap",
      old: grid(OLD, gapOld),
      neu: grid(NEW, () => ({ arr: { gap: [T, F, F, F] } })),
    },
    { name: "no change", want: 3, target: "gap", old: grid(OLD), neu: grid(NEW), expect: ["before you build"] },
    {
      name: "one lost text (must-have) while gap won",
      want: 1,
      target: "gap",
      old: grid(OLD, gapOld),
      neu: grid(NEW, () => ({ arr: { "text-there": [F, T, T] } })),
      expect: ["Look at these first: did your change cause this?"],
    },
    { name: "missing second build", want: 2, target: "gap", old: grid([1], gapOld), neu: grid(NEW) },
    { name: "same build reviewed twice", want: 2, target: "gap", old: grid(OLD, gapOld), neu: grid([3, 3]) },
    {
      name: "another ruler",
      want: 2,
      target: "gap",
      old: grid(OLD, gapOld),
      neu: grid(NEW, (s, n) => (s === SITE_A && n === 4 ? { meta: { ruler: "r2" } } : {})),
    },
    {
      name: "another copyId",
      want: 2,
      target: "gap",
      old: grid(OLD, gapOld),
      neu: grid(NEW, (s, n) => (s === SITE_A && n === 4 ? { meta: { copyId: "c2" } } : {})),
    },
    {
      name: "invalid review",
      want: 2,
      target: "gap",
      old: grid(OLD, (s, n) => (s === SITE_A && n === 1 ? { meta: { valid: false, reason: "page did not finish loading" } } : {})),
      neu: grid(NEW),
    },
    { name: "unknown target", want: 2, target: "nonsense", old: grid(OLD), neu: grid(NEW) },
    {
      name: "a check that turned null counts as wrong (must-have lost)",
      want: 1,
      target: "gap",
      old: grid(OLD, gapOld),
      neu: grid(NEW, () => ({ arr: { "text-there": [null, T, T] } })),
    },
    {
      name: "speed faster, same accuracy",
      want: 0,
      target: "speed",
      old: grid(OLD, (s, n) => ({ minutes: [20, 21][n - 1] })),
      neu: grid(NEW, (s, n) => ({ minutes: [12, 13][n - 3] })),
    },
    {
      name: "speed target, equal minutes",
      want: 3,
      target: "speed",
      old: grid(OLD, (s, n) => ({ minutes: [14, 15][n - 1] })),
      neu: grid(NEW, (s, n) => ({ minutes: [14, 15][n - 3] })),
    },
    {
      name: "speed target, only one new build is faster",
      want: 3,
      target: "speed",
      old: grid(OLD, (s, n) => ({ minutes: [20, 21][n - 1] })),
      neu: grid(NEW, (s, n) => ({ minutes: [12, 21][n - 3] })),
    },
    {
      name: "speed faster, one must-have lost",
      want: 1,
      target: "speed",
      old: grid(OLD, (s, n) => ({ minutes: [20, 21][n - 1] })),
      neu: grid(NEW, (s, n) => ({ minutes: [12, 13][n - 3], arr: { "text-there": [F, T, T] } })),
    },
    {
      name: "speed worse, not the target",
      want: 0,
      target: "gap",
      old: grid(OLD, (s, n) => ({ minutes: [12, 13][n - 1], arr: { gap: [F, F, F, F] } })),
      neu: grid(NEW, (s, n) => ({ minutes: [20, 21][n - 3] })),
    },
    {
      name: "extra things grew by 3",
      want: 1,
      target: "gap",
      old: grid(OLD, gapOld),
      neu: grid(NEW, (s, n) => ({ extra: n >= 3 ? [{}, {}, {}] : [] })),
    },
    {
      name: "a measure with of 0 is left out",
      want: 0,
      target: "gap",
      old: grid(OLD, () => ({ arr: { gap: [F, F, F, F] }, totals: { ghost: { passed: 0, failed: 0, notMeasured: 0, of: 0 } } })),
      neu: grid(NEW, () => ({ totals: { ghost: { passed: 0, failed: 0, notMeasured: 0, of: 0 } } })),
    },
    { name: "perfect target stays perfect", want: 3, target: "size", old: grid(OLD), neu: grid(NEW) },
    { name: "speed target without minutes", want: 2, target: "speed", old: grid(OLD), neu: grid(NEW, gapOld) },
    {
      name: "site only in the new group",
      want: 2,
      target: "gap",
      old: grid(OLD, gapOld).filter((r) => r.meta.site === SITE_A),
      neu: grid(NEW),
    },
    {
      name: "one lost place on each site (2 lost in one measure), quiet builds: revert by the pooled test",
      want: 1,
      target: "gap",
      old: grid(OLD, () => ({ arr: { gap: [F, F, F, F], "text-colour": [T, T, T, T, T, F, F, F, F, F] } })),
      neu: grid(NEW, () => ({ arr: { "text-colour": [F, T, T, T, T, T, F, F, F, F] } })),
      expect: ["small losses in many measures together: 2 places lost in 1 measure"],
    },
    {
      name: "one normal place with 14 copies lost, quiet builds: revert",
      want: 1,
      target: "gap",
      old: grid(OLD, (s) => (s === SITE_A ? { add: fam("shadow", "F1", 0, Array(14).fill(T)) } : {})),
      neu: grid(NEW, (s) => (s === SITE_A ? { add: fam("shadow", "F1", 0, Array(14).fill(F)) } : {})),
    },
    {
      name: "three places lost and none won, quiet builds: revert",
      want: 1,
      target: "gap",
      old: grid(OLD, () => ({ arr: { border: [T, T, T] } })),
      neu: grid(NEW, () => ({ arr: { border: [F, F, F] } })),
    },
    {
      name: "two of two places lost, quiet builds: revert",
      want: 1,
      target: "gap",
      old: grid(OLD, () => ({ arr: { radius: [T, T] } })),
      neu: grid(NEW, () => ({ arr: { radius: [F, F] } })),
    },
    {
      name: "two places lost, one on each site, quiet builds: revert",
      want: 1,
      target: "gap",
      old: grid(OLD, () => ({ arr: { radius: [T, T] } })),
      neu: grid(NEW, () => ({ arr: { radius: [F, T] } })),
    },
    {
      name: "luck high, 3 lost places: no revert",
      want: 3,
      target: "gap",
      old: grid(OLD, (s, n) => ({ add: shade(n, "old") })),
      neu: grid(NEW, (s, n) => ({ add: shade(n, "new") })),
    },
    {
      name: "luck zero, one lost gap place: revert",
      want: 1,
      target: "gap",
      old: grid(OLD),
      neu: grid(NEW, () => ({ arr: { gap: [F, T, T, T] } })),
    },
    {
      name: "one lost must-have copy of 14, quiet builds: revert",
      want: 1,
      target: "gap",
      old: grid(OLD, () => ({ add: fam("text-there", "T1", 0, Array(14).fill(T)) })),
      neu: grid(NEW, () => ({ add: fam("text-there", "T1", 0, [F, ...Array(13).fill(T)]) })),
    },
    {
      name: "a check that fails only because it follows another: not counted",
      want: 3,
      target: "gap",
      old: grid(OLD),
      neu: grid(NEW, () => ({ arr: { "text-there": [{ ok: F, follows: "gap|x" }, T, T] } })),
    },
    {
      name: "--in with a hit: KEEP",
      want: 0,
      target: "gap",
      inIds: ["F1"],
      old: grid(OLD, () => ({ arr: { gap: [] }, add: [0, 1, 2, 3].flatMap((s) => fam("gap", "F1", s, [F])) })),
      neu: grid(NEW, () => ({ arr: { gap: [] }, add: [0, 1, 2, 3].flatMap((s) => fam("gap", "F1", s, [s < 2])) })),
    },
    {
      name: "--in without a hit: NO PROOF",
      want: 3,
      target: "gap",
      inIds: ["F1"],
      old: grid(OLD, () => ({ arr: { gap: [F, F, F, F] }, add: [0, 1, 2, 3].flatMap((s) => fam("gap", "F1", s, [F])) })),
      neu: grid(NEW, () => ({ add: [0, 1, 2, 3].flatMap((s) => fam("gap", "F1", s, [F])) })),
      expect: ["Not better"],
    },
    {
      name: "same data without --in: KEEP (the wins are outside F1)",
      want: 0,
      target: "gap",
      old: grid(OLD, () => ({ arr: { gap: [F, F, F, F] }, add: [0, 1, 2, 3].flatMap((s) => fam("gap", "F1", s, [F])) })),
      neu: grid(NEW, () => ({ add: [0, 1, 2, 3].flatMap((s) => fam("gap", "F1", s, [F])) })),
    },
    {
      name: "--in with nothing wrong before: NO PROOF",
      want: 3,
      target: "gap",
      inIds: ["F1"],
      old: grid(OLD, () => ({ arr: { gap: [F, F, F, F] }, add: [0, 1, 2, 3].flatMap((s) => fam("gap", "F1", s, [T])) })),
      neu: grid(NEW, () => ({ add: [0, 1, 2, 3].flatMap((s) => fam("gap", "F1", s, [T])) })),
      expect: ["no place in those ids was wrong before"],
    },
    {
      name: "--start worse while --old is the same: revert",
      want: 1,
      target: "gap",
      start: grid([5, 6]),
      old: grid(OLD, () => ({ arr: { "text-there": [F, T, T] } })),
      neu: grid(NEW, () => ({ arr: { "text-there": [F, T, T] } })),
      expect: ["worse than at the start"],
    },
    {
      name: "one lost must-have place on one site blocks KEEP: NO PROOF",
      want: 3,
      target: "gap",
      old: grid(OLD, gapOld),
      neu: grid(NEW, (s) => (s === SITE_A ? { arr: { "text-there": [F, T, T] } } : {})),
      expect: ["NO PROOF: 1 must-have place was lost: ", "Look at it first. If your change caused it, undo the change."],
    },
    {
      name: "one lost normal place, one flipped place of luck, gap won: no KEEP (NO PROOF)",
      want: 3,
      target: "gap",
      old: grid(OLD, (s, n) => ({ arr: { gap: [F, F, F, F], radius: n === 2 && s === SITE_A ? [F, T] : [T, T] } })),
      neu: grid(NEW, (s) => ({ arr: { radius: s === SITE_A ? [T, F] : [T, T] } })),
      expect: ["NO PROOF: 1 place got worse and luck does not explain it well (about 0.1): radius on zeppelin-cat"],
    },
    {
      name: "three new builds, a place wrong in all three: lost (revert)",
      want: 1,
      target: "gap",
      old: grid(OLD, () => ({ arr: { gap: [F, F, F, F], radius: [T, T] } })),
      neu: grid([3, 4, 5], () => ({ arr: { radius: [F, F] } })),
      expect: ["make one more new build per site"],
    },
    {
      name: "target better, one must-have place lost in both new builds: not luck yet", want: 3, target: "gap",
      old: grid(OLD, (s) => ({ arr: { gap: [F, F, F, F], "graphic-there": s === SITE_A ? [T] : [] } })),
      neu: grid(NEW, (s) => ({ arr: { "graphic-there": s === SITE_A ? [F] : [] } })),
      expect: ["make one more new build per site", "Lost must-have places"],
      absent: ["Right before, now wrong in some builds"],
    },
    {
      name: "target better, the same place right in the third new build: not lost", want: 0, target: "gap",
      old: grid(OLD, (s) => ({ arr: { gap: [F, F, F, F], "graphic-there": s === SITE_A ? [T] : [] } })),
      neu: grid([3, 4, 5], (s, n) => ({ arr: { "graphic-there": s === SITE_A ? [n === 5 ? T : F] : [] } })),
    },
    {
      name: "target better, the same place lost in all four new builds: still lost", want: 3, target: "gap",
      old: grid(OLD, (s) => ({ arr: { gap: [F, F, F, F], "graphic-there": s === SITE_A ? [T] : [] } })),
      neu: grid([3, 4, 5, 6], (s) => ({ arr: { "graphic-there": s === SITE_A ? [F] : [] } })),
      expect: ["still lost with 4 new builds per site"],
    },
    {
      name: "target not better, one must-have place lost in both new builds: more builds do not help", want: 3, target: "size",
      old: grid(OLD, (s) => ({ arr: { "graphic-there": s === SITE_A ? [T] : [] } })),
      neu: grid(NEW, (s) => ({ arr: { "graphic-there": s === SITE_A ? [F] : [] } })),
      expect: ["more builds do not help"],
    },
    {
      name: "three new builds, a place wrong in one of three: not lost, gap won (KEEP)",
      want: 0,
      target: "gap",
      old: grid(OLD, () => ({ arr: { gap: [F, F, F, F], radius: [T, T] } })),
      neu: grid([3, 4, 5], (s, n) => ({ arr: { radius: n === 5 ? [F, F] : [T, T] } })),
    },
    {
      name: "must-have target: 3 of 5 texts missing in both old builds, all back in both new: KEEP",
      want: 0,
      target: "text-there",
      old: grid(OLD, () => ({ arr: { "text-there": [F, F, F, T, T] } })),
      neu: grid(NEW, () => ({ arr: { "text-there": [T, T, T, T, T] } })),
      expect: ["won 3, wrong before 3"],
    },
    {
      name: "must-have target: one of the 3 texts back in one new build only: NO PROOF",
      want: 3,
      target: "text-there",
      old: grid(OLD, () => ({ arr: { "text-there": [F, F, F, T, T] } })),
      neu: grid(NEW, (s, n) => ({ arr: { "text-there": n === 3 ? [T, F, F, T, T] : [F, F, F, T, T] } })),
    },
    {
      name: "must-have target: 6 copies of one text missing, 2 back in both new builds: NO PROOF",
      want: 3,
      target: "text-there",
      old: grid(OLD, () => ({ arr: { "text-there": [] }, add: fam("text-there", "T6", 0, Array(6).fill(F)) })),
      neu: grid(NEW, () => ({ arr: { "text-there": [] }, add: fam("text-there", "T6", 0, [T, T, F, F, F, F]) })),
    },
    {
      name: "must-have target: 6 copies of one text missing, 4 back in both new builds: KEEP",
      want: 0,
      target: "text-there",
      old: grid(OLD, () => ({ arr: { "text-there": [] }, add: fam("text-there", "T6", 0, Array(6).fill(F)) })),
      neu: grid(NEW, () => ({ arr: { "text-there": [] }, add: fam("text-there", "T6", 0, [T, T, T, T, F, F]) })),
    },
    {
      name: "must-have target: 3 texts back in both new builds, one graphic-there place lost in both: not KEEP",
      want: 3,
      target: "text-there",
      old: grid(OLD, (s) => ({ arr: { "text-there": [F, F, F], "graphic-there": s === SITE_A ? [T] : [] } })),
      neu: grid(NEW, (s) => ({ arr: { "text-there": [T, T, T], "graphic-there": s === SITE_A ? [F] : [] } })),
      expect: ["NO PROOF: 1 must-have place was lost: "],
    },
    {
      name: "must-have target: 3 texts of one family back, --in that family: KEEP",
      want: 0,
      target: "text-there",
      inIds: ["TF"],
      old: grid(OLD, () => ({ arr: { "text-there": [] }, add: [0, 1, 2].flatMap((s) => fam("text-there", "TF", s, [F])) })),
      neu: grid(NEW, () => ({ arr: { "text-there": [] }, add: [0, 1, 2].flatMap((s) => fam("text-there", "TF", s, [T])) })),
      expect: ["won 3, wrong before 3"],
    },
    {
      name: "start equal to old, real new builds: KEEP",
      want: 0,
      target: "gap",
      old: grid(OLD, gapOld),
      start: grid(OLD, gapOld),
      neu: grid(NEW),
    },
    {
      name: "one site's new builds are its old builds again: not a new build, NOT COMPARABLE",
      want: 2,
      target: "gap",
      old: grid(OLD, gapOld),
      neu: [...grid(NEW).filter((r) => r.meta.site === SITE_A), ...grid(OLD, gapOld).filter((r) => r.meta.site === SITE_B)],
      expect: [`Site ${SITE_B}: `, "is not a new build. It is the same build as"],
    },
    {
      name: "target better, a must-have place right in both old builds, wrong in one new build: shaky, KEEP", want: 0, target: "gap",
      old: grid(OLD, (s) => ({ arr: { gap: [F, F, F, F], "graphic-there": s === SITE_A ? [T] : [] } })),
      neu: grid(NEW, (s, n) => ({ arr: { "graphic-there": s === SITE_A ? [n === 3 ? F : T] : [] } })),
      expect: ["Right before, now wrong in some builds: 1 must-have place", "wrong in 1 of 2 new builds", "present the change to the person"], absent: ["nothing got worse"],
    },
    {
      name: "the same, plus a must-have place wrong in one old build and right in both new: steadier, not listed", want: 0, target: "gap",
      old: grid(OLD, (s, n) => ({ arr: { gap: [F, F, F, F], "graphic-there": s === SITE_A ? [T] : [], "graphic-right": s === SITE_A ? [n === 1 ? F : T] : [] } })),
      neu: grid(NEW, (s, n) => ({ arr: { "graphic-there": s === SITE_A ? [n === 3 ? F : T] : [], "graphic-right": s === SITE_A ? [T] : [] } })),
      expect: ["Right before, now wrong in some builds: 1 must-have place", "1 place went the other way"], absent: ["graphic-right on"],
    },
    {
      name: "a must-have check that is wrong only because it follows another, in one new build: not shaky", want: 0, target: "gap",
      old: grid(OLD, (s) => ({ arr: { gap: [F, F, F, F], "graphic-there": s === SITE_A ? [T] : [] } })),
      neu: grid(NEW, (s, n) => ({ arr: { "graphic-there": s === SITE_A ? [n === 3 ? { ok: F, follows: "gap|x" } : T] : [] } })),
      absent: ["now wrong in some builds"],
    },
    {
      name: "with start builds: right at the start, wrong in one old and one new build: block 2 only", want: 0, target: "gap",
      old: grid(OLD, (s, n) => ({ arr: { gap: [F, F, F, F], "graphic-there": s === SITE_A ? [n === 1 ? T : F] : [] } })),
      neu: grid(NEW, (s, n) => ({ arr: { "graphic-there": s === SITE_A ? [n === 3 ? F : T] : [] } })),
      start: grid([5, 6], (s) => ({ arr: { gap: [F, F, F, F], "graphic-there": s === SITE_A ? [T] : [] } })),
      expect: ["Right at the start, now wrong in some builds: 1 must-have place"], absent: ["Right before, now wrong"],
    },
    {
      name: "target not better, a must-have place right in both old builds, wrong in one new build: not KEEP", want: 3, target: "size",
      old: grid(OLD, (s) => ({ arr: { "graphic-there": s === SITE_A ? [T] : [] } })),
      neu: grid(NEW, (s, n) => ({ arr: { "graphic-there": s === SITE_A ? [n === 3 ? F : T] : [] } })),
      expect: ["Right before, now wrong in some builds: 1 must-have place"], absent: ["nothing got worse"],
    },
    // Start builds with fewer sections than the new builds: compared on the common sections, not against the rest.
    {
      name: "start holds fewer sections: compared on the common sections, KEEP",
      want: 0,
      target: "gap",
      old: grid(OLD, () => ({ meta: { scope: ["04", "06"] }, arr: { gap: [F, F, F, F] }, add: [inSec("06", "gap", "g6", F)] })),
      neu: grid(NEW, () => ({ meta: { scope: ["04", "06"] }, add: [inSec("06", "gap", "g6", T)] })),
      start: grid([5, 6], () => ({ meta: { scope: ["04"] }, arr: { gap: [F, F, F, F] } })),
      expect: ["KEEP:", "nothing got worse"],
    },
    {
      name: "start holds fewer sections: a loss since the start in a common section is still REVERT",
      want: 1,
      target: "gap",
      old: grid(OLD, () => ({ meta: { scope: ["04", "06"] }, arr: { "text-there": [F, T, T] } })),
      neu: grid(NEW, () => ({ meta: { scope: ["04", "06"] }, arr: { "text-there": [F, T, T] } })),
      start: grid([5, 6], () => ({ meta: { scope: ["04"] } })),
      expect: ["lost since the start", "worse than at the start"],
    },
    {
      // The place lost in section 06 is outside the start's scope, so it is not counted against the start.
      name: "start holds fewer sections: a loss in a section the start does not hold is not counted against it",
      want: 3,
      target: "gap",
      old: grid(OLD, () => ({ meta: { scope: ["04", "06"] }, add: [inSec("06", "text-there", "t6", F)] })),
      neu: grid(NEW, () => ({ meta: { scope: ["04", "06"] }, add: [inSec("06", "text-there", "t6", F)] })),
      start: grid([5, 6], () => ({ meta: { scope: ["04"] } })),
      expect: ["NO PROOF:"],
      absent: ["since the start"],
    },
    {
      name: "start lacks a check that the new builds have, and it is not a neighbour: NOT COMPARABLE",
      want: 2,
      target: "gap",
      old: grid(OLD, () => ({ meta: { scope: ["04", "06"] }, add: [inSec("04", "gap", "x4", T)] })),
      neu: grid(NEW, () => ({ meta: { scope: ["04", "06"] }, add: [inSec("04", "gap", "x4", T)] })),
      start: grid([5, 6], () => ({ meta: { scope: ["04"] } })),
      expect: ["in one group only"],
    },
    {
      name: "the new builds lack a check that the start has, and it is not a neighbour: NOT COMPARABLE",
      want: 2,
      target: "gap",
      old: grid(OLD),
      neu: grid(NEW),
      start: grid([5, 6], () => ({ add: [inSec("04", "gap", "s4", T)] })),
      expect: ["in one group only"],
    },
    {
      // A neighbour check (with set) that only the new builds have is allowed.
      name: "start lacks a neighbour check (with set) that the new builds have: allowed, KEEP",
      want: 0,
      target: "gap",
      old: grid(OLD, () => ({ arr: { gap: [F, F, F, F] }, add: [{ ...inSec("04", "gap", "nb", T), with: 2 }] })),
      neu: grid(NEW, () => ({ add: [{ ...inSec("04", "gap", "nb", T), with: 2 }] })),
      start: grid([5, 6], () => ({ arr: { gap: [F, F, F, F] } })),
      expect: ["KEEP:"],
    },
    {
      name: "old and new with other scopes: NOT COMPARABLE",
      want: 2,
      target: "gap",
      old: grid(OLD, () => ({ meta: { scope: ["04"] } })),
      neu: grid(NEW),
      expect: ["differ in scope"],
    },
    {
      name: "start builds from another frozen copy: NOT COMPARABLE",
      want: 2,
      target: "gap",
      old: grid(OLD, gapOld),
      neu: grid(NEW),
      start: grid([5, 6], () => ({ meta: { copyId: "c2" } })),
      expect: ["differ in copyId"],
    },
  ];
  return cases;
}

// The command: --target takes only speed, a refusing guard stops the run, and no --target is refused.
async function commandCases(root) {
  const write = (tag, reviews) =>
    reviews.map((data, i) => {
      const d = join(root, `cmd-${tag}-${i}`);
      mkdirSync(d);
      writeFileSync(join(d, "review.json"), JSON.stringify(data));
      return d;
    });
  // Speed: the old builds take 20 and 21 minutes, the new builds 12 and 13, on both sites.
  const old = write("old", [SITE_A, SITE_B].flatMap((site) => [1, 2].map((n) => std(site, n, { minutes: 19 + n }))));
  const neu = write("new", [SITE_A, SITE_B].flatMap((site) => [3, 4].map((n) => std(site, n, { minutes: 9 + n }))));
  const base = ["--old", old.join(","), "--new", neu.join(",")];
  const okGuard = () => ({ status: "ok" });
  const refusing = () => ({ status: "refused", files: ["scripts/review/lib/a.mjs"] });
  // Loaded here, not at the top: the review code is not needed to judge a command.
  const { inventedPlaces, inventRegister } = await import("./selftest-builds.mjs");
  // An invented register: its record block names the --old folders, and --start the start folders (the --old ones when not given).
  const recordOf = (tag, start = old) => {
    const places = inventedPlaces(join(root, `reg-${tag}`));
    inventRegister(places, { old, start });
    return places;
  };
  const same = recordOf("same"); // both lines of the record are the old builds
  const other = recordOf("other", neu); // the --start line names the new builds
  const startLine = `--start ${neu.join(",")}`;
  const oldLine = `--old ${old.join(",")}`;
  const cases = [
    {
      name: "command: --target gap is refused",
      want: 2,
      args: [...base, "--target", "gap"],
      guard: okGuard,
      places: same,
      expect: (r) => r.err.includes("--target takes only speed."),
    },
    {
      name: "command: --start left out while both lines of the record are equal: KEEP",
      want: 0,
      args: [...base, "--target", "speed"],
      guard: okGuard,
      places: same,
      expect: (r) => r.out.startsWith("KEEP:"),
    },
    {
      name: "command: --old and --start as the lines of the record: KEEP",
      want: 0,
      args: [...base, "--start", old.join(","), "--target", "speed"],
      guard: okGuard,
      places: same,
      expect: (r) => r.out.startsWith("KEEP:"),
    },
    {
      name: "command: --start left out while the lines of the record differ: exit 2, names the --start line",
      want: 2,
      args: [...base, "--target", "speed"],
      guard: okGuard,
      places: other,
      expect: (r) => r.out.includes("NOT COMPARABLE: --old and --start do not name the builds of the record.") && r.out.includes(startLine),
    },
    {
      name: "command: --old names other builds than the record: exit 2, names the --old line",
      want: 2,
      args: ["--old", neu.join(","), "--new", old.join(","), "--target", "speed"],
      guard: okGuard,
      places: same,
      expect: (r) => r.out.includes("do not name the builds of the record") && r.out.includes(oldLine),
    },
    {
      name: "command: a refusing guard stops the run, before the record is read",
      want: 2,
      args: [...base, "--target", "speed"],
      guard: refusing,
      places: other,
      expect: (r) => r.out.includes("changes the review itself") && !r.out.includes("do not name the builds of the record"),
    },
    {
      name: "command: --target speed is judged (faster: KEEP)",
      want: 0,
      args: [...base, "--target", "speed"],
      guard: okGuard,
      places: same,
      expect: (r) => r.out.startsWith("KEEP:"),
    },
    {
      name: "command: a refusing guard stops the run",
      want: 2,
      args: [...base, "--target", "speed"],
      guard: refusing,
      places: same,
      expect: (r) => r.out.includes("changes the review itself"),
    },
    {
      name: "command: no --target is refused with the usage",
      want: 2,
      args: base,
      guard: okGuard,
      places: same,
      expect: (r) => r.err.startsWith("Usage:"),
    },
  ];
  let failed = 0;
  for (const c of cases) {
    const r = await caught(() => main(c.args, { guard: c.guard, places: c.places }));
    const ok = r.code === c.want && c.expect(r);
    if (!ok) failed++;
    console.log(`${ok ? "ok" : "FAIL"} ${c.name}: exit ${r.code}, want ${c.want}`);
  }
  return failed;
}

function guardCases(root) {
  const git2 = (cwd, args) =>
    execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", "-C", cwd, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  const put = (dir, rel, text) => {
    mkdirSync(dirname(join(dir, rel)), { recursive: true });
    writeFileSync(join(dir, rel), text);
  };
  const commit = (dir, msg) => {
    git2(dir, ["add", "-A"]);
    git2(dir, ["commit", "-q", "-m", msg]);
  };
  const branch = (dir) => git2(dir, ["checkout", "-q", "-b", "feat"]);
  const repo = (name, lib = true) => {
    const dir = join(root, name);
    put(dir, lib ? "scripts/review/lib/a.mjs" : "README.md", lib ? "export const a = 1;\n" : "x\n");
    git2(dir, ["init", "-q", "-b", "main"]);
    commit(dir, "main");
    return dir;
  };
  const rec = "Database/review/site/1/review.json";
  const recDir = (dir) => join(dir, "Database", "review", "site", "1");
  const review = (dir) => join(dir, "scripts", "review");
  const has = (x) => (r) => (r.files ?? []).includes(x);
  const cases = [];
  // The first three cases run from the top folder and from scripts/review: the guard answers the same from both.
  for (const sub of ["", join("scripts", "review")]) {
    const n = cases.length;
    const from = (dir) => join(dir, sub);
    const where = sub ? " from scripts/review" : "";
    cases.push(
      {
        name: `guard${where}: committed change under scripts/review is refused`, want: "refused", check: has("scripts/review/lib/a.mjs"),
        run: () => { const dir = repo(`g-c${n}`); branch(dir); put(dir, "scripts/review/lib/a.mjs", "export const a = 2;\n"); commit(dir, "change"); return reviewGuard(from(dir)); },
      },
      {
        name: `guard${where}: uncommitted new file under scripts/review is refused`, want: "refused", check: has("scripts/review/new.mjs"),
        run: () => { const dir = repo(`g-u${n}`); put(dir, "scripts/review/new.mjs", "x\n"); return reviewGuard(from(dir)); },
      },
      { name: `guard${where}: no change to the review is ok`, want: "ok", check: () => true, run: () => reviewGuard(from(repo(`g-k${n}`))) },
    );
  }
  cases.push(
    {
      name: "guard: a changed review.json in a record folder on main is refused, uncommitted", want: "refused", check: has(rec),
      run: () => { const dir = repo("g-rec-changed"); put(dir, rec, "{}\n"); commit(dir, "record"); branch(dir); put(dir, rec, '{"x":1}\n'); return reviewGuard(review(dir), [recDir(dir)]); },
    },
    {
      name: "guard: a review.json renamed inside its record folder on main is refused", want: "refused", check: has(rec),
      run: () => { const dir = repo("g-rec-renamed"); put(dir, rec, "{}\n"); commit(dir, "record"); branch(dir); git2(dir, ["mv", rec, "Database/review/site/1/review-old.json"]); commit(dir, "rename"); return reviewGuard(review(dir), [recDir(dir)]); },
    },
    {
      name: "guard: a new record folder on the branch is ok", want: "ok", check: () => true,
      run: () => { const dir = repo("g-rec-new"); branch(dir); put(dir, rec, "{}\n"); commit(dir, "new record"); return reviewGuard(review(dir), [recDir(dir)]); },
    },
    {
      name: "guard: a record folder outside the repository is left out", want: "ok", check: () => true,
      run: () => { mkdirSync(join(root, "outside-record")); return reviewGuard(review(repo("g-rec-outside")), [join(root, "outside-record")]); },
    },
    {
      name: "guard: a record folder reached through a link into the repository counts", want: "refused", check: has(rec),
      run: () => {
        const dir = repo("g-rec-link");
        put(dir, rec, "{}\n");
        commit(dir, "record");
        branch(dir);
        put(dir, rec, '{"x":1}\n');
        symlinkSync(recDir(dir), join(root, "link-record"));
        return reviewGuard(review(dir), [join(root, "link-record")]);
      },
    },
    {
      name: "guard: main without scripts/review/lib is skipped with a note", want: "skipped", check: (r) => typeof r.note === "string",
      run: () => { const dir = repo("g-nolib", false); put(dir, "scripts/review/x.mjs", "x\n"); return reviewGuard(dir); },
    },
    {
      name: "guard: a folder that is not a git repository is skipped", want: "skipped", check: (r) => typeof r.note === "string",
      run: () => { mkdirSync(join(root, "g-plain")); return reviewGuard(join(root, "g-plain")); },
    },
    {
      // The real command from another folder, with the copy of this file under test and its lib folder. The review
      // folders named in the command need not exist: the guard answers first.
      name: "guard: the real command from another folder refuses a changed docs/requirements.md", want: "exit 2",
      check: (r) => r.out.includes("NOT COMPARABLE") && r.out.includes("docs/requirements.md"),
      run: () => {
        const dir = join(root, "g-real");
        put(dir, "docs/requirements.md", "a\n");
        put(dir, "scripts/review/compare.mjs", readFileSync(fileURLToPath(import.meta.url), "utf8"));
        cpSync(join(HERE, "lib"), join(dir, "scripts", "review", "lib"), { recursive: true });
        git2(dir, ["init", "-q", "-b", "main"]);
        commit(dir, "main");
        branch(dir);
        put(dir, "docs/requirements.md", "b\n");
        commit(dir, "change");
        const args = ["--old", "no-old", "--new", "no-new", "--target", "speed"];
        const p = spawnSync(process.execPath, [join(dir, "scripts", "review", "compare.mjs"), ...args], { cwd: root, encoding: "utf8" });
        return { status: `exit ${p.status}`, out: `${p.stdout}${p.stderr}` };
      },
    },
  );
  // The register: its record block may not change on the branch. Text outside the block is free.
  const REG = "review-runs/REGISTER.md";
  const register = ({ old = "review-runs/x/towmotive-1/review", minutes = 14, note = "" } = {}) => [
    "# Register", "", "<!-- record:start -->", "_Written by the test._", "", "```",
    `--old ${old}`, `--start ${old}`, "```", `Minutes: ${minutes}`, "<!-- record:end -->", note, "",
  ].join("\n");
  // A repository whose main holds the register, with the branch made from it.
  const withRegister = (name, text) => {
    const dir = repo(name);
    put(dir, REG, text);
    commit(dir, "register");
    branch(dir);
    return dir;
  };
  cases.push(
    {
      name: "guard: a changed record block of the register (the --old line) is refused, the register is named", want: "refused", check: has(REGISTER_FILE),
      run: () => { const dir = withRegister("g-reg-old", register()); put(dir, REG, register({ old: "review-runs/other/review" })); commit(dir, "block"); return reviewGuard(dir); },
    },
    {
      name: "guard: a changed number inside the record block is refused, uncommitted", want: "refused", check: has(REGISTER_FILE),
      run: () => { const dir = withRegister("g-reg-num", register()); put(dir, REG, register({ minutes: 15 })); return reviewGuard(dir); },
    },
    {
      name: "guard: a note outside the record block is ok", want: "ok", check: () => true,
      run: () => { const dir = withRegister("g-reg-note", register()); put(dir, REG, register({ note: "A note of the agent, outside the block." })); commit(dir, "note"); return reviewGuard(dir); },
    },
    {
      name: "guard: a deleted register is refused, the register is named", want: "refused", check: has(REGISTER_FILE),
      run: () => { const dir = withRegister("g-reg-deleted", register()); git2(dir, ["rm", "-q", REG]); commit(dir, "deleted"); return reviewGuard(dir); },
    },
    {
      name: "guard: a register that main does not have yet is ok", want: "ok", check: () => true,
      run: () => { const dir = repo("g-reg-new"); branch(dir); put(dir, REG, register({ minutes: 9 })); commit(dir, "new register"); return reviewGuard(dir); },
    },
    {
      // The local main is ahead of origin/main: its commit is not approved by a person, so the branch is refused.
      name: "guard: a review file committed on the local main, while origin/main is older, is refused and named", want: "refused", check: has("scripts/review/lib/a.mjs"),
      run: () => {
        const dir = repo("g-local-main");
        git2(dir, ["update-ref", "refs/remotes/origin/main", "HEAD"]);
        put(dir, "scripts/review/lib/a.mjs", "export const a = 0;\n");
        commit(dir, "softer rule on the local main");
        branch(dir);
        return reviewGuard(dir);
      },
    },
    {
      // origin/main is ahead of the local main and holds the change: the branch starts there, so it is ok.
      name: "guard: origin/main newer than the local main, with its change, and the branch from it is ok", want: "ok", check: () => true,
      run: () => {
        const dir = repo("g-origin-new");
        git2(dir, ["checkout", "-q", "-b", "ahead"]);
        put(dir, "scripts/review/lib/a.mjs", "export const a = 0;\n");
        commit(dir, "change approved on GitHub");
        git2(dir, ["update-ref", "refs/remotes/origin/main", "HEAD"]);
        git2(dir, ["checkout", "-q", "main"]);
        git2(dir, ["checkout", "-q", "-b", "feat", "refs/remotes/origin/main"]);
        return reviewGuard(dir);
      },
    },
    {
      // A tag named main on the branch's own commit would hide the change, if the guard read the name main.
      name: "guard: a tag named main on another commit does not change the answer: refused", want: "refused", check: has("scripts/review/lib/a.mjs"),
      run: () => {
        const dir = repo("g-tag-main");
        branch(dir);
        put(dir, "scripts/review/lib/a.mjs", "export const a = 2;\n");
        commit(dir, "change");
        git2(dir, ["tag", "main"]);
        return reviewGuard(dir);
      },
    },
  );
  return cases;
}

// ---- real fixtures: two reviews of the towmotive preview, with planted changes ----
// The old builds are the fixture as it is (once, and once with three text colours changed by hand, to imitate luck).
// The new builds are the same data with the planted change. Reviews come from lib/match.mjs and lib/checks.mjs,
// and their meta is what review.mjs writes. Each review has its own publish time, because compare.mjs refuses
// two reviews of the same build; the publish times are the only thing that differs between two copies.

const REAL_SOURCE = join(REPO, "Database", "review", "towmotive", "1440", "source.json");
const REAL_FIXTURE = join(HERE, "fixtures", "towmotive.json");
const REAL_TARGET = "font-weight";
const REAL_IN = "sig-012";
const REAL_GAP_PX = 12;
const REVIEWED_AT = "2026-12-26T18:00:00.000Z";
const RULING = ["browser", "collect", "match", "measures", "checks", "pixels"];

// The same hash review.mjs writes as `ruler`.
function rulerNow() {
  const hash = createHash("sha256");
  for (const name of RULING) hash.update(readFileSync(join(HERE, "lib", `${name}.mjs`)));
  return hash.digest("hex").slice(0, 8);
}

async function realModules() {
  const url = (name) => pathToFileURL(join(HERE, "lib", name)).href;
  const matchMod = await import(url("match.mjs"));
  const checksMod = await import(url("checks.mjs"));
  const reportMod = await import(url("report.mjs"));
  return { match: matchMod.match, check: checksMod.check, extraThings: reportMod.extraThings };
}

// Returns [{ name, want, expect: [predicate], report }] for the six cases in the coordinator's list.
export async function realCases() {
  const { match, check, extraThings } = await realModules();
  const S = JSON.parse(readFileSync(REAL_SOURCE, "utf8"));
  const FIX = JSON.parse(readFileSync(REAL_FIXTURE, "utf8"));
  const scope = FIX.scope;
  const pristine = match(S, FIX, scope);
  const bOf = new Map(pristine.pairs.map((p) => [p.s, p.b]));
  const base = Date.parse(FIX.page.publishedAt);
  const at = (minutes) => new Date(base + minutes * 60000).toISOString();

  // Card titles at 900 in the build and 700 on the source.
  const cardFrames = new Set(S.frames.filter((f) => f.what === "card").map((f) => f.id));
  const titles = S.items
    .map((it, s) => ({ it, s }))
    .filter(({ it, s }) => it.kind === "text" && it.style?.weightSeen === 700 && (it.components ?? []).some((c) => cardFrames.has(c)))
    .filter(({ s }) => bOf.has(s) && FIX.items[bOf.get(s)].style?.weightSeen === 900)
    .map(({ s }) => s);
  // Pictures in the scope outside section 04: removed for the must-have cases.
  const icons = S.items
    .map((it, s) => ({ it, s }))
    .filter(({ it, s }) => it.kind === "graphic" && !it.outside && scope.includes(it.section) && it.section !== "04" && bOf.has(s))
    .map(({ s }) => s);
  // Everything of the gap section in the build, for the gap case. Section 06 holds 31 gap and padding places
  // (section 04 holds 17, but the shift changes only one card family there), so the case moves section 06.
  // The build items of one section, for the gap case (section 06 holds 31 gap and padding places; section 04
  // holds 17, but the shift changes only one card family there).
  const sectionItemsOf = (sec) => S.items.map((it, s) => ({ it, s })).filter(({ it, s }) => it.section === sec && bOf.has(s)).map(({ s }) => bOf.get(s));
  // Three texts outside the card titles, for the old build with luck.
  const flip = S.items
    .map((it, s) => ({ it, s }))
    .filter(({ it, s }) => it.kind === "text" && it.section === "06" && it.style && bOf.has(s) && !titles.includes(s))
    .slice(0, 3)
    .map(({ s }) => s);

  // One item of each kind, outside the card titles and the flipped texts, for the five small losses.
  // Each break changes every copy of one place (the same family and slot, or one item without a family), so the place
  // is lost in the rule's sense. A break on one copy of three would be one copy of a place, and not a lost place.
  const famOf = (it) => (it.components ?? []).map((id) => S.frames.find((f) => f.id === id)).filter((f) => f && f.family).map((f) => f.family).pop() ?? null;
  const copiesOf = (i) => {
    const it = S.items[i];
    const fam = famOf(it);
    return S.items.map((x, j) => j).filter((j) => S.items[j].kind === it.kind && scope.includes(S.items[j].section) && bOf.has(j) && (fam === null ? j === i : famOf(S.items[j]) === fam && S.items[j].slot === it.slot));
  };
  const used = new Set([...titles, ...flip]);
  const pick = (kind, pred) => {
    // Sections 07 and 09 first: the boxes of the card grid in section 04 also move the checks of their neighbours.
    const order = ["07", "09", "06"];
    const inOrder = S.items.map((it, i) => ({ it, i })).sort((x, y) => ((order.indexOf(x.it.section) + 9) % 10) - ((order.indexOf(y.it.section) + 9) % 10));
    const i = inOrder.find(({ it, i }) => it.kind === kind && ["06", "07", "09"].includes(it.section) && scope.includes(it.section) && bOf.has(i) && !used.has(i) && pred(it))?.i;
    if (i === undefined) return undefined;
    const copies = copiesOf(i);
    for (const j of copies) used.add(j);
    return copies;
  };
  const breakable = {
    opacity: pick("box", (it) => it.opacity === 1 && Array.isArray(it.fill)),
    size: pick("box", (it) => Array.isArray(it.fill)),
    fill: pick("box", (it) => Array.isArray(it.fill)),
    radius: pick("box", (it) => Array.isArray(it.fill)),
    fontSize: pick("text", (it) => it.style?.size > 0),
  };

  // A build from the fixture with the planted changes. `plant`: { titles, gap, icons (count), flip }.
  const build = (plant, minutes) => {
    const b = structuredClone(FIX);
    b.page = { ...FIX.page, publishedAt: at(minutes) };
    if (plant.titles) {
      for (const s of titles) {
        const it = b.items[bOf.get(s)];
        it.style.weight = 700;
        it.style.weightSeen = 700;
      }
    }
    if (plant.gap) {
      // Every row of the gap section moves 12 px further down than the row above it, so every vertical gap in it grows. A row is the top of a layer that holds items (a text, a picture, a box); the layer and its
      // items move together, and a layer around them takes the smallest move of the rows it holds.
      const items = sectionItemsOf(plant.gap);
      const inSection = new Set(items);
      const top0 = Math.min(...items.map((i) => FIX.items[i].box[1]));
      const bottom0 = Math.max(...items.map((i) => FIX.items[i].box[1] + FIX.items[i].box[3]));
      const rowLayers = [...new Set(b.items.filter((it) => inSection.has(it.i) && it.layer >= 0).map((it) => it.layer))];
      const rows = [...new Set(rowLayers.map((l) => Math.round(b.layers[l].box[1])))].sort((x, y) => x - y);
      const move = new Map(rowLayers.map((l) => [l, REAL_GAP_PX * rows.indexOf(Math.round(b.layers[l].box[1]))]));
      for (const layer of b.layers) {
        if (move.has(layer.i) || layer.box[1] < top0 - 0.5 || layer.box[1] > bottom0) continue;
        const below = rowLayers.filter((u) => {
          for (let q = u; q >= 0; q = b.layers[q].parent) if (q === layer.i) return true;
          return false;
        });
        if (below.length) move.set(layer.i, Math.min(...below.map((u) => move.get(u))));
      }
      for (const layer of b.layers) {
        if (move.has(layer.i)) layer.box[1] = Math.round((layer.box[1] + move.get(layer.i)) * 100) / 100;
      }
      for (const it of b.items) {
        if (inSection.has(it.i) && it.layer >= 0 && move.has(it.layer)) it.box[1] = Math.round((it.box[1] + move.get(it.layer)) * 100) / 100;
      }
    }
    if (plant.breaks) {
      // Five small losses in five measures: an opacity, a size, a fill, a corner radius and a font size.
      const each = (copies, change) => { for (const j of copies ?? []) change(b.items[bOf.get(j)]); };
      each(breakable.opacity, (it) => { it.opacity = 0.5; });
      each(breakable.size, (it) => { it.box[2] += 30; });
      each(breakable.fill, (it) => { it.fill = [255, 0, 0, 1]; });
      each(breakable.radius, (it) => { it.radius = [30, 30, 30, 30]; });
      each(breakable.fontSize, (it) => { it.style.size += 6; });
    }
    if (plant.flip) {
      for (const s of flip) b.items[bOf.get(s)].style.colour = [255, 0, 0, 1];
    }
    const drop = new Set(icons.slice(0, plant.icons ?? 0).map((s) => bOf.get(s)));
    b.items = b.items.filter((_, i) => !drop.has(i)).map((it, i) => ({ ...it, i }));
    return b;
  };

  const review = (b) => {
    const m = match(S, b, scope);
    const checks = check(S, b, m, scope, {});
    return {
      meta: {
        site: "towmotive", width: 1440, scope, url: FIX.url, copyId: S.meta.copyId, frozenAt: S.meta.frozenAt,
        ruler: rulerNow(), publishedAt: b.page.publishedAt, reviewedAt: REVIEWED_AT, valid: true, reason: null,
        minutes: null, note: null, notices: [],
      },
      totals: null, checks, findings: [], extra: extraThings(m, S, b), couldNotCheck: [],
    };
  };

  // The old builds take a plant too (`oldPlant`); the second one always has its three colours changed.
  const oldItems = (plant) => [
    { path: "old-1 (fixture)", data: review(build(plant, 0)) },
    { path: "old-2 (fixture, three colours changed)", data: review(build({ ...plant, flip: true }, 1)) },
  ];
  const catalogue = await loadCatalogue();
  const run = (plant1, plant2, inIds = [REAL_IN], target = REAL_TARGET, oldPlant = {}) =>
    judge({
      oldItems: oldItems(oldPlant),
      newItems: [
        { path: "new-1", data: review(build(plant1, 2)) },
        { path: "new-2", data: review(build(plant2, 3)) },
      ],
      target,
      inIds,
      catalogue,
    });

  const iconName = S.items[icons[0]]?.name ?? "";
  const t = { titles: true };
  const cases = [
    { name: "nothing changed", want: EXIT.NO_PROOF, plant1: {}, plant2: {}, expect: [(x) => x.startsWith("NO PROOF:")] },
    { name: "card titles 900 to 700, --in sig-012", want: EXIT.KEEP, plant1: t, plant2: t, expect: [(x) => x.startsWith("KEEP:")] },
    {
      name: "same, two icons gone in both", want: EXIT.REVERT, plant1: { ...t, icons: 2 }, plant2: { ...t, icons: 2 },
      expect: [(x) => x.startsWith("REVERT:")],
    },
    {
      name: "same, one icon gone in both", want: EXIT.NO_PROOF, plant1: { ...t, icons: 1 }, plant2: { ...t, icons: 1 },
      expect: [
        (x) => x.includes("NO PROOF: 1 must-have place was lost: "),
        (x) => x.includes("Look at it first. If your change caused it, undo the change."),
        (x) => iconName !== "" && x.includes(iconName),
      ],
    },
    {
      name: "same, section 06 12 px further apart in both", want: EXIT.REVERT, plant1: { ...t, gap: "06" }, plant2: { ...t, gap: "06" },
      expect: [(x) => /^REVERT: [^\n]*\b(gap|padding)\b/m.test(x)],
    },
    { name: "title change in one new build only", want: EXIT.NO_PROOF, plant1: t, plant2: {}, expect: [(x) => x.startsWith("NO PROOF:")] },
    {
      name: "same, section 04 12 px further apart in both: not KEEP", want: EXIT.NO_PROOF, plant1: { ...t, gap: "04" }, plant2: { ...t, gap: "04" },
      expect: [(x) => !x.startsWith("KEEP:")],
    },
    {
      name: "same, small losses in five measures together: not KEEP", want: EXIT.REVERT, plant1: { ...t, breaks: true }, plant2: { ...t, breaks: true },
      expect: [(x) => !x.startsWith("KEEP:"), (x) => x.includes("small losses in many measures together")],
    },
    {
      name: "card titles 900 to 700, no --in: the tip asks for --in", want: EXIT.KEEP, plant1: t, plant2: t, inIds: null,
      expect: [(x) => /Tip: font-weight is wrong in \d+ families/.test(x)],
    },
    {
      name: "two icons missing in both old builds and back in both new: KEEP for graphic-there", want: EXIT.KEEP,
      plant1: {}, plant2: {}, oldPlant: { icons: 2 }, target: "graphic-there", inIds: null,
      expect: [(x) => x.startsWith("KEEP:"), (x) => x.includes("graphic-there got better")],
    },
  ];
  return cases.map((c) => {
    const report = run(c.plant1, c.plant2, c.inIds === undefined ? [REAL_IN] : c.inIds, c.target ?? REAL_TARGET, c.oldPlant ?? {});
    return { name: c.name, want: c.want, expect: c.expect, report };
  });
}

// Runs the real cases; returns how many failed. Prints one line per case.
async function realTest() {
  let failed = 0;
  for (const c of await realCases()) {
    const text = toText(c.report);
    const ok = c.report.exit === c.want && c.expect.every((p) => p(text));
    if (!ok) failed++;
    console.log(`${ok ? "ok" : "FAIL"} real: ${c.name}: exit ${c.report.exit}, want ${c.want}. ${c.report.verdict}`);
  }
  return failed;
}

async function selfTest() {
  const root = mkdtempSync(join(tmpdir(), "review-compare-"));
  let failed = 0;
  selfCases().forEach((c, ci) => {
    const write = (group, reviews) =>
      reviews.map((data, i) => {
        const dir = join(root, `c${ci}-${group}-${i}`);
        mkdirSync(dir);
        writeFileSync(join(dir, "review.json"), JSON.stringify(data));
        return dir;
      });
    const oldDirs = write("old", c.old);
    const newDirs = write("new", c.neu);
    const startDirs = c.start ? write("start", c.start) : null;
    const r = judge({
      oldItems: oldDirs.map(loadItem),
      newItems: newDirs.map(loadItem),
      startItems: startDirs ? startDirs.map(loadItem) : null,
      target: c.target,
      inIds: c.inIds ?? null,
      catalogue: null,
    });
    const text = toText(r);
    const expectOk = (c.expect ?? []).every((s) => text.includes(s));
    const absentOk = (c.absent ?? []).every((s) => !text.includes(s));
    const ok = r.exit === c.want && expectOk && absentOk;
    if (!ok) failed++;
    console.log(`${ok ? "ok" : "FAIL"} ${c.name}: exit ${r.exit}, want ${c.want}. ${r.verdict}`);
  });
  for (const g of guardCases(root)) {
    let r;
    let ok = false;
    try {
      r = g.run();
      ok = r.status === g.want && g.check(r);
    } catch (e) {
      r = { status: `error: ${e.message.split("\n")[0]}` };
    }
    if (!ok) failed++;
    console.log(`${ok ? "ok" : "FAIL"} ${g.name}: ${r.status}`);
  }
  failed += await commandCases(root);
  const { judgeCases } = await import("./selftest-verdict.mjs");
  failed += await judgeCases({ judgeTest, main, caught });
  rmSync(root, { recursive: true, force: true });
  failed += await realTest();
  if (failed) {
    console.error(`${failed} self-test case(s) failed`);
    return 1;
  }
  console.log("self-test passed");
  return 0;
}

// ---- luck and power: a realistic simulation, two sites, 25 normal and 8 must-have measures, 60 places each ----

const SIM_SITES = ["site-a", "site-b"];
const SIM_NORMAL = Array.from({ length: 25 }, (_, i) => `n${String(i).padStart(2, "0")}`);
const SIM_MUST = [...FALLBACK_MUST];
const SIM_MEASURES = [...SIM_NORMAL, ...SIM_MUST];
const SIM_TARGET = "n00";
const SIM_IN = "n00-f0";
const SIM_PLACES = 60;
const SIM_CATALOGUE = { ids: SIM_MEASURES, mustHave: new Set(SIM_MUST) };

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Each place has 1 to 14 copies. A place is random (chance right from 0 to 1) with the measure's share,
// else always right (85 %) or always wrong. In each build a copy follows the place's result with chance 0.9.
// forced: { m, k, kind: "lost" | "won", site } makes the first k places of that measure really lost or won.
function simPlan(rng, shares, forced) {
  const plan = [];
  const forcedList = forced == null ? [] : Array.isArray(forced) ? forced : [forced];
  for (const m of SIM_MEASURES) {
    const share = SIM_MUST.includes(m) ? shares.must : shares.normal;
    for (let j = 0; j < SIM_PLACES; j++) {
      const copies = 1 + Math.floor(rng() * 14);
      const p = rng() < share ? rng() : rng() < 0.85 ? 1 : 0;
      const pl = { m, fam: `${m}-f${Math.floor(j / 4)}`, slot: j % 4, copies, p: { old: p, new: p, start: p } };
      for (const f of forcedList) {
        if (f.m === m && j < f.k) pl.p = f.kind === "lost" ? { old: 1, new: 0, start: 1 } : { old: 0, new: 1, start: 0 };
      }
      plan.push(pl);
    }
  }
  return plan;
}

function simBuild(rng, plan, group, site, round, b) {
  const checks = [];
  for (const pl of plan) {
    const p = pl.p[group];
    const O = rng() < p;
    for (let c = 0; c < pl.copies; c++) {
      const ok = rng() < 0.9 ? O : rng() < p;
      checks.push({
        id: `${pl.m}|${pl.fam}|${pl.slot}|${c}`,
        measure: pl.m,
        part: "p",
        family: pl.fam,
        slot: pl.slot,
        section: "04",
        component: null,
        expected: "x",
        actual: ok ? "x" : "y",
        ok,
        follows: null,
      });
    }
  }
  const extra = [];
  for (let i = 0; i < 4; i++) if (rng() < 0.1) extra.push({});
  const url = `sim/${round}/${group}/${site}/${b}`;
  const meta = { site, width: 1440, scope: null, copyId: "c", ruler: "r", url, publishedAt: `2026-12-26T${b}`, valid: true, reason: null };
  return { path: url, data: { meta, checks, extra } };
}

function simRound(rng, shares, forced, round) {
  // forced: one change, or a list of changes; each change names its site.
  const plans = SIM_SITES.map((site) =>
    simPlan(rng, shares, Array.isArray(forced) ? forced.filter((f) => f.site === site) : forced && forced.site === site ? forced : null),
  );
  const items = { old: [], new: [], start: [] };
  for (const group of ["old", "new", "start"]) {
    for (let b = 1; b <= 2; b++) {
      SIM_SITES.forEach((site, si) => items[group].push(simBuild(rng, plans[si], group, site, round, b)));
    }
  }
  return items;
}

const simJudge = (items, o) =>
  judge({ oldItems: items.old, newItems: items.new, startItems: items.start, catalogue: SIM_CATALOGUE, ...o });

// One share pair: false REVERT and KEEP on nothing changed, then the power of each change.
function runSim(rounds, shares, power = true) {
  const rng = mulberry32(Math.round(shares.normal * 1000) * 7 + Math.round(shares.must * 1000) + 20261226);
  const acc = {
    falseRevert: 0,
    falseKeep: 0,
    falseKeepIn: 0,
    revertBy: { must: 0, normal: 0, extra: 0 },
  };
  const lostNormal = [1, 2, 3, 5];
  const lostMust = [1, 2, 3];
  const won = [1, 3, 6];
  const hit = {};
  for (const k of lostNormal) hit[`lost${k}`] = 0;
  for (const k of lostMust) hit[`mustLost${k}`] = 0;
  for (const k of won) {
    hit[`won${k}`] = 0;
    hit[`won${k}In`] = 0;
  }
  for (let round = 0; round < rounds; round++) {
    if (round > 0 && round % 10 === 0) process.stderr.write(`round ${round} of ${rounds}\n`);
    const items = simRound(rng, shares, null, round);
    const r = simJudge(items, { target: SIM_TARGET });
    const rIn = simJudge(items, { target: SIM_TARGET, inIds: [SIM_IN] });
    if (r.exit === EXIT.REVERT) {
      acc.falseRevert++;
      const kinds = new Set(r.reasons.map((x) => x.kind));
      for (const k of ["must", "normal", "extra"]) if (kinds.has(k) || (k === "must" && kinds.has("must-have"))) acc.revertBy[k]++;
    }
    if (r.exit === EXIT.KEEP) acc.falseKeep++;
    if (rIn.exit === EXIT.KEEP) acc.falseKeepIn++;
    if (!power) continue;
    for (const k of lostNormal) {
      const f = simRound(rng, shares, { m: "n01", k, kind: "lost", site: "site-a" }, round);
      const rf = simJudge(f, { target: SIM_TARGET });
      if (rf.reasons.some((x) => x.kind === "normal" && x.text.includes("n01 got worse on site-a"))) hit[`lost${k}`]++;
    }
    for (const k of lostMust) {
      const f = simRound(rng, shares, { m: "text-there", k, kind: "lost", site: "site-a" }, round);
      const rf = simJudge(f, { target: SIM_TARGET });
      if (rf.reasons.some((x) => x.kind === "must-have")) hit[`mustLost${k}`]++;
    }
    for (const k of won) {
      const f = simRound(rng, shares, { m: SIM_TARGET, k, kind: "won", site: "site-a" }, round);
      if (simJudge(f, { target: SIM_TARGET }).exit === EXIT.KEEP) hit[`won${k}`]++;
      if (simJudge(f, { target: SIM_TARGET, inIds: [SIM_IN] }).exit === EXIT.KEEP) hit[`won${k}In`]++;
    }
  }
  const pct = (n) => Math.round((1000 * n) / rounds) / 10;
  return {
    shares,
    rounds,
    falseRevert: pct(acc.falseRevert),
    falseKeep: pct(acc.falseKeep),
    falseKeepIn: pct(acc.falseKeepIn),
    revertBy: Object.fromEntries(Object.entries(acc.revertBy).map(([k, v]) => [k, pct(v)])),
    hits: Object.fromEntries(Object.entries(hit).map(([k, v]) => [k, pct(v)])),
  };
}

// The mixed case: one lost place in each of k normal measures (not the target) on site-a, together with a won target
// of 3 places on site-a. Counts how often the verdict says KEEP, without and with --in.
function runMixed(rounds, shares) {
  const rng = mulberry32(Math.round(shares.normal * 1000) * 11 + Math.round(shares.must * 1000) + 20261227);
  const ks = [1, 3, 5, 8];
  const others = SIM_NORMAL.filter((m) => m !== SIM_TARGET);
  const hit = {};
  for (const k of ks) {
    hit[`lost${k}`] = 0;
    hit[`lost${k}In`] = 0;
  }
  for (let round = 0; round < rounds; round++) {
    if (round > 0 && round % 10 === 0) process.stderr.write(`mixed round ${round} of ${rounds}\n`);
    for (const k of ks) {
      const forced = [
        ...others.slice(0, k).map((m) => ({ m, k: 1, kind: "lost", site: "site-a" })),
        { m: SIM_TARGET, k: 3, kind: "won", site: "site-a" },
      ];
      const f = simRound(rng, shares, forced, round);
      if (simJudge(f, { target: SIM_TARGET }).exit === EXIT.KEEP) hit[`lost${k}`]++;
      if (simJudge(f, { target: SIM_TARGET, inIds: [SIM_IN] }).exit === EXIT.KEEP) hit[`lost${k}In`]++;
    }
  }
  const pct = (n) => Math.round((1000 * n) / rounds) / 10;
  return { shares, rounds, keep: Object.fromEntries(Object.entries(hit).map(([k, v]) => [k, pct(v)])) };
}

// A must-have target (text-there) with nothing changed, and with 1, 3 or 6 places really won on site-a. Counts how often
// the verdict says KEEP, without and with --in one family (text-there-f0).
function runMustTarget(rounds, shares) {
  const rng = mulberry32(Math.round(shares.normal * 1000) * 13 + Math.round(shares.must * 1000) + 20261228);
  const TARGET = "text-there";
  const IN = "text-there-f0";
  const won = [1, 3, 6];
  const hit = { none: 0, noneIn: 0 };
  for (const k of won) {
    hit[`won${k}`] = 0;
    hit[`won${k}In`] = 0;
  }
  for (let round = 0; round < rounds; round++) {
    if (round > 0 && round % 10 === 0) process.stderr.write(`must target round ${round} of ${rounds}\n`);
    const none = simRound(rng, shares, null, round);
    if (simJudge(none, { target: TARGET }).exit === EXIT.KEEP) hit.none++;
    if (simJudge(none, { target: TARGET, inIds: [IN] }).exit === EXIT.KEEP) hit.noneIn++;
    for (const k of won) {
      const f = simRound(rng, shares, { m: TARGET, k, kind: "won", site: "site-a" }, round);
      if (simJudge(f, { target: TARGET }).exit === EXIT.KEEP) hit[`won${k}`]++;
      if (simJudge(f, { target: TARGET, inIds: [IN] }).exit === EXIT.KEEP) hit[`won${k}In`]++;
    }
  }
  const pct = (n) => Math.round((1000 * n) / rounds) / 10;
  return { shares, rounds, target: TARGET, keep: Object.fromEntries(Object.entries(hit).map(([k, v]) => [k, pct(v)])) };
}

function luck(rounds, shares, power = true) {
  console.log(JSON.stringify(runSim(rounds, shares, power)));
}

// Runs fn with console.log and console.error caught. Returns what fn returned (code) and the two texts (out, err).
export async function caught(fn) {
  const out = [];
  const err = [];
  const log = console.log;
  const error = console.error;
  console.log = (...a) => out.push(a.join(" "));
  console.error = (...a) => err.push(a.join(" "));
  try {
    const code = await fn();
    return { code, out: out.join("\n"), err: err.join("\n") };
  } finally {
    console.log = log;
    console.error = error;
  }
}

// The command. Returns the exit code. options.guard replaces reviewGuard (the self-tests use it). --target takes only speed.
export async function main(argv, options = {}) {
  const flag = (name) => {
    const i = argv.indexOf(name);
    return i >= 0 && argv[i + 1] !== undefined ? argv[i + 1] : null;
  };
  const dirs = (name) =>
    (flag(name) ?? "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

  if (argv.includes("--self-test")) return selfTest();
  if (argv.includes("--test")) return testCommand(argv, options);
  if (argv.includes("--mixed")) {
    const given = Number(flag("--mixed"));
    const rounds = Number.isFinite(given) && given > 0 ? given : 60;
    const normal = Number(flag("--share") ?? 0.02);
    const must = Number(flag("--must") ?? 0);
    console.log(JSON.stringify(runMixed(rounds, { normal, must })));
    return 0;
  }
  if (argv.includes("--must-target")) {
    const given = Number(flag("--must-target"));
    const rounds = Number.isFinite(given) && given > 0 ? given : 60;
    const normal = Number(flag("--share") ?? 0.02);
    const must = Number(flag("--must") ?? 0);
    console.log(JSON.stringify(runMustTarget(rounds, { normal, must })));
    return 0;
  }
  if (argv.includes("--luck")) {
    const given = Number(flag("--luck"));
    const rounds = Number.isFinite(given) && given > 0 ? given : 60;
    const normal = Number(flag("--share") ?? 0.02);
    const must = Number(flag("--must") ?? 0);
    luck(rounds, { normal, must }, !argv.includes("--no-power"));
    return 0;
  }
  const oldDirs = dirs("--old");
  const newDirs = dirs("--new");
  const startDirs = dirs("--start");
  const target = flag("--target");
  const inList = dirs("--in");
  const out = flag("--out");
  if (!oldDirs.length || !newDirs.length || !target) {
    console.error(USAGE);
    return 2;
  }
  if (target !== "speed") {
    console.error(TARGET_RULE);
    return 2;
  }

  const guard = speedGuard(oldDirs, startDirs, options);
  if (guard.status === "skipped") console.log(`${guard.note}\n`);
  let report;
  if (guard.status === "refused") {
    report = notComparable(guard.files, guard.title ?? "Changed files", guard.verdict ?? GUARD_VERDICT, guard.next ?? GUARD_NEXT);
  } else {
    report = judge({
      oldItems: oldDirs.map(loadItem),
      newItems: newDirs.map(loadItem),
      startItems: startDirs.length ? startDirs.map(loadItem) : null,
      target,
      inIds: inList.length ? inList : null,
      catalogue: await loadCatalogue(),
      all: argv.includes("--all"),
    });
  }
  console.log(toText(report));
  if (out) writeFileSync(out, toMarkdown(report));
  return report.exit;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2))
    .then((code) => {
      process.exitCode = code;
    })
    .catch((e) => {
      console.error(`CRASH: ${e.stack ?? e.message}`);
      process.exitCode = EXIT.CRASH;
    });
}
