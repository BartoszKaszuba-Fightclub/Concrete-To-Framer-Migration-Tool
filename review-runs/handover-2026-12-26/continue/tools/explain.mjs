import { readFileSync } from "node:fs";
const R = "/home/bartosz/Concrete-To-Framer-Migration-Tool/", L = "/tmp/claude-1000/s/201658195381/scratchpad/proto/scripts/review/lib/";
const { launch } = await import(L + "browser.mjs"); const { openFrozen, readNodes } = await import(L + "frozen.mjs"); const { collect } = await import(L + "collect.mjs");
const browser = await launch();
const zep = async () => {
  const dir = R + "Database/review/zeppelin-cat/1440";
  const { page } = await openFrozen(browser, dir);
  await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; }" });
  await page.evaluate(collect, { ids: readNodes(dir), mark: true });
  return page.evaluate(async () => {
    const el = document.querySelector('[data-rv-text="73"]');
    const read = (t) => `${t}: weight ${getComputedStyle(el).fontWeight}, running ${document.getAnimations().filter((a) => a.playState === "running").length}`;
    const out = [`<${el.tagName.toLowerCase()} class="${el.className}"> transition ${getComputedStyle(el).transition} | parent ${el.parentElement.tagName} ${getComputedStyle(el.parentElement).transition}`, read("before")];
    el.style.setProperty("font-family", "serif", "important");
    out.push(read("0 ms"));
    for (const w of [50, 100, 200, 400]) { await new Promise((r) => setTimeout(r, w)); out.push(read(`+${w} ms`)); }
    return out;
  });
};
const tow = async () => {
  const dir = R + "Database/review/towmotive/1440", ids = readNodes(dir);
  const { page } = await openFrozen(browser, dir);
  await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; }" });
  const a = await page.evaluate(collect, { ids, mark: true });
  await page.evaluate(() => document.querySelector('[data-rv-text="47"]').style.setProperty("display", "none", "important"));
  const b = await page.evaluate(collect, { ids, mark: false });
  const out = [];
  for (let i = 46; i <= 62; i++) { const x = a.items[i], y = b.items.find((q) => (q.text ?? q.name) === (x.text ?? x.name) && q.kind === x.kind && Math.abs(q.box[2] - x.box[2]) < 40 && Math.abs(q.box[1] - x.box[1]) < 200); out.push(`${i} ${x.kind} ${String(x.text ?? x.name).slice(0, 26)} [${x.box.map(Math.round)}] -> ${y ? `[${y.box.map(Math.round)}]` : "-"}`); }
  return out;
};
const [z, t] = await Promise.all([zep(), tow()]);
console.log(z.join("\n")); console.log(t.join("\n"));
await browser.close();
