// node same-list.mjs <lib A> <lib B>   the lists of both versions of collect on the three frozen copies: what differs
import { readFileSync } from "node:fs";
const [A, B] = process.argv.slice(2), C = "/tmp/claude-1000/s/201658195381/scratchpad/refreeze";
const { launch } = await import(A + "/browser.mjs"); const { openFrozen, readNodes } = await import(A + "/frozen.mjs");
const a = (await import(A + "/collect.mjs")).collect, b = (await import(B + "/collect.mjs")).collect;
const browser = await launch();
await Promise.all(["towmotive", "towmotive-2026-12-10", "zeppelin-cat"].map(async (site) => {
  const dir = `${C}/${site}/1440`; const { page } = await openFrozen(browser, dir); const ids = readNodes(dir);
  let t = Date.now(); const x = await page.evaluate(a, { ids }); const ta = Date.now() - t; t = Date.now(); const y = await page.evaluate(b, { ids }); const tb = Date.now() - t;
  const out = []; y.items.forEach((it, i) => { if (JSON.stringify(it) !== JSON.stringify(x.items[i])) out.push(`   ${i} ${it.kind} ${JSON.stringify(String(it.text ?? it.name ?? "").slice(0, 30))} [${it.box.map(Math.round)}] shown ${x.items[i]?.shown} -> ${it.shown}`); });
  console.log(`${site}: ${x.items.length} / ${y.items.length} things, ${ta} / ${tb} ms, different ${out.length}\n${out.slice(0, 20).join("\n")}`);
}));
await browser.close();
