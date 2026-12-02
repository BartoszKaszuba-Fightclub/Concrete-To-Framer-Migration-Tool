// Compare images in parts. An agent cannot open a compare image that is thousands of pixels tall
// (zeppelin-cat: section 04 at 390 is 2458 px, the page compares 8478 and 9661 px; Cursor cut them by
// hand). So next to every compare image taller than PART px, this writes <name>-part1.png, -part2.png ...
// each at most PART px tall, top to bottom. Reason for 1600: arbitrary, below the 2000 px that Claude
// accepts per image when a request holds many images.
import { readdirSync, unlinkSync } from "node:fs";
import { dirname, basename, join } from "node:path";

export const PART = 1600;

// page: a Playwright page showing the compare; file: the full compare PNG already written.
export async function writeParts(page, file) {
  const dir = dirname(file), stem = basename(file, ".png");
  for (const f of readdirSync(dir)) if (f.startsWith(`${stem}-part`) && f.endsWith(".png")) unlinkSync(join(dir, f));
  const { w, h } = await page.evaluate(() => ({ w: document.documentElement.scrollWidth, h: document.documentElement.scrollHeight }));
  if (h <= PART) return [];
  const out = [];
  // Equal parts, so the last one is never a thin strip (a thin image is itself unreadable for a model).
  const n = Math.ceil(h / PART), ph = Math.ceil(h / n);
  for (let y = 0, i = 1; y < h; y += ph, i++) {
    const p = join(dir, `${stem}-part${i}.png`);
    await page.screenshot({ path: p, fullPage: true, clip: { x: 0, y, width: w, height: Math.min(ph, h - y) } });
    out.push(p);
  }
  return out;
}
