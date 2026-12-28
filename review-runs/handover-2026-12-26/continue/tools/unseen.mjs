// The graphics whose picture test says "draws nothing", in the six reviews, with all their checks.
import { readFileSync } from "node:fs";
const S = "/tmp/claude-1000/s/201658195381/scratchpad";
const dir = process.argv[2] ?? "before";
for (const n of ["A", "B", "tow-1", "tow-2", "zep-1", "zep-2"]) {
  const r = JSON.parse(readFileSync(`${S}/${dir}/${n}/review.json`, "utf8"));
  const hit = r.checks.filter((c) => /draws nothing/.test(`${c.note} ${c.actual} ${c.unseen?.why ?? ""}`));
  const ss = [...new Set(hit.map((c) => c.s))];
  console.log(`${n}: ${ss.length} graphics`);
  for (const s of ss) {
    const cs = r.checks.filter((c) => c.s === s);
    console.log(`  s${s} b${cs[0].b} ${cs[0].component}`);
    console.log("     " + cs.map((c) => `${c.id.split("|").slice(1).filter(Boolean).join("|")}=${c.ok === null ? "null" : c.ok ? "ok" : "FAIL"}(${String(c.actual).slice(0, 22)})${c.follows ? "→" + c.follows : ""}`).join("  "));
    const w = r.checks.filter((c) => c.with === s);
    if (w.length) console.log("     neighbours: " + w.map((c) => `${c.id}=${c.ok}`).join("  "));
  }
}
