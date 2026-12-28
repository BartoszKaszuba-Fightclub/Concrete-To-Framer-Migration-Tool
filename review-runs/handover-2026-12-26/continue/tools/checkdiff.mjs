// node checkdiff.mjs <old folder> <new folder>   every check whose ok, follows or because differs, per build
import { readFileSync, existsSync } from "node:fs";
const [A, B] = process.argv.slice(2);
for (const n of ["A", "B", "tow-1", "tow-2", "zep-1", "zep-2"]) {
  if (!existsSync(`${A}/${n}/review.json`) || !existsSync(`${B}/${n}/review.json`)) { console.log(n, "missing"); continue; }
  const a = JSON.parse(readFileSync(`${A}/${n}/review.json`)), b = JSON.parse(readFileSync(`${B}/${n}/review.json`));
  const list = (r) => new Map((r.checks ?? []).map((c) => [c.id, c])), x = list(a), y = list(b);
  const out = [];
  for (const [id, c] of y) { const o = x.get(id); if (!o) { out.push(`new    ${id} ok ${c.ok} follows ${c.follows}`); continue; } if (o.ok !== c.ok || o.follows !== c.follows || (o.because ?? null) !== (c.because ?? null)) out.push(`change ${id}: ok ${o.ok} -> ${c.ok}, follows ${o.follows} -> ${c.follows}, because ${o.because ?? null} -> ${c.because ?? null}`); }
  for (const id of x.keys()) if (!y.has(id)) out.push(`gone   ${id}`);
  console.log(`${n}: ${y.size} checks, ${out.length} different; ruler ${a.ruler} -> ${b.ruler}`); for (const l of out.slice(0, 12)) console.log("   " + l);
}
