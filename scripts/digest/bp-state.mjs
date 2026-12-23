#!/usr/bin/env node
// Breakpoint run state: one file per run, <out>/state.json, next to summary.md and findings.md.
// Workers run at the same time, so every write takes a lock (a folder <out>/.state.lock).
//
//   node scripts/digest/bp-state.mjs --out <out> --show
//   node scripts/digest/bp-state.mjs --out <out> --row 03-810 --status building --model haiku
//   node scripts/digest/bp-state.mjs --out <out> --row 03-810 --status built --cycles 2 --fix '{"n-000121":{"width":"1fr"}}'
//   node scripts/digest/bp-state.mjs --out <out> --row 03-810 --status needs-worker --note "n-000070 must move into n-000069"
//   node scripts/digest/bp-state.mjs --out <out> --row 03-810 --verified pass
//   node scripts/digest/bp-state.mjs --out <out> --pattern "Button label in a parent that hugs its content: width auto on the label"
//   node scripts/digest/bp-state.mjs --out <out> --close
//
// Row status: pending, building, built, needs-worker. --close marks the run complete. It refuses
// (exit 1) while a row is pending or building, a built row has no passing check or verification,
// or the page step (bp-check.mjs --page) has not run.

import { readFileSync, writeFileSync, existsSync, mkdirSync, rmdirSync, appendFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const FINAL = ["built", "needs-worker", "same"];

function lock(out, fn) {
  const dir = join(out, ".state.lock");
  const until = Date.now() + 15000;
  for (;;) {
    try { mkdirSync(dir); break; } catch {
      // A lock older than 30 s belongs to a process that died.
      try { if (Date.now() - statSync(dir).mtimeMs > 30000) { rmdirSync(dir); continue; } } catch {}
      if (Date.now() > until) throw new Error(`state lock busy: ${dir}`);
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 50);
    }
  }
  try { return fn(); } finally { try { rmdirSync(dir); } catch {} }
}

const file = (out) => join(out, "state.json");
const read = (out) => (existsSync(file(out)) ? JSON.parse(readFileSync(file(out), "utf8")) : null);
const write = (out, s) => { s.updatedAt = new Date().toISOString(); writeFileSync(file(out), JSON.stringify(s, null, 1)); };

// Called by breakpoints.mjs. Keeps the progress of rows that already exist, so a second driver run resumes.
export function initState(out, { slug, widths, rows }) {
  return lock(out, () => {
    const s = read(out) || { slug, widths, status: "open", createdAt: new Date().toISOString(), rows: {} };
    s.status = "open"; delete s.closedAt; delete s.page;
    s.widths = widths;
    const keep = new Set(rows.map((r) => `${r.section}-${r.width}`));
    for (const k of Object.keys(s.rows)) if (!keep.has(k)) delete s.rows[k];
    for (const r of rows) {
      const key = `${r.section}-${r.width}`, prev = s.rows[key];
      s.rows[key] = { ...{ status: r.script === "same" ? "same" : "pending", cycles: 0 }, ...(prev || {}), section: r.section, width: r.width, name: r.name, script: r.script, liveHeight: r.liveHeight };
      if (r.script === "same") { s.rows[key].status = "same"; delete s.rows[key].check; delete s.rows[key].verified; delete s.rows[key].verifiedAt; }
      else if (prev && prev.status === "same") { s.rows[key].status = "pending"; delete s.rows[key].check; delete s.rows[key].verified; s.rows[key].note = "1920 now differs from 1440: build the Wide replica"; }
      delete s.rows[key].programChanged;
      // A new target (for example the slot space breakpoints.mjs now gives a section) makes the old check
      // and verification worthless: the row is open again and must be re-run.
      // So does a row whose run program changed (breakpoints.mjs sets programChanged), including a
      // needs-worker row the scripts can now cover.
      const moved = prev && prev.liveHeight != null && r.liveHeight != null && Math.abs(prev.liveHeight - r.liveHeight) > 0.5;
      const reshot = prev && r.codeChanged && prev.status === "needs-worker";
      if (r.script !== "same" && prev && (moved || r.programChanged || reshot)) {
        const row = s.rows[key];
        delete row.check; delete row.verified; delete row.verifiedAt; delete row.endedAt; delete row.programChanged;
        row.note = moved ? `live height changed from ${prev.liveHeight} to ${r.liveHeight}: re-run this row`
          : r.programChanged ? `run program changed (script status ${prev.script || "?"} -> ${r.script}): re-run this row`
          : `run program code changed (the scripts were updated): re-run this needs-worker row`;
        row.status = "pending";
      }
    }
    write(out, s);
    return s;
  });
}

export function updateRow(out, key, patch) {
  return lock(out, () => {
    const s = read(out);
    if (!s) throw new Error(`no ${file(out)}. Run breakpoints.mjs first.`);
    if (!s.rows[key]) throw new Error(`no row ${key} in ${file(out)}. Rows: ${Object.keys(s.rows).join(", ")}`);
    const r = s.rows[key], now = new Date().toISOString();
    if (patch.status === "building" && !r.startedAt) r.startedAt = now;
    if (FINAL.includes(patch.status)) r.endedAt = now;
    Object.assign(r, patch);
    write(out, s);
    return r;
  });
}

// Called by bp-check.mjs --page: the verdict of the page breakpoints.
export function setPage(out, page) {
  return lock(out, () => {
    const s = read(out);
    if (!s) throw new Error(`no ${file(out)}. Run breakpoints.mjs first.`);
    s.page = page;
    write(out, s);
    return s.page;
  });
}

function close(out) {
  return lock(out, () => {
    const s = read(out);
    if (!s) throw new Error(`no ${file(out)}`);
    const open = [];
    for (const [k, r] of Object.entries(s.rows)) {
      if (!FINAL.includes(r.status)) open.push(`${k}: status ${r.status}`);
      else if (r.status === "built" && !(r.check && r.check.pass)) open.push(`${k}: built without a passing bp-check`);
      else if (r.status === "built" && r.check.live != null && r.liveHeight != null && Math.abs(r.check.live - r.liveHeight) > 0.5) open.push(`${k}: checked against live height ${r.check.live}, the target is now ${r.liveHeight}. Re-run the row`);
      else if (r.status === "built" && r.verified !== "pass") open.push(`${k}: built but not verified (verified: ${r.verified || "none"})`);
    }
    // The page step runs after every row is final. Its verdict goes to findings.md; a failed page check does not block close.
    if (!open.length && !s.page) open.push("page: no page check. Run bp-page.mjs, page-run.js, page-measure.js (its own exec) and bp-check.mjs --page");
    if (open.length) return { ok: false, open };
    s.status = "complete"; s.closedAt = new Date().toISOString();
    write(out, s);
    return { ok: true, state: s };
  });
}

function show(s) {
  const rows = Object.entries(s.rows);
  const n = (st) => rows.filter(([, r]) => r.status === st).length;
    console.log(`Run ${s.slug}: ${s.status}. built ${n("built")}, same ${n("same")}, needs-worker ${n("needs-worker")}, building ${n("building")}, pending ${n("pending")}`);
  console.log("row      status        cycles model   check                 verified");
  for (const [k, r] of rows) {
    const c = r.check ? `${r.check.pass ? "PASS" : "FAIL"} ${r.check.framer}/${r.check.live}` : "-";
    console.log(`${k.padEnd(8)} ${String(r.status).padEnd(13)} ${String(r.cycles ?? 0).padEnd(6)} ${String(r.model || "-").padEnd(7)} ${c.padEnd(21)} ${r.verified || "-"}`);
  }
  console.log(`page     ${s.page ? `${s.page.pass ? "PASS" : "FAIL"}, kept on Desktop: ${s.page.kept.length}` : "not checked"}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = process.argv.slice(2);
  const arg = (k) => { const i = a.indexOf(`--${k}`); return i >= 0 ? a[i + 1] : null; };
  const has = (k) => a.includes(`--${k}`);
  const out = arg("out");
  if (!out) { console.error("need --out"); process.exit(2); }
  try {
    if (has("close")) {
      const r = close(out);
      if (!r.ok) { console.error(`Not closed. Open rows:\n- ${r.open.join("\n- ")}`); process.exit(1); }
      show(r.state); console.log(`\nstate.json marked complete: ${file(out)}`);
    } else if (arg("pattern")) {
      lock(out, () => appendFileSync(join(out, "fix-patterns.md"), `- ${arg("pattern").replace(/\s+/g, " ").trim()}${arg("row") ? ` (${arg("row")})` : ""}\n`));
      console.log(`added to ${join(out, "fix-patterns.md")}`);
    } else if (arg("row")) {
      const p = {};
      if (arg("status")) p.status = arg("status");
      if (arg("cycles")) p.cycles = Number(arg("cycles"));
      if (arg("model")) p.model = arg("model");
      if (arg("note")) p.note = arg("note");
      if (arg("replica")) p.replica = arg("replica");
      if (arg("verified")) { p.verified = arg("verified"); p.verifiedAt = new Date().toISOString(); }
      if (arg("fix")) p.fix = JSON.parse(arg("fix"));
      if (p.status && ![...FINAL, "pending", "building"].includes(p.status)) throw new Error(`unknown status ${p.status}`);
      console.log(JSON.stringify(updateRow(out, arg("row"), p)));
    } else {
      const s = read(out); if (!s) throw new Error(`no ${file(out)}`); show(s);
    }
  } catch (e) { console.error(e.message); process.exit(2); }
}
