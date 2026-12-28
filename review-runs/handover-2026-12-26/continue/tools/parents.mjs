// node parents.mjs <url> <x> <y>   the parents of the picture at a page place: size, overflow, radius
const L = "/home/bartosz/Concrete-To-Framer-Migration-Tool/scripts/review/lib";
const { launch, openLive } = await import(L + "/browser.mjs");
const [url, x, y] = process.argv.slice(2); const b = await launch(); const o = await openLive(b, url, 1440); const page = o.page ?? o;
console.log(await page.evaluate(([x, y]) => { const el = [...document.images].find((i) => { const r = i.getBoundingClientRect(); return Math.abs(r.left + scrollX - x) < 2 && Math.abs(r.top + scrollY - y) < 2; }); const out = []; for (let p = el; p && p !== document.body; p = p.parentElement) { const s = getComputedStyle(p), r = p.getBoundingClientRect(); out.push([p.localName, p.getAttribute("data-framer-name") || "", Math.round(r.width) + "x" + Math.round(r.height), "overflow " + s.overflowX, "radius " + s.borderTopLeftRadius, s.position].join(" | ")); if (out.length > 8) break; } return out.join("\n"); }, [Number(x), Number(y)]));
await b.close();
