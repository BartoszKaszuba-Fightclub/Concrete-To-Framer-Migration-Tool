const L = "/tmp/claude-1000/s/201658195381/scratchpad/proto/scripts/review/lib", dir = "/tmp/claude-1000/s/201658195381/scratchpad/refreeze/zeppelin-cat/1440";
const { launch } = await import(L + "/browser.mjs"); const { openFrozen, readNodes } = await import(L + "/frozen.mjs"); const { collect } = await import(L + "/collect.mjs");
const browser = await launch();
const { page } = await openFrozen(browser, dir);
const got = await page.evaluate(collect, { ids: readNodes(dir), mark: true });
for (const i of [30, 107, 115, 143]) {
  const it = got.items[i];
  const info = await page.evaluate((i) => {
    const out = [];
    for (const a of ["data-rv-graphic", "data-rv-before", "data-rv-after"]) for (const el of document.querySelectorAll(`[${a}="${i}"]`)) { const s = getComputedStyle(el, a.endsWith("before") ? "::before" : a.endsWith("after") ? "::after" : null); out.push(`${a} <${el.tagName} ${String(el.className).slice(0, 40)}> bg ${s.backgroundImage.slice(-40)} opacity ${s.opacity} z ${s.zIndex} pos ${s.position}`); }
    return out;
  }, i);
  const clip = { x: Math.max(0, it.box[0]), y: it.box[1], width: Math.min(it.box[2], 1440 - Math.max(0, it.box[0])), height: it.box[3] };
  const full = async () => page.screenshot({ fullPage: true, clip, animations: "disabled" });
  const a = await full();
  await page.evaluate((i) => { const st = document.createElement("style"); st.id = "proof"; st.textContent = `[data-rv-graphic="${i}"], [data-rv-before="${i}"]::before, [data-rv-after="${i}"]::after { background-image: none !important; ${i === 30 ? "opacity: 0 !important;" : ""} }`; document.head.appendChild(st); }, i);
  const b = await full();
  await page.evaluate(() => document.getElementById("proof").remove());
  console.log(i, JSON.stringify(it.name), it.box.map(Math.round).join(), "changes when hidden:", Buffer.compare(a, b) !== 0, info.join(" | "));
}
await browser.close();
