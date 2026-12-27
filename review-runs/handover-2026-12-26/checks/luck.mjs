//   node luck.mjs <folder for the reviews> [--count]
// Reviews two builds per site that were made with (nearly) the same kit, and counts the places that differ.
import { fileURLToPath } from "node:url";
const ROOT = fileURLToPath(new URL("../../../", import.meta.url)).replace(/\/$/, "");
import { spawn } from "node:child_process"; import { readFileSync, existsSync } from "node:fs";
const R = ROOT, P = "https://enchanting-whoever-200188--", O = (process.argv[2] ?? "").replace(/\/?$/, "/");
const runs = { "tow-1": ["towmotive-2026-12-10", P + "speed-baseline-towmotive-2-iy675o277.framer.app/"], "tow-2": ["towmotive-2026-12-10", P + "speed-page-verify-towmotiv-zuvksfzm8.framer.app/"], "zep-1": ["zeppelin-cat", P + "speed-baseline-zeppelin-ca-gpnalbaq5.framer.app/"], "zep-2": ["zeppelin-cat", P + "speed-page-verify-zeppelin-pl4tungw3.framer.app/"] };
const go = (k) => new Promise((ok) => { const [s, u] = runs[k]; const t = Date.now(); const c = spawn("node", [R + "/scripts/review/review.mjs", "--site", s, "--url", u, "--allow-older-build", "--out", O + k], { cwd: R }); let o = ""; c.stdout.on("data", (d) => (o += d)); c.stderr.on("data", (d) => (o += d)); c.on("close", (code) => { console.log("##", k, "exit", code, ((Date.now() - t) / 1000).toFixed(1) + " s\n" + o.slice(0, 900)); ok(); }); });
if (process.argv[3] !== "--count") { await Promise.all([go("tow-1"), go("zep-1")]); await Promise.all([go("tow-2"), go("zep-2")]); }
const st = (c) => (c.ok === true ? "R" : c.ok === false && c.follows ? "n" : "W");
const place = (c) => (c.family ? [c.measure, c.part ?? "", c.family, c.slot ?? ""].join("|") : c.measure + "|" + c.id);
for (const site of ["tow", "zep"]) {
  if (!existsSync(O + site + "-1/review.json") || !existsSync(O + site + "-2/review.json")) continue;
  const [a, b] = [1, 2].map((n) => JSON.parse(readFileSync(O + site + "-" + n + "/review.json"))); if (!a.checks.length || !b.checks.length) { console.log(site, "not valid"); continue; }
  const B = new Map(b.checks.map((c) => [c.id, c])); const by = {}, places = new Map();
  for (const c of a.checks) { const d = B.get(c.id); const m = (by[c.measure] ||= { n: 0, RW: 0, WR: 0, nn: 0, R: 0, W: 0, pl: 0, pd: 0 }); m.n++; const x = st(c), y = st(d); if (x === "R" && y === "W") m.RW++; else if (x === "W" && y === "R") m.WR++; else if (x !== y) m.nn++; else m[x === "R" ? "R" : "W"]++; const k = place(c); if (!places.has(k)) places.set(k, { m: c.measure, n: 0, RW: 0, WR: 0 }); const p = places.get(k); p.n++; if (x === "R" && y === "W") p.RW++; if (x === "W" && y === "R") p.WR++; }
  let P0 = 0, PD = 0; for (const p of places.values()) { by[p.m].pl++; P0++; if (p.RW * 2 >= p.n || p.WR * 2 >= p.n) { by[p.m].pd++; PD++; } }
  console.log("\n#####", site, "checks", a.checks.length, "places", P0, "places that differ between two builds of the same kit", PD, (100 * PD / P0).toFixed(1) + " %");
  console.log("measure".padEnd(18), "checks", "both right", "both wrong", "1 right 2 wrong", "1 wrong 2 right", "neutral", "| places", "differ");
  for (const [m, v] of Object.entries(by)) console.log(m.padEnd(18), String(v.n).padStart(5), String(v.R).padStart(9), String(v.W).padStart(10), String(v.RW).padStart(12), String(v.WR).padStart(14), String(v.nn).padStart(9), "|", String(v.pl).padStart(6), String(v.pd).padStart(6));
}
