//   node onecard.mjs <build.json of a review of page A>
// A preview that holds only one card: which checks fail that do not fail on the whole page?
import { fileURLToPath } from "node:url";
const ROOT = fileURLToPath(new URL("../../../", import.meta.url)).replace(/\/$/, "");
import { readFileSync } from "node:fs";
const R = ROOT + "/scripts/review/";
const { match } = await import(R + "lib/match.mjs"); const { check } = await import(R + "lib/checks.mjs");
const src = JSON.parse(readFileSync(ROOT + "/Database/review/towmotive/1440/source.json"));
const whole = JSON.parse(readFileSync(process.argv[2]));
const build = whole.items ? whole : whole.build;
const m0 = match(src, build, null), c0 = new Map(check(src, build, m0, null, {}).map((c) => [c.id, c]));
const comps = src.frames.filter((f) => f.type === "component" && ["04", "06", "07", "09"].includes(f.section) && f.what === "card");
const tally = {}; let n = 0, all = 0, bad = 0, badWhole = 0; const ex = {};
for (const f of comps) {
  const mine = new Set(src.items.map((it, i) => [it, i]).filter(([it]) => (it.components || []).includes(f.id)).map(([, i]) => i));
  const keep = new Set(m0.pairs.filter((p) => mine.has(p.s)).flatMap((p) => p.bs || [p.b])); if (!keep.size) continue; n++;
  const old = [...keep].sort((a, b) => a - b), map = new Map(old.map((o, i) => [o, i]));
  const xs = old.map((o) => build.items[o].box), dx = Math.min(...xs.map((b) => b[0])) - 100, dy = Math.min(...xs.map((b) => b[1])) - 100;
  const mv = (b) => (b ? [b[0] - dx, b[1] - dy, b[2], b[3]] : b);
  const one = { ...build, items: old.map((o, i) => { const it = build.items[o]; return { ...it, i, box: mv(it.box), ...(it.fullBox ? { fullBox: mv(it.fullBox) } : {}) }; }), layers: build.layers.map((l) => ({ ...l, box: mv(l.box) })) };
  const m = match(src, one, [f.id]);
  for (const c of check(src, one, m, [f.id], {})) { all++; if (c.ok === false) bad++; if (c0.get(c.id)?.ok === false) badWhole++;
    const w = c0.get(c.id); if (c.ok === false && w?.ok !== false) { const k = c.measure + (c.follows ? " (follows)" : " (own problem)"); tally[k] = (tally[k] || 0) + 1; ex[k] ??= `${f.id} ${c.id}: expected ${JSON.stringify(c.expected)}, actual ${JSON.stringify(c.actual)}, note ${c.note}`; }
  }
}
console.log("cards", n, "checks", all, "failed alone", bad, "failed on the whole page", badWhole, "checks that fail only because the card stands alone:", tally); for (const [k, v] of Object.entries(ex)) console.log(" ", k, "->", v);
