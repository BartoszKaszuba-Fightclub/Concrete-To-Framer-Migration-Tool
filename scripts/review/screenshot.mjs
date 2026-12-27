#!/usr/bin/env node
// Playwright pictures for a review. Saves a full-page PNG and, when the page is taller than 1600 px,
// parts of at most 1600 px. The agent opens the files. The image does not go into the chat through
// a Framer or browser MCP tool.
//
//   node scripts/review/screenshot.mjs --url <url> --width 1440 --out <file.png>
//   node scripts/review/screenshot.mjs --file <page.png> --out <file.png>
//
// --file copies a picture already on disk (a versioned capture screenshot) and writes parts beside it.
// Prints the files written. Exit 0 = wrote the picture, 2 = bad input.

import { mkdirSync, writeFileSync, readFileSync, unlinkSync } from "node:fs";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";
import { writeParts, PART } from "../digest/bp-parts.mjs";
import { openPreview } from "../framer/preview.mjs";
import { BROWSER_ARGS } from "../browser-args.mjs";

const a = process.argv.slice(2);
const arg = (k, d = null) => { const i = a.indexOf(`--${k}`); return i >= 0 ? a[i + 1] : d; };
const url = arg("url"), file = arg("file"), out = arg("out"), width = Number(arg("width", "1440"));
if (!out || (!url && !file) || (url && file)) {
  console.error("need --out and one of --url or --file");
  process.exit(2);
}

mkdirSync(dirname(out), { recursive: true });
const { chromium } = await import("playwright");
const browser = await chromium.launch({ args: BROWSER_ARGS });
try {
  if (file) {
    const buf = readFileSync(file);
    const html = `<body style="margin:0"><img src="data:image/png;base64,${buf.toString("base64")}" style="display:block"></body>`;
    const tmp = join(dirname(out), `.${out.split("/").pop()}.html`);
    writeFileSync(tmp, html);
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto(pathToFileURL(tmp).href);
    await page.screenshot({ path: out, fullPage: true });
    const parts = await writeParts(page, out);
    const h = await page.evaluate(() => document.documentElement.scrollHeight);
    console.log(`Picture: ${out} (${h} px tall)`);
    if (parts.length) console.log(`In parts (open these, top to bottom, each at most ${PART} px): ${parts.join(", ")}`);
    await page.close();
    unlinkSync(tmp);
  } else {
    const page = await openPreview(browser, url, width);
    await page.screenshot({ path: out, fullPage: true });
    const parts = await writeParts(page, out);
    const h = await page.evaluate(() => document.documentElement.scrollHeight);
    console.log(`Picture: ${out} (${width} x ${h})`);
    if (parts.length) console.log(`In parts (open these, top to bottom, each at most ${PART} px): ${parts.join(", ")}`);
    await page.close();
  }
} finally {
  await browser.close();
}
