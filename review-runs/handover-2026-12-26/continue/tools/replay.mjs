// node replay.mjs <root> <kept reviews> <out> [names]   Runs matching, checks and report again on the saved data of the
// six builds, without a browser (about 3 s). <root> holds scripts/review. <kept reviews>: made with review.mjs --keep.
// Prints the scores and which problems are new (+) or gone (-) against <kept reviews>.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { resolve } from "node:path";
const [root, kept, out, only] = process.argv.slice(2);
const { reviewPage } = await import(resolve(root, "scripts/review/review.mjs"));
const { toMarkdown } = await import(resolve(root, "scripts/review/lib/report.mjs"));
const { measureOf } = await import(resolve(root, "scripts/review/lib/measures.mjs"));
const J = (p) => JSON.parse(readFileSync(p));
const groups = (r) => { const g = {}; for (const c of r.checks) { const k = measureOf(c.measure)?.group; if (!k) continue; const x = (g[k] ??= [0, 0]); x[1]++; if (c.ok === true) x[0]++; } return Object.entries(g).map(([k, [a, b]]) => `${k} ${a}/${b}`).join("  "); };
for (const n of (only ?? "A,B,tow-1,tow-2,zep-1,zep-2").split(",")) {
  const old = J(`${kept}/${n}/review.json`), build = J(`${kept}/${n}/build.json`), source = J(resolve(root, `Database/review/${old.meta.site}/1440/source.json`));
  const review = reviewPage({ source, build, scope: old.meta.scope, closeUps: J(`${kept}/${n}/pixels.json`), meta: old.meta });
  const was = new Map(old.findings.map((p) => [p.title + " @" + p.places[0]?.section, p.alsoFixes])), now = new Map(review.findings.map((p) => [p.title + " @" + p.places[0]?.section, p.alsoFixes]));
  console.log(`\n## ${n}: ${old.findings.length} -> ${review.findings.length} problems   ${groups(review)}`);
  for (const [k, v] of was) if (!now.has(k)) console.log(`  - ${k} (${v})`);
  for (const [k, v] of now) if (!was.has(k)) console.log(`  + ${k} (${v})`); else if (was.get(k) !== v) console.log(`    ${k}: ${was.get(k)} -> ${v} other checks`);
  mkdirSync(`${out}/${n}`, { recursive: true });
  for (const [i, p] of review.findings.entries()) { const same = old.findings.find((q) => q.title === p.title); if (same?.picture) p.picture = same.picture; }
  const md = toMarkdown(review);
  writeFileSync(`${out}/${n}/REVIEW.md`, md.review); writeFileSync(`${out}/${n}/DETAILS.md`, md.details); writeFileSync(`${out}/${n}/review.json`, JSON.stringify(review, null, 1));
}
