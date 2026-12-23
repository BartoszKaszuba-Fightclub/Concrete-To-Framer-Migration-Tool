// Checks the 1440 facts file the section step can read instead of every digest.
// Does not write sections-prompt.md and does not call Framer.
//
//   node section-improvements/check-facts.mjs towmotive
//   node section-improvements/check-facts.mjs zeppelin-cat

import { readFileSync, readdirSync, statSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");
const slug = process.argv[2];
if (!slug) {
  console.error("usage: check-facts.mjs <slug>");
  process.exit(2);
}

const cap = join(repo, "Database/digest/nesting", slug, "1440/default");
const prompt = readFileSync(join(cap, "sections-prompt.md"), "utf8");
const digestBytes = readdirSync(join(cap, "digests"))
  .filter((name) => name.endsWith(".json"))
  .reduce((n, name) => n + statSync(join(cap, "digests", name)).size, 0);

function run(out) {
  const res = spawnSync(process.execPath, [
    join(repo, "scripts/digest/section-facts.mjs"),
    "--slug", slug,
    "--width", "1440",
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
const index = JSON.parse(readFileSync(join(cap, "digests/index.json"), "utf8"));
const ids = new Set(facts.digests.map((d) => d.id));
const indexIds = (index.digests || []).map((d) => d.id);
const missingDigests = indexIds.filter((id) => !ids.has(id));
const extraDigests = [...ids].filter((id) => !indexIds.includes(id));
const same = first.file.equals(second.file);
const ratio = first.log.bytes / digestBytes;
const titleOk = typeof facts.title === "string" && facts.title.length > 0;
const pinnedHasBox = (facts.pinned || []).every((p) => p.box && p.box.h > 0);

const slim = ({ ms, out, ...rest }) => rest;
const result = {
  slug,
  width: 1440,
  same,
  runs: [slim(first.log), slim(second.log)],
  digestBytes,
  factsBytes: first.log.bytes,
  ratio: Math.round(ratio * 10000) / 10000,
  underHalf: ratio < 0.5,
  title: facts.title || null,
  titleOk,
  pinned: (facts.pinned || []).length,
  pinnedHasBox,
  missingDigests,
  extraDigests,
  candidates: facts.candidates.length,
  digests: facts.digests.length,
  promptPresent: prompt.includes("# Section prompt"),
  pass: same && ratio < 0.5 && missingDigests.length === 0 && extraDigests.length === 0 && facts.digests.length > 0 && titleOk && pinnedHasBox,
};

console.log(JSON.stringify(result, null, 1));
process.exit(result.pass ? 0 : 1);
