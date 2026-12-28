// Self-tests of judgeTest and of the command --test (compare.mjs). Invented builds in a temporary folder, judged by the real code.
// Never used by a command that judges. judgeCases(deps) prints one line for each check and returns the number of failed checks.
// deps: { judgeTest, main, caught }, passed in so that this file does not import compare.mjs.

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { allChecksOf, loadSource, makeList, nextStep, openTest } from "./lib/problem.mjs";
import { inventBuild, inventRegister, inventedPlaces } from "./selftest-builds.mjs";

const SITES = ["towmotive", "zeppelin-cat"];
const MEASURES = ["box-there"];
const FIND = ["box, on a picture"]; // 15 spots: towmotive 01, 03, 04, 05, 06, 08 and zeppelin-cat 02, 03, 05, 06, 09
const OLD_AT = "2026-12-27T09:00:00.000Z";
const OLD_RESULT = { verdict: "REVERT", exit: 1, at: OLD_AT, record: [], builds: [], right: [] };
const PROBLEM_TEXT = (ids) =>
  [
    "# p", "", "The test problem of the self-test.", "", "<!-- list:start -->", "<!-- list:end -->", "",
    "## Causes", "", "| Cause | Spots | Suspected cause | Evidence |", "| --- | --- | --- | --- |",
    `| A | ${ids} | The cause of the self-test. | The self-test. |`, "",
  ].join("\n");
const okGuard = () => ({ status: "ok" });

// The first spot of one site, in the order of the list.
export const first = (spots, site) => spots.find((s) => s.site === site);

// The section ids of one frozen copy.
const sectionsOf = (site, places) =>
  loadSource(site, 1440, places).frames.filter((f) => f.type === "section").map((f) => f.id);

// The parts of one site with a check in the measure that are not in a spot of the list.
function partsOff(site, places, measure, spots) {
  const used = new Set(spots.filter((s) => s.site === site).flatMap((s) => s.items));
  return allChecksOf(loadSource(site, 1440, places))
    .filter((c) => c.measure === measure && !used.has(c.s))
    .map((c) => c.s);
}

// The change that makes the box checks of one spot missing: wrong in every copy.
export function breakSpot(spots, id) {
  const items = new Set(spots.find((s) => s.id === id).items);
  return (c) => (items.has(c.s) && c.measure === "box-there" ? { ok: false, actual: "missing" } : null);
}

// The change that makes one measure missing on the given parts.
function breakParts(parts, measure) {
  const set = new Set(parts);
  return (c) => (set.has(c.s) && c.measure === measure ? { ok: false, actual: "missing" } : null);
}

// Two changes together: the first one that gives fields wins.
const both = (...fns) => (c) => fns.map((f) => f(c)).find(Boolean) ?? null;

// Writes spots.json and PROBLEM.md of the problem "p".
function writeProblem(places, list) {
  const dir = join(places.problems, "p");
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "spots.json"), JSON.stringify(list, null, 2));
  writeFileSync(join(dir, "PROBLEM.md"), PROBLEM_TEXT(list.spots.map((s) => s.id).join(", ")));
}

// The two builds before of each site. With spots known, their changes are made. Returns the review folders.
function oldBuilds(places, cfg, spots) {
  const out = [];
  for (const site of SITES) {
    for (const k of [1, 2]) {
      const change = spots ? cfg.oldChange?.(site, k, spots, places) : null;
      const scope = cfg.oldScope?.(site, places) ?? null;
      out.push(inventBuild(places, { folder: `record/${site}-${k}`, site, scope, change: change ?? undefined }));
    }
  }
  return out;
}

// Writes the record of the problem "p" (its builds before, the register, the list). Returns { places, spots, oldDirs }.
export function writeRecord(root, cfg) {
  const places = inventedPlaces(mkdtempSync(join(root, "case-")));
  inventRegister(places, { old: oldBuilds(places, cfg, null) });
  const made = makeList({ name: "p", find: cfg.find ?? FIND, measures: MEASURES, previous: null, places });
  if (made.problems) throw new Error(made.problems.join(" "));
  writeProblem(places, made.list);
  const oldDirs = oldBuilds(places, cfg, made.list.spots);
  return { places, spots: made.list.spots, oldDirs };
}

// Writes one test of the problem (pass-<n> or full-test-<n>): its test.json, its bet and its new builds. Returns the test folder.
export function writeTest(places, name, cfg) {
  const dir = join(places.problems, "p", name);
  const kind = name.startsWith("pass") ? "pass" : "full";
  mkdirSync(dir, { recursive: true });
  const test = {
    kind,
    n: 1,
    step: cfg.step ?? 1,
    cause: kind === "pass" ? "A" : null,
    causeText: kind === "pass" ? "The cause of the self-test." : null,
    repairs: cfg.repairs ?? [],
    sections: null,
    startedAt: "2026-12-28T12:00:00.000Z",
    approved: null,
    result: cfg.result ?? null,
  };
  writeFileSync(join(dir, "test.json"), JSON.stringify(test, null, 2));
  writeFileSync(join(dir, "bet.md"), "The bet of the self-test.\n");
  for (const site of SITES) {
    for (let k = 1; k <= (cfg.newCount ?? 2); k++) {
      const change = cfg.newChange?.(site, k, cfg.spots, places) ?? undefined;
      const scope = cfg.newScope?.(site, places) ?? null;
      inventBuild(places, { folder: `review-runs/problems/p/${name}/${site}-${k}`, site, scope, change, meta: cfg.newMeta?.(site, k) ?? {} });
    }
  }
  return dir;
}

// The record of the base case: the first towmotive spot is wrong in both builds before. Returns what the cases need.
function baseWorld(root) {
  const cfg = { oldChange: (site, k, spots) => (site === "towmotive" ? breakSpot(spots, first(spots, "towmotive").id) : null) };
  const { places, spots, oldDirs } = writeRecord(root, cfg);
  const x = first(spots, "towmotive").id;
  const dir = writeTest(places, "pass-1", { repairs: [x], spots, result: OLD_RESULT });
  return { places, spots, oldDirs, dir, x };
}

// The report fields of the specification, for a pass and for NOT COMPARABLE.
const REPORT_FIELDS = ["exit", "verdict", "next", "blocks", "reasons", "rows", "sources", "problem", "test", "kind", "from", "spots", "proof", "groups", "left"];

// Runs every judge check. Returns the number of failed checks.
export async function judgeCases({ judgeTest, main, caught }) {
  const root = mkdtempSync(join(tmpdir(), "review-judge-"));
  let failed = 0;
  const want = (label, cond, detail = "") => {
    if (cond) console.log(`ok ${label}`);
    else {
      failed++;
      console.log(`FAIL ${label}${detail ? `: ${detail}` : ""}`);
    }
  };
  const judge = (dir, places, extra = {}) => judgeTest(dir, { places, guard: okGuard, catalogue: null, ...extra });
  const run = (argv, places, guard = okGuard) => caught(() => main(argv, { places, guard }));
  const read = (file) => JSON.parse(readFileSync(file, "utf8"));
  const cases = [];

  cases.push(["report names", async () => {
    const { places, spots, oldDirs } = baseWorld(root);
    const r = await judge(join(places.problems, "p", "pass-1"), places);
    want("report: the fields of the specification", REPORT_FIELDS.every((k) => k in r), REPORT_FIELDS.filter((k) => !(k in r)).join(","));
    want("report: spot fields", r.spots.length === spots.length && ["spot", "before", "now", "counted", "repaired", "broken"].every((k) => k in r.spots[0]));
    want("report: proof fields", ["counted", "repaired", "chance"].every((k) => k in r.proof));
    want("report: group fields", r.groups.length === 2 && ["site", "before", "now", "common", "firstBuilt"].every((k) => k in r.groups[0]));
    want("report: a pass names its record", r.from === "the record" && r.kind === "pass" && oldDirs.length === 4);
    const nc = await judge(join(places.problems, "p", "pass-1"), places, { guard: () => ({ status: "refused", files: ["x.mjs"] }) });
    want("report: NOT COMPARABLE has the same names", REPORT_FIELDS.every((k) => k in nc) && nc.exit === 2 && nc.spots.length === 0 && nc.groups.length === 0 && nc.left.length === 0);
  }]);

  cases.push(["HELPS", async () => {
    const { places, spots } = baseWorld(root);
    const x = first(spots, "towmotive").id;
    const r = await judge(join(places.problems, "p", "pass-1"), places);
    want("HELPS: exit 0", r.exit === 0 && r.word === "HELPS", `${r.exit} ${r.verdict}`);
    want("HELPS: names the repaired spot", r.verdict.startsWith(`HELPS: pass-1 repaired 1 spot (${x}).`), r.verdict);
    want("HELPS: all spots right now", r.verdict.includes(`All ${spots.length} spots on the list are right`), r.verdict);
    want("HELPS: next step commits first", r.next.startsWith("Next step: commit this change on your branch."), r.next);
    want("HELPS: no luck with identical builds before (chance 0)", r.proof.chance === 0 && r.proof.repaired === 1, JSON.stringify(r.proof));
  }]);

  cases.push(["luck from a build before that differs", async () => {
    // Hand check: old build 2 also has one fill check missing on a part off the list, so one place differs between the builds
    // before. rho = 1 / (normal places, a few hundred) and the chance of the counted spot is rho / 16: a very small number.
    const cfg = {
      oldChange: (site, k, spots, places) => {
        if (site !== "towmotive") return null;
        const spot = breakSpot(spots, first(spots, "towmotive").id);
        return k === 2 ? both(spot, breakParts(partsOff(site, places, "fill", spots).slice(0, 1), "fill")) : spot;
      },
    };
    const { places, spots } = writeRecord(root, cfg);
    const dir = writeTest(places, "pass-1", { repairs: [first(spots, "towmotive").id], spots });
    const r = await judge(dir, places);
    want("luck: HELPS still", r.word === "HELPS", r.verdict);
    want("luck: chance above 0 and tiny", r.proof.chance > 0 && r.proof.chance < 0.001, String(r.proof.chance));
  }]);

  cases.push(["second pass against the first, and against the record", async () => {
    const cfg = {
      oldChange: (site, k, spots) => {
        if (site === "towmotive") return breakSpot(spots, first(spots, "towmotive").id);
        return breakSpot(spots, first(spots, "zeppelin-cat").id);
      },
    };
    const { places, spots } = writeRecord(root, cfg);
    const x = first(spots, "towmotive").id;
    const s = first(spots, "zeppelin-cat").id;
    const pass1 = writeTest(places, "pass-1", { repairs: [x], spots });
    const made = await run(["--test", pass1], places);
    want("second pass: the first pass is HELPS", made.code === 0 && read(join(pass1, "test.json")).result.verdict === "HELPS", made.out);
    const pass2 = writeTest(places, "pass-2", { repairs: [s], spots, step: 2 });
    const against = await judge(pass2, places);
    want("second pass: judged against pass-1, the spot is right there: no proof", against.word === "NO PROOF" && against.from === "pass-1", against.verdict);
    want("second pass: names the pass in the text", against.verdict.startsWith("NO PROOF: pass-2 repaired no spot that it names."), against.verdict);
    const rec = await judge(pass2, places, { against: "record" });
    want("second pass: against the record the spot was wrong, so HELPS", rec.word === "HELPS" && rec.from === "the record", `${rec.word} ${rec.verdict}`);
    want("second pass: judging writes nothing", read(join(pass2, "test.json")).result === null && !existsSync(join(pass2, "verdict.md")));
  }]);

  cases.push(["REVERT: a pass breaks a spot that was right", async () => {
    const cfg = { oldChange: (site, k, spots) => (site === "towmotive" ? breakSpot(spots, first(spots, "towmotive").id) : null) };
    const { places, spots } = writeRecord(root, cfg);
    const z = first(spots, "zeppelin-cat").id;
    const dir = writeTest(places, "pass-1", {
      repairs: [first(spots, "towmotive").id],
      spots,
      newChange: (site) => (site === "zeppelin-cat" ? breakSpot(spots, z) : null),
    });
    const r = await judge(dir, places);
    want("REVERT broken: exit 1", r.exit === 1 && r.word === "REVERT", `${r.exit} ${r.verdict}`);
    want("REVERT broken: names the spot", r.verdict === `REVERT: ${z} was right in every build before and is wrong in every new build.`, r.verdict);
  }]);

  cases.push(["NO PROOF 22 % with two new builds, HELPS with four", async () => {
    // Hand check: the spot is right in 1 of 2 builds before (k = 2, r = 1). With 2 new builds (n = 2): (2 / 4) ^ 2 = 0.25 and
    // poisTail(0.25, 1) = 1 - e^-0.25 = 0.2212, so 22 %. With 4 new builds: (2 / 4) ^ 4 = 0.0625 and 1 - e^-0.0625 = 0.0606, so 6 %.
    const cfg = { oldChange: (site, k, spots) => (site === "towmotive" && k === 2 ? breakSpot(spots, first(spots, "towmotive").id) : null) };
    const two = writeRecord(root, cfg);
    const dir2 = writeTest(two.places, "pass-1", { repairs: [first(two.spots, "towmotive").id], spots: two.spots });
    const r2 = await judge(dir2, two.places);
    want("chance 22 %: NO PROOF", r2.exit === 3 && r2.word === "NO PROOF", r2.verdict);
    want("chance 22 %: the text", r2.verdict === "NO PROOF: 1 spot is repaired, but luck alone can do that (chance 22 %).", r2.verdict);
    want("chance 22 %: the number", Math.abs(r2.proof.chance - (1 - Math.exp(-0.25))) < 1e-9, String(r2.proof.chance));
    const four = writeRecord(root, cfg);
    const dir4 = writeTest(four.places, "pass-1", { repairs: [first(four.spots, "towmotive").id], spots: four.spots, newCount: 4 });
    const r4 = await judge(dir4, four.places);
    want("chance 6 %: HELPS with four new builds", r4.word === "HELPS", r4.verdict);
    want("chance 6 %: the number", Math.abs(r4.proof.chance - (1 - Math.exp(-0.0625))) < 1e-9, String(r4.proof.chance));
  }]);

  cases.push(["a spot no build before held is not counted, and is named", async () => {
    const cfg = { oldScope: (site, places) => (site === "towmotive" ? sectionsOf(site, places).filter((s) => s !== "01") : null) };
    const { places, spots } = writeRecord(root, cfg);
    const x = spots.find((s) => s.site === "towmotive" && s.section === "01").id;
    const dir = writeTest(places, "pass-1", { repairs: [x], spots });
    const r = await judge(dir, places);
    want("not counted: NO PROOF", r.exit === 3 && r.word === "NO PROOF", r.verdict);
    want("not counted: named in the line", r.verdict.includes(`Not counted, because no build before held its section: ${x}.`), r.verdict);
    want("not counted: the section is built for the first time", r.groups.find((g) => g.site === "towmotive").firstBuilt.includes("01"));
  }]);

  cases.push(["KEEP, full test", async () => {
    const cfg = { oldChange: (site, k, spots) => (site === "towmotive" ? breakSpot(spots, first(spots, "towmotive").id) : null) };
    const { places, spots } = writeRecord(root, cfg);
    const dir = writeTest(places, "full-test-1", { spots });
    const r = await judge(dir, places);
    const nT = spots.filter((s) => s.site === "towmotive").length;
    const nZ = spots.filter((s) => s.site === "zeppelin-cat").length;
    want("KEEP: exit 0", r.exit === 0 && r.word === "KEEP", `${r.exit} ${r.verdict}`);
    want("KEEP: the text", r.verdict === `KEEP: all ${spots.length} spots are right in every new build (towmotive ${nT}, zeppelin-cat ${nZ}); nothing got worse.`, r.verdict);
    want("KEEP: next step presents the change", r.next.includes("present.mjs --test"), r.next);
    want("KEEP: second line starts with Next step", r.next.startsWith("Next step: "), r.next);
  }]);

  cases.push(["KEEP with a must-have place wrong in one new build", async () => {
    const cfg = { oldChange: (site, k, spots) => (site === "towmotive" ? breakSpot(spots, first(spots, "towmotive").id) : null) };
    const { places, spots } = writeRecord(root, cfg);
    const text = partsOff("towmotive", places, "text-there", spots)[0];
    const dir = writeTest(places, "full-test-1", {
      spots,
      newChange: (site, k) => (site === "towmotive" && k === 2 ? breakParts([text], "text-there") : null),
    });
    const r = await judge(dir, places);
    want("shaky: KEEP", r.word === "KEEP", r.verdict);
    want("shaky: the text names one must-have place", r.verdict.endsWith("Nothing is lost in every new build, but 1 must-have place is wrong in some of them."), r.verdict);
  }]);

  cases.push(["KEEP when one site has no spots", async () => {
    const cfg = { find: ["blur"], oldChange: (site, k, spots) => (site === "towmotive" ? breakSpot(spots, first(spots, "towmotive").id) : null) };
    const { places, spots } = writeRecord(root, cfg);
    const dir = writeTest(places, "full-test-1", { spots });
    const r = await judge(dir, places);
    want("no spots on a site: KEEP", r.word === "KEEP" && spots.length === 1, r.verdict);
    want("no spots on a site: named as none", r.verdict.includes("(towmotive 1, zeppelin-cat none)"), r.verdict);
  }]);

  for (const n of [2, 4]) {
    cases.push([`NOT FIXED with ${n} new builds`, async () => {
      const cfg = { oldChange: (site, k, spots) => (site === "towmotive" ? breakSpot(spots, first(spots, "towmotive").id) : null) };
      const { places, spots } = writeRecord(root, cfg);
      const x = first(spots, "towmotive").id;
      const dir = writeTest(places, "full-test-1", {
        spots,
        newCount: n,
        newChange: (site, k) => (site === "towmotive" && k === n ? breakSpot(spots, x) : null),
      });
      const r = await judge(dir, places);
      want(`NOT FIXED ${n}: exit 5`, r.exit === 5 && r.word === "NOT FIXED", `${r.exit} ${r.verdict}`);
      want(`NOT FIXED ${n}: second line starts with Next step`, r.next.startsWith("Next step: "), r.next);
      want(`NOT FIXED ${n}: the text`, r.verdict === `NOT FIXED: 1 of ${spots.length} spots is not right in every new build: ${x} (right in ${n - 1} of ${n}).`, r.verdict);
    }]);
  }

  cases.push(["REVERT and NO PROOF from damage outside the spots, pass and full test", async () => {
    const cfg = { oldChange: (site, k, spots) => (site === "towmotive" ? breakSpot(spots, first(spots, "towmotive").id) : null) };
    const { places, spots } = writeRecord(root, cfg);
    const fill = partsOff("towmotive", places, "fill", spots)[0];
    const pass = writeTest(places, "pass-1", {
      repairs: [first(spots, "towmotive").id],
      spots,
      newChange: (site) => (site === "towmotive" ? breakParts([fill], "fill") : null),
    });
    const rp = await judge(pass, places);
    want("damage, pass: REVERT for a normal measure", rp.exit === 1 && rp.verdict.includes("fill got worse"), rp.verdict);
    const full = writeTest(places, "full-test-1", {
      spots,
      newChange: (site) => (site === "towmotive" ? breakParts([fill], "fill") : null),
    });
    const rf = await judge(full, places);
    want("damage, full test: REVERT", rf.exit === 1 && rf.verdict.includes("fill got worse"), rf.verdict);
    const text = partsOff("towmotive", places, "text-there", spots);
    const one = writeTest(places, "pass-2", {
      repairs: [first(spots, "towmotive").id],
      spots,
      step: 2,
      newChange: (site) => (site === "towmotive" ? breakParts(text.slice(0, 1), "text-there") : null),
    });
    const rn = await judge(one, places);
    want("damage, one must-have place lost: NO PROOF", rn.exit === 3 && rn.verdict.startsWith("NO PROOF: 1 must-have place was lost"), rn.verdict);
    const two = writeTest(places, "pass-3", {
      repairs: [first(spots, "towmotive").id],
      spots,
      step: 3,
      newChange: (site) => (site === "towmotive" ? breakParts(text.slice(0, 2), "text-there") : null),
    });
    const rt = await judge(two, places);
    want("damage, two must-have places lost: REVERT (as decide() does today)", rt.exit === 1 && rt.verdict.includes("must-have places lost"), rt.verdict);
  }]);

  cases.push(["damage only in a section that only the new builds hold changes nothing", async () => {
    const cfg = {
      oldScope: (site, places) => (site === "towmotive" ? sectionsOf(site, places).filter((s) => s !== "10") : null),
      oldChange: (site, k, spots) => (site === "towmotive" ? breakSpot(spots, first(spots, "towmotive").id) : null),
    };
    const { places, spots } = writeRecord(root, cfg);
    const dir = writeTest(places, "pass-1", {
      repairs: [first(spots, "towmotive").id],
      spots,
      newChange: (site) => (site === "towmotive" ? (c) => (c.section === "10" ? { ok: false, actual: "missing" } : null) : null),
    });
    const r = await judge(dir, places);
    want("section only new: HELPS", r.word === "HELPS", r.verdict);
  }]);

  cases.push(["the command --test writes verdict, result and the block, and nextStep agrees", async () => {
    const { places, spots } = baseWorld(root);
    const dir = join(places.problems, "p", "pass-1");
    const made = await run(["--test", dir], places);
    want("command: exit 0 for HELPS", made.code === 0, made.out);
    const md = readFileSync(join(dir, "verdict.md"), "utf8").split("\n");
    want("command: verdict.md has the verdict", md[0].startsWith("HELPS: pass-1 repaired 1 spot"), md[0]);
    const result = read(join(dir, "test.json")).result;
    want("command: result in test.json", result.verdict === "HELPS" && result.exit === 0 && result.builds.length === 4 && typeof result.at === "string", JSON.stringify(result));
    want("command: PROBLEM.md block has the row", readFileSync(join(places.problems, "p", "PROBLEM.md"), "utf8").includes("| pass-1 | A |"));
    const reopened = openTest(dir, places).problem;
    want("command: the next step equals nextStep() after the result", md[2].endsWith(nextStep(reopened, places)), md[2]);
    const refused = await run(["--test", dir, "--target", "speed"], places);
    want("command: other flags refused", refused.code === 2 && refused.err.includes("takes one test folder"), refused.err);
    const noFolder = await run(["--test"], places);
    want("command: no folder refused", noFolder.code === 2, noFolder.err);
    void spots;
  }]);

  // NOT COMPARABLE: each reason one case. The older result of the test must stay.
  const variants = [
    ["guard refuses the branch", (w) => ({ guard: () => ({ status: "refused", files: ["scripts/review/compare.mjs"] }) }), "NOT COMPARABLE: this branch changes"],
    ["the list was changed by hand", (w) => {
      const file = join(w.places.problems, "p", "spots.json");
      const list = read(file);
      list.spots[0].what = "changed text";
      writeFileSync(file, JSON.stringify(list));
      return {};
    }, "changed by hand"],
    ["the record moved", (w) => {
      inventRegister(w.places, { old: w.oldDirs.slice(0, 3) });
      return {};
    }, "The record moved"],
    ["bet.md is missing", (w) => {
      rmSync(join(w.dir, "bet.md"));
      return {};
    }, "has no bet.md"],
    ["bet.md still holds [WRITE", (w) => {
      writeFileSync(join(w.dir, "bet.md"), "[WRITE the bet\n");
      return {};
    }, "still holds [WRITE"],
    ["a site has one new build", (w) => {
      rmSync(join(w.dir, "zeppelin-cat-2"), { recursive: true });
      return {};
    }, "has 1 build in this test"],
    ["a build lacks a section the test needs", (w) => {
      const x = first(w.spots, "towmotive");
      const scope = sectionsOf("towmotive", w.places).filter((s) => s !== x.section);
      for (const k of [1, 2]) {
        inventBuild(w.places, { folder: `review-runs/problems/p/pass-1/towmotive-${k}`, site: "towmotive", scope });
      }
      return {};
    }, "does not hold section"],
    ["a review is not valid", (w) => {
      const file = join(w.dir, "towmotive-1", "review", "review.json");
      const data = read(file);
      data.meta.valid = false;
      data.meta.reason = "self-test";
      writeFileSync(file, JSON.stringify(data));
      return {};
    }, "A review is not valid"],
    ["a new build is also a build of another test", (w) => {
      const other = writeTest(w.places, "pass-2", { repairs: [w.x], spots: w.spots, step: 2 });
      const mine = read(join(w.dir, "towmotive-1", "review", "review.json")).meta;
      const file = join(other, "towmotive-1", "review", "review.json");
      const data = read(file);
      data.meta.url = mine.url;
      data.meta.publishedAt = mine.publishedAt;
      writeFileSync(file, JSON.stringify(data));
      return { dir: other };
    }, "is also a build of pass-1"],
    ["a check is missing in the new builds only", (w) => {
      const id = first(w.spots, "towmotive").checks[0];
      for (const k of [1, 2]) {
        const file = join(w.dir, `towmotive-${k}`, "review", "review.json");
        const data = read(file);
        data.checks = data.checks.filter((c) => c.id !== id);
        writeFileSync(file, JSON.stringify(data));
      }
      return {};
    }, "in one group only"],
    ["a repair is not a spot", (w) => {
      const file = join(w.dir, "test.json");
      const data = read(file);
      data.repairs = ["towmotive-99-1"];
      writeFileSync(file, JSON.stringify(data));
      return {};
    }, "it is not a spot of this problem"],
  ];
  for (const [label, setup, text] of variants) {
    cases.push([`NOT COMPARABLE: ${label}`, async () => {
      const w = baseWorld(root);
      const extra = setup(w);
      const dir = extra.dir ?? w.dir;
      const r = await judge(dir, w.places, { guard: extra.guard ?? okGuard });
      const all = [r.verdict, ...r.blocks.flatMap((b) => b.items)].join(" | ");
      want(`${label}: exit 2`, r.exit === 2 && r.word === "NOT COMPARABLE", `${r.exit} ${r.verdict}`);
      want(`${label}: names the problem`, all.includes(text), all);
      const before = JSON.stringify(read(join(dir, "test.json")).result);
      const made = await run(["--test", dir], w.places, extra.guard ?? okGuard);
      const after = JSON.stringify(read(join(dir, "test.json")).result);
      want(`${label}: the command refuses and keeps the older result`, made.code === 2 && after === before && !existsSync(join(dir, "verdict.md")), made.out);
    }]);
  }

  cases.push(["a closed problem gives one text only", async () => {
    const cfg = { oldChange: (site, k, spots) => (site === "towmotive" ? breakSpot(spots, first(spots, "towmotive").id) : null) };
    const { places, spots } = writeRecord(root, cfg);
    const dir = writeTest(places, "full-test-1", { spots });
    const made = await run(["--test", dir], places);
    want("closed: the full test is KEEP and gets its result", made.code === 0, made.out);
    const builds = ["towmotive", "zeppelin-cat"].flatMap((s) => [1, 2].map((k) => join(places.problems, "p", "full-test-1", `${s}-${k}`, "review")));
    inventRegister(places, { old: builds });
    const r = await judge(dir, places);
    const text = "p is closed: a person approved its change, and the record moved to its builds. A new problem needs another name.";
    want("closed: exit 2 and that one text", r.exit === 2 && r.blocks.length === 1 && r.blocks[0].items.length === 1 && r.blocks[0].items[0] === text, JSON.stringify(r.blocks.map((b) => b.items)));
  }]);
  cases.push(["the real command line refuses a test that does not exist", async () => {
    const compare = fileURLToPath(new URL("./compare.mjs", import.meta.url));
    const child = spawnSync(process.execPath, [compare, "--test", "no-such-problem/pass-1"], { encoding: "utf8" });
    const out = `${child.stdout}${child.stderr}`;
    want("real command compare --test: exit 2, no CRASH", child.status === 2 && !out.includes("CRASH"), `${child.status} ${out.slice(0, 300)}`);
    want("real command compare --test: says it is not a test folder", out.includes("is not a test folder of a problem"), out.slice(0, 300));
  }]);

  for (const [label, fn] of cases) {
    try {
      await fn();
    } catch (e) {
      want(label, false, e.stack ? e.stack.split("\n").slice(0, 3).join(" ") : e.message);
    }
  }
  rmSync(root, { recursive: true, force: true });
  return failed;
}
