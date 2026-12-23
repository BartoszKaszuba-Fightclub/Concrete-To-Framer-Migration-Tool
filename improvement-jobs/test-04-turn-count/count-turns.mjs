// Count agent turns and Framer execs for one full page from the saved logs.
// A line the files do not contain stays null. Nothing here starts a build.
//
//   node improvement-jobs/test-04-turn-count/count-turns.mjs

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

function stamp(line) {
  const m = line.match(/(\d{4}-\d{2}-\d{2}) (\d{2}):(\d{2})/);
  if (!m) return null;
  return Date.parse(`${m[1]}T${m[2]}:${m[3]}:00+01:00`);
}

function runFile(rel) {
  const text = readFileSync(join(repo, rel), "utf8");
  const prompt = (text.match(/^Prompt: (.+)$/m) || [])[1] || null;
  const finished = (text.match(/^Finished: (.+)$/m) || [])[1] || null;
  const start = prompt ? stamp(prompt) : null;
  const end = finished ? stamp(finished) : null;
  const minutes = start != null && end != null ? Math.round((end - start) / 60000) : null;
  const briefs = [...text.matchAll(/^- Database\/digest\/nesting\/.+\/build\/\d+-.+\.md$/gm)].length;
  return {
    file: rel,
    wallMinutes: minutes,
    sections: briefs,
    agentTurns: null,
    framerExecs: null,
    missing: ["agentTurns: the run file has no turn count", "framerExecs: the run file does not list exec calls"],
  };
}

function stateFile(rel) {
  const state = JSON.parse(readFileSync(join(repo, rel), "utf8"));
  const rows = Object.values(state.rows || {});
  const cycles = rows.reduce((n, row) => n + (Number(row.cycles) || 0), 0);
  const ends = rows.map((row) => row.endedAt || row.verifiedAt).filter(Boolean).map((v) => Date.parse(v));
  const start = state.createdAt ? Date.parse(state.createdAt) : null;
  const end = ends.length ? Math.max(...ends) : null;
  const minutes = start != null && end != null ? Math.round((end - start) / 60000) : null;
  return {
    file: rel,
    rows: rows.length,
    cycles,
    wallMinutes: minutes,
    agentTurns: null,
    framerExecs: null,
    missing: ["agentTurns: state.json has no turn count", "framerExecs: cycles are fix rounds, not exec calls"],
  };
}

const home1200 = runFile("Database/digest/nesting/home/1200/default/build/run.md");
const zep1200 = runFile("docs/component-tests/2026-11-25-three-breakpoints/evidence/full-run-zeppelin/build/run.md");
const homeBp = stateFile("Database/breakpoints/home/state.json");
const zepBp = stateFile("docs/component-tests/2026-11-25-three-breakpoints/evidence/full-run-zeppelin/state.json");

const phases = [
  { site: "home", phase: "1200 build", minutes: home1200.wallMinutes },
  { site: "home", phase: "breakpoints", minutes: homeBp.wallMinutes },
  { site: "zeppelin-cat", phase: "1200 build", minutes: zep1200.wallMinutes },
  { site: "zeppelin-cat", phase: "breakpoints", minutes: zepBp.wallMinutes },
];
const largest = phases.filter((p) => p.minutes != null).sort((a, b) => b.minutes - a.minutes)[0];

const out = {
  method: "prompt-to-finished minutes in run.md, and createdAt-to-last-endedAt plus cycles in state.json. agentTurns and framerExecs stay null where the file has no such count.",
  home: { build1200: home1200, breakpoints: homeBp },
  zeppelinCat: { build1200: zep1200, breakpoints: zepBp },
  largest,
};
process.stdout.write(JSON.stringify(out, null, 1) + "\n");
