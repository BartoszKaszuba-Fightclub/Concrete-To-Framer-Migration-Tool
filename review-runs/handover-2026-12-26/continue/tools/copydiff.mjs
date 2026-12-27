// What differs between the frozen copies in the repo and new ones in a folder: node copydiff.mjs <folder>
import { readFileSync } from "node:fs";
const R = "/home/bartosz/Concrete-To-Framer-Migration-Tool/Database/review", N = process.argv[2];
for (const site of ["towmotive", "towmotive-2026-12-10", "zeppelin-cat"]) {
  const a = JSON.parse(readFileSync(`${R}/${site}/1440/source.json`, "utf8")), b = JSON.parse(readFileSync(`${N}/${site}/1440/source.json`, "utf8"));
  console.log(`\n${site}: copyId ${a.meta.copyId} -> ${b.meta.copyId}; items ${a.items.length} -> ${b.items.length}; layers same ${JSON.stringify(a.layers) === JSON.stringify(b.layers)}; page same ${JSON.stringify(a.page) === JSON.stringify(b.page)}`);
  for (const k of Object.keys(b.meta)) if (JSON.stringify(a.meta[k]) !== JSON.stringify(b.meta[k])) console.log(`   meta ${k}: ${JSON.stringify(a.meta[k])} -> ${JSON.stringify(b.meta[k])}`);
  b.items.forEach((it, i) => { const o = a.items[i]; if (!o) return; for (const k of new Set([...Object.keys(it), ...Object.keys(o)])) if (JSON.stringify(it[k]) !== JSON.stringify(o[k])) console.log(`   item ${i} ${it.kind} ${JSON.stringify(it.fill ?? it.text ?? null)} [${it.box.map(Math.round)}] ${k}: ${JSON.stringify(o[k])} -> ${JSON.stringify(it[k])}`); });
  b.frames.forEach((f, i) => { const o = a.frames[i]; for (const k of Object.keys(f)) if (JSON.stringify(f[k]) !== JSON.stringify(o?.[k])) console.log(`   frame ${f.id} ${f.name} ${k}: ${JSON.stringify(o?.[k])} -> ${JSON.stringify(f[k])}`); });
}
