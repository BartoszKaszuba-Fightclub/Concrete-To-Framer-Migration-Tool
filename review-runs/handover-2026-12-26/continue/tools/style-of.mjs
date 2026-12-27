// node style-of.mjs <site> <item indexes>   computed styles of the elements behind some items in the frozen copy
const R = "/home/bartosz/Concrete-To-Framer-Migration-Tool", L = R + "/scripts/review/lib";
const { launch } = await import(L + "/browser.mjs"); const { openFrozen } = await import(L + "/frozen.mjs"); const { collect } = await import(L + "/collect.mjs");
const [site, list] = process.argv.slice(2); const b = await launch(); const { page } = await openFrozen(b, `${R}/Database/review/${site}/1440`);
await page.evaluate(collect, { ids: null, mark: true });
for (const i of list.split(",")) console.log(i, await page.evaluate((i) => {
  for (const [a, w] of [["data-rv-graphic"], ["data-rv-box"], ["data-rv-before", "::before"], ["data-rv-after", "::after"], ["data-rv-text"]]) { const e = document.querySelector(`[${a}="${i}"]`); if (!e) continue; const s = getComputedStyle(e, w); const up = []; for (let p = e; p && p !== document.body; p = p.parentElement) { const c = getComputedStyle(p); if (c.filter !== "none" || c.opacity !== "1") up.push(`${p.localName}.${String(p.className).slice(0, 40)} filter ${c.filter} opacity ${c.opacity}`); }
    return JSON.stringify({ a, tag: e.localName, cls: String(e.className).slice(0, 80), filter: s.filter, bgSize: s.backgroundSize, bgPos: s.backgroundPosition, bgRepeat: s.backgroundRepeat, bgImage: s.backgroundImage.slice(0, 90), fit: s.objectFit, up }); }
  return "not found"; }, i));
const probe = await page.evaluate(() => { const out = []; for (const e of document.querySelectorAll("*")) { const u = getComputedStyle(e).backgroundImage.match(/^url\("([^"]+)"\)/)?.[1]; if (!u) continue; const im = new Image(); im.src = u; out.push([u.split("/").pop().slice(0, 40), im.complete, im.naturalWidth, im.naturalHeight].join(" ")); } return [...new Set(out)].slice(0, 12); }); console.log(probe.join("\n"));
await b.close();
