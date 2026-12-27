// node paint-proof.mjs <lib folder>   Hundreds of small stacking cases on one page. Hide the thing: do the pixels change?
// collect() must call it visible exactly then.
import { writeFileSync } from "node:fs";
const L = process.argv[2], OUT = "/tmp/claude-1000/s/201658195381/scratchpad/paint";
const { launch } = await import(L + "/browser.mjs"); const { collect } = await import(L + "/collect.mjs");
const list = [], out = [], css = [];
const owners = { plain: "", relative: "position:relative;", "relative z0": "position:relative;z-index:0;", "relative z1": "position:relative;z-index:1;", isolated: "position:relative;isolation:isolate;", "see-through": "position:relative;opacity:.99;", flex: "position:relative;display:flex;" };
const zs = { auto: "", "-1": "z-index:-1;", 0: "z-index:0;", 1: "z-index:1;" };
const childPos = { "": "", relative: "position:relative;", "relative z1": "position:relative;z-index:1;", "relative z-1": "position:relative;z-index:-1;" };
const childs = { text: "font:12px/14px sans-serif;width:60px;", box: "width:60px;height:20px;background:#00c;", img: "width:60px;height:20px;" };
for (const [on, os] of Object.entries(owners)) for (const back of ["", "background:#fc0;", "background:#eee;"]) for (const which of ["before", "after"]) for (const [zn, z] of Object.entries(zs)) for (const [cn, cp] of Object.entries(childPos)) for (const [kn, ks] of Object.entries(childs)) for (const role of ["pseudo covers", "pseudo is the thing"]) {
  if (role === "pseudo is the thing" && kn !== "box") continue;
  const k = list.length;
  list.push({ thing: role === "pseudo covers" ? kn : "pseudo", tp: cn, cp: `${which} z ${zn}`, par: on, w: back, first: role });
  const thing = role === "pseudo covers";
  css.push(`.o${k}::${which}{content:"";position:absolute;left:20px;top:20px;${z}${thing ? "width:110px;height:60px;background:" + (k % 2 ? "#eee" : "#0c8") : "width:40px;height:14px;background:#c0c"}}`);
  const inner = thing ? (kn === "img" ? `<img class="t" alt="p${k}" style="${ks}${cp}" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='60' height='20'%3E%3Crect width='60' height='20' fill='%230a0'/%3E%3C/svg%3E">` : `<div class="t" style="${ks}${cp}">${kn === "text" ? "abcd" : ""}</div>`) : `<div class="k" style="${ks}height:30px;${cp}background:${k % 2 ? "#eee" : "#0c8"};"></div>`;
  // the owner starts at the same corner as the pseudo-element, whether it is its containing block or the cell is
  const at = os ? "margin:-20px 0 0 -20px;padding:20px 0 0 20px;" : "";
  out.push(`<div class="cell"><div class="p"><div class="o o${k}${thing ? "" : " t2"}" data-w="${which}" style="${os}${back}${at}width:110px;height:60px;box-sizing:content-box;">${inner}</div></div></div>`);
}
const html = `<!doctype html><html><head><style>body{margin:0;background:#fff;font:16px/30px sans-serif;width:1440px}.cell{position:relative;isolation:isolate;float:left;width:160px;height:160px;overflow:hidden;background:#eee}.t{display:block;color:#c00}.p{padding:20px}${css.join("")}</style></head><body>${out.join("")}<div style="clear:both"></div></body></html>`;
writeFileSync(OUT + "/pseudo.html", html);
const browser = await launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.setContent(html);
const got = await page.evaluate(collect, { ids: null, mark: true });
const boxes = await page.evaluate(() => [...document.querySelectorAll(".t, .t2")].map((e) => { const r = e.closest(".cell").getBoundingClientRect(); const el = e.classList.contains("t2") ? e.getAttribute("data-rv-" + e.dataset.w) : e.getAttribute("data-rv-text") ?? e.getAttribute("data-rv-graphic") ?? e.getAttribute("data-rv-box"); return { cell: [r.left + scrollX, r.top + scrollY, r.width, r.height], i: el === null ? null : Number(el) }; }));
const a = await page.screenshot({ fullPage: true, animations: "disabled" });
await page.addStyleTag({ content: ".t{color:transparent!important;background:transparent!important;box-shadow:none!important} img.t{opacity:0!important} .t2::before,.t2::after{background:transparent!important}" });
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
