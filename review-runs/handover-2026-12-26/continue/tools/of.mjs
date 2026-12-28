// node of.mjs <review folder> <build item numbers>   the checks about the partners of these build items
import { readFileSync } from "node:fs";
const dir = process.argv[2], want = new Set(process.argv[3].split(",").map(Number));
const r = JSON.parse(readFileSync(dir + "/review.json", "utf8"));
for (const b of want) { const cs = r.checks.filter((c) => c.b === b); console.log(`\nbuild ${b} <-> source ${[...new Set(cs.map((c) => c.s))]}: ${cs.length} checks`); for (const c of cs) if (c.ok !== true || c.measure.endsWith("-there") || c.measure === "close-up") console.log("  ", c.id, c.ok, JSON.stringify(c.expected)?.slice(0, 40), "->", JSON.stringify(c.actual)?.slice(0, 60), c.note ?? "", c.why ?? "", "follows", c.follows); }
