// The places that broke in one comparison, and the text of BROKEN.md (the list for the agent, not for the person).
// A place is one measure of one part with all its copies (placeKeyOf in compare.mjs). The rules for lost and broken
// are those of placeStats in compare.mjs, so the counts of part 4 and this list agree (a self-test checks it).
//
//   import { brokenPlaces, brokenText } from "./lib/broken.mjs";
//   brokenPlaces(oldRevs, newRevs, mustHave);   // [{ key, m, must, section, ids, lost, builds }]

import { placeKeyOf, stateOf, inScope } from "../compare.mjs";
import { evidenceOf, evidenceText } from "./evidence.mjs";
import { nameOf } from "./report.mjs";
import { measureName } from "./problem.mjs";
import { dirname } from "node:path";

// The state of one copy in one build: its stateOf, or "missing" when the build has no such check.
const stateIn = (build, id) => (build.byId.has(id) ? stateOf(build.byId.get(id)) : "missing");

// True when one copy is right in one build.
const rightIn = (build, id) => stateIn(build, id) === "right";

// True when one copy is wrong in one build (a check that only follows another one is not wrong).
const wrongIn = (build, id) => stateIn(build, id) === "wrong";

// The places of the reference build, in its order: [{ key, m, ids }], each with all its copies.
export function placesOf(ref) {
  const groups = new Map();
  for (const id of ref.ids) {
    const check = ref.byId.get(id);
    const key = placeKeyOf(check);
    if (!groups.has(key)) groups.set(key, { key, m: check.measure, ids: [] });
    groups.get(key).ids.push(id);
  }
  return [...groups.values()];
}

// The numbers of the copies of one place: lost, won and broken copies, judged against the old and new builds.
function copyCounts(place, oldRevs, newRevs) {
  const { ids } = place;
  return {
    lost: ids.filter((id) => oldRevs.every((b) => rightIn(b, id)) && newRevs.every((b) => wrongIn(b, id))).length,
    won: ids.filter((id) => oldRevs.every((b) => wrongIn(b, id)) && newRevs.every((b) => rightIn(b, id))).length,
    broken: ids.filter((id) => oldRevs.every((b) => rightIn(b, id)) && newRevs.some((b) => wrongIn(b, id))).length,
  };
}

// The outcome of one place: "lost" (right in every build before, and wrong in every build now), "broken" (not lost,
// and wrong in some build now), or null when the place holds. Must-haves: one copy is enough; normal: half of the copies.
export function outcomeOf(place, oldRevs, newRevs, mustHave) {
  const must = mustHave.has(place.m);
  const copies = place.ids.length;
  const n = copyCounts(place, oldRevs, newRevs);
  const lost = must ? n.lost >= 1 : 2 * n.lost >= copies && n.lost > n.won;
  if (lost) return "lost";
  const broken = must ? n.broken >= 1 : 2 * n.broken >= copies;
  return broken ? "broken" : null;
}

// The indices of the new builds in which one copy of the place is wrong.
function wrongBuildsOf(place, newRevs) {
  return newRevs.map((b, i) => (place.ids.some((id) => wrongIn(b, id)) ? i : -1)).filter((i) => i >= 0);
}

// The copies of one place that broke: right in every build before, and wrong in some new build. A copy that was already
// wrong before is not a copy that broke. Lost copies (wrong in every new build) come first.
// For a lost place the copies are the lost ones (wrong in every new build); otherwise every copy that broke.
export function brokenCopiesOf(place, oldRevs, newRevs, lostPlace) {
  const right = place.ids.filter((id) => oldRevs.every((b) => rightIn(b, id)));
  const broke = right.filter((id) => newRevs.some((b) => wrongIn(b, id)));
  const lost = broke.filter((id) => newRevs.every((b) => wrongIn(b, id)));
  if (lostPlace) return lost;
  return [...lost, ...broke.filter((id) => !lost.includes(id))];
}

// Every place that is lost or broken: { key, m, must, section, ids, copies, copiesTotal, lost, builds }. copies: the copies
// that broke. section: the section of the first copy that broke. builds: indices of the new builds in which one of them is wrong.
export function brokenPlaces(oldRevs, newRevs, mustHave) {
  if (!oldRevs.length || !newRevs.length) return [];
  const out = [];
  for (const place of placesOf(oldRevs[0])) {
    const outcome = outcomeOf(place, oldRevs, newRevs, mustHave);
    if (!outcome) continue;
    const copies = brokenCopiesOf(place, oldRevs, newRevs, outcome === "lost");
    const first = oldRevs[0].byId.get(copies[0]);
    out.push({
      key: place.key,
      m: place.m,
      must: mustHave.has(place.m),
      section: first.section ?? null,
      ids: place.ids,
      copies,
      copiesTotal: place.ids.length,
      lost: outcome === "lost",
      builds: newRevs.map((b, i) => (copies.some((id) => wrongIn(b, id)) ? i : -1)).filter((i) => i >= 0),
    });
  }
  return out;
}

// The lines of one place in BROKEN.md: its website value, its value in each build before and each build now, and the
// evidence of each new build in which it is broken. entry: { site, sectionName, part, measure, must, lost, expected,
// before: [text], now: [text], evidence: [text] }.
function copyText(entry) {
  return entry.copiesTotal > 1 ? `, ${entry.copies} of ${entry.copiesTotal} copies` : "";
}

// The lines of one place in BROKEN.md (see below).
function entryText(entry) {
  const kind = entry.lost ? "lost: wrong in every new build" : "broken in some new builds";
  const must = entry.must ? " (must-have)" : "";
  return [
    `### ${entry.part}: ${entry.measure}${must}, ${kind}${copyText(entry)}`,
    `- Website: ${entry.expected}`,
    `- Before: ${entry.before.join("; ")}`,
    `- Now: ${entry.now.join("; ")}`,
    ...entry.evidence.map((e) => `- Evidence, ${e}`),
    "",
  ].join("\n");
}

// The name of one thing for a person: the item on the frozen copy, or its website text when there is no item.
export function thingName(t, sources) {
  const src = sources?.get(t.site);
  if (src && t.e.s != null && src.items[t.e.s]) return nameOf(src.items[t.e.s], src);
  return t.e.expected;
}

// The evidence of each new build in which a thing is wrong: "build 2: the notes say ...". Read from the builder's files.
export function evidenceLinesOf(t, ctx) {
  const src = ctx.sources?.get(t.site);
  return t.builds.map((b) => {
    if (!src) return `build ${b + 1}: the frozen copy is missing, so the builder's files cannot be read.`;
    const e = evidenceOf({ src, section: t.section ?? "", items: t.sourceItems, reviewDir: dirname(t.newPaths[b]) });
    return `build ${b + 1}: ${evidenceText(e)}`;
  });
}

// The name of a section for a person, from its frozen copy: the frame's name, or the id.
export function sectionNameText(src, section) {
  const frame = src?.frames?.find((f) => f.type === "section" && f.id === section);
  return frame?.name ? `${section} ${frame.name}` : `${section ?? "checks with no section"}`;
}

// One broken place as a thing: its first copy that broke (the example on the page), the new builds in which one of the copies
// that broke is wrong, and the values of the example in every build before and every build now.
export function thingOf(site, p, oldRevs, newRevs) {
  const ref = oldRevs[0];
  const id = p.copies[0];
  const sample = ref.byId.get(id);
  const firstWrong = newRevs.findIndex((b) => wrongIn(b, id));
  const e = {
    id: sample.id,
    s: sample.s ?? null,
    section: p.section,
    where: `section ${p.section ?? "none"}`,
    expected: sample.expected,
    actual: valueOf(newRevs[firstWrong], id),
  };
  return {
    site,
    m: p.m,
    must: p.must,
    lost: p.lost,
    section: p.section,
    builds: p.builds,
    newN: newRevs.length,
    copies: p.copies.length,
    copiesTotal: p.copiesTotal,
    newPaths: newRevs.map((r) => r.path),
    sourceItems: p.copies.map((c) => ref.byId.get(c).s).filter((i) => i != null),
    check: sample,
    beforeRev: ref,
    afterRev: newRevs[firstWrong],
    afterIndex: firstWrong,
    before: oldRevs.map((r, i) => `build ${i + 1}: ${valueOf(r, id)}`),
    now: newRevs.map((r, i) => `build ${i + 1}: ${wrongIn(r, id) ? valueOf(r, id) : "right"}`),
    e,
  };
}

// The actual value of one check in one build, as text; "not set" when the build has no such check.
const valueOf = (rev, id) => {
  const c = rev.byId.get(id);
  return c ? String(c.actual ?? "not set") : "not set";
};

// The broken places of one site, with their things; the scope of inSet (from --in) is kept.
export function thingsOfSite(site, oldRevs, newRevs, { mustHave, inSet }) {
  if (!oldRevs.length || !newRevs.length) return [];
  return brokenPlaces(oldRevs, newRevs, mustHave)
    .filter((p) => !inSet || inScope(oldRevs[0].byId.get(p.copies[0]), inSet))
    .map((p) => thingOf(site, p, oldRevs, newRevs));
}

// BROKEN.md entries of things: one per place, with the values before and now and the evidence of each new build in which it is wrong.
export function brokenEntries(things, ctx) {
  return things.map((t) => ({
    site: t.site,
    section: t.section,
    sectionName: sectionNameText(ctx.sources?.get(t.site), t.section),
    part: thingName(t, ctx.sources),
    measure: measureName(t.m),
    must: t.must,
    lost: t.lost,
    copies: t.copies,
    copiesTotal: t.copiesTotal,
    expected: t.e.expected,
    before: t.before,
    now: t.now,
    evidence: evidenceLinesOf(t, ctx),
  }));
}

// The text of BROKEN.md. entries are sorted by site and section here; each place is written once.
export function brokenText(entries) {
  const sorted = [...entries].sort((a, b) => `${a.site}|${a.section}`.localeCompare(`${b.site}|${b.section}`));
  const out = [
    "# Broken places",
    "",
    "Written by the review scripts on every run. A place is broken when it was right in every build before and is wrong",
    "in some new build. Each one is listed once, with its evidence for each new build in which it is wrong.",
    "",
  ];
  let heading = null;
  for (const entry of sorted) {
    const next = `## ${entry.site}, section ${entry.sectionName ?? entry.section ?? "none"}`;
    if (next !== heading) {
      out.push(next, "");
      heading = next;
    }
    out.push(entryText(entry));
  }
  if (!entries.length) out.push("No place is broken.", "");
  return out.join("\n");
}

// The text of BROKEN.md for a judged test: every broken place of every site, from the cut reviews of the report's groups.
// mustHave is the set of must-have measure ids; sources is the frozen copy of each site (report.sources).
export function brokenFileText(groups, sources, mustHave) {
  const ctx = { sources, mustHave, inSet: null };
  const things = groups.flatMap((g) => thingsOfSite(g.site, g.before, g.now, ctx));
  return brokenText(brokenEntries(things, ctx));
}
