#!/usr/bin/env node
// Makes the list of spots of one problem, starts its passes and its full test, and shows the state of each spot.
// The list is made by this script, never by hand. The rules are in the specification and in scripts/review/CONTRACT.md.
//
//   node scripts/review/problem.mjs --name <name> --measures <a,b> --find "<words>" [--find "<words>"]   make the list
//   node scripts/review/problem.mjs --name <name>                                  make it again, show the state and the next step
//   node scripts/review/problem.mjs --name <name> --pass --cause <A> [--repairs <ids>] [--approved <page>]
//   node scripts/review/problem.mjs --name <name> --full-test [--approved <page>]
//   node scripts/review/problem.mjs --self-test
// Exit 0 = done, 1 = self-test failed, 2 = refused or bad input: nothing is written then.

import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import {
  LIST_END, LIST_START, NAME_PATTERN, PLACES, answerIn, buildsOf, causeRowLines, causesOf, defaultRepairs, introOf,
  closeTest, isClosed, isFixed, isKnownWord, listProblems, loadSource, makeList, matchWord, matchesFinds, measureName, neededSections,
  newestHelps, nextStep, nextTestStep, openTest, readProblem, readRegister, reviewsOf, saveResult, sectionNameOf, shown,
  spotState, spotStates, startRefusals, statesText, tableProblems, wordsOf, writeBlock, allChecksOf,
} from "./lib/problem.mjs";
import { readApproval } from "./present.mjs";
import { inventBuild, inventRegister, inventedPlaces } from "./selftest-builds.mjs";
import { evidenceOf, evidenceText } from "./lib/evidence.mjs";

// Compares two strings for sorting: -1, 0 or 1.
const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
// The items of a comma list, trimmed, with empty ones left out.
const list = (text) => text.split(",").map((s) => s.trim()).filter(Boolean);
const VALUE_FLAGS = { "--name": "name", "--measures": "measures", "--find": "finds", "--cause": "cause", "--repairs": "repairs", "--approved": "approved" };
const SWITCHES = new Set(["--pass", "--full-test"]);
const USAGE = [
  "Usage:",
  "  node scripts/review/problem.mjs --name <name> --measures <a,b> --find \"<words>\" [--find \"<words>\"]",
  "  node scripts/review/problem.mjs --name <name>",
  "  node scripts/review/problem.mjs --name <name> --pass --cause <A> [--repairs <ids>] [--approved <page>]",
  "  node scripts/review/problem.mjs --name <name> --full-test [--approved <page>]",
  "  node scripts/review/problem.mjs --self-test",
].join("\n");

// Prints why nothing was written, one reason per line, and returns exit code 2.
function refuse(lines) {
  console.error(["Nothing was written.", ...lines.map((l) => `- ${l}`)].join("\n"));
  return 2;
}

// Prints the usage with a first line that says what is wrong, and returns exit code 2.
function usage(problem) {
  console.error(`${problem}\n${USAGE}`);
  return 2;
}

// The text that says a problem is closed. Nothing changes for a closed problem.
const closedText = (name) => `${name} is closed: a person approved its change, and the record moved to its builds. Nothing was changed. A new problem needs another name.`;

// The options of the command. `error` is the first option that is unknown or has no value.
function parseArgs(argv) {
  const args = { name: null, measures: null, finds: [], cause: null, repairs: null, approved: null, pass: false, full: false, error: null };
  for (let i = 0; i < argv.length; i++) {
    const flag = argv[i];
    if (SWITCHES.has(flag)) {
      if (flag === "--pass") args.pass = true;
      else args.full = true;
      continue;
    }
    if (!(flag in VALUE_FLAGS)) {
      args.error = `Unknown option "${flag}".`;
      break;
    }
    const value = argv[i + 1];
    if (value === undefined || value.startsWith("--")) {
      args.error = `${flag} needs a value.`;
      break;
    }
    i++;
    if (flag === "--find") args.finds.push(value);
    else args[VALUE_FLAGS[flag]] = value;
  }
  return args;
}

// What is wrong with the combination of options, before anything is read.
function optionProblems(args) {
  const out = [];
  if (args.pass && args.full) out.push("Give --pass or --full-test, not both.");
  if (args.pass && !args.cause) out.push("A pass needs --cause <letter>: the letter of its row in the causes table.");
  if (args.cause && !/^[A-Z]$/.test(args.cause)) out.push(`The cause must be one letter from A to Z, not "${args.cause}".`);
  if (args.cause && !args.pass) out.push("--cause is only for a pass (--pass --cause <letter>).");
  if (args.repairs !== null && !args.pass) out.push("--repairs is only for a pass (--pass --cause <letter> --repairs <ids>).");
  const testing = args.pass || args.full;
  if (args.approved !== null && !testing) out.push("--approved is only for a pass or a full test.");
  if (testing && (args.measures !== null || args.finds.length)) out.push("Give either the list (--measures and --find) or a test (--pass or --full-test), not both.");
  return out;
}

// The line for a problem that has no list yet.
function noListText(name) {
  return `There is no list for "${name}" yet. Make it first with --measures and --find.`;
}

// The text of a new PROBLEM.md: the agent writes the problem and the causes; the scripts write the block between the markers.
function problemText(name, spots) {
  const ids = spots.map((s) => s.id).join(", ");
  return [
    `# ${name}`, "",
    "[WRITE: the problem, in one or two sentences, as a visitor or a designer sees it.]", "",
    LIST_START, LIST_END, "",
    "## Causes", "",
    "| Cause | Spots | Suspected cause | Evidence |",
    "| --- | --- | --- | --- |",
    `| A | ${ids} | [WRITE] | [WRITE] |`, "",
    "## What was learned", "",
    "[WRITE after each pass: what was tried, and what it showed.]", "",
  ].join("\n");
}

// Prints the spots with their names, then the next step.
function printState(problem, places) {
  console.log(`${problem.name}: ${problem.list.spots.length} spots, found with ${problem.list.find.map((f) => `"${f}"`).join(" or ")}.`);
  for (const spot of problem.list.spots) {
    console.log(`  ${spot.id}: ${spot.section} "${spot.sectionName}", ${spot.what} (${spot.items.length} ${spot.items.length === 1 ? "copy" : "copies"})`);
  }
  console.log(`Next step: ${nextStep(problem, places)}`);
}

// Makes spots.json and the block of PROBLEM.md, then prints the state. Refuses (and writes nothing) when the list cannot be made.
function writeList({ name, find, measures, previous, places }) {
  const made = makeList({ name, find, measures, previous, places });
  if (made.problems) return refuse(made.problems);
  const dir = join(places.problems, name);
  const problemFile = join(dir, "PROBLEM.md");
  // The markers are checked before the first file is written, so that a refusal writes nothing.
  if (existsSync(problemFile)) {
    const text = readFileSync(problemFile, "utf8");
    const a = text.indexOf(LIST_START);
    const b = text.indexOf(LIST_END);
    if (a < 0 || b < a) return refuse([`${shown(problemFile, places)} needs the markers ${LIST_START} and ${LIST_END}. Put them back by hand.`]);
  }
  mkdirSync(dir, { recursive: true });
  if (!existsSync(problemFile)) writeFileSync(problemFile, problemText(name, made.list.spots));
  writeFileSync(join(dir, "spots.json"), `${JSON.stringify(made.list, null, 2)}\n`);
  const issues = writeBlock(readProblem(name, places), places);
  if (issues.length) return refuse(issues);
  printState(readProblem(name, places), places);
  return 0;
}

// The command with a list: a new problem, or the same problem with another filter (only when no test waits for its result).
function listCommand(args, places) {
  const exists = existsSync(join(places.problems, args.name, "spots.json"));
  const problem = exists ? readProblem(args.name, places) : null;
  if (problem?.problems) return refuse(problem.problems);
  if (problem && isClosed(problem, places)) return refuse([closedText(problem.name)]);
  if (!problem && (args.measures === null || !args.finds.length)) {
    return refuse(['A new problem needs --measures and --find. Example: --measures box-there,fill --find "box, gradient".']);
  }
  const find = args.finds.length ? args.finds : problem.list.find;
  const measures = args.measures !== null ? list(args.measures) : problem.list.measures;
  const same = problem && JSON.stringify([problem.list.find, problem.list.measures]) === JSON.stringify([find, measures]);
  const open = problem?.tests.find((t) => !t.result);
  if (problem && !same && open) {
    return refuse([`${open.name} has no result yet. The list stays the same while it is tested, so the filter cannot change now. `
      + `Finish ${open.name} first. A test folder without any build may be deleted by hand.`]);
  }
  return writeList({ name: args.name, find, measures, previous: problem?.list ?? null, places });
}

// The command with the name only: the same filter again, with the state; a closed problem only says so.
function plainCommand(args, places) {
  const problem = readProblem(args.name, places);
  if (problem.problems) return refuse(problem.problems);
  if (!problem.list) return refuse([noListText(args.name)]);
  if (isClosed(problem, places)) {
    console.log(closedText(problem.name));
    return 0;
  }
  return writeList({ name: args.name, find: problem.list.find, measures: problem.list.measures, previous: problem.list, places });
}

// Reads the page of the person (--approved): it must say STOPPED, name this problem and hold an answer.
function approvalOf(page, name, places) {
  const file = resolve(places.repo, page);
  const read = readApproval(file, null, "STOPPED");
  if (read.problem) return { problem: read.problem };
  if (read.name !== name) return { problem: `${shown(file, places)} is the page of the problem "${read.name ?? "none"}", not of "${name}".` };
  return { approval: { page: shown(file, places), answer: read.answer } };
}

// The text of bet.md. The agent fills in each [WRITE; a result is judged only when none is left.
function betText(problem, kind, name, cause, repairs, causeText) {
  if (kind === "full") {
    const pass = problem.tests.filter((t) => t.kind === "pass").at(-1);
    return `# ${name} of ${problem.name}\n\n- Changes since ${pass ? pass.name : "the record"}: [WRITE: "none", or what changed and why]\n`;
  }
  return [
    `# ${name} of ${problem.name}: cause ${cause}`, "",
    `- Cause: ${causeText}`,
    `- Repairs: ${repairs.join(", ")}`,
    "- Change: [WRITE: the one change, as a general rule]",
    "- Files: [WRITE: each file that it touches]",
    "- Why it takes the cause away: [WRITE: the rule or script that causes it, with its file and line]",
    "- Not tried before: [WRITE: the failed ideas in PROBLEM.md and in the register that this change is not]",
    "",
  ].join("\n");
}

// The sections of one site as the person reads them: 04 "Alle TowMotive producten", 06 "...". Whole page when null.
function sectionsText(site, sections, width, places) {
  if (sections === null) return "the whole page";
  return sections.map((id) => `${id} "${sectionNameOf(site, width, id, places)}"`).join(", ");
}

// Writes the folder of a new test (test.json and bet.md), then prints where to build and the next step.
function createTest({ problem, kind, cause, repairs, approval, places }) {
  const n = problem.tests.filter((t) => t.kind === kind).length + 1;
  const name = kind === "pass" ? `pass-${n}` : `full-test-${n}`;
  const dir = join(problem.dir, name);
  const row = cause ? problem.causes.rows.find((r) => r.letter === cause) : null;
  const causeText = row ? row.cause : null;
  const sections = Object.fromEntries(neededSections(problem, kind, places));
  const test = {
    kind, n, step: nextTestStep(problem), cause: cause ?? null, causeText, repairs, sections,
    startedAt: new Date().toISOString(), approved: approval ?? null, result: null,
  };
  mkdirSync(dir);
  writeFileSync(join(dir, "test.json"), `${JSON.stringify(test, null, 2)}\n`);
  writeFileSync(join(dir, "bet.md"), betText(problem, kind, name, cause, repairs, causeText));
  console.log(`Started ${name} of ${problem.name}${cause ? `: cause ${cause}` : ""}.`);
  console.log(`Folder: ${shown(dir, places)}`);
  if (repairs.length) console.log(`Repairs: ${repairs.join(", ")}.`);
  console.log("Build these sections:");
  for (const [site, sectionList] of Object.entries(sections)) {
    console.log(`  ${site}: ${sectionsText(site, sectionList, problem.list.width, places)}`);
  }
  const scope = Object.entries(sections).map(([site, s]) => (s === null ? `${site}: the whole page (no --only)` : `${site} ${s.join(",")}`));
  console.log(`Scope for --only: ${scope.join("; ")}.`);
  console.log(`Next step: ${nextStep(readProblem(problem.name, places), places)}`);
  return 0;
}

// The command that starts a pass or the full test: the checks first, then the folder.
function startCommand(args, places) {
  const problem = readProblem(args.name, places);
  if (problem.problems) return refuse(problem.problems);
  if (!problem.list) return refuse([noListText(args.name)]);
  if (isClosed(problem, places)) return refuse([closedText(problem.name)]);
  const kind = args.pass ? "pass" : "full";
  const approved = args.approved !== null ? approvalOf(args.approved, args.name, places) : { approval: null };
  if (approved.problem) return refuse([approved.problem]);
  const cause = args.pass ? args.cause : null;
  let repairs = [];
  if (args.pass) repairs = args.repairs !== null ? list(args.repairs) : defaultRepairs(problem, cause, places);
  const lines = startRefusals(problem, { kind, cause, repairs, approval: approved.approval }, places);
  if (lines.length) return refuse(lines);
  return createTest({ problem, kind, cause, repairs, approval: approved.approval, places });
}

// Runs the command for the options and returns the exit code.
export function main(argv, options = {}) {
  if (argv.includes("--self-test")) return selfTest();
  const places = options.places ?? PLACES;
  const args = parseArgs(argv);
  if (args.error) return usage(args.error);
  if (!args.name) return usage("Give --name <name>.");
  if (!NAME_PATTERN.test(args.name)) {
    return refuse([`The name "${args.name}" must have only lower case letters, digits and hyphens, and start with a letter.`]);
  }
  const wrong = optionProblems(args);
  if (wrong.length) return refuse(wrong);
  if (args.measures !== null || args.finds.length) return listCommand(args, places);
  if (args.pass || args.full) return startCommand(args, places);
  return plainCommand(args, places);
}

// ---------- the self-test ----------

// Runs main() and catches what it prints. Returns { code, out, err }.
function capture(run) {
  const out = [];
  const err = [];
  const log = console.log;
  const error = console.error;
  console.log = (...a) => out.push(a.join(" "));
  console.error = (...a) => err.push(a.join(" "));
  try {
    return { code: run(), out: out.join("\n"), err: err.join("\n") };
  } finally {
    console.log = log;
    console.error = error;
  }
}

// The whole content of a folder as text, so that a self-test can see that nothing was written.
function treeOf(dir) {
  if (!existsSync(dir)) return "none";
  const out = [];
  const walk = (d) => {
    for (const e of readdirSync(d, { withFileTypes: true }).sort((a, b) => cmp(a.name, b.name))) {
      const path = join(d, e.name);
      if (e.isDirectory()) walk(path);
      else out.push(`${relative(dir, path)}\n${readFileSync(path, "utf8")}`);
    }
  };
  walk(dir);
  return out.join("\n");
}

// A small invented part: its kind, section and box, with the fields that the filter words read.
// An invented part of the given kind, with the fields that the filter words read; `over` replaces fields.
const part = (kind, over = {}) => ({ i: 0, kind, sub: null, section: "04", box: [0, 0, 100, 100], opacity: 1, fill: null, gradient: null, border: {}, radius: [0, 0, 0, 0], shadow: null, ...over });
const box = (over = {}) => part("box", { fill: [0, 0, 0, 1], ...over });
const STYLE = { size: 16, weight: 400, colour: [0, 0, 0, 1], lineHeight: 24, letterSpacing: 0 };
const text = (over = {}) => part("text", { box: [0, 0, 100, 20], lines: ["one"], text: "one", style: STYLE, ...over });
const picture = (over = {}) => part("graphic", { sub: "img", box: [0, 0, 60, 60], ...over });
const NO_PICTURES = { pictures: [], wrongNow: new Set() };

// Filter cases: [find, part, expected].
const FILTER_CASES = [
  ["any", box(), true], ["box", text(), false], ["text", text(), true], ["text", box(), false], ["box", box(), true],
  ["picture", picture(), true], ["picture", box(), false], ["field", part("field"), true], ["field", box(), false],
  ["photo", picture({ sub: "img" }), true], ["photo", picture({ sub: "svg" }), false],
  ["icon", picture({ sub: "svg" }), true], ["icon", picture({ sub: "img" }), false],
  ["pseudo", box({ sub: "pseudo" }), true], ["pseudo", box(), false],
  ["gradient", box({ gradient: "linear 90deg" }), true], ["gradient", box(), false],
  ["see-through", box({ opacity: 0.5 }), true], ["see-through", box(), false], ["see-through", box({ opacity: 0 }), false],
  ["see-through", box({ fill: [0, 0, 0, 0.5] }), true],
  ["bold", text({ style: { ...STYLE, weight: 700 } }), true], ["bold", text(), false],
  ["border", box({ border: { top: { w: 1 } } }), true], ["border", box(), false],
  ["shadow", box({ shadow: { blur: 4 } }), true], ["shadow", box(), false],
  ["link", text({ href: "https://example.test/a" }), true], ["link", text(), false],
  ["heading", text({ heading: 2 }), true], ["heading", text({ heading: 0 }), false],
  ["rounded", box({ radius: [0, 0, 8, 0] }), true], ["rounded", box(), false],
  ["width > 50", box(), true], ["width < 50", box(), false], ["width<=100", box(), true],
  ["height = 100", box(), true], ["size >= 16", text(), true], ["size > 16", text(), false], ["size >= 16", box(), false],
  ["weight >= 400", text(), true], ["letter-spacing < 1", text(), true], ["line-height = 24", text(), true],
  ["lines > 1", text({ lines: ["a", "b"] }), true], ["lines > 1", text(), false],
  ["radius <= 4", box({ radius: [4, 4, 4, 4] }), true], ["radius > 4", box(), false],
  ["opacity = 50", box({ opacity: 0.5 }), true], ["opacity < 50", box(), false],
  ["box, gradient", box({ gradient: "linear 90deg" }), true], ["box, gradient", box(), false],
  ["text, box", box(), false], ["text, box", text(), false],
];

// Runs the filter cases and the cases of the words "on a picture" and "wrong now", with one line each.
function filterChecks(check) {
  for (const [find, item, want] of FILTER_CASES) {
    const got = matchesFinds(item, [find], NO_PICTURES);
    check(`filter "${find}" on a ${item.kind}${item.sub ? ` (${item.sub})` : ""}: ${want ? "true" : "false"}`, got === want);
  }
  check("two --find: a part with the words of the second is in", matchesFinds(box(), ["text", "box"], NO_PICTURES));
  check("two --find: a part with the words of neither is out", !matchesFinds(box(), ["text", "picture"], NO_PICTURES));
  const picturesCtx = { pictures: [picture({ i: 9, box: [0, 0, 200, 200] })], wrongNow: new Set([3]) };
  check("on a picture: half of the box on a picture", matchWord("on a picture", box({ i: 1, box: [10, 10, 100, 100] }), picturesCtx));
  check("on a picture: far from every picture is out", !matchWord("on a picture", box({ i: 1, box: [500, 500, 100, 100] }), picturesCtx));
  check("on a picture: a picture is not on itself", !matchWord("on a picture", picture({ i: 9, box: [0, 0, 200, 200] }), picturesCtx));
  check("wrong now: a part that is wrong in the record", matchWord("wrong now", box({ i: 3 }), picturesCtx));
  check("wrong now: a part that is right in the record is out", !matchWord("wrong now", box({ i: 4 }), picturesCtx));
  check("an unknown word is not known: class, section, but width >= 5 is", !isKnownWord("class") && !isKnownWord("section") && isKnownWord("width >= 5"));
  check("words are split on commas and lower-cased", wordsOf(" Box, See-Through ").join("|") === "box|see-through");
}

// The states of a spot, from invented reviews: right, wrong (one copy or all), not measured, not built.
function stateChecks(check) {
  const spot = { id: "s-1", section: "04", items: [1, 2, 3], checks: ["1|box-there|", "2|box-there|", "3|box-there|"] };
  const review = (checks, scope = null) => ({ scope, byId: new Map(checks.map((c) => [c.id, c])), checks });
  const ok = (id, measure = "box-there") => ({ id, measure, ok: true, actual: "x", expected: "x" });
  const missing = (id) => ({ id, measure: "box-there", ok: false, actual: "missing", expected: "x" });
  const all = [ok("1|box-there|"), ok("2|box-there|"), ok("3|box-there|")];
  check("state: every check right: right", spotState(spot, review(all)).state === "right");
  const one = [ok("1|box-there|"), missing("2|box-there|"), ok("3|box-there|")];
  check("state: one copy missing: 'in 1 of 3 copies: missing'", spotState(spot, review(one)).why === "in 1 of 3 copies: missing");
  const every = [missing("1|box-there|"), missing("2|box-there|"), missing("3|box-there|")];
  check("state: every copy missing: 'missing'", spotState(spot, review(every)).why === "missing");
  const nul = ["1", "2", "3"].map((i) => ({ id: `${i}|fill|`, measure: "fill", ok: null }));
  check("state: ok null is not right, 'not measured'", spotState({ ...spot, checks: nul.map((c) => c.id) }, review(nul)).why === "Fill not measured");
  check("state: an absent check is not right", spotState({ ...spot, items: [1], checks: ["1|opacity|"] }, review([])).why === "Opacity and brightness not measured");
  const opacity = { id: "1|opacity|", measure: "opacity", ok: false, actual: "100 %", expected: "40 %" };
  check("state: value and website value in words", spotState({ ...spot, items: [1], checks: [opacity.id] }, review([opacity])).why === "Opacity and brightness 100 % (website 40 %)");
  const three = ["fill", "opacity", "size"].map((m) => ({ id: `1|${m}|`, measure: m, ok: false, actual: "a", expected: "b" }));
  check("state: at most two measures are named", spotState({ ...spot, items: [1], checks: three.map((c) => c.id) }, review(three)).why.split(", ").length === 2);
  check("state: a section outside the scope is not built", spotState(spot, review(all, ["06"])).state === "not built");
  check("state: scope null holds every section", spotState(spot, review(all, null)).state === "right");
}

// The ids: a spot keeps its id when the filter changes; a new spot gets the next free number; a removed number is never given again.
function idChecks(check, places) {
  const a = makeList({ name: "ids", find: ["box"], measures: ["box-there"], previous: null, places });
  const b = makeList({ name: "ids", find: ["box, gradient"], measures: ["box-there"], previous: a.list, places });
  const keep = b.list.spots.every((s) => {
    const old = a.list.spots.find((o) => o.site === s.site && o.section === s.section && o.family === s.family && o.slot === s.slot);
    return !old || old.id === s.id;
  });
  check("ids: a spot that is still on the list keeps its id", keep);
  const removed = a.list.spots.filter((s) => !b.list.spots.some((x) => x.id === s.id)).map((s) => s.id);
  check("ids: the history holds what was removed", b.list.history.at(-1).removed.length === removed.length);
  const c = makeList({ name: "ids", find: ["box"], measures: ["box-there"], previous: b.list, places });
  const fresh = c.list.spots.filter((s) => !b.list.spots.some((x) => x.id === s.id));
  check("ids: a spot added again gets a number that was never given", fresh.every((s) => !b.list.history.some((h) => h.removed.includes(s.id))));
  check("ids: every id in the list is unique", new Set(c.list.spots.map((s) => s.id)).size === c.list.spots.length);
}

// The causes table: its columns are read by name, backticks around an id are ignored, and each spot stands in one row.
function causeChecks(check) {
  const text = [
    "## Causes", "", "| Spots | Evidence | Cause | Suspected cause |", "| --- | --- | --- | --- |",
    "| t-1, t-2 | the notes say n-1 | A | the layout plan |", "| t-3 |  | B | [WRITE |", "",
  ].join("\n");
  const causes = causesOf(text);
  const spots = (ids) => ({ list: { spots: ids.map((id) => ({ id })) }, causes });
  check("causes: the columns are read by their names, in any order", causes.rows[0].letter === "A" && causes.rows[0].spots.length === 2 && causes.rows[0].evidence === "the notes say n-1");
  check("causes: a correct table has no problems", tableProblems(spots(["t-1", "t-2", "t-3"])).length === 0);
  check("causes: a spot in no row is named", tableProblems(spots(["t-1", "t-2", "t-3", "t-4"])).some((x) => x.includes("Spot t-4 is in no row")));
  const twice = causesOf(text.replace("| t-3 |", "| t-3, t-1 |"));
  check("causes: a spot in two rows is named", tableProblems({ list: { spots: [{ id: "t-1" }, { id: "t-2" }, { id: "t-3" }] }, causes: twice }).some((x) => x.includes("in 2 rows")));
  check("causes: an id that is not a spot is named", tableProblems(spots(["t-1", "t-2"])).some((x) => x.includes("names t-3")));
  const ticks = causesOf("## Causes\n\n| Cause | Spots | Suspected cause | Evidence |\n| --- | --- | --- | --- |\n| A | `t-1`, `t-2` | x | y |\n");
  check("causes: backticks around an id are ignored", ticks.rows[0].spots.join("|") === "t-1|t-2");
  check("causes: a row with [WRITE is not right for a pass", causeRowLines({ letter: "B", spots: ["t-3"], cause: "[WRITE", evidence: "" }).some((x) => x.includes("[WRITE")));
  check("causes: a row that says Not known is not right for a pass", causeRowLines({ letter: "A", spots: ["t-1"], cause: "x", evidence: "Not known" }).some((x) => x.includes("Not known")));
  check("causes: a row that says Not known is right for the next step", causeRowLines({ letter: "A", spots: ["t-1"], cause: "x", evidence: "Not known" }, false).length === 0);
  check("causes: an empty row is not right", causeRowLines({ letter: "C", spots: [], cause: "x", evidence: "y" }).length === 1);
  check("causes: a finished row is right", causeRowLines({ letter: "A", spots: ["t-1"], cause: "x", evidence: "y" }).length === 0);
}

// The answer of a page: the first line with text under "## Answer"; empty when none or when [ANSWER is still there.
function answerChecks(check) {
  check("answer: an empty answer is empty", answerIn("# x\n\n## Answer\n\n[ANSWER: write here]\n") === "");
  check("answer: the first line under the heading, before the next heading", answerIn("## Answer\n\nYes, go on\n\n## Notes\nx") === "Yes, go on");
  check("answer: no heading is no answer", answerIn("no heading here") === "");
}

// The block of PROBLEM.md: text outside the markers stays as it is, even with $& and pipes in it.
function blockChecks(check, places) {
  const name = "block";
  mkdirSync(join(places.problems, name), { recursive: true });
  const intro = "Costs $& and a | pipe, and $1.";
  writeFileSync(join(places.problems, name, "PROBLEM.md"), `# block\n\n${intro}\n\n${LIST_START}\n${LIST_END}\n\n## Causes\n\n| Cause | Spots | Suspected cause | Evidence |\n| --- | --- | --- | --- |\n| A |  | x | y |\n\ntail $& text\n`);
  const problem = readProblem(name, places);
  const issues = writeBlock({ ...problem, list: { ...problem.list, spots: [], find: ["box"], measures: ["box-there"], history: [], width: 1440, record: [] } }, places);
  const after = readFileSync(join(places.problems, name, "PROBLEM.md"), "utf8");
  check("block: text outside the markers stays, with $& and pipes", issues.length === 0 && after.includes(`${intro}\n\n`) && after.endsWith("tail $& text\n"));
  check("block: the causes table outside the markers stays", after.includes("| A |  | x | y |"));
  check("block: the intro is read as it was written", introOf(after) === intro);
}

// Evidence of the builder's files: notes that name a node as a whole word, plans, and a missing folder.
function evidenceChecks(check, places) {
  const src = loadSource("zeppelin-cat", 1440, places);
  const item = src.items.find((it) => it.layer >= 0 && src.layers[it.layer]?.node);
  const node = src.layers[item.layer].node;
  const root = join(places.repo, "ev");
  mkdirSync(join(root, "build", "plans"), { recursive: true });
  const sec = item.section;
  writeFileSync(join(root, "build", `${sec}-a.result.md`), `- Part ${node} is not built.\n`);
  writeFileSync(join(root, "build", `${sec}-b.result.md`), `- Other ${node}1 is not built.\n`);
  writeFileSync(join(root, "build", "plans", "plan-1.json"), `{"id": "${node}"}\n`);
  const reviewDir = join(root, "review");
  const e = evidenceOf({ src, section: sec, items: [item.i], reviewDir });
  check("evidence: a note that names the node, not a longer node id", e.notes.length === 1 && e.notes[0].file === `${sec}-a.result.md`);
  check("evidence: a plan that names the part is named", e.plan === "named" || e.plan === "element only");
  check("evidence: the text starts with what the notes say", evidenceText(e).startsWith("the notes say"));
  const none = evidenceOf({ src, section: sec, items: [item.i], reviewDir: join(root, "nobody", "review") });
  check("evidence: no builder's files", evidenceText(none) === "there are no builder's files.");
  writeFileSync(join(root, "build", `${sec}-head.result.md`), `Primary variant: KCuKkCyIV (Section ${node})\n`);
  const headed = evidenceOf({ src, section: sec, items: [item.i], reviewDir });
  check("evidence: a head line that names the node is not a note", headed.notes.length === 1 && !headed.notes.some((n) => n.file === `${sec}-head.result.md`));
  check("evidence: a note quotes its line without the '- '", headed.notes[0].text === `Part ${node} is not built.`);
  // A part whose component has another node than its own layer (a component with the same node is the part itself).
  const comp = src.items.find((it) => (it.components ?? []).length
    && src.frames.find((f) => f.id === it.components.at(-1))?.node
    && src.frames.find((f) => f.id === it.components.at(-1)).node !== (it.layer >= 0 ? src.layers[it.layer]?.node : null));
  if (comp) {
    const compNode = src.frames.find((f) => f.id === comp.components.at(-1)).node;
    writeFileSync(join(root, "build", `${comp.section}-c.result.md`), `- Component ${compNode} is not right.\n`);
    const only = evidenceOf({ src, section: comp.section, items: [comp.i], reviewDir });
    check("evidence: a note that names only the component goes to onComponent", only.onComponent.length >= 1 || only.notes.length === 0);
    writeFileSync(join(root, "build", `${comp.section}-h2.result.md`), `Primary variant: x (Section ${compNode})\n`);
    const headC = evidenceOf({ src, section: comp.section, items: [comp.i], reviewDir });
    check("evidence: a head line that names a component is not in onComponent",
      !headC.onComponent.some((n) => n.file === `${comp.section}-h2.result.md`) && headC.onComponent.some((n) => n.file === `${comp.section}-c.result.md`));
  } else {
    console.log("skip  evidence: component: no part of zeppelin-cat has a component with a node");
  }
  rmSync(root, { recursive: true, force: true });
}

// The states of a spot in words: the same text said once with the builds in front, else joined in the order of the builds.
function statesTextChecks(check) {
  const st = (state, why = "", n = 1) => ({ dir: `x/towmotive-${n}/review`, state, why });
  check("statesText: no states is a dash", statesText([]) === "-");
  check("statesText: the same text in two builds is said once, with both builds in front", statesText([st("wrong", "missing"), st("wrong", "missing")]) === "both builds: missing");
  check("statesText: the same text in four builds says all 4 builds", statesText(Array.from({ length: 4 }, () => st("right"))) === "all 4 builds: right");
  check("statesText: one build gives only the text", statesText([st("wrong", "missing")]) === "missing");
  check("statesText: not built in every build is not built, without the builds", statesText([st("not built"), st("not built")]) === "not built");
  check("statesText: different texts have their build in front", statesText([st("wrong", "missing", 1), st("right", "", 2)]) === "build 1: missing; build 2: right");
  check("statesText: a text that two builds share stays with its build when others differ",
    statesText([st("right", "", 1), st("wrong", "missing", 2), st("right", "", 3)]) === "build 1: right; build 2: missing; build 3: right");
}

// A build that does not hold the section is left out of the lists of the builders' files; with no line left, no heading.
function unbuiltChecks(check, places) {
  const made = makeList({ name: "unbuilt", find: ["box"], measures: ["box-there"], previous: null, places });
  const off = made.list.spots.filter((s) => s.site === "zeppelin-cat" && s.section !== "03");
  check("unbuilt: the filter has spots in a zeppelin-cat section that the record does not hold", off.length > 0);
  mkdirSync(join(places.problems, "unbuilt"), { recursive: true });
  writeFileSync(join(places.problems, "unbuilt", "PROBLEM.md"), `# unbuilt\n\nIntro.\n\n${LIST_START}\n${LIST_END}\n`);
  writeFileSync(join(places.problems, "unbuilt", "spots.json"), `${JSON.stringify({ ...made.list, spots: off }, null, 2)}\n`);
  writeBlock(readProblem("unbuilt", places), places);
  const text = readFileSync(join(places.problems, "unbuilt", "PROBLEM.md"), "utf8");
  check("unbuilt: no line that says the section is not built, and no heading with no line",
    !text.includes("the section is not built") && !text.includes("not right in the record:") && !text.includes("None:"));
  const judged = readFileSync(join(places.problems, "judgea", "PROBLEM.md"), "utf8");
  check("unbuilt: a wrong spot in a built build still has its line and heading",
    judged.includes("What the builders' files say about the spots that are not right in the record:") && !judged.includes("the section is not built"));
  check("statesText in the table: the wrong spot in both record builds says both builds", judged.includes("both builds: "));
}

// The bad item of the record: the first box in section 04 of towmotive, whose check the record breaks.
function badItemOf(places) {
  const src = loadSource("towmotive", 1440, places);
  return allChecksOf(src).find((c) => c.measure === "box-there" && c.section === "04" && c.s != null).s;
}

// The record: two towmotive builds (sections 04, 06) with the bad item wrong, two zeppelin-cat builds (section 03).
function inventRecord(places, bad) {
  const broken = (c) => (c.measure === "box-there" && c.s === bad ? { ok: false, actual: "missing" } : null);
  const towmotive = [1, 2].map((k) => inventBuild(places, { folder: `record/towmotive-${k}`, site: "towmotive", scope: ["04", "06"], change: broken }));
  const zeppelin = [1, 2].map((k) => inventBuild(places, { folder: `record/zeppelin-cat-${k}`, site: "zeppelin-cat", scope: ["03"] }));
  inventRegister(places, { old: [...towmotive, ...zeppelin] });
  return readFileSync(places.register, "utf8");
}

// The builds of one test: two towmotive and two zeppelin-cat builds, whole page, with the change on the towmotive ones.
function testBuilds(places, problemName, testName, change = null) {
  const folder = join("review-runs", "problems", problemName, testName);
  const towChange = change ?? (() => null);
  return [
    inventBuild(places, { folder: join(folder, "towmotive-1"), site: "towmotive", change: towChange }),
    inventBuild(places, { folder: join(folder, "towmotive-2"), site: "towmotive", change: towChange }),
    inventBuild(places, { folder: join(folder, "zeppelin-cat-1"), site: "zeppelin-cat" }),
    inventBuild(places, { folder: join(folder, "zeppelin-cat-2"), site: "zeppelin-cat" }),
  ];
}

// Writes a test's result by hand, as compare.mjs would: verdict, builds, and the spots that are right.
function giveResult(problem, testName, verdict, builds, right, places) {
  const test = problem.tests.find((t) => t.name === testName);
  const result = {
    verdict, exit: 0, at: new Date().toISOString(), record: readRegister(places).old.map((p) => shown(p, places)),
    builds: builds.map((b) => shown(b, places)), right,
  };
  saveResult(test, result, places);
}

// Fills the two [WRITE places of a new PROBLEM.md: the problem, and the row of cause A.
function fillProblem(places, name) {
  const file = join(places.problems, name, "PROBLEM.md");
  let text = readFileSync(file, "utf8");
  text = text.replace("[WRITE: the problem, in one or two sentences, as a visitor or a designer sees it.]", "Boxes are missing from the page.");
  text = text.replace("[WRITE] | [WRITE] |", "Layout plan. | The notes name the box. |");
  writeFileSync(file, text);
}

// The flow of the problem "flow": the list, a pass, its result, the full tests, and the stop. Each check is one line.
function flowChecks(check, places, bad) {
  const name = "flow";
  const made = capture(() => main(["--name", name, "--measures", "box-there", "--find", "box"], { places }));
  check("flow: the list is made from the record", made.code === 0 && made.out.includes("spots"));
  const p0 = readProblem(name, places);
  const spotBad = p0.list.spots.find((s) => s.site === "towmotive" && s.items.includes(bad));
  check("flow: the spot with the bad item is a towmotive spot in section 04", spotBad !== undefined && spotBad.section === "04");
  const before = treeOf(join(places.problems, name));
  const refused = capture(() => main(["--name", name, "--pass", "--cause", "A"], { places }));
  check("flow: a pass with [WRITE in the problem text is refused, nothing written", refused.code === 2 && refused.err.includes("still holds [WRITE") && treeOf(join(places.problems, name)) === before);
  writeFileSync(join(places.problems, name, "PROBLEM.md"), readFileSync(join(places.problems, name, "PROBLEM.md"), "utf8").replace("[WRITE: the problem, in one or two sentences, as a visitor or a designer sees it.]", "Boxes are missing from the page."));
  const midway = capture(() => main(["--name", name, "--pass", "--cause", "A"], { places }));
  check("flow: a pass with [WRITE in the causes row is refused", midway.code === 2 && midway.err.includes("causes table"));
  fillProblem(places, name);
  const plain = capture(() => main(["--name", name], { places }));
  check("flow: the plain command shows the next step: a pass", plain.code === 0 && plain.out.includes("Next step: Start a pass:"));
  const started = capture(() => main(["--name", name, "--pass", "--cause", "A"], { places }));
  const testFile = join(places.problems, name, "pass-1", "test.json");
  check("flow: a pass starts with the default repairs (the spot with the bad item)", started.code === 0 && existsSync(testFile) && JSON.parse(readFileSync(testFile, "utf8")).repairs.includes(spotBad.id));
  check("flow: the printed sections have full names of sections-prompt.md", started.out.includes('04 "Alle TowMotive producten"'));
  const again = capture(() => main(["--name", name, "--pass", "--cause", "A"], { places }));
  check("flow: a second pass while pass-1 has no result is refused", again.code === 2 && again.err.includes("pass-1 has no result yet"));
  const otherFilter = capture(() => main(["--name", name, "--measures", "box-there", "--find", "box, gradient"], { places }));
  check("flow: another filter while a test is open is refused", otherFilter.code === 2 && otherFilter.err.includes("has no result yet"));
  const sameFilter = capture(() => main(["--name", name, "--measures", "box-there", "--find", "box"], { places }));
  check("flow: the same filter while a test is open is allowed", sameFilter.code === 0);
  giveResult(readProblem(name, places), "pass-1", "HELPS", testBuilds(places, name, "pass-1"), readProblem(name, places).list.spots.map((s) => s.id), places);
  check("flow: all spots right in the new builds: the next step is the full test", nextStep(readProblem(name, places), places).includes("--full-test"));
  const full1 = capture(() => main(["--name", name, "--full-test"], { places }));
  check("flow: the full test starts when every spot is right", full1.code === 0 && full1.out.includes("Started full-test-1"));
  giveResult(readProblem(name, places), "full-test-1", "NOT FIXED", testBuilds(places, name, "full-test-1", (c) => (c.measure === "box-there" && c.s === bad ? { ok: false, actual: "missing" } : null)), [], places);
  check("flow: after a full test that is not KEEP, the next step says what to repair first", nextStep(readProblem(name, places), places).startsWith("Repair what full-test-1 found"));
  const full2 = capture(() => main(["--name", name, "--full-test"], { places }));
  check("flow: a second full test starts", full2.code === 0 && full2.out.includes("Started full-test-2"));
  giveResult(readProblem(name, places), "full-test-2", "NOT FIXED", [], [], places);
  const full3 = capture(() => main(["--name", name, "--full-test"], { places }));
  check("flow: a third full test starts", full3.code === 0 && full3.out.includes("Started full-test-3"));
  giveResult(readProblem(name, places), "full-test-3", "NOT FIXED", [], [], places);
  const fourth = capture(() => main(["--name", name, "--full-test"], { places }));
  check("flow: a fourth full test is refused without a yes", fourth.code === 2 && fourth.err.includes("Three full tests have run already"));
  return { spotBad };
}

// Rule 9 of the next step: the page of the newest pass with HELPS holds an answer that no test has used yet.
function rule9Checks(check, places) {
  const name = "flow";
  const page = join(places.problems, name, "pass-1", "PRESENT.md");
  writeFileSync(page, "# flow\n\n## Answer\n\nYes, go on\n");
  const yes = nextStep(readProblem(name, places), places);
  check("rule 9: a yes on the page of the newest pass with HELPS starts the next test with it",
    yes.startsWith("The person wants to go on. Start the next test with their page: ") && yes.includes("--full-test --approved ") && yes.includes("pass-1/PRESENT.md"));
  writeFileSync(page, "# flow\n\n## Answer\n\nNo, not now\n");
  const no = nextStep(readProblem(name, places), places);
  check("rule 9: another answer stops the work", no.startsWith("The person did not say yes to pass-1. Their answer: No, not now."));
  writeFileSync(page, "# flow\n\n## Answer\n\nYes, go on\n");
}

// The second half of the flow: the person's page, its answer and its use.
function approvalChecks(check, places) {
  const name = "flow";
  const page = join(places.problems, name, "stopped.md");
  writeFileSync(page, `<!-- verdict: STOPPED. problem: ${name}. builds: x -->\n# ${name}: STOPPED\n\n## Answer\n\nYes, 28 Dec 2026: "go on"\n`);
  const used = capture(() => main(["--name", name, "--full-test", "--approved", page], { places }));
  check("approval: a yes of the person opens a fourth full test", used.code === 0 && used.out.includes("Started full-test-4"));
  const reuse = capture(() => main(["--name", name, "--full-test", "--approved", page], { places }));
  check("approval: the same page with the same answer is not used twice", reuse.code === 2 && reuse.err.includes("was used for another test already"));
  const other = join(places.problems, name, "other.md");
  writeFileSync(other, `<!-- verdict: STOPPED. problem: someone-else. builds: x -->\n# x\n\n## Answer\n\nYes\n`);
  const wrongName = capture(() => main(["--name", name, "--full-test", "--approved", other], { places }));
  check("approval: a page of another problem is refused", wrongName.code === 2 && wrongName.err.includes("is the page of the problem"));
  const keep = join(places.problems, name, "keep.md");
  writeFileSync(keep, `<!-- verdict: KEEP. problem: ${name}. builds: x -->\n# ${name}: KEEP\n\n## Answer\n\nYes\n`);
  const keepPage = capture(() => main(["--name", name, "--full-test", "--approved", keep], { places }));
  check("approval: a KEEP page is not a STOPPED page", keepPage.code === 2 && keepPage.err.includes("does not show a STOPPED"));
  check("approval: a page used with another answer is not used",
    startRefusals({ ...readProblem(name, places), tests: [{ approved: { page: shown(page, places), answer: "Yes, earlier" }, result: null, name: "x", step: 1, kind: "full", dir: "x" }] },
      { kind: "full", approval: { page: shown(page, places), answer: "Yes, a new answer" } }, places).every((x) => !x.includes("was used")));
}

// Closing: a full test with the record's builds is a closed problem; every command then changes nothing.
function closedChecks(check, places) {
  const name = "flow";
  const record = readRegister(places).old;
  giveResult(readProblem(name, places), "full-test-4", "KEEP", record, [], places);
  const closed = readProblem(name, places);
  const plain = capture(() => main(["--name", name], { places }));
  check("closed: the plain command says it is closed and exits 0", plain.code === 0 && plain.out.includes("is closed"));
  const before = treeOf(join(places.problems, name));
  const pass = capture(() => main(["--name", name, "--pass", "--cause", "A"], { places }));
  check("closed: a pass is refused and nothing changes", pass.code === 2 && treeOf(join(places.problems, name)) === before);
  check("closed: nextStep says the problem is closed", nextStep(closed, places).startsWith("This problem is closed"));
}

// The next step in each rule that the flow does not reach, on the problem as it stands with in-memory changes only.
function nextStepChecks(check, places) {
  const p = readProblem("flow", places);
  const noTests = { ...p, tests: [] };
  check("nextStep rule 2: no spots", nextStep({ ...noTests, list: { ...p.list, spots: [] } }, places).startsWith("The filter finds nothing"));
  check("nextStep rule 3: the problem text is not written", nextStep({ ...noTests, intro: "[WRITE: text" }, places).startsWith("Describe the problem"));
  const open = { name: "pass-9", dir: join(places.problems, "flow", "pass-9"), step: 99, kind: "pass", result: null, repairs: [] };
  check("nextStep rule 4: a test without a result", nextStep({ ...p, tests: [open] }, places).startsWith("pass-9 has no result yet"));
  const rowsAll = (cause, evidence) => ({ rows: [{ letter: "A", spots: p.list.spots.map((s) => s.id), cause, evidence }], problems: [] });
  check("nextStep rule 6: a spot in no row", nextStep({ ...noTests, causes: { rows: [], problems: [] } }, places).startsWith("The causes table is not right"));
  check("nextStep rule 10: the only cause left says Not known", nextStep({ ...noTests, causes: rowsAll("Not known", "Not known") }, places).startsWith("Look for the evidence of cause A"));
  const spot0 = p.list.spots[0].id;
  const tired = [1, 2, 3].map((n) => ({ name: `pass-${n}`, dir: join(places.problems, "flow", `pass-${n}`), step: n, kind: "pass", cause: "A", repairs: [spot0], result: { verdict: "REVERT", builds: [], right: [] } }));
  check("nextStep rule 11: the passes are used up", nextStep({ ...p, tests: tired }, places).startsWith("Stop: the passes are used up"));
  const rows2 = { rows: [{ letter: "A", spots: [spot0], cause: "Not known", evidence: "Not known" }, { letter: "B", spots: p.list.spots.slice(1).map((s) => s.id), cause: "x", evidence: "y" }], problems: [] };
  const rest = p.list.spots.slice(1).map((s) => s.id);
  const rowsUsedUp = { rows: [{ letter: "A", spots: [spot0], cause: "x", evidence: "y" }, { letter: "B", spots: rest, cause: "Not known", evidence: "Not known" }], problems: [] };
  check("nextStep rule 10: cause A used up its passes and B says Not known: the text names B",
    nextStep({ ...p, tests: tired, causes: rowsUsedUp }, places).startsWith("Look for the evidence of cause B"));
  if (p.list.spots.length >= 2) {
    check("nextStep rule 10 does not stop the other causes: a pass on B is the next step", nextStep({ ...noTests, causes: rows2 }, places).includes("--pass --cause B"));
  }
}

// The problems judged by hand: one pass each, with its builds; the list is made again and the block read.
function judgedProblem(places, name, change, verdict = "NO PROOF") {
  const made = capture(() => main(["--name", name, "--measures", "box-there", "--find", "box"], { places }));
  if (made.code !== 0) throw new Error(`list ${name}: ${made.err}`);
  fillProblem(places, name);
  const started = capture(() => main(["--name", name, "--pass", "--cause", "A"], { places }));
  if (started.code !== 0) throw new Error(`pass ${name}: ${started.err}`);
  giveResult(readProblem(name, places), "pass-1", verdict, testBuilds(places, name, "pass-1", change), [], places);
  // As compare.mjs does after a verdict: the block of PROBLEM.md is written again with the judged test.
  writeBlock(readProblem(name, places), places);
  return readFileSync(join(places.problems, name, "PROBLEM.md"), "utf8");
}

// The block lines of a judged problem: the still-wrong line (not when follows), the judged evidence, the change lines, and the record move.
function judgeChecks(check, places, bad) {
  const opacity = (follows) => (c) => (c.measure === "opacity" ? { ok: false, actual: "100 %", expected: "40 %", follows } : null);
  judgedProblem(places, "judgea", opacity("box-there|x"));
  const a = readFileSync(join(places.problems, "judgea", "PROBLEM.md"), "utf8");
  check("still wrong: a check that follows another failed one is left out", !a.includes("Also still wrong at these spots"));
  judgedProblem(places, "judgeb", opacity(null));
  const b = readFileSync(join(places.problems, "judgeb", "PROBLEM.md"), "utf8");
  check("still wrong: a check that fails on its own is listed", b.includes("Also still wrong at these spots, in other measures:") && b.includes("Opacity and brightness"));
  check("judged evidence: none when every spot is right in the judged test", !b.includes("the spots that are not right in pass-1:"));
  check("changes: the first list is no change, so no line", (b.match(/^List changed on /gm) ?? []).length === 0);
  capture(() => main(["--name", "judgeb", "--find", "box, gradient"], { places }));
  capture(() => main(["--name", "judgeb", "--find", "box"], { places }));
  const c = readFileSync(join(places.problems, "judgeb", "PROBLEM.md"), "utf8");
  check("changes: one line for each change after the first list", (c.match(/^List changed on /gm) ?? []).length === 2);
  judgedProblem(places, "judgec", (x) => (x.measure === "box-there" && x.s === bad ? { ok: false, actual: "missing" } : null));
  const d = readFileSync(join(places.problems, "judgec", "PROBLEM.md"), "utf8");
  check("judged evidence: a second list for the newest judged test, for its wrong spots", d.includes("the spots that are not right in pass-1:"));
  check("judged evidence: the first list still holds the record's evidence", d.includes("What the builders' files say about the spots that are not right in the record:"));
}

// The tools that read a changed problem: a changed find or a moved record is found; openTest reads three forms.
function handChecks(check, places, regText) {
  const file = join(places.problems, "judgea", "spots.json");
  const original = readFileSync(file, "utf8");
  const edited = JSON.parse(original);
  edited.find = ["gradient"];
  writeFileSync(file, `${JSON.stringify(edited, null, 2)}\n`);
  check("hand: a find changed by hand is found through the history", listProblems(readProblem("judgea", places), places).some((x) => x.includes("changed by hand")));
  writeFileSync(file, original);
  check("hand: the list as it was written is no problem", listProblems(readProblem("judgea", places), places).length === 0);
  inventRegister(places, { old: readRegister(places).old.slice(1) });
  check("hand: a record that moved is found", listProblems(readProblem("judgea", places), places).some((x) => x.includes("record moved")));
  writeFileSync(places.register, regText);
  const byName = openTest("judgea/pass-1", places);
  check("openTest: <problem>/<test> inside the problems folder", byName.test?.name === "pass-1" && byName.problem?.name === "judgea");
  const byRepo = openTest(join(places.repo, "review-runs", "problems", "judgea", "pass-1"), places);
  check("openTest: an absolute path", byRepo.test?.name === "pass-1");
  const byNothing = openTest(join(places.repo, "review-runs", "problems", "judgea", "pass-7"), places);
  check("openTest: a folder that is not a test is refused", byNothing.problems !== undefined);
  const builds = buildsOf(join(places.problems, "judgea", "pass-1"), ["towmotive", "zeppelin-cat"]);
  check("buildsOf: the builds of each site in the order of their number", builds.bySite.get("towmotive").length === 2 && builds.bySite.get("zeppelin-cat").length === 2);
}

// Refusals of the start, with nothing written: three passes, another cause's spot, a full test without HELPS, a cause with no row.
function refusalChecks(check, places) {
  const p = readProblem("flow", places);
  const spot = p.list.spots[0].id;
  const other = p.list.spots[1].id;
  const tired = { ...p, tests: [1, 2, 3].map((n) => ({ name: `pass-${n}`, kind: "pass", step: n, repairs: [spot], result: { verdict: "REVERT", builds: [], right: [] }, dir: p.dir })) };
  check("refused: three passes on one spot", startRefusals(tired, { kind: "pass", cause: "A", repairs: [spot], approval: null }, places).some((x) => x.includes("had 3 passes already")));
  check("refused: three passes are allowed with a yes of the person", !startRefusals(tired, { kind: "pass", cause: "A", repairs: [spot], approval: { page: "x", answer: "Yes" } }, places).some((x) => x.includes("had 3 passes already")));
  const rows = { ...p, causes: { rows: [{ letter: "A", spots: [spot], cause: "x", evidence: "y" }, { letter: "B", spots: [other], cause: "x", evidence: "y" }], problems: [] } };
  check("refused: a repair of another cause", startRefusals(rows, { kind: "pass", cause: "A", repairs: [other], approval: null }, places).some((x) => x.includes("belongs to another cause")));
  check("refused: no full test without a pass with HELPS", startRefusals({ ...p, tests: [] }, { kind: "full", approval: null }, places).some((x) => x.includes("No pass has helped")));
  check("refused: no pass for a cause with no row", startRefusals(p, { kind: "pass", cause: "Z", repairs: [], approval: null }, places).some((x) => x.includes("There is no row Z")));
  check("flow: the newest pass with HELPS is found", newestHelps(p)?.name === "pass-1");
}

// The real list: the five spots of the record, read only, and what the record says. Skipped when the record is not here.
function realChecks(check, places) {
  const realPlaces = { ...PLACES, problems: join(places.repo, "real", "problems") };
  const made = capture(() => main(["--name", "dark-layers", "--measures", "box-there,fill,opacity", "--find", "box, gradient", "--find", "box, see-through, on a picture"], { places: realPlaces }));
  check("real: the five spots of the record are made", made.code === 0 && made.out.includes("5 spots"));
  const problem = readProblem("dark-layers", realPlaces);
  const want = [["towmotive", "04", "sig-012", "0:box#1", 6], ["towmotive", "06", "sig-016", "0:box#1", 4], ["towmotive", "09", "sig-010", ":box#1", 1],
    ["zeppelin-cat", "02", "sig-010", "0/1:box#1", 2], ["zeppelin-cat", "03", "sig-012", "0/1:box#1", 3]];
  const got = problem.list.spots.map((s) => [s.site, s.section, s.family, s.slot, s.items.length]);
  check("real: the five spots are the ones measured by hand", JSON.stringify(got) === JSON.stringify(want));
  const realFixed = problem.list.spots.map((s) => isFixed(spotStates([s], reviewsOf(readRegister(realPlaces).old, realPlaces)).get(s.id)));
  check("real: no spot is right in the record", realFixed.every((x) => x === false));
  const all = problem.list.spots.map((s) => s.id);
  const inMemory = (rows) => ({ ...problem, intro: "ok text", tests: [], causes: { rows, problems: [] } });
  check("real: a cause whose repairs include a spot the record does not build passes (one built spot is enough)",
    startRefusals(inMemory([{ letter: "A", spots: all, cause: "x", evidence: "y" }]), { kind: "pass", cause: "A", repairs: all, approval: null }, realPlaces).length === 0);
  check("real: a cause whose repairs are all unbuilt is refused", startRefusals(inMemory([{ letter: "B", spots: ["zeppelin-cat-02-1"], cause: "x", evidence: "y" }]),
    { kind: "pass", cause: "B", repairs: ["zeppelin-cat-02-1"], approval: null }, realPlaces).some((x) => x.includes("is built in any build before") || x.includes("None of the spots to repair")));
  const outside = capture(() => main(["--name", "dark-layers", "--measures", "section-height", "--find", "box"], { places: realPlaces }));
  check("copies: one copy is printed as one copy, and the other spots as copies", made.out.includes("(1 copy)") && !made.out.includes("(1 copies)") && made.out.includes(" copies)"));
  check("real: a measure no part has is refused with its name", outside.code === 2 && outside.err.includes('"section-height"'));
}

// A closed problem stays closed by closedAt, while the register names other builds; closeTest keeps every other field.
function closedAtChecks(check, places) {
  judgedProblem(places, "solved", null, "HELPS");
  const started = capture(() => main(["--name", "solved", "--full-test"], { places }));
  check("closedAt: a full test starts after the HELPS pass", started.code === 0 && started.out.includes("Started full-test-1"));
  giveResult(readProblem("solved", places), "full-test-1", "KEEP", testBuilds(places, "solved", "full-test-1"), [], places);
  const test = readProblem("solved", places).tests.find((t) => t.name === "full-test-1");
  const registered = readRegister(places).old.map((p) => shown(p, places));
  check("closedAt: the test's builds are not the builds the register names", test.result.builds.some((b) => !registered.includes(b)));
  check("closedAt: before closeTest the problem is open", !isClosed(readProblem("solved", places), places));
  const before = JSON.parse(readFileSync(join(test.dir, "test.json"), "utf8"));
  closeTest(test, places);
  const after = JSON.parse(readFileSync(join(test.dir, "test.json"), "utf8"));
  check("closeTest: closedAt is an ISO time, and every other field is the same",
    typeof after.closedAt === "string" && !Number.isNaN(Date.parse(after.closedAt))
    && Object.keys(before).every((k) => JSON.stringify(before[k]) === JSON.stringify(after[k])));
  check("closedAt: the problem is closed although the register names other builds", isClosed(readProblem("solved", places), places));
  const tree = treeOf(join(places.problems, "solved"));
  const plain = capture(() => main(["--name", "solved"], { places }));
  check("closedAt: the plain command says so, exits 0 and writes nothing",
    plain.code === 0 && plain.out.includes("a person approved its change") && treeOf(join(places.problems, "solved")) === tree);
  const pass = capture(() => main(["--name", "solved", "--pass", "--cause", "A"], { places }));
  check("closedAt: --pass is refused and nothing changes", pass.code === 2 && pass.err.includes("is closed") && treeOf(join(places.problems, "solved")) === tree);
  check("closedAt: nextStep says the problem is closed", nextStep(readProblem("solved", places), places).startsWith("This problem is closed: a person approved its change"));
}

// A refusal writes nothing: the markers of PROBLEM.md are gone, and a new filter is asked for.
function markerChecks(check, places) {
  judgedProblem(places, "markers", null, "NO PROOF");
  const file = join(places.problems, "markers", "PROBLEM.md");
  writeFileSync(file, readFileSync(file, "utf8").replace(LIST_START, "").replace(LIST_END, ""));
  const before = treeOf(join(places.problems, "markers"));
  const res = capture(() => main(["--name", "markers", "--find", "box, gradient"], { places }));
  check("markers gone: a new filter is refused with exit 2, and the folder is exactly as before",
    res.code === 2 && res.err.includes("Nothing was written") && treeOf(join(places.problems, "markers")) === before);
}

// A list changed by hand, or a record that moved since the list was made, stops a test before it starts; the plain command makes it right.
function driftChecks(check, places) {
  judgedProblem(places, "drift", null, "HELPS");
  const file = join(places.problems, "drift", "spots.json");
  const original = readFileSync(file, "utf8");
  const parsed = JSON.parse(original);
  const removed = parsed.spots[1];
  parsed.spots = parsed.spots.filter((x) => x.id !== removed.id);
  writeFileSync(file, `${JSON.stringify(parsed, null, 2)}\n`);
  const tree = treeOf(join(places.problems, "drift"));
  const full = capture(() => main(["--name", "drift", "--full-test"], { places }));
  check("hand-changed list: --full-test gives exit 2, says changed by hand, and writes nothing",
    full.code === 2 && full.err.includes("changed by hand") && treeOf(join(places.problems, "drift")) === tree);
  const pass = capture(() => main(["--name", "drift", "--pass", "--cause", "A"], { places }));
  check("hand-changed list: --pass gives exit 2, says changed by hand, and writes nothing",
    pass.code === 2 && pass.err.includes("changed by hand") && treeOf(join(places.problems, "drift")) === tree);
  const plain = capture(() => main(["--name", "drift"], { places }));
  check("hand-changed list: the plain command makes the list right again", plain.code === 0 && listProblems(readProblem("drift", places), places).length === 0);
  // The spot comes back with a number the causes table does not yet name: the table is fixed by hand, as rule 6 says.
  const back = readProblem("drift", places).list.spots.find((x) => JSON.stringify(x.items) === JSON.stringify(removed.items));
  const pageFile = join(places.problems, "drift", "PROBLEM.md");
  const oldId = new RegExp(`(?<![\\w-])${removed.id.replace(/[.*+?^${}()|[\]\\-]/g, "\\$&")}(?![\\w-])`, "g");
  writeFileSync(pageFile, readFileSync(pageFile, "utf8").replace(oldId, back.id));
  const started = capture(() => main(["--name", "drift", "--full-test"], { places }));
  check("hand-changed list: after the plain command and the table, the full test starts", started.code === 0 && started.out.includes("Started full-test-1"));

  judgedProblem(places, "moved", null, "NO PROOF");
  const regBefore = readFileSync(places.register, "utf8");
  inventRegister(places, { old: readRegister(places).old.slice(1) });
  const movedRefused = capture(() => main(["--name", "moved", "--pass", "--cause", "A"], { places }));
  check("record moved: --pass is refused with 'The record moved', and writes nothing",
    movedRefused.code === 2 && movedRefused.err.includes("The record moved"));
  const movedPlain = capture(() => main(["--name", "moved"], { places }));
  check("record moved: the plain command makes the list again", movedPlain.code === 0 && listProblems(readProblem("moved", places), places).length === 0);
  const movedStart = capture(() => main(["--name", "moved", "--pass", "--cause", "A"], { places }));
  check("record moved: after the plain command the pass starts", movedStart.code === 0 && movedStart.out.includes("Started pass-2"));
  writeFileSync(places.register, regBefore);
}

// Runs every case: each prints one line, then the number of failed cases. Returns 0 or 1.
function selfTest() {
  const dir0 = mkdtempSync(join(tmpdir(), "problem-test-"));
  const lines = [];
  const check = (name, ok) => lines.push(`${ok ? "ok  " : "FAIL"}  ${name}`);
  try {
    const places = inventedPlaces(dir0);
    mkdirSync(places.problems, { recursive: true });
    filterChecks(check);
    stateChecks(check);
    causeChecks(check);
    answerChecks(check);
    evidenceChecks(check, places);
    statesTextChecks(check);
    const bad = badItemOf(places);
    const regText = inventRecord(places, bad);
    idChecks(check, places);
    blockChecks(check, places);
    flowChecks(check, places, bad);
    rule9Checks(check, places);
    nextStepChecks(check, places);
    approvalChecks(check, places);
    closedChecks(check, places);
    judgeChecks(check, places, bad);
    handChecks(check, places, regText);
    closedAtChecks(check, places);
    markerChecks(check, places);
    unbuiltChecks(check, places);
    driftChecks(check, places);
    refusalChecks(check, places);
    if (existsSync(PLACES.register)) realChecks(check, places);
    else lines.push("skip  real list: the record folders are not in this repository");
  } finally {
    rmSync(dir0, { recursive: true, force: true });
  }
  const failed = lines.filter((l) => l.startsWith("FAIL")).length;
  console.log(lines.join("\n"));
  if (failed) console.error(`${failed} self-test case(s) failed`);
  else console.log("self-test passed");
  return failed ? 1 : 0;
}

// Runs the command when this file is started directly (not when a self-test imports it).
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}
