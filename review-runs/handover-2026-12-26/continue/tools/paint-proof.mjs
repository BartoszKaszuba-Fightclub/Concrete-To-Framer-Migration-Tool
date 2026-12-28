// node paint-proof.mjs <lib folder>   Hundreds of small stacking cases on one page. Hide the thing: do the pixels change?
// collect() must call it visible exactly then.
import { writeFileSync } from "node:fs";
const L = process.argv[2], OUT = "/tmp/claude-1000/s/201658195381/scratchpad/paint";
const { launch } = await import(L + "/browser.mjs"); const { collect } = await import(L + "/collect.mjs");
const cells = [];
const things = ["text", "img", "box"];
const thingPos = ["", "position:relative;", "position:relative;z-index:1;", "position:relative;z-index:-1;"];
const coverPos = ["", "position:relative;", "position:absolute;left:0;top:0;", "position:absolute;left:0;top:0;z-index:1;", "position:absolute;left:0;top:0;z-index:-1;", "float:left;", "position:relative;z-index:0;"];
const parents = ["", "display:flex;flex-direction:column;", "display:grid;"];
const wraps = ["", "opacity:0.99;", "position:relative;", "display:inline-block;width:120px;", "transform:translate(0,0);"];
for (const thing of things) for (const tp of thingPos) for (const cp of coverPos) for (const par of parents) for (const w of wraps) for (const first of ["thing", "cover"]) {
  if (cells.length % 2 && par === "display:grid;" && w) { cells.push(null); continue; }
  cells.push({ thing, tp, cp, par, w, first });
}
const list = cells.filter(Boolean);
const out = list.map((c, k) => {
  const abs = c.cp.includes("absolute");
  const lift = "margin-top:-30px;";
  const inner = c.thing === "text" ? `<div class="t" data-k="${k}" style="${c.tp}${c.first === "cover" && !abs ? lift : ""}">word${k}</div>`
    : c.thing === "img" ? `<img class="t" data-k="${k}" alt="p${k}" style="${c.tp}${c.first === "cover" && !abs ? lift : ""}" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='30'%3E%3Crect width='100' height='30' fill='%230a0'/%3E%3C/svg%3E">`
    : `<div class="t b" data-k="${k}" style="${c.tp}${c.first === "cover" && !abs ? lift : ""}"></div>`;
  // the wrap goes around the later one of the two, so that contexts inside are tested too
  c.same = Math.floor(k / 2) % 2 === 1; // every second pair of covers has the colour of what is behind it
  const cover = `<div class="c" style="${c.cp}${c.first === "thing" && !abs ? lift : ""}${c.same ? "background:#eee;" : ""}"></div>`;
  const a = c.first === "thing" ? inner : cover, b = c.first === "thing" ? cover : inner;
  return `<div class="cell"><div class="p" style="${c.par}">${a}${c.w ? `<div style="${c.w}">${b}</div>` : b}</div></div>`;
});
const html = `<!doctype html><html><head><style>body{margin:0;background:#fff;font:16px/30px sans-serif;width:1440px}.cell{position:relative;isolation:isolate;float:left;width:120px;height:44px;overflow:hidden;background:#eee}.t{width:100px;height:30px;display:block;color:#c00}.b{background:#00c}.c{width:120px;height:30px;background:#fc0}.p{height:44px}</style></head><body>${out.join("")}<div style="clear:both"></div></body></html>`;
writeFileSync(OUT + "/page.html", html);
const browser = await launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.setContent(html);
const got = await page.evaluate(collect, { ids: null, mark: true });
const boxes = await page.evaluate(() => [...document.querySelectorAll(".t")].map((e) => { const r = e.closest(".cell").getBoundingClientRect(); const el = e.getAttribute("data-rv-text") ?? e.getAttribute("data-rv-graphic") ?? e.getAttribute("data-rv-box"); return { cell: [r.left + scrollX, r.top + scrollY, r.width, r.height], i: el === null ? null : Number(el) }; }));
const a = await page.screenshot({ fullPage: true, animations: "disabled" });
await page.addStyleTag({ content: ".t{color:transparent!important;background:transparent!important} img.t{opacity:0!important}" });
const b = await page.screenshot({ fullPage: true, animations: "disabled" });
const seen = await page.evaluate(async ({ a, b, boxes }) => {
  const load = async (d) => { const i = new Image(); i.src = "data:image/png;base64," + d; await i.decode(); const c = document.createElement("canvas"); c.width = i.width; c.height = i.height; const x = c.getContext("2d"); x.drawImage(i, 0, 0); return x.getImageData(0, 0, c.width, c.height); };
  const A = await load(a), B = await load(b);
  return boxes.map(({ cell: [x, y, w, h] }) => { let n = 0; for (let q = Math.round(y); q < y + h; q++) for (let p = Math.round(x); p < x + w; p++) { const o = (q * A.width + p) * 4; if (Math.abs(A.data[o] - B.data[o]) + Math.abs(A.data[o + 1] - B.data[o + 1]) + Math.abs(A.data[o + 2] - B.data[o + 2]) > 30) n++; } return n; });
}, { a: a.toString("base64"), b: b.toString("base64"), boxes });
let right = 0, notListed = 0; const wrong = {};
list.forEach((c, k) => {
  const i = boxes[k].i;
  if (i === null) { notListed++; return; }
  const says = got.items[i].shown > 0, is = seen[k] > 40; // a few pixels: the edge of a letter
  if (says === is) { right++; return; }
  const key = `${says ? "says visible, is hidden" : "SAYS HIDDEN, IS VISIBLE"} | ${c.thing} "${c.tp}" cover "${c.cp}" first ${c.first} parent "${c.par}" wrap "${c.w}"${c.same ? " same colour" : ""} (${seen[k]} px)`;
  wrong[key] = 1;
});
const w = Object.keys(wrong);
console.log(`${list.length} cases, ${notListed} not listed, right ${right}, wrong ${w.length}; visible in the picture: ${seen.filter((n) => n > 40).length}\n` + w.sort().slice(0, 45).join("\n"));
await browser.close();
