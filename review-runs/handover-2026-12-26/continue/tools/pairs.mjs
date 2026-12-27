// node pairs.mjs <root> <kept> <name> <from> <to>   source items with their partners
import { readFileSync } from "node:fs"; import { resolve } from "node:path";
const [root, kept, n, from, to] = process.argv.slice(2); const J = (p) => JSON.parse(readFileSync(p));
const { match } = await import(resolve(root, "scripts/review/lib/match.mjs"));
const r = J(`${kept}/${n}/review.json`), b = J(`${kept}/${n}/build.json`), s = J(resolve(root, `Database/review/${r.meta.site}/1440/source.json`));
const m = match(s, b, r.meta.scope); const pairs = new Map((m.pairs ?? []).map((p) => Array.isArray(p) ? p : [p.s, p.b])); const back = new Map([...pairs].map(([x, y]) => [y, x]));
const f = (x) => `${x.kind} ${x.box.map((v) => Math.round(v))} fill ${x.fill ? x.fill.map((v) => Math.round(v * 100) / 100) : null} op ${x.opacity} ${(x.text ?? x.name ?? "").slice(0, 20)} ${JSON.stringify(x.components ?? "")}`;
for (let i = +from; i <= +to; i++) console.log(i, f(s.items[i]), "=>", pairs.has(i) ? pairs.get(i) + " " + f(b.items[pairs.get(i)]) : "none");
const near = b.items.filter((x) => { const y = s.items[+from].box[1] + (m.frames?.[s.items[+from].section]?.offset?.[1] ?? 0); return Math.abs(x.box[1] - y) < 60 && x.box[2] < 60; }); for (const x of near) console.log("  build", x.i, f(x), "<=", back.get(x.i) ?? "none"); console.log(Object.keys(m));
