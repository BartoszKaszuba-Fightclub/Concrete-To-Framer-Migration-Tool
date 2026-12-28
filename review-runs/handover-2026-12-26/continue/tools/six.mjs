// node six.mjs <out folder> [names,comma separated]   reviews the six test builds, three at a time
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
const R = "/home/bartosz/Concrete-To-Framer-Migration-Tool", P = "https://enchanting-whoever-200188--";
const out = process.argv[2], only = process.argv[3]?.split(",");
mkdirSync(out, { recursive: true });
const all = {
  A: ["towmotive", P + "card-properties-towmotive--qt7u83tii.framer.app/agent-preview", "--only", "04,06,07,09"],
  B: ["zeppelin-cat", P + "card-properties-zeppelin-c-sy7d4xl31.framer.app/agent-preview", "--only", "03,06"],
  "tow-1": ["towmotive-2026-12-10", P + "speed-baseline-towmotive-2-iy675o277.framer.app/", "--allow-older-build"],
  "tow-2": ["towmotive-2026-12-10", P + "speed-page-verify-towmotiv-zuvksfzm8.framer.app/", "--allow-older-build"],
  "zep-1": ["zeppelin-cat", P + "speed-baseline-zeppelin-ca-gpnalbaq5.framer.app/", "--allow-older-build"],
  "zep-2": ["zeppelin-cat", P + "speed-page-verify-zeppelin-pl4tungw3.framer.app/", "--allow-older-build"],
};
const names = Object.keys(all).filter((n) => !only || only.includes(n));
const go = (n) => new Promise((ok) => {
  const [site, url, ...rest] = all[n], t = Date.now();
  const c = spawn("node", [(process.env.REVIEW_ROOT ?? R) + "/scripts/review/review.mjs", "--site", site, "--url", url, ...rest, ...(process.env.KEEP ? ["--keep"] : []), "--out", `${out}/${n}`], { cwd: process.env.REVIEW_ROOT ?? R });
  let o = ""; c.stdout.on("data", (d) => (o += d)); c.stderr.on("data", (d) => (o += d));
  c.on("close", (code) => { console.log(`## ${n} exit ${code} ${((Date.now() - t) / 1000).toFixed(1)} s\n${o.split("\n").slice(0, 7).join("\n")}`); ok(); });
});
const queue = names.slice();
await Promise.all([0, 1, 2].map(async () => { while (queue.length) await go(queue.shift()); }));
