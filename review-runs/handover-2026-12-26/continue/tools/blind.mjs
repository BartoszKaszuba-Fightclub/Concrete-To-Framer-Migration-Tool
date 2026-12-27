// node blind.mjs <folder that holds scripts/review and Database> [--parts]
// Proof that the self-test can fail. For each measure it makes the review blind (a failed check of that measure is turned into a pass)
// and runs the lines of the self-test that must name this measure. The self-test must then say NOT OK. With --parts it also makes the
// review blind for the pictures and breaks other places, and runs the part of the self-test that must see it.
import { cpSync, readFileSync, writeFileSync, rmSync, mkdirSync, symlinkSync, realpathSync } from "node:fs"; import { join, resolve } from "node:path"; import { spawn } from "node:child_process";
const from = resolve(process.argv[2]), root = join(process.env.BLIND_DIR ?? "/tmp/claude-1000/s/201658195381/scratchpad", "blind"); rmSync(root, { recursive: true, force: true }); mkdirSync(join(root, "scripts"), { recursive: true });
cpSync(join(from, "scripts/review"), join(root, "scripts/review"), { recursive: true, dereference: true }); symlinkSync(realpathSync(join(from, "Database")), join(root, "Database"));
for (const f of ["node_modules"]) try { symlinkSync(realpathSync(join(from, f)), join(root, f)); } catch {}
try { cpSync(join(from, "package.json"), join(root, "package.json"), { dereference: true }); } catch {}
for (const f of ["scripts/browser-args.mjs"]) try { cpSync(join(from, f), join(root, f), { dereference: true }); } catch {}
const L = join(root, "scripts/review/lib"), change = (file, a, b) => { const p = join(L, file), t = readFileSync(p, "utf8"); if (!t.includes(a)) throw new Error(`${file}: not found: ${a}`); writeFileSync(p, t.replace(a, b)); };
change("checks.mjs", "export function check(", "function checkReal(");
writeFileSync(join(L, "checks.mjs"), readFileSync(join(L, "checks.mjs"), "utf8") + `
export function check(...a) { const r = checkReal(...a), m = process.env.BLIND; if (m) for (const c of r) if (c.measure === m && c.ok === false) { c.ok = true; c.follows = null; } return r; }\n`);
const st = join(root, "scripts/review/selftest.mjs"); writeFileSync(st, readFileSync(st, "utf8").replace("const TESTS = [];", "export const TESTS = [];"));
const { TESTS } = await import(st); const { MEASURES } = await import(join(L, "measures.mjs"));
const run = (args, env) => new Promise((ok) => { const p = spawn("node", [st, ...args], { env: { ...process.env, ...env } }); let out = ""; p.stdout.on("data", (d) => (out += d)); p.stderr.on("data", (d) => (out += d)); p.on("close", (code) => ok({ code, out })); });
const jobs = (process.argv.includes("--only-parts") ? [] : MEASURES).map((m) => ({ m: m.id, lines: TESTS.filter((t) => (t.expect ?? []).length === 1 && t.expect[0] === m.id).concat(TESTS.filter((t) => (t.expect ?? []).length > 1 && t.expect.includes(m.id))) }));
let bad = 0; const q = [...jobs];
await Promise.all(Array.from({ length: 4 }, async () => { for (let j; (j = q.shift());) {
  if (!j.lines.length) { j.say = "no data line"; continue; }
  const line = j.lines[0].name, control = await run(["--part", "data", "--only", line, "--workers", "2"], {}), blind = await run(["--part", "data", "--only", line, "--workers", "2"], { BLIND: j.m });
  const good = control.code === 0 && blind.code === 1 && /FAIL/.test(blind.out); if (!good) bad++;
  j.say = `${good ? "seen" : "NOT SEEN"}  line "${line}" (${j.lines.length} lines): normal exit ${control.code}, blind exit ${blind.code}`; } }));
for (const j of jobs) console.log(`${j.m.padEnd(16)} ${j.say}`);
if (process.argv.some((a) => a === "--parts" || a === "--only-parts")) for (const [m, part, site] of [["close-up", "pictures", "towmotive"], ["graphic-right", "pictures", "zeppelin-cat"], ["native", "native", null]]) {
  const r = await run(["--part", part, ...(site ? ["--site", site] : [])], { BLIND: m }), good = r.code === 1 && /FAIL/.test(r.out); if (!good) bad++;
  console.log(`${m.padEnd(16)} ${good ? "seen" : "NOT SEEN"}  part ${part}: exit ${r.code}, ${(r.out.match(/^FAIL.*$/gm) ?? []).slice(0, 2).join(" | ").slice(0, 200)}`); }
console.log(bad ? `${bad} NOT SEEN` : "every blind review was seen"); process.exit(bad ? 1 : 0);
