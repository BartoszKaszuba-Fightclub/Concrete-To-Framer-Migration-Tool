// node peak.mjs <command ...>   runs a command and prints the highest memory of the whole process tree, per kind of process
import { spawn, execFileSync } from "node:child_process";
const [cmd, ...args] = process.argv.slice(2);
const t = Date.now(), c = spawn(cmd, args, { stdio: "inherit" });
let peak = 0, at = 0, best = {};
const tree = () => {
  const rows = execFileSync("ps", ["-eo", "pid,ppid,rss,comm"]).toString().split("\n").slice(1).map((l) => l.trim().split(/\s+/)).filter((r) => r.length >= 4);
  const kids = new Map(); for (const r of rows) kids.set(r[1], [...(kids.get(r[1]) || []), r]);
  const out = [], q = [String(c.pid)]; const me = rows.find((r) => r[0] === String(c.pid)); if (me) out.push(me);
  while (q.length) for (const k of kids.get(q.shift()) || []) { out.push(k); q.push(k[0]); }
  return out;
};
const timer = setInterval(() => { const rows = tree(), sum = rows.reduce((n, r) => n + Number(r[2]), 0); if (sum > peak) { peak = sum; at = Date.now() - t; best = {}; for (const r of rows) best[r[3]] = (best[r[3]] || 0) + Math.round(Number(r[2]) / 1024); } }, 400);
c.on("close", (code) => { clearInterval(timer); console.log(`peak ${(peak / 1048576).toFixed(2)} GB at ${(at / 1000).toFixed(0)} s, ${JSON.stringify(best)} MB; total ${((Date.now() - t) / 1000).toFixed(1)} s, exit ${code}`); process.exit(code ?? 1); });
