// Components whose section is not the section of their items, per frozen copy.
import { readFileSync } from "node:fs";
for (const site of ["towmotive", "towmotive-2026-12-10", "zeppelin-cat"]) {
  const s = JSON.parse(readFileSync(`/home/bartosz/Concrete-To-Framer-Migration-Tool/Database/review/${site}/1440/source.json`, "utf8"));
  const wrong = [];
  let none = 0;
  for (const f of s.frames.filter((x) => x.type === "component")) {
    const items = s.items.filter((it) => !it.outside && (it.components ?? []).includes(f.id));
    if (!items.length) { none++; continue; }
    const secs = new Map();
    for (const it of items) secs.set(it.section, (secs.get(it.section) ?? 0) + 1);
    const best = [...secs].sort((a, b) => b[1] - a[1])[0][0];
    if (best !== f.section || secs.size > 1) wrong.push(`${f.id} ${f.what} frame ${f.section} items ${[...secs].map(([k, n]) => `${k}:${n}`).join(",")} ${JSON.stringify(f.box.map(Math.round))} ${String(f.name).slice(0, 30)}`);
  }
  console.log(site, "components", s.frames.filter((x) => x.type === "component").length, "without items", none, "wrong or mixed", wrong.length);
  for (const w of wrong) console.log("   ", w);
}
