#!/usr/bin/env node
// Re-measures one captured section on the live page and compares it with the capture.
//
// The collector stores each element's box and styles in a measurement file (digest).
// This script does not use the collector. It opens the page again in a fresh
// Chromium window of the same size, finds each element by the address the
// capture recorded, and reads the same properties itself. Then it compares.
//
// Usage:
//   node scripts/verify/measure-check.mjs <capture-folder> <digest-file> [--runs 3] [--width 1180] [--out report.json]
// Example:
//   node scripts/verify/measure-check.mjs legacy/Database/digest/nesting/home/1200/default cmp-036.json --runs 3

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { chromium } from "@playwright/test";
import { BROWSER_ARGS } from "../browser-args.mjs";

const args = process.argv.slice(2);
const folder = args[0];
const digestName = args[1];
const runs = Number(args[args.indexOf("--runs") + 1] || 3) || 3;
const outIndex = args.indexOf("--out");
const out = outIndex >= 0 ? args[outIndex + 1] : null;
if (!folder || !digestName) {
  console.error("Usage: node scripts/verify/measure-check.mjs <capture-folder> <digest-file> [--runs 3] [--out report.json]");
  process.exit(1);
}

const digest = JSON.parse(readFileSync(join(folder, "digests", digestName), "utf8"));
const structure = JSON.parse(readFileSync(join(folder, "structure.json"), "utf8"));
const url = digest.capture.url;
const widthIndex = args.indexOf("--width");
// --width changes the window on purpose: a control run that must NOT match.
const viewport = widthIndex >= 0 ? { ...digest.capture.viewport, width: Number(args[widthIndex + 1]) } : digest.capture.viewport;

const SIDES = ["Top", "Right", "Bottom", "Left"];
const val = (field) => (field && typeof field === "object" && "value" in field ? field.value : undefined);

// What the capture says, per element.
const expected = Object.values(digest.nodes).map((n) => {
  const spacing = n.styles?.spacing?.value || {};
  const props = {};
  for (const s of SIDES) {
    props[`padding${s}`] = val(spacing[`padding${s}`]);
    props[`margin${s}`] = val(spacing[`margin${s}`]);
  }
  props.color = val(n.styles?.typography?.value?.color);
  props.backgroundColor = val(n.styles?.fill?.backgroundColor);
  props.boxShadow = val(n.styles?.shadow);
  props.opacity = val(n.layout?.opacity);
  for (const k of Object.keys(props)) if (props[k] === undefined) delete props[k];
  const g = n.geometry || {};
  return {
    id: n.id,
    selector: structure.nodes[n.id]?.selector,
    box: { x: g.x, y: g.y, width: g.width, height: g.height },
    props,
  };
});

// Fresh measurement in the page. Written separately from the collector on purpose.
async function measureOnce() {
  const browser = await chromium.launch({ args: BROWSER_ARGS });
  const page = await browser.newPage({ viewport });
  await page.goto(url, { waitUntil: "load", timeout: 60000 });
  await page.evaluate(async () => {
    document.documentElement.style.scrollBehavior = "auto";
    for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight) {
      scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 200));
    }
    scrollTo(0, 0);
    await document.fonts.ready;
    await Promise.all([...document.images].filter((i) => !i.complete).map((i) => new Promise((r) => {
      i.addEventListener("load", r, { once: true });
      i.addEventListener("error", r, { once: true });
      setTimeout(r, 10000);
    })));
  });
  await page.waitForTimeout(1000);
  const measured = await page.evaluate((items) => items.map(({ id, selector, propNames }) => {
    const el = selector ? document.querySelector(selector) : null;
    if (!el) return { id, found: false };
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    const fixed = cs.position === "fixed" || cs.position === "sticky";
    const props = {};
    for (const p of propNames) props[p] = cs[p];
    return {
      id,
      found: true,
      box: { x: r.x + scrollX, y: fixed ? r.y : r.y + scrollY, width: r.width, height: r.height },
      props,
    };
  }), expected.map((e) => ({ id: e.id, selector: e.selector, propNames: Object.keys(e.props) })));
  await browser.close();
  return measured;
}

const norm = (s) => String(s).replace(/\s+/g, " ").trim();
const TOLERANCE_PX = 0.5;

const report = { url, viewport, digest: digestName, measuredAt: new Date().toISOString(), runs: [], toleranceBoxPx: TOLERANCE_PX };
for (let run = 1; run <= runs; run++) {
  const measured = await measureOnce();
  const rows = [];
  for (const e of expected) {
    const m = measured.find((x) => x.id === e.id);
    if (!m?.found) { rows.push({ id: e.id, property: "element", expected: e.selector, measured: "not found", match: false }); continue; }
    for (const k of ["x", "y", "width", "height"]) {
      const diff = Math.abs(m.box[k] - e.box[k]);
      rows.push({ id: e.id, property: k, expected: e.box[k], measured: Math.round(m.box[k] * 100) / 100, match: diff <= TOLERANCE_PX });
    }
    for (const [k, v] of Object.entries(e.props)) {
      rows.push({ id: e.id, property: k, expected: v, measured: m.props[k], match: norm(v) === norm(m.props[k]) });
    }
  }
  const matched = rows.filter((r) => r.match).length;
  report.runs.push({ run, checked: rows.length, matched, mismatches: rows.filter((r) => !r.match) });
  console.log(`Run ${run}: ${matched} of ${rows.length} values match`);
}

if (out) {
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, JSON.stringify(report, null, 2));
  console.log(`Report: ${out}`);
}
for (const r of report.runs) for (const m of r.mismatches) {
  console.log(`  run ${r.run} ${m.id} ${m.property}: capture ${JSON.stringify(m.expected)} / now ${JSON.stringify(m.measured)}`);
}
