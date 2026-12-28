// Swaps two things of the same kind that are neighbours, and lists what the review says.
import { fileURLToPath } from "node:url";
const ROOT = fileURLToPath(new URL("../../../", import.meta.url)).replace(/\/$/, "");
import { readFileSync } from "node:fs";
const R = ROOT + "/";
const { match } = await import(R + "scripts/review/lib/match.mjs"); const { check } = await import(R + "scripts/review/lib/checks.mjs");
const site = process.argv[2] ?? "towmotive";
const s = JSON.parse(readFileSync(R + `Database/review/${site}/1440/source.json`));
const clone = () => { const b = structuredClone(s); for (const i of b.items) { delete i.section; delete i.components; delete i.slot; delete i.outside; } return b; };
const run = (b) => { const m = match(s, b, null); return [check(s, b, m, null, null), m]; };
const base = new Map(run(clone())[0].map((c) => [c.id, c.ok]));
const vis = s.items.map((i, k) => k).filter((k) => !s.items[k].outside && s.items[k].shown >= 0.02 && !s.items[k].fixed && ["text", "graphic"].includes(s.items[k].kind));
const tally = {}; const none = [];
const key = (i) => i.kind === "text" ? i.text : (i.name ?? "") + i.box[2] + "x" + i.box[3];
for (const k of vis) {
  const a = s.items[k]; let best = null, bd = 1e9;
  for (const j of vis) { if (j <= k) continue; const c = s.items[j]; if (c.kind !== a.kind || c.section !== a.section || key(c) === key(a)) continue; const d = Math.hypot(c.box[0] - a.box[0], c.box[1] - a.box[1]); if (d < bd && d > 4) { bd = d; best = j; } }
  if (best === null) continue;
  const c = s.items[best], b = clone();
  b.items[k].box = [c.box[0], c.box[1], a.box[2], a.box[3]]; b.items[best].box = [a.box[0], a.box[1], c.box[2], c.box[3]];
  const [ch, m] = run(b); const bad = ch.filter((x) => x.ok === false && base.get(x.id) !== false), roots = bad.filter((x) => !x.follows);
  const kinds = [...new Set(roots.map((x) => x.measure))].sort().join(" ");
  const t = (tally[a.kind] ||= { n: 0, nothing: 0, order: 0, roots: 0, kinds: {} }); t.n++; t.roots += roots.length; t.kinds[kinds] = (t.kinds[kinds] ?? 0) + 1;
  if (bad.some((x) => ["order", "words", "graphic-right", "link", "text-there", "graphic-there"].includes(x.measure))) t.order++;
  if (!bad.length) { t.nothing++; none.push(`${k}<>${best} ${a.kind} "${key(a).slice(0, 22)}" "${key(c).slice(0, 22)}" sec${a.section} ${a.components.at(-1) ?? "-"} ${c.components.at(-1) ?? "-"} pair ${m.pairs.find((p) => p.s === k)?.b}`); }
}
for (const [k, t] of Object.entries(tally)) { console.log(`\n${k}: ${t.n} swaps, nothing said ${t.nothing}, order or content reported ${t.order}, roots per case ${(t.roots / t.n).toFixed(1)}`); for (const [a, n] of Object.entries(t.kinds).sort((x, y) => y[1] - x[1]).slice(0, 12)) console.log("   ", n, a || "(nothing)"); }
console.log("\nnothing said for:\n" + none.slice(0, 40).join("\n"));
