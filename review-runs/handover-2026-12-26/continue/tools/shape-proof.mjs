// node paint-proof.mjs <lib folder>   Hundreds of small stacking cases on one page. Hide the thing: do the pixels change?
// collect() must call it visible exactly then.
import { writeFileSync } from "node:fs";
const L = process.argv[2], OUT = "/tmp/claude-1000/s/201658195381/scratchpad/paint";
const { launch } = await import(L + "/browser.mjs"); const { collect } = await import(L + "/collect.mjs");
const list = [], out = [];
// a cover that is painted later over a thing, in many shapes; the thing stands in a corner, in the middle, or is as large as the cover
const shapes = {
  plain: "", "round 8": "border-radius:8px;", "round 50%": "border-radius:50%;", "round 40": "border-radius:40px;", "round one corner": "border-radius:60px 0 0 0;",
  "turned 45": "transform:rotate(45deg);", "turned 90": "transform:rotate(90deg);", "turned 180": "transform:rotate(180deg);", "rotate property": "rotate:30deg;", "skewed": "transform:skewY(-20deg);", "scaled": "transform:scale(0.8);",
  "clip-path triangle": "clip-path:polygon(0 0,100% 0,0 100%);", "mask fade": "mask-image:linear-gradient(90deg,#000 40%,transparent 60%);", multiply: "mix-blend-mode:multiply;", "filter opacity": "filter:opacity(0.4);", "content box": "padding:30px;background-clip:content-box;box-sizing:border-box;", "opacity .5": "opacity:.5;", "see-through": "background:rgba(255,204,0,.5);", "3d turn": "transform:perspective(200px) rotateY(60deg);",
};
const places = { "top left": "left:0;top:0;", "top right": "right:0;top:0;", "bottom left": "left:0;bottom:0;", "bottom right": "right:0;bottom:0;", middle: "left:45px;top:45px;", "near the corner": "left:10px;top:10px;" };
const kinds = { text: () => ["div", "font:12px/14px sans-serif;", "ab"], img: () => ["img", "width:20px;height:14px;"], box: () => ["div", "width:20px;height:14px;background:#00c;"], "round box": () => ["div", "width:20px;height:20px;background:#00c;border-radius:50%;"], "large box": () => ["div", "width:120px;height:120px;background:#00c;"], "large round box": () => ["div", "width:120px;height:120px;background:#00c;border-radius:50%;"], "large box round 8": () => ["div", "width:120px;height:120px;background:#00c;border-radius:8px;"], "box with shadow": () => ["div", "width:20px;height:14px;background:#00c;box-shadow:0 0 6px #000;"] };
for (const [sn, shape] of Object.entries(shapes)) for (const holder of ["", "in"]) for (const [pn, place] of Object.entries(places)) for (const [kn, make] of Object.entries(kinds)) {
  if (kn.startsWith("large") && pn !== "top left") continue;
  const k = list.length;
  list.push({ thing: kn, tp: pn, cp: sn, par: holder ? "shape on the parent" : "", w: "", first: "thing" });
  const [tag, st, word] = make();
  const inner = tag === "img" ? `<img class="t" data-k="${k}" alt="p${k}" style="position:absolute;${place}${st}" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='14'%3E%3Crect width='20' height='14' fill='%230a0'/%3E%3C/svg%3E">` : `<div class="t" data-k="${k}" style="position:absolute;${place}${st}">${word || ""}</div>`;
  const same = Math.floor(k / 5) % 2 === 1; list[k].w = same ? "same colour" : "";
  const base = `position:absolute;left:0;top:0;width:120px;height:120px;background:${same ? "#eee" : "#fc0"};`;
  const own = /background|padding/.test(shape); // these say nothing on a parent
  const cover = holder ? `<div style="position:absolute;left:0;top:0;width:120px;height:120px;${own ? "" : shape}${/border-radius/.test(shape) ? "overflow:hidden;" : ""}"><div style="${base}${own ? shape : ""}"></div></div>` : `<div class="c" style="${base}${shape}"></div>`;
  out.push(`<div class="cell"><div class="p">${inner}${cover}</div></div>`);
}
const html = `<!doctype html><html><head><style>body{margin:0;background:#fff;font:16px/30px sans-serif;width:1440px}.cell{position:relative;isolation:isolate;float:left;width:160px;height:160px;overflow:hidden;background:#eee}.t{display:block;color:#c00}.p{position:absolute;left:20px;top:20px;width:120px;height:120px}</style></head><body>${out.join("")}<div style="clear:both"></div></body></html>`;
writeFileSync(OUT + "/shapes.html", html);
const browser = await launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.setContent(html);
const got = await page.evaluate(collect, { ids: null, mark: true });
const boxes = await page.evaluate(() => [...document.querySelectorAll(".t")].map((e) => { const r = e.closest(".cell").getBoundingClientRect(); const el = e.getAttribute("data-rv-text") ?? e.getAttribute("data-rv-graphic") ?? e.getAttribute("data-rv-box"); return { cell: [r.left + scrollX, r.top + scrollY, r.width, r.height], i: el === null ? null : Number(el) }; }));
const a = await page.screenshot({ fullPage: true, animations: "disabled" });
await page.addStyleTag({ content: ".t{color:transparent!important;background:transparent!important;box-shadow:none!important} img.t{opacity:0!important}" });
const b = await page.screenshot({ fullPage: true, animations: "disabled" });
const seen = await page.evaluate(async ({ a, b, boxes }) => {
  const load = async (d) => { const i = new Image(); i.src = "data:image/png;base64," + d; await i.decode(); const c = document.createElement("canvas"); c.width = i.width; c.height = i.height; const x = c.getContext("2d"); x.drawImage(i, 0, 0); return x.getImageData(0, 0, c.width, c.height); };
  const A = await load(a), B = await load(b);
  const differs = (p, q) => { const o = (q * A.width + p) * 4; return Math.abs(A.data[o] - B.data[o]) + Math.abs(A.data[o + 1] - B.data[o + 1]) + Math.abs(A.data[o + 2] - B.data[o + 2]) > 30; };
  // a pixel counts when it changes together with its neighbours to the right and below: the soft edge of an equal shape is one pixel wide
  return boxes.map(({ cell: [x, y, w, h] }) => { let n = 0; for (let q = Math.round(y); q < y + h - 1; q++) for (let p = Math.round(x); p < x + w - 1; p++) if (differs(p, q) && differs(p + 1, q) && differs(p, q + 1) && differs(p + 1, q + 1)) n++; return n; });
}, { a: a.toString("base64"), b: b.toString("base64"), boxes });
let right = 0, notListed = 0; const wrong = {};
list.forEach((c, k) => {
  const i = boxes[k].i;
  if (i === null) { notListed++; return; }
  const says = got.items[i].shown > 0, is = seen[k] > 6;
  if (says === is) { right++; return; }
  const key = `${says ? "says visible, is hidden" : "SAYS HIDDEN, IS VISIBLE"} | ${c.thing} "${c.tp}" cover "${c.cp}" first ${c.first} parent "${c.par}" wrap "${c.w}" (${seen[k]} px)`;
  wrong[key] = 1;
});
const w = Object.keys(wrong);
console.log(`${list.length} cases, ${notListed} not listed, right ${right}, wrong ${w.length}; visible in the picture: ${seen.filter((n) => n > 6).length}\n` + w.sort().slice(0, 90).join("\n"));
await browser.close();
