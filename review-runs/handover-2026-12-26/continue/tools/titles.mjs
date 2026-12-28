// node titles.mjs <old folder> <new folder>   what changed in scores and problem titles, per build
import { readFileSync, existsSync } from "node:fs";
const S = "/tmp/claude-1000/s/201658195381/scratchpad";
const [oldDir, newDir] = process.argv.slice(2);
for (const n of ["A", "B", "tow-1", "tow-2", "zep-1", "zep-2"]) {
  const f = (d) => `${S}/${d}/${n}/review.json`;
  if (!existsSync(f(oldDir)) || !existsSync(f(newDir))) { console.log(n, "no review"); continue; }
  const a = JSON.parse(readFileSync(f(oldDir), "utf8")), b = JSON.parse(readFileSync(f(newDir), "utf8"));
  const score = (r) => Object.values(r.summary?.groups ?? {}).map((g) => g.percent ?? g).join(" / ") || JSON.stringify(r.summary).slice(0, 160);
  console.log(`\n## ${n}: valid ${b.meta.valid}; problems ${a.findings.length} -> ${b.findings.length}; ${score(a)} -> ${score(b)}`);
  const idsA = a.checks.map((c) => c.id).join(), idsB = b.checks.map((c) => c.id).join();
  if (idsA !== idsB) console.log("   CHECK IDS DIFFER");
  const ta = a.findings.map((p) => `${p.title} [${p.placeCount} places, +${p.alsoFixes}]`), tb = b.findings.map((p) => `${p.title} [${p.placeCount} places, +${p.alsoFixes}]`);
  for (const t of ta) if (!tb.includes(t)) console.log("   - " + t);
  for (const t of tb) if (!ta.includes(t)) console.log("   + " + t);
  const ma = new Map(a.checks.map((c) => [c.id, c]));
  const diff = {};
  for (const c of b.checks) { const o = ma.get(c.id); if (!o) continue; if (o.ok !== c.ok) { const k = `${c.measure} ${o.ok}->${c.ok}`; diff[k] = (diff[k] ?? 0) + 1; } else if (o.follows !== c.follows) { const k = `${c.measure} other cause`; diff[k] = (diff[k] ?? 0) + 1; } }
  console.log("   checks:", JSON.stringify(diff));
}
