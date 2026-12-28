#!/usr/bin/env node
// Writes the numbers of the record (two builds per site) into the register, so no agent types a number by hand.
// Only the block between the record markers is replaced. Default register: review-runs/REGISTER.md.
// A moved record needs KEEP and the yes of a person: the page that present.mjs made, with their answer (--approved).
//   node scripts/review/record.mjs --test <problem>/<full-test> --approved <page>   (a full test with KEEP, with the yes of a person)
//   node scripts/review/record.mjs --from <dir>,<dir>,<dir>,<dir> [--target speed [--in <ids>]] [--approved <page>]   (the first record, or a change for speed)
//   node scripts/review/record.mjs --self-test
// --target takes only speed. The register is not a flag: main(argv, options) takes it as options.places.register.
// Exit 0 = written (or self-test passed), 1 = self-test failed, 2 = bad input or refusal; nothing is written then.

import { readFileSync, writeFileSync, existsSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { join, dirname, resolve, relative, isAbsolute } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";
import { execFileSync, spawnSync } from "node:child_process";
import { loadItem, prepare, siteProblems, judge, judgeTest, reviewGuard, tally, caught, TARGET_RULE } from "./compare.mjs";
import { readApproval } from "./present.mjs";
import { rulerOf } from "./review.mjs";
import { MEASURES } from "./lib/measures.mjs";
import { LABEL, GROUP_ORDER } from "./lib/report.mjs";
import { PLACES, closeTest, isClosed, nextStep, openTest } from "./lib/problem.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(HERE, "../..");
const DEFAULT_PLACES = PLACES; // the same places as compare.mjs and present.mjs
const START = "<!-- record:start -->";
const END = "<!-- record:end -->";
const TEST_USAGE = "Usage: node scripts/review/record.mjs --test <problem>/<full-test> --approved <page>";
const USAGE = [
  "Usage:",
  "  node scripts/review/record.mjs --test <problem>/<full-test> --approved <page>   (a full test with KEEP, with the yes of a person)",
  "  node scripts/review/record.mjs --from <dir>,<dir>,<dir>,<dir> [--target speed [--in <ids>]] [--approved <page>]   (the first record, or a change for speed)",
  "  node scripts/review/record.mjs --self-test",
].join("\n");
const KEYS = ["places", "right", "wrong", "differ", "follow"];
const MUST = new Set(MEASURES.filter((m) => m.group === "missing" || m.id === "native").map((m) => m.id));
const ORDER = new Map(MEASURES.map((m, i) => [m.id, i]));
const CATALOGUE = { ids: MEASURES.map((m) => m.id), mustHave: MUST }; // the same as compare.mjs loadCatalogue()
// The guard of the self-tests that do not test the guard. Their answer must not depend on the branch: a branch that changes
// the review would otherwise make them fail. The guard has its own cases in compare.mjs.
const okGuard = () => ({ status: "ok" });
const TEMPLATE = [
  "# Register", "", "What the tool reaches now, per measure, and what was learned about each measure. Read this before you choose a change.", "", "<block>", "",
  "## Notes per measure", "", "One entry for each measure that a change touched. Add to an entry. Do not delete a line.", "", "<!--",
  "### <measure id>", "- Raised by: <run folder>, <the change>, <the gain>", "- Must stay: <the rule or script that this measure depends on, with its file>",
  "- Tried, did not work: <run folder>, <the idea>, <the reason>", "-->", "",
].join("\n");

const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const list = (s) => (s ?? "").split(",").map((x) => x.trim()).filter(Boolean);
const flag = (argv, name) => (argv.includes(name) && argv[argv.indexOf(name) + 1]?.startsWith("--") === false ? argv[argv.indexOf(name) + 1] : null);
const git = (args) => { try { return execFileSync("git", args, { cwd: REPO, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }); } catch { return null; } };
const shown = (dir) => { const r = relative(REPO, resolve(dir)); return r && !r.startsWith("..") && !isAbsolute(r) ? r : resolve(dir); };
const byBuild = (a, b) => cmp(String(a.meta.publishedAt ?? ""), String(b.meta.publishedAt ?? "")) || cmp(a.dir, b.dir);
const groupOf = (m) => MEASURES.find((x) => x.id === m)?.group ?? "edit";
const fail = (lines) => { console.error(lines.join("\n")); return 2; };
const toolText = () => {
  const sha = git(["rev-parse", "--short", "HEAD"])?.trim() ?? "unknown";
  const dirty = (git(["status", "--porcelain"]) ?? "").split("\n").some((l) => /^.. (\.cursor\/SKILLS\/|scripts\/)/.test(l));
  return `Tool commit \`${sha}\`${dirty ? ", with changes that are not committed" : ""}`;
};

// Loads the reviews. Returns the problems that stop the record, and the builds of each site (oldest first).
function gather(dirs, ruler) {
  const problems = [];
  const sites = new Map();
  for (const dir of dirs) {
    const out = prepare(loadItem(dir), "old");
    if (out.problems) { problems.push(...out.problems); continue; }
    const rev = { ...out.rev, dir };
    if (rev.meta.ruler !== ruler) problems.push(`${dir}: made with ruler ${rev.meta.ruler ?? "none"}, but the review scripts now have ${ruler}. Review that build again.`);
    sites.set(rev.site, [...(sites.get(rev.site) ?? []), rev]);
  }
  for (const [site, list] of [...sites].sort((a, b) => cmp(a[0], b[0]))) {
    list.sort(byBuild);
    if (list.length < 2) problems.push(`Site ${site} has only ${list.length} build in --from, and it needs at least 2. Add another review folder of ${site} to --from.`);
    else problems.push(...siteProblems(site, { old: list, new: [], start: [] }, ["old"]));
  }
  return { problems, sites };
}

// By group (missing, look, edit), then most wrong first, then the order of MEASURES: the top row is where to work first.
const sortedRows = (rows) =>
  [...rows].map(([m, r]) => ({ m, group: groupOf(m), ...r })).sort((a, b) =>
    GROUP_ORDER.indexOf(a.group) - GROUP_ORDER.indexOf(b.group) || b.wrong - a.wrong || (ORDER.get(a.m) ?? 1e9) - (ORDER.get(b.m) ?? 1e9) || cmp(a.m, b.m));
const total = (rows) => Object.fromEntries(KEYS.map((k) => [k, rows.reduce((s, r) => s + r[k], 0)]));

function blockText(builds, tallies, oldLine, startLine, ruler, approvedLine) {
  const stamp = new Date().toISOString().slice(0, 16).replace("T", " "), rows = builds.flat().map((b) => `| ${b.site} | ${b.meta.scope?.length ? b.meta.scope.join(", ") : "whole page"} | ${b.meta.copyId ?? "none"} | ${b.meta.url ?? "none"} | ${b.minutes ?? "not measured"} | ${shown(b.dir)} |`);
  const tables = tallies.flatMap(({ site, rows: r }) => {
    const t = total(r);
    return [`### Site: ${site}`, "", "| Group | Measure | Places | Right | Wrong | Differ | Follow |", "| --- | --- | ---: | ---: | ---: | ---: | ---: |",
      ...r.map((x) => `| ${LABEL[x.group]} | ${x.m} | ${x.places} | ${x.right} | ${x.wrong} | ${x.differ} | ${x.follow} |`),
      `|  | **Total** | **${t.places}** | **${t.right}** | **${t.wrong}** | **${t.differ}** | **${t.follow}** |`, ""];
  });
  return [
    START, "_Written by `scripts/review/record.mjs`. Do not type in this block._", "",
    `Written ${stamp} UTC. ${toolText()}. Ruler \`${ruler}\`.`, ...(approvedLine ? [approvedLine] : []), "",
    "| Site | Scope | Frozen copy | Build address | Minutes | Review folder |", "| --- | --- | --- | --- | --- | --- |", ...rows, "",
    "Copy into a compare command:", "", "```", oldLine, startLine, "```", "",
    "A **place** is one measure of one part. All copies of that part are one place.", "",
    "- Right: right in every build.", "- Wrong: wrong in every build. Most can be won here.",
    "- Differ: right in some builds, wrong in others. This is luck.", "- Follow: fails only because another check fails.", "",
    ...tables, END,
  ].join("\n");
}

// The command. Returns the exit code. options.places.register is the register; options.guard replaces reviewGuard.
// test: null, or { verdict, line } of a full test that a person approved (see testMove).
async function fromMain(argv, options, test) {
  const base = options.places?.repo ?? REPO; // the folders of the register are relative to this root
  const names = ["--from", "--target", "--in", "--approved"];
  const dirs = list(flag(argv, "--from"));
  // A flag we do not know, or a flag with no value, is a usage error: nothing is written.
  const unknown = argv.some((a) => a.startsWith("--") && !names.includes(a));
  const noValue = names.some((n) => argv.includes(n) && !flag(argv, n));
  if (!dirs.length || unknown || noValue) {
    console.error(USAGE);
    return 2;
  }
  const target = flag(argv, "--target");
  if (target !== null && target !== "speed") return fail([TARGET_RULE]);
  const reg = resolve((options.places ?? DEFAULT_PLACES).register);
  const inList = list(flag(argv, "--in")), ruler = rulerOf();
  const approved = flag(argv, "--approved") ? resolve(flag(argv, "--approved")) : null;
  let approvedLine = null; // the "Last approved change" line of the block; kept when the record does not move
  const { problems, sites } = gather(dirs, ruler);
  // The register block: its --old and --start lines. Their folders are relative to the repository root.
  const old = existsSync(reg) ? readFileSync(reg, "utf8") : null, a = old?.indexOf(START) ?? 0, b = old?.indexOf(END) ?? 0;
  let oldLine = null, startLine = null;
  if (old !== null && (old.split(START).length !== 2 || old.split(END).length !== 2 || b < a)) {
    problems.push(`${reg} needs exactly one ${START} and one ${END} marker, in that order. Put back one pair by hand, then run again.`);
  } else if (old !== null) {
    const block = old.slice(a, b).split("\n");
    oldLine = block.find((l) => l.startsWith("--old ")) ?? null;
    startLine = block.find((l) => l.startsWith("--start ")) ?? null;
    approvedLine = block.find((l) => l.startsWith("Last approved change: ")) ?? null;
    if (!oldLine || !startLine) problems.push(`The record block in ${reg} has no --old or --start line. Put it back by hand, then run again.`);
  }
  const oldDirs = oldLine ? list(oldLine.slice(6)) : [], startDirs = startLine ? list(startLine.slice(8)) : [];
  // The site of each folder the register lists. A folder that cannot be read is named.
  const siteOf = new Map();
  for (const p of [...oldDirs, ...startDirs]) {
    const it = loadItem(resolve(base, p));
    if (typeof it.data?.meta?.site === "string" && it.data.meta.site) siteOf.set(p, it.data.meta.site);
    else problems.push(`${p}: cannot read its review (${it.error ?? "meta.site is missing"}). The register lists it, so put that build back or fix the register by hand.`);
  }
  const bySite = (paths) => {
    const m = new Map();
    for (const p of paths) m.set(siteOf.get(p), [...(m.get(siteOf.get(p)) ?? []), resolve(base, p)]);
    return m;
  };
  const oldBySite = bySite(oldDirs), startBySite = bySite(startDirs);
  const regSites = new Set([...oldBySite.keys(), ...startBySite.keys()].filter(Boolean));
  for (const s of [...regSites].sort(cmp)) if (!sites.has(s)) problems.push(`The record holds ${s}, but --from has no build of it. Add its folders from the --old line in ${reg}.`);
  if (problems.length) return fail([`Not written: ${problems.length} problem(s).`, ...problems.map((p) => `- ${p}`)]);

  // A moved site: its folders in --from are not the folders of its --old line. Only KEEP moves the record.
  const moved = [...regSites].filter((s) => {
    const want = oldBySite.get(s) ?? [];
    const have = sites.get(s).map((x) => resolve(x.dir));
    return have.length !== want.length || have.some((d) => !want.includes(d));
  });
  let verdict = null;
  if (moved.length && test) {
    verdict = test.verdict;
    approvedLine = test.line;
  } else if (moved.length) {
    if (!target) return fail(["The record moves only with a KEEP. Add --target speed, the same as in the compare command."]);
    if (!approved) {
      return fail(["The record moves only after a KEEP that a person approved. Add --approved <run>/PRESENT.md, "
        + "the page with their answer (\"Present\" in .cursor/SKILLS/REVIEW-CHANGE.md)."]);
    }
    const ok = readApproval(approved, [...sites].filter(([s]) => regSites.has(s)).flatMap(([, list]) => list.map((x) => x.dir)));
    if (ok.problem) return fail([ok.problem]);
    approvedLine = `Last approved change: ${shown(approved)}. ${ok.answer}`;
    const guard = (options.guard ?? reviewGuard)(HERE, [...oldDirs, ...startDirs].map((p) => resolve(base, p)));
    if (guard.status === "refused") {
      return fail([`The record cannot move: this branch changes the review files or the record (${guard.files.join(", ")}). `
        + "Take those changes out of this branch, or ask a person to approve them in a merge of their own."]);
    }
    const report = judge({
      oldItems: oldDirs.map((p) => loadItem(resolve(base, p))),
      startItems: startDirs.map((p) => loadItem(resolve(base, p))),
      newItems: [...sites].filter(([s]) => regSites.has(s)).flatMap(([, list]) => list.map((x) => loadItem(resolve(x.dir)))),
      target, inIds: inList.length ? inList : null, catalogue: CATALOGUE,
    });
    // Why not KEEP: NOT COMPARABLE (2) lists its problems, REVERT (1) lists the reasons after the first.
    const why = report.exit === 2 ? (report.blocks[0]?.items ?? []).map((x) => `- ${x}`) : report.exit === 1 ? report.reasons.slice(1).map((r) => `- ${r.text}`) : [];
    if (report.exit !== 0) return fail([report.verdict, ...why, "The record did not move. For the full list, run compare.mjs with the same folders."]);
    verdict = report.verdict;
  }

  // A site the --start line lacks gets its folders at the end of that line. Nothing else in it changes.
  const names2 = [...sites.keys()].sort(cmp), builds = names2.map((s) => sites.get(s));
  const oldNew = `--old ${builds.flat().map((x) => shown(x.dir)).join(",")}`;
  const added = names2.filter((s) => !startBySite.has(s)).flatMap((s) => sites.get(s).map((x) => shown(x.dir)));
  const start = startLine ? `${startLine}${added.map((p) => `,${p}`).join("")}` : oldNew.replace("--old", "--start");
  const tallies = names2.map((site, i) => ({ site, rows: sortedRows(tally(builds[i], MUST)) }));
  const block = blockText(builds, tallies, oldNew, start, ruler, approvedLine);
  const text = old === null ? TEMPLATE.replace("<block>", () => block) : old.slice(0, a) + block + old.slice(b + END.length);
  mkdirSync(dirname(reg), { recursive: true });
  writeFileSync(reg, text);
  if (verdict) console.log(verdict);
  console.log(`Written: ${reg}`);
  for (const { site, rows } of tallies) { const t = total(rows); console.log(`${site}: ${t.places} places, ${t.right} right in all builds, ${t.wrong} wrong in all builds, ${t.differ} different`); }
  return 0;
}

// The command. --self-test runs the cases; --test moves the record to the builds of a full test; else --from.
export async function main(argv, options = {}) {
  if (argv.includes("--self-test")) return selfTest();
  if (argv.includes("--test")) return testMove(argv, options);
  return fromMain(argv, options, null);
}

// Moves the record to the builds of one full test. Only KEEP with the yes of a person for this problem moves it.
// Then the test is closed (closedAt). Returns the exit code; nothing is written when it is refused.
async function testMove(argv, options) {
  const names = ["--test", "--approved"];
  if (argv.some((a) => a.startsWith("--") && !names.includes(a))) return fail([TEST_USAGE]);
  const folder = flag(argv, "--test");
  const page = flag(argv, "--approved");
  if (!folder || !page) return fail([TEST_USAGE]);
  const places = options.places ?? DEFAULT_PLACES;
  const report = await judgeTest(folder, { places, guard: options.guard });
  if (report.exit === 2) return fail(["The record does not move: the test cannot be judged.", ...report.blocks.flatMap((b) => b.items).map((x) => `- ${x}`)]);
  if (report.kind !== "full") return fail(["Only a full test moves the record. A pass does not: its builds are not the record."]);
  if (report.word !== "KEEP") return fail([report.verdict, "The record did not move."]);
  const dirs = report.result.builds.map((p) => resolve(places.repo, p));
  const ok = readApproval(resolve(page), dirs);
  if (ok.problem) return fail([ok.problem]);
  if (ok.name !== report.problem.name) {
    return fail([`${page} is the page of ${ok.name ?? "no problem"}, not of ${report.problem.name}. Ask the person for the page of this problem.`]);
  }
  const line = `Last approved change: ${shown(page)}. ${ok.answer}`;
  const code = await fromMain(["--from", dirs.join(",")], options, { verdict: report.verdict, line });
  if (code === 0) closeTest(report.test, places);
  return code;
}

// Synthetic reviews in a temp folder, run through main() in this process. One line per case.
async function selfTest() {
  const dir = mkdtempSync(join(tmpdir(), "record-test-"));
  const lines = [];
  const check = (name, cond) => lines.push(`${cond ? "ok  " : "FAIL"}  ${name}`);
  const reg = join(dir, "REGISTER.md"), refused = join(dir, "refused.md");
  const LOST = [false, false, false, false], WON = [true, true, true, true];
  const SLOW = [20, 21], FAST = [12, 13]; // minutes of the two builds of a site, slow and fast
  // Runs main() with the register and the guard of the case. Returns the exit code and what it printed.
  const go = (args, register = reg, guard = okGuard) => caught(() => main(args, { places: { register }, guard }));
  // Checks of one build: a must-have text place, and four gap places (the measure that moves are judged on).
  const sample = (gap) => [{ id: "text-1", measure: "text-there", ok: true }, ...gap.map((ok, i) => ({ id: `gap-${i}`, measure: "gap", ok }))];
  const mkBuild = (name, o = {}) => {
    const folder = join(dir, name);
    const meta = { valid: o.valid ?? true, reason: o.valid === false ? "test" : null, site: o.site ?? "alpha", url: `https://example.test/${name}`, publishedAt: o.at ?? "2026-12-20", copyId: o.copyId ?? "c1", frozenAt: null, ruler: o.ruler ?? rulerOf(), width: o.width ?? 1440, scope: o.scope ?? null, minutes: o.minutes ?? null, reviewedAt: "2026-12-27T00:00:00Z" };
    mkdirSync(folder, { recursive: true }); writeFileSync(join(folder, "review.json"), JSON.stringify({ meta, checks: o.checks ?? sample(o.gap ?? LOST), extra: [] }));
    return folder;
  };
  const pair = (tag, o2 = {}) => [mkBuild(`${tag}-1`, { site: tag, minutes: SLOW[0] }), mkBuild(`${tag}-2`, { site: tag, minutes: SLOW[1], ...o2 })];
  // The two sites with two builds each, written with the gap checks and the minutes of the case.
  const set = (tag, gap, minutes) => ["alpha", "beta"].flatMap((s) => [1, 2].map((n) => mkBuild(`${s}-${tag}${n}`, { site: s, gap, minutes: minutes[n - 1] })));
  // The folders of a set, without writing them (for the page of a yes).
  const dirsOf = (tag) => ["alpha", "beta"].flatMap((s) => [1, 2].map((n) => join(dir, `${s}-${tag}${n}`)));
  const oldOf = (x) => x.split("\n").find((l) => l.startsWith("--old "));
  const startOf = (x) => x.split("\n").find((l) => l.startsWith("--start "));
  const refuse = async (name, args, want) => { rmSync(refused, { force: true }); const r = await go(args, refused); check(`refused: ${name}`, r.code === 2 && r.err.includes(want) && !existsSync(refused)); };
  // A page of a yes for the builds of one set, written the way present.mjs writes its header.
  const appr = (tag, answer = 'Yes, 28 Dec 2026: "ok"') => { const p = join(dir, `${tag}.md`); writeFileSync(p, `<!-- verdict: KEEP. builds: ${dirsOf(tag).map((d) => shown(d)).join(", ")} -->\n# ${tag}: KEEP\n\n## Answer\n\n${answer}\n`); return p; };
  try {
    // First record, a hand note, then the same folders again (written without --target).
    const first = [...pair("alpha", { at: "2026-12-21" }), ...pair("beta")].join(",");
    const r1 = await go(["--from", first]);
    let t = existsSync(reg) ? readFileSync(reg, "utf8") : "";
    check("first run creates the register with both markers and exits 0", r1.code === 0 && t.includes("# Register") && t.split(START).length === 2 && t.split(END).length === 2);
    check("first run: --start line equals the --old line", startOf(t) === oldOf(t).replace("--old", "--start"));
    writeFileSync(reg, t.replace("## Notes per measure", "## Notes per measure\n\nHAND NOTE"));
    const start0 = startOf(readFileSync(reg, "utf8"));
    const r2 = await go(["--from", first]);
    check("same folders again: written without --target, hand note and --start line kept", r2.code === 0 && readFileSync(reg, "utf8").includes("HAND NOTE") && startOf(readFileSync(reg, "utf8")) === start0);

    // A moved site without --target is refused. Builds that do not change the target: NO PROOF, refused.
    const before = readFileSync(reg, "utf8");
    const rc = await go(["--from", set("w", WON, FAST).join(",")]);
    check("moved site without --target: exit 2, file unchanged", rc.code === 2 && rc.err.includes("moves only with a KEEP") && readFileSync(reg, "utf8") === before);
    const rn = await go(["--from", set("n", LOST, SLOW).join(","), "--target", "speed", "--approved", appr("n")]);
    check("moved site with NO PROOF: exit 2, file unchanged", rn.code === 2 && rn.err.includes("NO PROOF:") && rn.err.includes("did not move") && readFileSync(reg, "utf8") === before);

    // A target other than speed: refused, the rule is named, the output names it, the file stays.
    const rb = await go(["--from", set("w", WON, FAST).join(","), "--target", "gap", "--approved", appr("w")]);
    check("--target gap: exit 2, the rule is named, file unchanged", rb.code === 2 && rb.err.includes(TARGET_RULE) && readFileSync(reg, "utf8") === before);
    // --register is no flag any more: the register comes from the options only.
    const rx = await go(["--from", pair("regflag").join(","), "--register", refused]);
    check("--register is refused as an unknown flag, nothing written", rx.code === 2 && rx.err.startsWith("Usage:") && !existsSync(refused));
    // Moved without the person's yes, and with a page that has no answer: both refused, the file stays as it is.
    const rnA = await go(["--from", set("w", WON, FAST).join(","), "--target", "speed"]);
    check(
      "moved site with KEEP but no --approved: exit 2, file unchanged",
      rnA.code === 2
        && rnA.err.includes("The record moves only after a KEEP that a person approved.")
        && readFileSync(reg, "utf8") === before,
    );
    const blank = join(dir, "blank.md");
    writeFileSync(blank, `<!-- verdict: KEEP. builds: ${dirsOf("w").map((d) => shown(d)).join(", ")} -->\n# blank: KEEP\n\n## Answer\n\n[ANSWER: Yes or No, the date, and the person's own words in quotes]\n`);
    const rnB = await go(["--from", set("w", WON, FAST).join(","), "--target", "speed", "--approved", blank]);
    check("moved site with a page that has no answer: exit 2, file unchanged", rnB.code === 2 && rnB.err.includes("has no answer from the person") && readFileSync(reg, "utf8") === before);
    // The same folders with the target won and the person's yes: KEEP, written, --old line new, --start line unchanged.
    const rk = await go(["--from", set("w", WON, FAST).join(","), "--target", "speed", "--approved", appr("w")]);
    const tk = readFileSync(reg, "utf8");
    check(
      "moved site with KEEP and a yes: written, --old line new, --start line unchanged, Last approved change line",
      rk.code === 0
        && rk.out.includes("KEEP:")
        && oldOf(tk) !== oldOf(before)
        && startOf(tk) === start0
        && tk.includes("HAND NOTE")
        && tk.includes(`Last approved change: ${join(dir, "w.md")}. Yes, 28 Dec 2026`),
    );

    // Back to the lost builds (slower): REVERT, refused, file unchanged.
    const rr = await go(["--from", set("l", LOST, SLOW).join(","), "--target", "speed", "--approved", appr("l")]);
    check("moved site with REVERT: exit 2, file unchanged, last line says the record did not move", rr.code === 2 && rr.err.includes("REVERT:") && rr.err.trim().endsWith("The record did not move. For the full list, run compare.mjs with the same folders.") && readFileSync(reg, "utf8") === tk);

    // The same folders again: not moved, so written without --target or yes; the Last approved change line stays.
    const rs = await go(["--from", set("w", WON, FAST).join(",")]);
    const lastLine = `Last approved change: ${join(dir, "w.md")}. Yes, 28 Dec 2026`;
    check("same folders again: written, the Last approved change line stays", rs.code === 0 && readFileSync(reg, "utf8").includes(lastLine));

    // The guard refuses the move: the record stays, and the refusal names the files.
    const beforeGuard = readFileSync(reg, "utf8");
    const rguard = await go(["--from", set("g", WON, FAST).join(","), "--target", "speed", "--approved", appr("g")], reg, () => ({ status: "refused", files: ["scripts/review/lib/a.mjs"] }));
    check("the guard refuses a move: exit 2, names the files, file unchanged", rguard.code === 2 && rguard.err.includes("The record cannot move") && rguard.err.includes("scripts/review/lib/a.mjs") && readFileSync(reg, "utf8") === beforeGuard);

    // A new site: written without --target, its folders at the end of --start.
    const gamma = [mkBuild("gamma-1", { site: "gamma" }), mkBuild("gamma-2", { site: "gamma" })];
    const rf = await go(["--from", [...set("w", WON, FAST), ...gamma].join(",")]);
    const tf = readFileSync(reg, "utf8");
    check("new site added: written, its folders at the end of --start", rf.code === 0 && startOf(tf) === `${startOf(tk)},${gamma.join(",")}`);

    // A site of the register left out is refused. A --start folder that does not exist is refused and named.
    const rg = await go(["--from", set("w", WON, FAST).filter((p) => p.includes("alpha")).join(",")]);
    check("a register site left out: exit 2, file unchanged", rg.code === 2 && rg.err.includes("The record holds beta, but --from has no build of it") && readFileSync(reg, "utf8") === tf);
    const missing = join(dir, "no-such-build");
    writeFileSync(reg, tf.replace(startOf(tf), `${startOf(tf)},${missing}`));
    const rh = await go(["--from", [...set("w", WON, FAST), ...gamma].join(",")]);
    check("a --start folder that does not exist: exit 2, folder named", rh.code === 2 && rh.err.includes(missing));
    writeFileSync(reg, tf);

    // Table order: a must-have place with 1 wrong stands above an edit measure with 5 wrong.
    const reg2 = join(dir, "order.md");
    const ordChecks = [{ id: "tt", measure: "text-there", ok: false }, ...[0, 1, 2, 3, 4].map((i) => ({ id: `ln-${i}`, measure: "layer-name", ok: false }))];
    const ro = await go(["--from", [mkBuild("order-1", { site: "order", checks: ordChecks }), mkBuild("order-2", { site: "order", checks: ordChecks })].join(",")], reg2);
    const rows = readFileSync(reg2, "utf8").split("\n");
    const iT = rows.findIndex((l) => l.startsWith("| Complete | text-there |"));
    const iL = rows.findIndex((l) => l.startsWith("| Easy to edit | layer-name |"));
    check("a must-have measure with 1 wrong stands above an edit measure with 5 wrong", ro.code === 0 && iT > 0 && iL > iT);

    await refuse("one build of a site", ["--from", [mkBuild("one-1", { site: "one" }), ...pair("other")].join(",")], "only 1 build");
    await refuse("frozen copy differs", ["--from", pair("copy", { copyId: "c9" }).join(",")], "copyId");
    await refuse("width differs", ["--from", pair("width", { width: 1280 }).join(",")], "width");
    await refuse("scope differs", ["--from", pair("scope", { scope: ["hero"] }).join(",")], "scope");
    await refuse("made with another ruler", ["--from", pair("ruler", { ruler: "00000000" }).join(",")], "ruler");
    await refuse("review not valid", ["--from", pair("invalid", { valid: false }).join(",")], "not valid");
    await refuse("review cannot be read", ["--from", [...pair("ok"), join(dir, "missing")].join(",")], "Cannot read");
    await refuse("no --from", [], "Usage");
    const dup = join(dir, "dup.md"), twice = `${START}\n${START}\n${END}\n`;
    writeFileSync(dup, twice);
    const r3 = await go(["--from", pair("dupmark").join(",")], dup);
    check("refused: marker twice, file unchanged", r3.code === 2 && readFileSync(dup, "utf8") === twice);

    // Counting: normal place with copies, must-have place with copies, a place that only follows, right and differ.
    const rev = (checks) => ({ ids: checks.map((c) => c.id), byId: new Map(checks.map((c) => [c.id, c])) });
    const copies = (measure, family, oks, follows = false) => oks.map((ok, i) => ({ id: `${family}-${i}`, measure, ok, family, slot: "s", ...(follows ? { follows: "x" } : {}) }));
    const build1 = [...copies("font-size", "F", [false, false, true, false]), ...copies("text-there", "T", [true, false]), ...copies("gap", "G", [false], true), ...copies("line-height", "L", [true]), ...copies("letter-spacing", "S", [true])];
    const build2 = [...copies("font-size", "F", [false, true, false, false]), ...copies("text-there", "T", [true, false]), ...copies("gap", "G", [false], true), ...copies("line-height", "L", [false]), ...copies("letter-spacing", "S", [true])];
    const tt = tally([rev(build1), rev(build2)], MUST);
    const row = (m) => tt.get(m) ?? {};
    check("normal place with 4 copies (1 right of 4 in both) counts as wrong", row("font-size").wrong === 1 && row("font-size").places === 1);
    check("must-have place with 2 copies (one wrong copy in both) counts as wrong, not right", row("text-there").wrong === 1 && row("text-there").right === 0);
    check("place that only follows another failure counts as follow", row("gap").follow === 1);
    check("right in every build and right in some builds count as right and differ", row("letter-spacing").right === 1 && row("line-height").differ === 1);
    const half = tally([rev(copies("font-size", "H", [true, false])), rev(copies("font-size", "H", [false, true]))], MUST).get("font-size");
    check("normal place with exactly half of its copies wrong counts as wrong, because compare.mjs can count it as won", half.wrong === 1 && half.right === 0);
    check("the four columns add up to places in every measure", [...tt.values()].every((r) => r.right + r.differ + r.wrong + r.follow === r.places) && total([...tt.values()]).places === 5);
    await moveCases(dir, check);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
  const failed = lines.filter((l) => l.startsWith("FAIL")).length;
  console.log(lines.join("\n"));
  if (failed) console.error(`${failed} self-test case(s) failed`);
  else console.log("self-test passed");
  return failed ? 1 : 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2))
    .then((code) => {
      process.exitCode = code;
    })
    .catch((e) => {
      console.error(`CRASH: ${e.stack ?? e.message}`);
      process.exitCode = 4;
    });
}

// The cases of --test: a full test with KEEP and the yes of a person for its problem moves the record, and nothing else does.
async function moveCases(root, check) {
  const world = await import("./selftest-verdict.mjs");
  const cfg = { oldChange: (site, k, spots) => (site === "towmotive" ? world.breakSpot(spots, world.first(spots, "towmotive").id) : null) };
  const { places, spots } = world.writeRecord(root, cfg);
  const x = world.first(spots, "towmotive").id;
  const regText = () => readFileSync(places.register, "utf8");
  const before = regText();
  const pass = world.writeTest(places, "pass-1", { repairs: [x], spots });
  const notFixed = world.writeTest(places, "full-test-2", {
    spots, step: 2, newChange: (site, k) => (site === "towmotive" && k === 2 ? world.breakSpot(spots, x) : null),
  });
  const keep = world.writeTest(places, "full-test-1", { spots });
  const builds = (name) => ["towmotive", "zeppelin-cat"].flatMap((s) => [1, 2].map((k) => join(places.problems, "p", name, `${s}-${k}`, "review")));
  const page = (name, { verdict = "KEEP", problem = "p", dirs = builds("full-test-1"), answer = "Yes, 28 Dec 2026: go on." } = {}) => {
    const file = join(root, `${name}.md`);
    writeFileSync(file, `<!-- verdict: ${verdict}. problem: ${problem}. builds: ${dirs.join(", ")} -->\n# Present\n\n## Answer\n\n${answer}\n`);
    return file;
  };
  const refuse = async (label, args, want) => {
    const r = await caught(() => main(args, { places, guard: okGuard }));
    check(`record --test refused: ${label}`, r.code === 2 && r.err.includes(want) && regText() === before);
  };
  // The real command line, with no places given: a test that does not exist is refused with exit 2, and the real register stays as it is.
  const realRegister = join(REPO, "review-runs", "REGISTER.md");
  const realBefore = existsSync(realRegister) ? readFileSync(realRegister, "utf8") : null;
  const child = spawnSync(process.execPath, [join(HERE, "record.mjs"), "--test", "no-such-problem/full-test-1", "--approved", "no-such-page.md"], { encoding: "utf8" });
  const childOut = `${child.stdout}${child.stderr}`;
  const realAfter = existsSync(realRegister) ? readFileSync(realRegister, "utf8") : null;
  check("record --test on the real command line: a test that does not exist: exit 2, no CRASH, register unchanged", child.status === 2 && !childOut.includes("CRASH") && realAfter === realBefore && childOut.includes("is not a test folder of a problem"), childOut.slice(0, 300));
  await refuse("no --approved", ["--test", keep], "--approved");
  await refuse("the answer is No", ["--test", keep, "--approved", page("no", { answer: "No, stop." })], "did not say yes");
  await refuse("the page is of another problem", ["--test", keep, "--approved", page("other", { problem: "other" })], "is the page of other");
  await refuse("the page is STOPPED", ["--test", keep, "--approved", page("stopped", { verdict: "STOPPED" })], "does not show a KEEP");
  await refuse("a pass", ["--test", pass, "--approved", page("pass", { dirs: builds("pass-1") })], "Only a full test");
  await refuse("a full test that is not KEEP", ["--test", notFixed, "--approved", page("nf", { dirs: builds("full-test-2") })], "NOT FIXED");
  // The guard refuses the test: nothing moves, and the refusal names the file.
  const refusedByGuard = await caught(() => main(["--test", keep, "--approved", page("guard")], { places, guard: () => ({ status: "refused", files: ["scripts/review/lib/a.mjs"] }) }));
  check("record --test with a yes, but the guard refuses: exit 2, names the file, the register does not change", refusedByGuard.code === 2 && refusedByGuard.err.includes("scripts/review/lib/a.mjs") && regText() === before);
  const r = await caught(() => main(["--test", keep, "--approved", page("yes")], { places, guard: okGuard }));
  const after = regText();
  check("record --test with a yes: exit 0 and the record holds the builds of the test", r.code === 0 && after.includes(`--old ${builds("full-test-1").map((d) => shown(d)).join(",")}`));
  check("record --test: --start stays as it was", after.split("\n").find((l) => l.startsWith("--start ")) === before.split("\n").find((l) => l.startsWith("--start ")));
  check("record --test: the approved line names the page", after.includes(`Last approved change: ${shown(join(root, "yes.md"))}. Yes, 28 Dec 2026`));
  const problem = openTest(keep, places).problem;
  check("record --test: the test has closedAt, and the problem is closed", JSON.parse(readFileSync(join(keep, "test.json"), "utf8")).closedAt !== undefined && isClosed(problem, places));
  check("record --test: nextStep says the problem is closed", nextStep(problem, places).startsWith("This problem is closed"));
}
