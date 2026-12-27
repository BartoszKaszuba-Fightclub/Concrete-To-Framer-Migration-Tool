// node photo-cal.mjs <keep folder> <names>   Same photo, changed in known ways, against wrong photos: which score keeps them apart?
import { readFileSync, readdirSync } from "node:fs";
const S = "/tmp/claude-1000/s/201658195381/scratchpad", L = S + "/proto2/scripts/review/lib";
const { launch } = await import(L + "/browser.mjs"); const { passesOf } = await import(L + "/graphics.mjs");
const [dir, names] = process.argv.slice(2); const b = await launch(); const all = [];
await Promise.all(names.split(",").map(async (n) => {
  const d = `${dir}/${n}`, r = JSON.parse(readFileSync(d + "/review.json")), src = JSON.parse(readFileSync(`${S}/proto2/Database/review/${r.meta.site}/1440/source.json`));
  const ps = passesOf(src.items), files = Object.fromEntries(readdirSync(d + "/graphics").filter((f) => f.startsWith("source")).map((f) => [f, readFileSync(d + "/graphics/" + f)]));
  const seen = new Set(), photos = src.items.filter((it) => it.kind === "graphic" && !it.outside && it.shown > 0 && Math.min(it.box[2], it.box[3]) >= 100 && it.box[0] + it.box[2] <= 1440 && ps.pass.has(it.i) && !ps.shared.has(it.i) && !/decoration/.test(it.name ?? "") && !seen.has(it.name) && seen.add(it.name))
    .map((it) => ({ s: it.i, name: (it.name ?? "").slice(0, 24), box: it.box, file: `source-${ps.pass.get(it.i) + 1}.png` }));
  const page = await b.newPage(); await page.route("**/*", (route) => { const f = new URL(route.request().url()).pathname.slice(1); return files[f] ? route.fulfill({ contentType: "image/png", body: files[f] }) : route.fulfill({ contentType: "text/html", body: "<html></html>" }); });
  await page.goto("https://proto.local/");
  for (const g of await page.evaluate(run, photos)) all.push({ n, ...g });
  await page.close();
}));
await b.close();
const KEYS = Object.keys(all[0].v), kinds = [...new Set(all.map((x) => x.kind))];
console.log("kind".padEnd(16) + KEYS.map((k) => k.padStart(18)).join(""));
for (const k of kinds) { const list = all.filter((x) => x.kind === k); console.log(`${k} (${list.length})`.padEnd(16) + KEYS.map((m) => { const v = list.map((x) => x.v[m]).sort((p, q) => p - q); return (k.startsWith("WRONG") ? `max ${v.at(-1).toFixed(2)} 95% ${v[Math.floor(v.length * 0.95)].toFixed(2)}` : `min ${v[0].toFixed(2)} 5% ${v[Math.floor(v.length * 0.05)].toFixed(2)}`).padStart(18); }).join("")); }
if (process.env.LIST) for (const x of all.filter((x) => x.kind.startsWith("WRONG")).sort((p, q) => q.v[process.env.LIST] - p.v[process.env.LIST]).slice(0, 14)) console.log(x.n, x.kind, x.a, "|", x.b, KEYS.map((k) => k + " " + x.v[k].toFixed(2)).join("  "));

async function run(photos) {
  const BG = [126, 150, 132], LEVEL = 24, M = 24, imgs = {};
  for (const f of new Set(photos.map((p) => p.file))) { const i = new Image(); i.src = "https://proto.local/" + f; await i.decode(); imgs[f] = i; }
  const crop = (p, change = (c) => c, w = Math.round(p.box[2]), h = Math.round(p.box[3])) => {
    const base = document.createElement("canvas"); base.width = Math.round(p.box[2]); base.height = Math.round(p.box[3]); base.getContext("2d").drawImage(imgs[p.file], -Math.round(p.box[0]), -Math.round(p.box[1]));
    const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d", { willReadFrequently: true }); x.imageSmoothingQuality = "high"; x.fillStyle = `rgb(${BG})`; x.fillRect(0, 0, w, h); change(x, base, w, h); 
    return { w, h, d: x.getImageData(0, 0, w, h).data };
  };
  const plain = (x, b) => x.drawImage(b, 0, 0);
  const zoom = (f, dx = 0, dy = 0) => (x, b, w, h) => x.drawImage(b, (w - w * f) / 2 + dx * w, (h - h * f) / 2 + dy * h, w * f, h * f);
  const cut = (c, x0, y0, W, H) => ({ ...c, x0, y0, W, H });
  const mask = (c) => { const m = new Uint8Array(c.w * c.h); let x0 = c.w, y0 = c.h, x1 = -1, y1 = -1; for (let i = 0; i < m.length; i++) { const p = i * 4; if (Math.max(Math.abs(c.d[p] - BG[0]), Math.abs(c.d[p + 1] - BG[1]), Math.abs(c.d[p + 2] - BG[2])) > LEVEL) { m[i] = 1; const x = i % c.w, y = (i - x) / c.w; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } } return { ...c, m, x0, y0, W: x1 - x0 + 1, H: y1 - y0 + 1 }; };
  const cells = (c, n = M, k = M) => { const col = new Float32Array(n * k * 3), on = new Float32Array(n * k); for (let j = 0; j < k; j++) for (let i = 0; i < n; i++) { const xa = Math.floor(c.x0 + (i * c.W) / n), xb = Math.max(xa + 1, Math.floor(c.x0 + ((i + 1) * c.W) / n)), ya = Math.floor(c.y0 + (j * c.H) / k), yb = Math.max(ya + 1, Math.floor(c.y0 + ((j + 1) * c.H) / k)); let r = 0, g = 0, b = 0, q = 0, t = 0; for (let y = ya; y < yb; y++) for (let x = xa; x < xb; x++) { t++; if (x < 0 || y < 0 || x >= c.w || y >= c.h || !c.m[y * c.w + x]) continue; const p = (y * c.w + x) * 4; r += c.d[p]; g += c.d[p + 1]; b += c.d[p + 2]; q++; } const o = j * n + i; on[o] = q / t; if (q) { col[o * 3] = r / q; col[o * 3 + 1] = g / q; col[o * 3 + 2] = b / q; } } return { col, on, n, k }; };
  const vec = (r, g, b, w) => { const y = 0.299 * r + 0.587 * g + 0.114 * b; return [y, w * (r - y), w * (b - y)]; };
  // colour correlation over the cells drawn in both, times the shared shape. need: the least share of the drawn cells
  const score = (P, Q, w, dx = 0, dy = 0, all = false) => { let both = 0, either = 0, ss = 0, tt = 0, st = 0, np = 0, nq = 0; const s = [0, 0, 0], q = [0, 0, 0];
    for (let j = 0; j < P.k; j++) for (let i = 0; i < P.n; i++) { const a = j * P.n + i, x = i - dx, y = j - dy, inside = x >= 0 && y >= 0 && x < Q.n && y < Q.k, b = y * Q.n + x; const u = P.on[a] > 0.5, v = inside && Q.on[b] > 0.5; if (!inside && !all) continue; if (u || v) either++; if (!u || !v) continue; both++; const e = vec(P.col[a * 3], P.col[a * 3 + 1], P.col[a * 3 + 2], w), f = vec(Q.col[b * 3], Q.col[b * 3 + 1], Q.col[b * 3 + 2], w); for (let k = 0; k < 3; k++) { s[k] += e[k]; q[k] += f[k]; ss += e[k] * e[k]; tt += f[k] * f[k]; st += e[k] * f[k]; } }
    if (both < 60) return 0; const cov = st - (s[0] * q[0] + s[1] * q[1] + s[2] * q[2]) / both, va = ss - (s[0] ** 2 + s[1] ** 2 + s[2] ** 2) / both, vb = tt - (q[0] ** 2 + q[1] ** 2 + q[2] ** 2) / both; return { v: va > 0 && vb > 0 ? (cov / Math.sqrt(va * vb)) * (both / either) : 0, both }; };
  const val = (x) => (x ? x.v : 0);
  const compare = (a, b) => {
    const A = mask(a), B = mask(b), Sa = cells(A), Sb = cells(B), w = Math.min(a.w, b.w), h = Math.min(a.h, b.h);
    const mid = (c) => cut(c, (c.w - w) / 2, (c.h - h) / 2, w, h); const Ca = cells(mid(A)), Cb = cells(mid(B));
    const drawn = Ca.on.filter((v) => v > 0.5).length;
    const o = {}; for (const [k, W] of [["w1", 1], ["w2", 2]]) { o[k] = Math.max(val(score(Sa, Sb, W)), val(score(Ca, Cb, W)));
      // a search: b drawn 0.7 to 1.4 times as large, moved by up to a quarter; at least 60 % of the drawn cells must lie on each other
      let best = o[k]; for (const f of [0.7, 0.77, 0.84, 0.92, 1, 1.09, 1.19, 1.3, 1.42]) { const W2 = w * f, H2 = h * f, Q = cells(cut(B, b.w / 2 - W2 / 2, b.h / 2 - H2 / 2, W2, H2)); for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) { const g = score(Ca, Q, W, dx, dy, false); if (g && g.both >= 0.6 * drawn && g.v > best) best = g.v; } } o[k + "+search"] = best; }
    return o;
  };
  const out = [], push = (kind, a, b, x, y) => out.push({ kind, a, b, v: compare(x, y) });
  for (const p of photos) { const a = crop(p, plain), w = a.w, h = a.h;
    push("same", p.name, "", a, crop(p, plain));
    for (const f of [1.05, 1.1, 1.2, 1.3]) push("zoom " + f, p.name, "", a, crop(p, zoom(f)));
    push("smaller 0.85", p.name, "", a, crop(p, zoom(0.85))); push("moved 5 %", p.name, "", a, crop(p, zoom(1, 0.05, 0.03))); push("moved 10 %", p.name, "", a, crop(p, zoom(1, 0.1, 0.05)));
    push("dimmed", p.name, "", a, crop(p, (x, b) => { const t = document.createElement("canvas"); t.width = w; t.height = h; const c = t.getContext("2d"); c.filter = "brightness(0.55)"; c.drawImage(b, 0, 0); x.drawImage(t, 0, 0); const im = x.getImageData(0, 0, w, h), o = b.getContext("2d").getImageData(0, 0, w, h).data; for (let i = 0; i < w * h * 4; i += 4) if (Math.max(Math.abs(o[i] - BG[0]), Math.abs(o[i + 1] - BG[1]), Math.abs(o[i + 2] - BG[2])) <= LEVEL) { im.data[i] = BG[0]; im.data[i + 1] = BG[1]; im.data[i + 2] = BG[2]; } x.putImageData(im, 0, 0); }));
    push("narrower box", p.name, "", a, crop(p, (x, b, W) => x.drawImage(b, -(w - W) / 2, 0), Math.round(w * 0.85)));
    push("WRONG mirror", p.name, "mirrored", a, crop(p, (x, b) => { x.translate(w, 0); x.scale(-1, 1); x.drawImage(b, 0, 0); }));
    for (const q of photos) if (q !== p && Math.abs(Math.log((q.box[2] / q.box[3]) / (p.box[2] / p.box[3]))) < 0.35) push("WRONG photo", p.name, q.name, a, crop(q, plain)); }
  return out;
}
