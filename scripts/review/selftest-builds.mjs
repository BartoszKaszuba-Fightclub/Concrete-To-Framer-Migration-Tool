// Invented builds for the self-tests of the review scripts. A review folder made here has the checks of the frozen
// copy, all of them right, unless a change says otherwise. Never used by a command that judges.
//
//   import { inventedPlaces, inventBuild, inventRegister } from "./selftest-builds.mjs";
//   const folder = inventBuild(places, { folder: "record/towmotive-1", site: "towmotive", scope: ["04"] });

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { PLACES, allChecksOf, loadSource, shown } from "./lib/problem.mjs";
import { rulerOf } from "./review.mjs";

let made = 0; // counts the builds, so that each one has its own address and publishing time

// The places of a self-test: its own repository root, problems folder and register, all in the folder `dir`.
// The frozen copies and the capture are the real ones, which the self-test only reads.
export function inventedPlaces(dir) {
  return {
    repo: dir,
    problems: join(dir, "review-runs", "problems"),
    register: join(dir, "review-runs", "REGISTER.md"),
    frozen: PLACES.frozen,
    capture: PLACES.capture,
  };
}

// True when a check is in the scope: no scope is the whole page, else its section, component or family is listed.
function inScope(check, scope) {
  if (scope === null) return true;
  return [check.section, check.component, check.family].some((id) => id != null && scope.includes(String(id)));
}

// Writes one review folder (review/review.json) with the checks of the frozen copy. Each check is right, except
// where `change(check)` gives fields that replace its own. `meta` replaces fields of the meta. Returns the review folder.
export function inventBuild(places, { folder, site, scope = null, change = () => null, extra = [], minutes = null, meta = {} }) {
  const src = loadSource(site, 1440, places);
  made += 1;
  const checks = allChecksOf(src)
    .filter((c) => inScope(c, scope))
    .map((c) => ({ ...c, ok: true, actual: c.expected, note: null, follows: null, ...change(c) }));
  const publishedAt = meta.publishedAt ?? new Date(Date.UTC(2026, 11, 27, 9) + made * 60000).toISOString();
  const data = {
    meta: {
      site, width: src.meta.width, scope, url: `https://example.test/invented-${made}`, copyId: src.meta.copyId,
      frozenAt: src.meta.frozenAt ?? null, ruler: rulerOf(), publishedAt, reviewedAt: publishedAt, valid: true,
      reason: null, minutes, note: null, notices: [], ...meta,
    },
    totals: {}, checks, findings: [], extra, couldNotCheck: [], summary: null,
  };
  const dir = resolve(places.repo, folder, "review");
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "review.json"), JSON.stringify(data));
  return dir;
}

// Writes the register with a record block: its --old folders, and --start (the same as --old when not given).
export function inventRegister(places, { old, start = old }) {
  const line = (flag, folders) => `--${flag} ${folders.map((f) => shown(f, places)).join(",")}`;
  const text = [
    "# Register", "", "<!-- record:start -->", "_Written by the self-test._", "", "```",
    line("old", old), line("start", start), "```", "<!-- record:end -->", "",
  ].join("\n");
  mkdirSync(dirname(places.register), { recursive: true });
  writeFileSync(places.register, text);
  return places.register;
}
