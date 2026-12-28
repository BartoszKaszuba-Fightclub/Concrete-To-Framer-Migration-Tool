// node covered.mjs <review folder>   the boxes that failed -there with unseen, with what lies over them
import { readFileSync } from "node:fs";
const d = process.argv[2], r = JSON.parse(readFileSync(d + "/review.json")), b = JSON.parse(readFileSync(d + "/build.json"));
for (const c of r.checks.filter((c) => c.unseen && /cut off/.test(c.unseen.why))) { const it = b.items[c.unseen.b]; console.log(c.id, c.section, JSON.stringify(c.unseen), it.kind, "fill", JSON.stringify(it.fill), "op", it.opacity, "layer", b.layers[it.layer]?.name, "box", JSON.stringify(it.box)); }
