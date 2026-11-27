#!/usr/bin/env node
// Seed the FIX of one width from another width of the same section, before the first run.
//
//   node scripts/digest/bp-seed.mjs --out <out> --section 03 [--from 810] [--to 390] [--force]
//
// Both run files patch replicas of the same primary, so the plan ids are the same. A fix that made
// 810 pass (a fill width, a stack instead of a row) is usually needed at 390 too. The seed is a start:
// bp-check still decides, and the worker removes a seeded key that makes a block worse.
// Without --force, a target FIX that is not empty is left alone.

import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const a = process.argv.slice(2);
const arg = (k, d = null) => { const i = a.indexOf(`--${k}`); return i >= 0 ? a[i + 1] : d; };
const out = arg("out"), section = arg("section"), from = arg("from", "810"), to = arg("to", "390");
if (!out || !section) { console.error("need --out and --section"); process.exit(2); }

const RE = /\nconst FIX = \{\n([\s\S]*?)\n?\}\nconst DATA/;
const src = join(out, from, `${section}-${from}-run.js`), dst = join(out, to, `${section}-${to}-run.js`);
for (const f of [src, dst]) if (!existsSync(f)) { console.error(`missing ${f}`); process.exit(2); }
const body = (readFileSync(src, "utf8").match(RE) || [])[1] || "";
if (!body.trim()) { console.log(`no FIX in ${src}: nothing to seed`); process.exit(0); }
const text = readFileSync(dst, "utf8"), cur = (text.match(RE) || [])[1] || "";
if (cur.trim() && !a.includes("--force")) { console.log(`${dst} already has a FIX: left alone (use --force to replace)`); process.exit(0); }
writeFileSync(dst, text.replace(RE, `\nconst FIX = {\n  // seeded from ${from}\n${body}\n}\nconst DATA`));
console.log(`seeded ${dst} from ${src}:\n${body}`);
