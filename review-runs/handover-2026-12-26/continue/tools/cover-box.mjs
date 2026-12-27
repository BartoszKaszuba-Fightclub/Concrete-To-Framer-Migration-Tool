// node cover-box.mjs <site> <source index> <colour>: a cover on the text's line box (collect's box), prints shown (scratch only)
import { readFileSync } from "node:fs";
const [site, sIdx, colour] = process.argv.slice(2);
const L = "/tmp/claude-1000/s/201658195381/scratchpad/st/scripts/review/lib/";
const { launch } = await import(L + "browser.mjs"); const { openFrozen, readNodes } = await import(L + "frozen.mjs"); const { collect } = await import(L + "collect.mjs"); const { match } = await import(L + "match.mjs");
const dir = `/tmp/claude-1000/s/201658195381/scratchpad/st/Database/review/${site}/1440`;
const source = JSON.parse(readFileSync(dir + "/source.json", "utf8"));
const browser = await launch();
const { page } = await openFrozen(browser, dir);
await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; }" });
const ids = readNodes(dir);
const first = await page.evaluate(collect, { ids, mark: true });
const b = match(source, first, null).pairs.find((p) => p.s === Number(sIdx)).b;
const box = first.items[b].box;
const k = first.items[b].i;
await page.evaluate(([k, box, colour]) => {
  const el = document.querySelector(`[data-rv-text="${k}"]`);
  const div = document.createElement("div");
  div.setAttribute("data-selftest", "cover");
  div.style.cssText = `position:absolute;left:0px;top:0px;width:${box[2]}px;height:${box[3]}px;background:${colour};z-index:2147483000;pointer-events:none;`;
  el.appendChild(div);
  const at = div.getBoundingClientRect();
  div.style.left = `${box[0] - scrollX - at.left}px`; div.style.top = `${box[1] - scrollY - at.top}px`;
}, [k, box, colour]);
const got = await page.evaluate(collect, { ids, mark: false });
console.log("text", k, "box", box.map(Math.round), "shown", got.items[k].shown, "boxes listed near:", got.items.filter((it) => it.kind === "box" && Math.abs(it.box[1] - box[1]) < 12).map((it) => `${it.i}:${JSON.stringify(it.fill)}:${it.box.map(Math.round)}`).join(" "));
await browser.close();
