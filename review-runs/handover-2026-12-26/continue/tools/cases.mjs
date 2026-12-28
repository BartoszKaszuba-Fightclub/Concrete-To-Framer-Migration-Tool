// node cases.mjs   the missed cases and alarms of part 1, one line each, with what the item is
import { readFileSync } from "node:fs";
const R = "/home/bartosz/Concrete-To-Framer-Migration-Tool/", S = "/tmp/claude-1000/s/201658195381/scratchpad/";
const src = {}, fix = {};
for (const s of ["towmotive", "zeppelin-cat", "towmotive-2026-12-10"]) src[s] = JSON.parse(readFileSync(`${R}Database/review/${s}/1440/source.json`));
for (const s of ["towmotive", "zeppelin-cat"]) fix[s] = JSON.parse(readFileSync(`${R}scripts/review/fixtures/${s}.json`));
const say = (it) => it ? `${it.kind}${it.sub ? ":" + it.sub : ""} ${JSON.stringify((it.text ?? it.name ?? "").slice(0, 26))} [${it.box.map(Math.round)}] sec ${it.section ?? "-"}` : "none";
const want = ["text gone", "other text, same length", "picture gone", "size 4 px higher", "text 5 px right or down in a box", "30 px up over the item above", "sticks 10 px out of its box", "extra picture"];
for (const site of ["towmotive", "zeppelin-cat"]) {
  const d = JSON.parse(readFileSync(`${S}dump-${site}.json`));
  for (const name of want) {
    const t = d[name]; if (!t) continue;
    const list = t.examples.filter((e) => e.kind === "alarm" || !e.r.noticed);
    if (!list.length) continue;
    console.log(`\n== ${site} | ${name}: total ${t.total}, found ${t.found}, alarms ${t.alarms}`);
    for (const e of list) {
      const ds = e.ds.startsWith("towmotive-2026") ? "towmotive-2026-12-10" : site;
      const s = e.job.s != null ? src[ds].items[e.job.s] : null, isFix = e.ds.includes("Framer");
      const b = isFix ? fix[site].items[e.job.b] : src[ds].items[e.job.b];
      console.log(`${e.kind === "alarm" ? "ALARM " + e.a.id + " exp " + e.a.expected + " act " + e.a.actual : "MISSED " + JSON.stringify(e.r.target)}\n    ${isFix ? "fixture" : ds} s${e.job.s} ${say(s)} | build ${b ? b.box.map(Math.round) : "-"} shown ${b?.shown}`);
    }
  }
}
