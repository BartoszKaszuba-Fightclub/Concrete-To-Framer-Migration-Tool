// What the builder's files say about one part: the notes of its section and the layout plans of its build.
// Read as text only. Used by problem.mjs (the block of PROBLEM.md) and present.mjs (the page for the person).
//
//   import { evidenceOf, evidenceText } from "./lib/evidence.mjs";
//   const e = evidenceOf({ src, section: "03", items: [63], reviewDir });   // reviewDir: <x>/review, files in <x>/build
//   evidenceText(e);   // one sentence in words

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";

const CUT = 220; // longest text of a note that is quoted
const LIST_LINE = /^\s*-\s+/; // a note is a list line: "- " first, spaces before it allowed

// The text of one line, on one line, cut to CUT characters with an ellipsis.
function cut(line) {
  const text = line.replace(/\s+/g, " ").trim();
  return text.length > CUT ? `${text.slice(0, CUT - 1)}…` : text;
}

// Escapes the characters that mean something in a regular expression.
const escapeRe = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// A pattern that finds a node id as a whole word: n-0001 does not match inside n-00012.
function nodePattern(node) {
  return new RegExp(`(?<![A-Za-z0-9_-])${escapeRe(node)}(?![A-Za-z0-9_-])`);
}

// The capture node of an item: the node of its layer, or null.
function nodeOf(src, item) {
  return item.layer >= 0 ? (src.layers[item.layer]?.node ?? null) : null;
}

// The nodes of the components of an item (outer to inner), from src.frames.
function componentNodesOf(src, item) {
  return (item.components ?? [])
    .map((id) => src.frames.find((f) => f.id === id)?.node ?? null)
    .filter(Boolean);
}

// The builder's files of one build: its notes (<section>-*.result.md) and its plan files, or null when there is no build folder.
function filesOf(reviewDir, section) {
  const buildDir = join(dirname(reviewDir), "build");
  if (!existsSync(buildDir)) return null;
  const notePattern = new RegExp(`^${escapeRe(section)}-.*\\.result\\.md$`);
  const notes = readdirSync(buildDir)
    .filter((name) => notePattern.test(name))
    .sort()
    .map((file) => ({ file, lines: readFileSync(join(buildDir, file), "utf8").split("\n") }));
  return { notes, plans: plansOf(join(buildDir, "plans")) };
}

// The text of each layout plan (plans/*.json), in name order.
function plansOf(planDir) {
  if (!existsSync(planDir)) return [];
  return readdirSync(planDir)
    .filter((name) => name.endsWith(".json"))
    .sort()
    .map((file) => ({ file, text: readFileSync(join(planDir, file), "utf8") }));
}

// What the files say about the copies of one part. Returns { notes, onComponent, plan, files }:
// notes name the node of the part; onComponent name the node of one of its components only; plan is
// "named", "element only" (a pseudo layer whose element is named), "not named", or null when there is no plan.
export function evidenceOf({ src, section, items, reviewDir }) {
  const files = filesOf(reviewDir, section);
  if (!files) return { notes: [], onComponent: [], plan: null, files: false };
  const own = [...new Set(items.map((i) => nodeOf(src, src.items[i])).filter(Boolean))];
  const componentNodes = [...new Set(items.flatMap((i) => componentNodesOf(src, src.items[i])))]
    .filter((node) => !own.includes(node));
  const ownPatterns = own.map(nodePattern);
  const componentPatterns = componentNodes.map(nodePattern);
  const notes = [];
  const onComponent = [];
  for (const note of files.notes) {
    for (const line of note.lines) {
      // Only list lines are notes; the head of a file (such as "Primary variant: ...") says nothing about a part.
      if (!LIST_LINE.test(line)) continue;
      const text = cut(line.replace(LIST_LINE, ""));
      if (ownPatterns.some((p) => p.test(line))) notes.push({ file: note.file, text });
      else if (componentPatterns.some((p) => p.test(line))) onComponent.push({ file: note.file, text });
    }
  }
  return { notes, onComponent, plan: planOf(files.plans, ownPatterns, items, src), files: true };
}

// The plan state of a part: whether a layout plan names its node, and whether the part is a pseudo layer.
function planOf(plans, ownPatterns, items, src) {
  if (!plans.length) return null;
  const named = plans.some((p) => ownPatterns.some((re) => re.test(p.text)));
  if (!named) return "not named";
  const pseudo = items.some((i) => src.items[i].sub === "pseudo");
  return pseudo ? "element only" : "named";
}

// The evidence in one sentence, for the person and for PROBLEM.md. Quotes at most two notes.
export function evidenceText(e) {
  if (!e.files) return "there are no builder's files.";
  const quoted = e.notes.slice(0, 2).map((n) => `"${n.text}"`);
  let head = "the notes do not name this layer";
  if (quoted.length) head = `the notes say ${quoted.join(" and ")}`;
  else if (e.onComponent.length) head = `the notes do not name this layer; they name its component: "${e.onComponent[0].text}"`;
  const tail = {
    named: "the layout plan names this layer",
    "element only": "the layout plan names the element, but not its ::before or ::after layer",
    "not named": "no layout plan names it",
  };
  return `${head}; ${tail[e.plan] ?? "there is no layout plan"}.`;
}
