#!/usr/bin/env node
// Says whether a change made the tool better, worse, or whether there is no proof.
// It works on places: copies of one part count once. Luck is measured from the builds themselves:
// the old builds were made with the same kit, so every place that differs between them is luck.
//
//   node scripts/review/compare.mjs --old <dir>,<dir> --new <dir>,<dir> --target <measure>
//        [--in <ids>] [--start <dir>,<dir>] [--out <file.md>]
//   node scripts/review/compare.mjs --self-test
//   node scripts/review/compare.mjs --luck [rounds] [--share <normal share> --must <must-have share>] [--no-power]
//        rounds defaults to 60. One round is two sites with 2 builds per group, about 2 to 4 s on one core,
//        so 60 rounds take about 2 to 4 minutes. (400 rounds with four runs in parallel took about 30 minutes.)
//        Progress is printed to stderr every 10 rounds; the result is one JSON line on stdout.
//
// Each dir holds review.json (see scripts/review/CONTRACT.md). Every site needs at least 2 builds in each
// group. Exit 0 = KEEP, 1 = REVERT, 2 = NOT COMPARABLE, 3 = NO PROOF, 4 = crash.

import { readFileSync, writeFileSync, mkdtempSync, mkdirSync, rmSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { join, dirname, resolve } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath, pathToFileURL } from "node:url";
import { execFileSync } from "node:child_process";
import { nameOf } from "./lib/report.mjs";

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

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(HERE, "../..");
const EXIT = { KEEP: 0, REVERT: 1, NOT_COMPARABLE: 2, NO_PROOF: 3, CRASH: 4 };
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
const stateOf = (c) => (c.ok === true ? "right" : c.ok === false && c.follows ? "neutral" : "wrong");

// Copies of one part share a family, slot and measure. A check without a family is its own place.
function placeKeyOf(c) {
  return c.family ? `${c.measure}|${c.part ?? ""}|${c.family}|${c.slot ?? ""}` : `${c.measure}|${c.id}`;
}

function inScope(c, set) {
  const ids = [
    c.section,
    c.component,
    c.family,
    ...(Array.isArray(c.component) ? c.component : []),
    ...(Array.isArray(c.components) ? c.components : []),
  ];
  return ids.some((x) => x != null && set.has(String(x)));
}

function loadItem(dir) {
  const path = join(dir, "review.json");
  try {
    return { path, data: JSON.parse(readFileSync(path, "utf8")) };
  } catch (e) {
    return { path, error: e.code === "ENOENT" ? "file not found" : e.message };
  }
}

// Turns one review into the parts the decision needs, or into problems that stop the run.
function prepare(item, group) {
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
      extraCount: Array.isArray(data.extra) ? data.extra.length : 0,
    },
  };
}

function siteProblems(site, g, groups) {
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
  const all = groups.flatMap((k) => g[k]);
  if (!all.length) return out;
  for (const f of COPY_FIELDS) {
    const distinct = [...new Set(all.map((r) => fieldKey(f, r.meta[f])))].sort(cmp);
    if (distinct.length > 1) out.push(`Site ${site}: reviews differ in ${f} (${distinct.join(" and ")}). ${COPY_HINT[f]}`);
  }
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
function placeStats(ref, base, next, mustHave, inIds = null) {
  const inSet = inIds ? new Set(inIds) : null;
  const groups = new Map();
  for (const id of ref.ids) {
    const c = ref.byId.get(id);
    const key = placeKeyOf(c);
    let gr = groups.get(key);
    if (!gr) groups.set(key, (gr = { m: c.measure, first: c, ids: [] }));
    gr.ids.push(id);
  }
  const stats = new Map();
  for (const p of groups.values()) {
    if (inSet && !inScope(p.first, inSet)) continue;
    const must = mustHave.has(p.m);
    let st = stats.get(p.m);
    if (!st) stats.set(p.m, (st = { places: 0, D: 0, L: 0, W: 0, X0: 0, lost: [], won: [], wrongFams: new Set() }));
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
    let firstLost = null;
    let firstWon = null;
    for (const id of ids) {
      const lost = base.every((b) => rightIn(b, id)) && next.every((b) => stateOf(b.byId.get(id)) === "wrong");
      const won = base.every((b) => stateOf(b.byId.get(id)) === "wrong") && next.every((b) => rightIn(b, id));
      if (lost) {
        lostN++;
        firstLost ??= id;
      } else if (won) {
        wonN++;
        firstWon ??= id;
      }
    }
    if (!must && base.every((b) => 2 * ids.filter((id) => stateOf(b.byId.get(id)) === "wrong").length >= copies)) {
      st.X0++;
      if (p.first.family) st.wrongFams.add(p.first.family);
    }
    const lostPlace = must ? lostN >= 1 : 2 * lostN >= copies && lostN > wonN;
    const wonPlace = !lostPlace && (must ? wonN >= 1 : 2 * wonN >= copies && wonN > lostN);
    if (lostPlace || wonPlace) {
      const sample = lostPlace ? firstLost : firstWon;
      const entry = {
        m: p.m,
        where: where(p.first),
        s: p.first.s,
        section: p.first.section ?? null,
        id: sample,
        expected: p.first.expected,
        oldActual: base[0].byId.get(sample).actual,
        actual: next[0].byId.get(sample).actual,
        copies,
        lostN,
        wonN,
        oldDir: base[0].path,
        newDir: next[0].path,
      };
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

// Luck rate per place for the normal measures of one comparison, over all sites.
function luckRate(full, mustHave) {
  let d = 0;
  let p = 0;
  for (const stats of full.values()) {
    for (const [m, x] of stats) {
      if (mustHave.has(m)) continue;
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
function compareMinutes(oldV, newV) {
  const margin = Math.max(Math.max(...oldV) - Math.min(...oldV), 1, 0.05 * Math.min(...oldV));
  let result = "same";
  if (Math.max(...oldV) - Math.min(...newV) >= margin) result = "better";
  else if (Math.min(...newV) - Math.max(...oldV) >= margin) result = "worse";
  return { result, margin };
}

function extraSpeedRows(label, g, hasStart) {
  const oldX = g.old.map((r) => r.extraCount);
  const newX = g.new.map((r) => r.extraCount);
  const startX = g.start.map((r) => r.extraCount);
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
      startWorse: hasStart && extraResult(startX, newX) === "worse",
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
        X0: x.X0,
        wrongFams: x.wrongFams,
        N,
        lost: x.lost,
        won: x.won,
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

  // Target, normal measure: wins, losses and luck for the target (only the places in --in when given)
  if (target && !mustHave.has(target) && baseKey === "old") {
    let tW = 0;
    let tL = 0;
    let tX0 = 0;
    let tLam = 0;
    for (const { site } of sites) {
      const st = (inSet ? inFull.get(site) : full.get(site))?.get(target) ?? null;
      const row = rows.find((r) => r.label === site && r.m === target);
      if (!row) continue;
      const t = st ?? { places: 0, D: 0, L: 0, W: 0, X0: 0 };
      const lam = Math.max(t.D, rho * t.places) / LUCK_DIV;
      row.tst = { places: t.places, L: t.L, W: t.W, X0: t.X0 };
      row.tLam = lam;
      row.tOk = t.W >= 1 && t.L === 0 && t.W >= HALF * t.X0 && poisTail(lam, t.W) <= ALPHA_TARGET;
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

function placeText(label, m, e, sources) {
  const S = sources?.get(label);
  if (S && e.s != null && S.items[e.s]) {
    return `${m} on ${label}, ${sectionText(S, e.section)}: ${nameOf(S.items[e.s], S)}`;
  }
  return `${m} on ${label}, ${e.where}: ${short(e.expected)}`;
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

function decide({ target, inSet, oldC, startC, extraRows, sources, all, sites }) {
  const multi = sites > 1;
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
  if (startC) {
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
  }

  // Lost places. A must-have place always blocks KEEP. Every normal lost place counts together, all measures and sites,
  // and gets its own test: a few small losses in many measures are not luck, even when each one alone is.
  const lostMust = [];
  const lostNormal = [];
  for (const r of oldC.rows) {
    for (const e of r.lost) (r.must ? lostMust : lostNormal).push({ label: r.label, m: r.m, e });
  }
  const Lall = lostNormal.length;
  const Dall = oldC.rows.filter((r) => !r.must).reduce((n, r) => n + r.D, 0);
  const lamAll = (Dall + 1) / LUCK_DIV;
  const tailAll = Lall ? poisTail(lamAll, Lall) : 1;
  const measuresLost = new Set(lostNormal.map((x) => x.m)).size;
  if (Lall && tailAll <= ALPHA_POOL) {
    reasons.push({
      kind: "pooled",
      text: `small losses in many measures together: ${Lall} ${placeWord(Lall)} lost in ${measuresLost} ${measuresLost === 1 ? "measure" : "measures"}; luck explains about ${fmt(lamAll)}`,
    });
  }
  const poolBlock = Lall > 0 && tailAll <= ALPHA_POOL_BLOCK;

  const betterOn = [];
  for (const r of [...oldC.rows, ...(multi ? oldC.allRows : [])]) if (r.m === target && r.tOk) betterOn.push(r.label);
  for (const r of extraRows) if (r.m === target && r.result === "better") betterOn.push(r.label);

  let exit;
  let verdict;
  let next;
  if (reasons.length) {
    exit = EXIT.REVERT;
    verdict = `REVERT: ${reasons[0].text}.${reasons.length > 1 ? ` ${plural(reasons.length - 1, "more reason")} below.` : ""}`;
    next = "Next step: undo the change that caused this, or the part of it named above, then review again.";
  } else if (lostMust.length) {
    exit = EXIT.NO_PROOF;
    const n = lostMust.length;
    const names = lostMust.map(({ label, m, e }) => placeText(label, m, e, sources)).join("; ");
    const it = n === 1 ? "it" : "them";
    verdict = `NO PROOF: ${n} must-have ${n === 1 ? "place was" : "places were"} lost: ${names}. Look at ${it} first. If your change caused ${it}, undo the change.`;
    next = "Next step: look at the lost place or places named first, undo what caused them, and review again.";
  } else if (poolBlock) {
    exit = EXIT.NO_PROOF;
    const named = lostNormal.slice(0, 3).map(({ label, m, e }) => placeText(label, m, e, sources));
    const more = Lall - named.length;
    verdict = `NO PROOF: ${Lall} ${placeWord(Lall)} got worse and luck does not explain it well (about ${fmt(lamAll)}): ${named.join("; ")}${more > 0 ? ` and ${more} more` : ""}.`;
    next = "Next step: Look at these places. If your change caused one, repair or undo it. If not, build once more and compare with three new builds.";
  } else if (betterOn.length) {
    exit = EXIT.KEEP;
    verdict = `KEEP: ${target} got better on ${betterOn.join(" and ")}; nothing got worse.`;
    next = "Next step: keep this change and go on with the next part, without editing the rules or the frozen copy.";
  } else {
    exit = EXIT.NO_PROOF;
    verdict = `NO PROOF: ${target} did not get clearly better on any site or on all sites together, and nothing got worse.`;
    next = "Next step: narrow the change to the place you expect to gain, name it with --in, and review again.";
  }

  const blocks = [];
  if (lostMust.length) {
    blocks.push({
      title: "Lost must-have places",
      note: "Look at these first: did your change cause this?",
      items: lostMust.map(({ label, m, e }) => `${placeText(label, m, e, sources)}. Right in ${e.oldDir}, wrong in ${e.newDir}.`),
    });
  }
  if (lostNormal.length) {
    const shownLost = lostNormal.slice(0, 10).map(({ label, m, e }) => `${placeText(label, m, e, sources)}. Right in ${e.oldDir}, wrong in ${e.newDir}.`);
    if (lostNormal.length > 10) shownLost.push(`and ${lostNormal.length - 10} more`);
    blocks.push({ title: "Lost places", items: shownLost });
  }

  // Target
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
      `Tip: ${target} is wrong in ${families.size} families (${[...families].sort(cmp).slice(0, 6).join(", ")}). Name the one you expect to gain with --in <family> before you build, then run again.`,
    );
  }
  if (targetItems.length) blocks.push({ title: `Target: ${target}`, items: targetItems });

  // What got worse and better: one line per measure
  const worseRows = [...oldC.rows, ...(multi ? oldC.allRows : []), ...extraRows].filter((r) => r.result === "worse");
  const worseLines = [
    ...worseRows.map((r) => changeLine(r, target)),
    ...(startC ? [...startC.rows, ...startC.allRows].filter((r) => r.result === "worse").map((r) => `${r.label}, ${r.m}: worse than at the start (${r.L} lost since the start, ${r.W} won).`) : []),
  ];
  if (worseLines.length) blocks.push({ title: "What got worse", items: worseLines });
  const betterRows = [...oldC.rows, ...(multi ? oldC.allRows : [])].filter((r) => r.kind === "place" && !r.must && r.result === "better");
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

  return { exit, verdict, next, blocks, reasons, betterOn };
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
  const groupNames = startItems ? ["old", "new", "start"] : ["old", "new"];
  for (const site of siteNames) {
    const g = sites.get(site);
    for (const k of groupNames) g[k].sort(byBuild);
    problems.push(...siteProblems(site, g, groupNames));
  }
  problems.push(...targetProblems(target, revs, sites, catalogue));
  if (problems.length) return notComparable(problems);

  const mustHave = catalogue ? catalogue.mustHave : FALLBACK_MUST;
  const inSet = inIds ? [...inIds] : null;
  const hasStart = Boolean(startItems);
  const list = siteNames.map((site) => ({ site, g: sites.get(site), ref: sites.get(site).old[0] }));
  const oldC = comparison(list, "old", mustHave, target, inSet);
  const startC = hasStart ? comparison(list, "start", mustHave, target, null) : null;
  const extraRows = siteNames.flatMap((site) => extraSpeedRows(site, sites.get(site), hasStart));
  return decide({ target, inSet, oldC, startC, extraRows, sources: loadSources(sites), all, sites: siteNames.length });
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

// Read-only. Returns { status: "ok" | "refused" | "skipped", files?, note? }.
export function reviewGuard(cwd) {
  const skip = (note) => ({ status: "skipped", note: `Guard skipped: ${note}` });
  if (gitTry(cwd, ["rev-parse", "--is-inside-work-tree"]) !== "true") return skip("this is not a git repository.");
  if (gitTry(cwd, ["rev-parse", "--verify", "--quiet", "main^{commit}"]) === null) {
    return skip("there is no main branch to compare with.");
  }
  if (!gitTry(cwd, ["ls-tree", "--name-only", "main", "--", "scripts/review/lib"])) {
    return skip("main has no scripts/review/lib/ yet, so there is no review on main to compare with.");
  }
  const base = gitTry(cwd, ["merge-base", "main", "HEAD"]);
  if (!base) return skip("this branch has no common ancestor with main.");
  const changed = new Set([
    ...gitLines(gitTry(cwd, ["diff", "--name-only", base, "--", ...GUARD_PATHS])),
    ...gitLines(gitTry(cwd, ["ls-files", "--others", "--exclude-standard", "--", ...GUARD_PATHS])),
  ]);
  if (changed.size) return { status: "refused", files: [...changed].sort(cmp) };
  return { status: "ok" };
}

async function loadCatalogue() {
  const path = join(HERE, "lib", "measures.mjs");
  if (!existsSync(path)) return null;
  const mod = await import(pathToFileURL(path).href);
  if (!Array.isArray(mod.MEASURES)) throw new Error(`${path} has no MEASURES array`);
  return {
    ids: mod.MEASURES.map((m) => m.id),
    mustHave: new Set(mod.MEASURES.filter((m) => m.group === "missing" || m.id === "native").map((m) => m.id)),
  };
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
    { name: "clear gain on both sites", want: 0, target: "gap", old: grid(OLD, gapOld), neu: grid(NEW) },
    {
      name: "target better, text-colour lost 5 of 10",
      want: 1,
      target: "gap",
      old: grid(OLD, gapOld),
      neu: grid(NEW, () => ({ arr: { "text-colour": [T, T, T, T, T, F, F, F, F, F] } })),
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
    { name: "no change", want: 3, target: "gap", old: grid(OLD), neu: grid(NEW) },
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
    },
    {
      name: "three new builds, a place wrong in one of three: not lost, gap won (KEEP)",
      want: 0,
      target: "gap",
      old: grid(OLD, () => ({ arr: { gap: [F, F, F, F], radius: [T, T] } })),
      neu: grid([3, 4, 5], (s, n) => ({ arr: { radius: n === 5 ? [F, F] : [T, T] } })),
    },
  ];
  return cases;
}

function guardCases(root) {
  const git2 = (cwd, args) =>
    execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", "-C", cwd, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  const repo = (name, { lib = true } = {}) => {
    const dir = join(root, name);
    mkdirSync(join(dir, "scripts", "review", "lib"), { recursive: true });
    if (lib) writeFileSync(join(dir, "scripts", "review", "lib", "a.mjs"), "export const a = 1;\n");
    else writeFileSync(join(dir, "README.md"), "x\n");
    git2(dir, ["init", "-q", "-b", "main"]);
    git2(dir, ["add", "-A"]);
    git2(dir, ["commit", "-q", "-m", "main"]);
    return dir;
  };
  return [
    {
      name: "guard: committed change under scripts/review is refused",
      want: "refused",
      run: () => {
        const dir = repo("g-committed");
        git2(dir, ["checkout", "-q", "-b", "feat"]);
        writeFileSync(join(dir, "scripts", "review", "lib", "a.mjs"), "export const a = 2;\n");
        git2(dir, ["commit", "-q", "-am", "change"]);
        return reviewGuard(dir);
      },
      check: (r) => (r.files ?? []).includes("scripts/review/lib/a.mjs"),
    },
    {
      name: "guard: uncommitted new file under scripts/review is refused",
      want: "refused",
      run: () => {
        const dir = repo("g-untracked");
        writeFileSync(join(dir, "scripts", "review", "new.mjs"), "x\n");
        return reviewGuard(dir);
      },
      check: (r) => (r.files ?? []).includes("scripts/review/new.mjs"),
    },
    {
      name: "guard: no change to the review is ok",
      want: "ok",
      run: () => reviewGuard(repo("g-clean")),
      check: () => true,
    },
    {
      name: "guard: main without scripts/review/lib is skipped with a note",
      want: "skipped",
      run: () => {
        const dir = repo("g-nolib", { lib: false });
        mkdirSync(join(dir, "scripts", "review"), { recursive: true });
        writeFileSync(join(dir, "scripts", "review", "x.mjs"), "x\n");
        return reviewGuard(dir);
      },
      check: (r) => typeof r.note === "string",
    },
    {
      name: "guard: a folder that is not a git repository is skipped",
      want: "skipped",
      run: () => {
        const dir = join(root, "g-plain");
        mkdirSync(dir, { recursive: true });
        return reviewGuard(dir);
      },
      check: (r) => typeof r.note === "string",
    },
  ].map((c) => ({ ...c }));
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

  const oldItems = [
    { path: "old-1 (fixture)", data: review(build({}, 0)) },
    { path: "old-2 (fixture, three colours changed)", data: review(build({ flip: true }, 1)) },
  ];
  const catalogue = await loadCatalogue();
  const run = (plant1, plant2, inIds = [REAL_IN]) =>
    judge({
      oldItems,
      newItems: [
        { path: "new-1", data: review(build(plant1, 2)) },
        { path: "new-2", data: review(build(plant2, 3)) },
      ],
      target: REAL_TARGET,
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
  ];
  return cases.map((c) => {
    const report = run(c.plant1, c.plant2, c.inIds === undefined ? [REAL_IN] : c.inIds);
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
    const ok = r.exit === c.want && expectOk;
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

function luck(rounds, shares, power = true) {
  console.log(JSON.stringify(runSim(rounds, shares, power)));
}

async function main() {
  const args = process.argv.slice(2);
  const flag = (name) => {
    const i = args.indexOf(name);
    return i >= 0 && args[i + 1] !== undefined ? args[i + 1] : null;
  };
  const dirs = (name) =>
    (flag(name) ?? "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

  if (args.includes("--self-test")) {
    process.exitCode = await selfTest();
    return;
  }
  if (args.includes("--mixed")) {
    const given = Number(flag("--mixed"));
    const rounds = Number.isFinite(given) && given > 0 ? given : 60;
    const normal = Number(flag("--share") ?? 0.02);
    const must = Number(flag("--must") ?? 0);
    console.log(JSON.stringify(runMixed(rounds, { normal, must })));
    return;
  }
  if (args.includes("--luck")) {
    const given = Number(flag("--luck"));
    const rounds = Number.isFinite(given) && given > 0 ? given : 60;
    const normal = Number(flag("--share") ?? 0.02);
    const must = Number(flag("--must") ?? 0);
    luck(rounds, { normal, must }, !args.includes("--no-power"));
    return;
  }
  const oldDirs = dirs("--old");
  const newDirs = dirs("--new");
  const startDirs = dirs("--start");
  const target = flag("--target");
  const inList = dirs("--in");
  const out = flag("--out");
  if (!oldDirs.length || !newDirs.length || !target) {
    console.error(
      "Usage: node scripts/review/compare.mjs --old <dir>,<dir> --new <dir>,<dir> --target <measure> [--in <ids>] [--start <dir>,<dir>] [--out <file.md>]",
    );
    process.exitCode = 2;
    return;
  }

  const guard = reviewGuard(HERE);
  if (guard.status === "skipped") console.log(`${guard.note}\n`);
  let report;
  if (guard.status === "refused") {
    report = notComparable(
      guard.files,
      "Changed files",
      "NOT COMPARABLE: this branch changes the review itself (files). Only a person can approve that, in a merge of its own.",
      "Next step: take the changes to the review files out of this branch, or ask a person to approve them in a merge of their own.",
    );
  } else {
    report = judge({
      oldItems: oldDirs.map(loadItem),
      newItems: newDirs.map(loadItem),
      startItems: startDirs.length ? startDirs.map(loadItem) : null,
      target,
      inIds: inList.length ? inList : null,
      catalogue: await loadCatalogue(),
      all: args.includes("--all"),
    });
  }
  console.log(toText(report));
  if (out) writeFileSync(out, toMarkdown(report));
  process.exitCode = report.exit;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((e) => {
    console.error(`CRASH: ${e.stack ?? e.message}`);
    process.exitCode = EXIT.CRASH;
  });
}
