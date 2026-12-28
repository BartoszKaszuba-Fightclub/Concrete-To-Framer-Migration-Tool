#!/usr/bin/env node
// Scores one speed probe: candidate clock and floor against a frozen baseline.
//
//   node scripts/speed/score.mjs --baseline <dir> --candidate <dir>
//   node scripts/speed/score.mjs --pair <site>=<baseline dir>,<candidate dir> [--pair ...]
//   node scripts/speed/score.mjs --self-test
//
// Each dir holds clock.json (see .cursor/SKILLS/SPEED-REVIEW.md).
// Prints KEEP, REVERT, or INCOMPLETE. Exit 0 = KEEP, 1 = REVERT, 2 = INCOMPLETE or bad input.

import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

const TOL = 4;
const NOISE_MS = 60_000;
const NOISE_RATIO = 0.05;

const args = process.argv.slice(2);
const flag = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : null;
};
const flags = (name) => {
  const out = [];
  for (let i = 0; i < args.length; i++) if (args[i] === name && args[i + 1]) out.push(args[i + 1]);
  return out;
};

function readClock(dir) {
  const path = join(dir, "clock.json");
  let raw;
  try {
    raw = JSON.parse(readFileSync(path, "utf8"));
  } catch (e) {
    return { error: `${path}: ${e.message}` };
  }
  const missing = ["site", "phase", "wallMs", "framerExecs", "publishes", "fixCycles"].filter(
    (k) => raw[k] == null || raw[k] === "",
  );
  if (missing.length) return { error: `${path}: missing ${missing.join(", ")}` };
  if (!Number.isFinite(Number(raw.wallMs))) return { error: `${path}: wallMs is not a number` };
  const sections = Array.isArray(raw.sections) ? raw.sections : [];
  if (raw.phase !== "script") {
    for (const s of sections) {
      if (s.id == null || s.liveH == null || s.framerH == null || s.text == null) {
        return { error: `${path}: section ${s.id ?? "?"} needs id, liveH, framerH, text` };
      }
    }
    if (!sections.length) return { error: `${path}: phase ${raw.phase} needs sections` };
  }
  return { clock: { ...raw, wallMs: Number(raw.wallMs), sections } };
}

function delta(section) {
  return Math.abs(Number(section.framerH) - Number(section.liveH));
}

function quality(baseline, candidate) {
  const notes = [];
  const byId = new Map(candidate.sections.map((s) => [String(s.id), s]));
  for (const base of baseline.sections) {
    const cand = byId.get(String(base.id));
    if (!cand) {
      notes.push(`section ${base.id} missing on candidate`);
      continue;
    }
    const baseD = delta(base);
    const candD = delta(cand);
    const basePass = baseD <= TOL;
    if (basePass && candD > TOL) {
      notes.push(`section ${base.id} height ${cand.framerH} vs live ${cand.liveH} (baseline held)`);
    } else if (!basePass && candD > baseD + TOL) {
      notes.push(`section ${base.id} miss grew from ${baseD.toFixed(2)} to ${candD.toFixed(2)}`);
    }
    if (base.text === "same" && cand.text !== "same") {
      notes.push(`section ${base.id} text ${cand.text}`);
    }
    if (base.fontPx != null && cand.fontPx != null && Number(cand.fontPx) + 0.01 < Number(base.fontPx)) {
      notes.push(`section ${base.id} font ${cand.fontPx}px < baseline ${base.fontPx}px`);
    }
  }
  if (baseline.sections.length && candidate.sections.length < baseline.sections.length) {
    notes.push(`placed ${candidate.sections.length} of ${baseline.sections.length} baseline sections`);
  }
  return notes;
}

function noise(baselineMs) {
  return Math.max(NOISE_MS, baselineMs * NOISE_RATIO);
}

function scorePair(baselineDir, candidateDir) {
  const base = readClock(baselineDir);
  const cand = readClock(candidateDir);
  if (base.error || cand.error) {
    return { verdict: "INCOMPLETE", lines: [base.error, cand.error].filter(Boolean) };
  }
  const b = base.clock;
  const c = cand.clock;
  const lines = [];
  if (b.site !== c.site) lines.push(`site ${c.site} vs baseline ${b.site}`);
  if (b.phase !== c.phase) lines.push(`phase ${c.phase} vs baseline ${b.phase}`);
  if (lines.length) return { verdict: "INCOMPLETE", lines };

  const q = b.phase === "script" ? [] : quality(b, c);
  const need = noise(b.wallMs);
  const saved = b.wallMs - c.wallMs;
  lines.push(
    `${b.site} ${b.phase}: baseline ${b.wallMs} ms, candidate ${c.wallMs} ms, saved ${saved} ms (need ${Math.round(need)} ms)`,
  );
  lines.push(
    `execs ${b.framerExecs} -> ${c.framerExecs}, publishes ${b.publishes} -> ${c.publishes}, fixCycles ${b.fixCycles} -> ${c.fixCycles}`,
  );
  if (q.length) {
    lines.push(`quality: ${q.join("; ")}`);
    return { verdict: "REVERT", lines };
  }
  lines.push("quality: holds");
  if (saved < need) {
    lines.push("speed: not faster beyond noise");
    return { verdict: "REVERT", lines };
  }
  lines.push("speed: faster");
  return { verdict: "KEEP", lines };
}

function printResult(result) {
  for (const line of result.lines) console.log(line);
  console.log(result.verdict);
}

function selfTest() {
  const root = mkdtempSync(join(tmpdir(), "speed-score-"));
  const write = (name, clock) => {
    const dir = join(root, name);
    mkdirSync(dir);
    writeFileSync(join(dir, "clock.json"), JSON.stringify(clock, null, 2));
    return dir;
  };
  const baseClock = {
    site: "towmotive",
    width: 1440,
    phase: "organisms",
    wallMs: 600_000,
    framerExecs: 40,
    publishes: 12,
    fixCycles: 8,
    sections: [
      { id: "01", liveH: 94, framerH: 94, text: "same", fontPx: 16 },
      { id: "02", liveH: 800, framerH: 812, text: "same", fontPx: 56 },
    ],
  };
  const faster = {
    ...baseClock,
    wallMs: 480_000,
    framerExecs: 20,
    publishes: 2,
    fixCycles: 2,
    sections: [
      { id: "01", liveH: 94, framerH: 95, text: "same", fontPx: 16 },
      { id: "02", liveH: 800, framerH: 813, text: "same", fontPx: 56 },
    ],
  };
  const broken = {
    ...faster,
    sections: [
      { id: "01", liveH: 94, framerH: 94, text: "same", fontPx: 16 },
      { id: "02", liveH: 800, framerH: 820, text: "same", fontPx: 56 },
    ],
  };
  const shrunk = {
    ...faster,
    sections: [
      { id: "01", liveH: 94, framerH: 94, text: "same", fontPx: 16 },
      { id: "02", liveH: 800, framerH: 800, text: "same", fontPx: 48 },
    ],
  };
  const noiseWin = { ...faster, wallMs: 590_000 };

  const cases = [
    ["keep", write("base-keep", baseClock), write("cand-keep", faster), "KEEP"],
    ["height", write("base-h", baseClock), write("cand-h", broken), "REVERT"],
    ["font", write("base-f", baseClock), write("cand-f", shrunk), "REVERT"],
    ["noise", write("base-n", baseClock), write("cand-n", noiseWin), "REVERT"],
    ["missing", write("base-m", baseClock), join(root, "nope"), "INCOMPLETE"],
  ];

  let failed = 0;
  for (const [name, baseline, candidate, want] of cases) {
    const got = scorePair(baseline, candidate).verdict;
    const ok = got === want;
    if (!ok) failed++;
    console.log(`${ok ? "ok" : "FAIL"} ${name}: ${got} (want ${want})`);
  }
  rmSync(root, { recursive: true, force: true });
  if (failed) {
    console.error(`${failed} self-test case(s) failed`);
    process.exit(1);
  }
  console.log("self-test passed");
}

if (args.includes("--self-test")) {
  selfTest();
} else if (flags("--pair").length) {
  const results = [];
  for (const pair of flags("--pair")) {
    const m = /^([^=]+)=([^,]+),(.+)$/.exec(pair);
    if (!m) {
      console.error(`bad --pair ${pair}. Use site=baselineDir,candidateDir`);
      process.exit(2);
    }
    const result = scorePair(m[2], m[3]);
    console.log(`# ${m[1]}`);
    printResult(result);
    results.push(result.verdict);
  }
  const verdict = results.includes("INCOMPLETE")
    ? "INCOMPLETE"
    : results.every((v) => v === "KEEP")
      ? "KEEP"
      : "REVERT";
  console.log(`ALL ${verdict}`);
  process.exit(verdict === "KEEP" ? 0 : verdict === "REVERT" ? 1 : 2);
} else {
  const baseline = flag("--baseline");
  const candidate = flag("--candidate");
  if (!baseline || !candidate) {
    console.error("need --baseline <dir> --candidate <dir>, or --pair, or --self-test");
    process.exit(2);
  }
  const result = scorePair(baseline, candidate);
  printResult(result);
  process.exit(result.verdict === "KEEP" ? 0 : result.verdict === "REVERT" ? 1 : 2);
}
