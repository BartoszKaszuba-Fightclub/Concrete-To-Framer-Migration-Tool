// node peek.mjs <review folder> <x> <y> <w> <h>   build items that touch this area, and a cut-out of both pages
import { readFileSync } from "node:fs";
const [dir, x, y, w, h] = [process.argv[2], ...process.argv.slice(3).map(Number)];
const b = JSON.parse(readFileSync(dir + "/build.json", "utf8")); const build = b.build ?? b;
build.items.forEach((it, i) => { const q = it.box; if (q[0] < x + w && q[0] + q[2] > x && q[1] < y + h && q[1] + q[3] > y) console.log(i, it.kind, it.sub ?? "", JSON.stringify(String(it.text ?? it.name ?? "").slice(0, 30)), q.map(Math.round).join(","), "shown", it.shown, "op", it.opacity, "fill", JSON.stringify(it.fill ?? null), it.gradient ? "grad " + it.gradient.slice(0, 90) : "", "fixed", it.fixed, "layer", it.layer, build.layers[it.layer]?.name ?? "", build.layers[it.layer]?.variant ?? ""); });
