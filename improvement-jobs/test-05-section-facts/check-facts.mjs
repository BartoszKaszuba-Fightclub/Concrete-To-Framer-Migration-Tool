// The section step used to open every digest. This checks the facts file
// that replaces that read. It does not write sections-prompt.md and it does
// not call Framer.
//
//   node improvement-jobs/test-05-section-facts/check-facts.mjs home
//   node improvement-jobs/test-05-section-facts/check-facts.mjs zeppelin-cat

import { readFileSync, readdirSync, statSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const slug = process.argv[2];
if (!slug) {
  console.error("usage: check-facts.mjs <slug>");
  process.exit(2);
}

const cap = join(repo, "Database/digest/nesting", slug, "1200/default");
const prompt = readFileSync(join(cap, "sections-prompt.md"), "utf8");
const digestBytes = readdirSync(join(cap, "digests"))
  .filter((name) => name.endsWith(".json"))
  .reduce((n, name) => n + statSync(join(cap, "digests", name)).size, 0);

function run(out) {
  const res = spawnSync(process.execPath, [
    join(repo, "scripts/digest/section-facts.mjs"),
    "--slug", slug,
    "--width", "1200",
    "--out", out,
  ], { encoding: "utf8" });
  if (res.status !== 0) {
    console.error(res.stderr || res.stdout);
    process.exit(res.status || 1);
  }
  return { log: JSON.parse(res.stdout), file: readFileSync(out) };
}

const dir = mkdtempSync(join(tmpdir(), "section-facts-"));
const first = run(join(dir, "a.json"));
const second = run(join(dir, "b.json"));
rmSync(dir, { recursive: true, force: true });

const facts = JSON.parse(first.file.toString("utf8"));
const blob = first.file.toString("utf8");
const names = [...prompt.matchAll(/^### (.+)$/gm)].map((m) => m[1]);
const mentioned = [...prompt.matchAll(/\b(?:cmp|clip)-\d+\b/g)].map((m) => m[0]);
const ids = new Set(facts.digests.map((d) => d.id));
const missingNames = names.filter((name) => !blob.includes(name));
const missingDigests = [...new Set(mentioned)].filter((id) => !ids.has(id));
const same = first.file.equals(second.file);
const ratio = first.log.bytes / digestBytes;

// Bands come from the prompt on disk. This check does not choose splits.
// 1.5px: facts round to 0.1 and the prompt uses whole pixels. A bigger gap is a bad edge, not a reason to widen this.
const TOL = 1.5;
const organisms = [];
for (const block of prompt.split(/^### /m).slice(1)) {
  const title = block.split("\n")[0].trim();
  const role = (block.match(/^Role: (.+)$/m) || [])[1] || "";
  const bounds = block.match(/^Bounds: x ([\d.]+) to ([\d.]+), y ([\d.]+) to ([\d.]+)/m);
  const listed = (block.match(/^Digests: (.+)$/m) || [])[1] || "";
  if (!bounds) continue;
  organisms.push({
    title,
    role,
    x0: +bounds[1],
    x1: +bounds[2],
    y0: +bounds[3],
    y1: +bounds[4],
    digests: listed.split(",").map((s) => s.trim()).filter(Boolean),
  });
}
const unlistedLine = (prompt.split(/^## Unlisted\s*$/m)[1] || "").trim().split("\n")[0] || "";
const unlisted = unlistedLine.toLowerCase() === "none" ? [] : [...unlistedLine.matchAll(/\b(?:cmp|clip)-\d+\b/g)].map((m) => m[0]);
const yInside = (box, band) => box.y >= band.y0 - TOL && box.y + box.h <= band.y1 + TOL;
const boxInside = (box, band) => yInside(box, band) && box.x >= band.x0 - TOL && box.x + box.w <= band.x1 + TOL;
const overlays = organisms.filter((band) => band.role === "overlay");
const flow = organisms.filter((band) => band.role !== "overlay");
function placeOf(digest) {
  if (!digest.box) return "UNLISTED";
  const overlay = overlays.find((band) => boxInside(digest.box, band));
  if (overlay) return overlay.title;
  const hits = flow.filter((band) => yInside(digest.box, band));
  return hits.length === 1 ? hits[0].title : "UNLISTED";
}
const want = new Map();
for (const band of organisms) for (const id of band.digests) want.set(id, band.title);
for (const id of unlisted) want.set(id, "UNLISTED");
const mismatches = [];
for (const digest of facts.digests) {
  const got = placeOf(digest);
  const expected = want.get(digest.id);
  if (got !== expected) mismatches.push({ id: digest.id, got, want: expected || "ABSENT" });
}
for (const [id, expected] of want) {
  if (!ids.has(id)) mismatches.push({ id, got: "MISSING", want: expected });
}

const slim = ({ ms, out, ...rest }) => rest;
const result = {
  slug,
  same,
  runs: [slim(first.log), slim(second.log)],
  digestBytes,
  factsBytes: first.log.bytes,
  ratio: Math.round(ratio * 10000) / 10000,
  underHalf: ratio < 0.5,
  organisms: names.length,
  missingNames,
  missingDigests,
  mismatches,
  candidates: facts.candidates.length,
  digests: facts.digests.length,
  pass: same && ratio < 0.5 && missingNames.length === 0 && missingDigests.length === 0 && mismatches.length === 0 && facts.digests.length > 0,
};

console.log(JSON.stringify(result, null, 1));
process.exit(result.pass ? 0 : 1);
