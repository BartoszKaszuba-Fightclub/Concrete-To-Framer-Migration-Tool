// Moves one visible item 30 px up in the copy-against-itself data and lists what the review says.
import { fileURLToPath } from "node:url";
const ROOT = fileURLToPath(new URL("../../../", import.meta.url)).replace(/\/$/, "");
import { readFileSync } from "node:fs";
const R = ROOT + "/";
const { match } = await import(R + "scripts/review/lib/match.mjs"); const { check } = await import(R + "scripts/review/lib/checks.mjs");
const site = process.argv[2] ?? "towmotive", dy = Number(process.argv[3] ?? -30), only = process.argv[4];
const s = JSON.parse(readFileSync(R + `Database/review/${site}/1440/source.json`));
const clone = () => { const b = structuredClone(s); for (const i of b.items) { delete i.section; delete i.components; delete i.slot; delete i.outside; } return b; };
const run = (b) => check(s, b, match(s, b, null), null, null);
const base = new Map(run(clone()).map((c) => [c.id, c.ok]));
const tally = {}; const none = [];
s.items.forEach((it, k) => {
  if (it.outside || it.shown < 0.02 || it.fixed || (only && it.kind !== only)) return;
  const b = clone(); b.items[k].box = [it.box[0], it.box[1] + dy, it.box[2], it.box[3]]; b.items[k].shown = it.shown;
  const bad = run(b).filter((c) => c.ok === false && base.get(c.id) !== false), roots = bad.filter((c) => !c.follows);
  const kinds = [...new Set(roots.map((c) => c.measure + (c.part ? ":" + c.part : "")))].sort().join(" ");
  const t = (tally[it.kind] ||= { n: 0, nothing: 0, own: 0, roots: 0, kinds: {} }); t.n++; if (!bad.length) { t.nothing++; none.push(k + ":" + it.kind + ":" + (it.text ?? it.name ?? it.box.map(Math.round)).toString().slice(0, 26) + " sec" + it.section + " cmp" + it.components.length); }
  if (roots.some((c) => c.s === k)) t.own++; t.roots += roots.length; t.kinds[kinds] = (t.kinds[kinds] ?? 0) + 1;
});
for (const [k, t] of Object.entries(tally)) { console.log(`\n${k}: ${t.n} moved, nothing said ${t.nothing}, own root ${t.own}, roots per case ${(t.roots / t.n).toFixed(1)}`); for (const [a, n] of Object.entries(t.kinds).sort((x, y) => y[1] - x[1]).slice(0, 9)) console.log("   ", n, a || "(only checks that follow, or nothing)"); }
console.log("\nnothing said for:", none.slice(0, 40).join(" | "));
