// node photo-proto.mjs <keep folder> <names,comma> [min px]   Scores right and wrong photo pairs with several measures, on the pictures of the graphics alone.
import { readFileSync, existsSync, readdirSync } from "node:fs";
const S = "/tmp/claude-1000/s/201658195381/scratchpad", L = S + "/proto2/scripts/review/lib";
const { launch } = await import(L + "/browser.mjs"); const { passesOf } = await import(L + "/graphics.mjs");
const [dir, names, min = "100"] = process.argv.slice(2);
const SITE = (s) => `${S}/proto2/Database/review/${s}/1440/source.json`;
const b = await launch(); const all = [];
await Promise.all(names.split(",").map(async (n) => {
  const d = `${dir}/${n}`, r = JSON.parse(readFileSync(d + "/review.json")), build = JSON.parse(readFileSync(d + "/build.json")), src = JSON.parse(readFileSync(SITE(r.meta.site)));
  const ps = passesOf(src.items), pb = passesOf(build.items);
  const files = Object.fromEntries(readdirSync(d + "/graphics").map((f) => [f, readFileSync(d + "/graphics/" + f)]));
  const right = r.checks.filter((c) => c.measure === "graphic-right" && c.b !== null && c.b !== undefined && Number.isFinite(parseFloat(c.actual)))
    .map((c) => ({ s: c.s, b: c.b, old: parseFloat(c.actual) })).filter((p) => Math.min(...src.items[p.s].box.slice(2), ...build.items[p.b].box.slice(2)) >= Number(min) && !ps.shared.has(p.s) && !pb.shared.has(p.b));
  const pairs = [];
  for (const x of right) for (const y of right) if (x.s === y.s || (src.items[x.s].name ?? '') !== (src.items[y.s].name ?? '')) pairs.push({ s: x.s, b: y.b, same: x.s === y.s, sBox: src.items[x.s].box, bBox: build.items[y.b].box, sFile: `source-${ps.pass.get(x.s) + 1}.png`, bFile: `build-${pb.pass.get(y.b) + 1}.png`, sName: (src.items[x.s].name ?? "").slice(0, 30), bName: (src.items[y.s].name ?? "").slice(0, 30) });
  const page = await b.newPage(); await page.route("**/*", (route) => { const f = new URL(route.request().url()).pathname.slice(1); return files[f] ? route.fulfill({ contentType: "image/png", body: files[f] }) : route.fulfill({ contentType: "text/html", body: "<html></html>" }); });
  await page.goto("https://proto.local/");
  const got = await page.evaluate(score, pairs);
  got.forEach((g, i) => all.push({ n, ...pairs[i], ...g }));
  await page.close();
}));
await b.close();
const KEYS = ["rgb_a", "rgb_m", "w1_m", "w2_a", "w2_m", "w3_m"]; const show = (x) => `${x.n} ${x.s}->${x.b} ${x.sName} | ${x.bName}  ${KEYS.map((k) => k + " " + x[k]?.toFixed(2)).join(" ")}`;
for (const key of KEYS) {
  const right = all.filter((x) => x.same && x[key] != null).sort((p, q) => p[key] - q[key]), wrong = all.filter((x) => !x.same && x[key] != null).sort((p, q) => q[key] - p[key]);
  console.log(`\n== ${key}: ${right.length} right pairs, lowest ${right.slice(0, 8).map((x) => x[key].toFixed(2)).join(" ")}; ${wrong.length} wrong pairs, highest ${wrong.slice(0, 10).map((x) => x[key].toFixed(2)).join(" ")}`);
  if (process.env.SHOW === key) { console.log("lowest right"); right.slice(0, 10).forEach((x) => console.log("  " + show(x))); console.log("highest wrong"); wrong.slice(0, 14).forEach((x) => console.log("  " + show(x))); }
}

// ---- in the page
async function score(pairs) {
  const BG = [126, 150, 132], LEVEL = 24, N = 20;
  const load = (u) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; });
  const ctx = {};
  for (const f of new Set(pairs.flatMap((p) => [p.sFile, p.bFile]))) { const i = await load("https://proto.local/" + f), c = document.createElement("canvas"); c.width = i.naturalWidth; c.height = i.naturalHeight; const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(i, 0, 0); ctx[f] = x; }
  // the drawing in a box: its pixels as the difference from the background
  const cut = (f, box) => {
    const [x, y] = [Math.round(box[0]), Math.round(box[1])], w = Math.max(1, Math.round(box[2])), h = Math.max(1, Math.round(box[3]));
    const d = ctx[f].getImageData(x, y, w, h).data; let x0 = w, y0 = h, x1 = -1, y1 = -1; const m = new Uint8Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const p = (j * w + i) * 4; if (!d[p + 3]) continue; if (Math.max(Math.abs(d[p] - BG[0]), Math.abs(d[p + 1] - BG[1]), Math.abs(d[p + 2] - BG[2])) > LEVEL) { m[j * w + i] = 1; if (i < x0) x0 = i; if (i > x1) x1 = i; if (j < y0) y0 = j; if (j > y1) y1 = j; } }
    return x1 < 0 ? null : { d, m, w, x0, y0, W: x1 - x0 + 1, H: y1 - y0 + 1 };
  };
  // cells of `size` px over the drawing: mean colour of the drawn pixels, and the drawn share
  const cells = (c, cw, ch) => {
    const nx = Math.max(1, Math.round(c.W / cw)), ny = Math.max(1, Math.round(c.H / ch)), col = new Float32Array(nx * ny * 3), on = new Float32Array(nx * ny);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const xa = c.x0 + Math.floor((i * c.W) / nx), xb = Math.max(xa + 1, c.x0 + Math.floor(((i + 1) * c.W) / nx)), ya = c.y0 + Math.floor((j * c.H) / ny), yb = Math.max(ya + 1, c.y0 + Math.floor(((j + 1) * c.H) / ny));
      let r = 0, g = 0, b = 0, n = 0, t = 0;
      for (let y = ya; y < yb; y++) for (let x = xa; x < xb; x++) { t++; if (!c.m[y * c.w + x]) continue; const p = (y * c.w + x) * 4; r += c.d[p]; g += c.d[p + 1]; b += c.d[p + 2]; n++; }
      const k = j * nx + i; on[k] = n / t; if (n) { col[k * 3] = r / n; col[k * 3 + 1] = g / n; col[k * 3 + 2] = b / n; }
    }
    return { nx, ny, col, on };
  };
  // agreement of two cell sets with b moved by (dx, dy): colour correlation over the cells drawn in both, times the shared shape
  const agree = (a, b, dx, dy, need) => {
    let both = 0, either = 0; const s = [0, 0, 0], t = [0, 0, 0]; let ss = 0, tt = 0, st = 0;
    const x0 = Math.max(0, dx), x1 = Math.min(a.nx, b.nx + dx), y0 = Math.max(0, dy), y1 = Math.min(a.ny, b.ny + dy);
    if (x1 <= x0 || y1 <= y0) return null;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const i = y * a.nx + x, j = (y - dy) * b.nx + (x - dx); const p = a.on[i] > 0.5, q = b.on[j] > 0.5; if (p || q) either++; if (!p || !q) continue; both++;
      for (let k = 0; k < 3; k++) { const u = a.col[i * 3 + k], v = b.col[j * 3 + k]; s[k] += u; t[k] += v; ss += u * u; tt += v * v; st += u * v; } }
    if (both < need) return null;
    const cov = st - (s[0] * t[0] + s[1] * t[1] + s[2] * t[2]) / both, va = ss - (s[0] ** 2 + s[1] ** 2 + s[2] ** 2) / both, vb = tt - (t[0] ** 2 + t[1] ** 2 + t[2] ** 2) / both;
    const md = Math.sqrt(((s[0] - t[0]) ** 2 + (s[1] - t[1]) ** 2 + (s[2] - t[2]) ** 2) / 3) / both; // difference of the mean colour
    return { r: va > 0 && vb > 0 ? cov / Math.sqrt(va * vb) : 0, shape: both / either, both, md };
  };
  const brightnessCorr = (a, b) => { // the old way: 24 x 24 brightness over the drawings, background cells counted
    const g = (c) => { const e = cells(c, c.W / 24, c.H / 24), o = []; for (let k = 0; k < e.on.length; k++) { const q = e.on[k]; const l = (x) => 0.299 * x[0] + 0.587 * x[1] + 0.114 * x[2]; o.push(q * l([e.col[k * 3], e.col[k * 3 + 1], e.col[k * 3 + 2]]) + (1 - q) * l(BG)); } return o; };
    const p = g(a), q = g(b); if (p.length !== q.length) return null; const mp = p.reduce((s, v) => s + v, 0) / p.length, mq = q.reduce((s, v) => s + v, 0) / q.length; let c = 0, vp = 0, vq = 0; for (let i = 0; i < p.length; i++) { c += (p[i] - mp) * (q[i] - mq); vp += (p[i] - mp) ** 2; vq += (q[i] - mq) ** 2; } return c / Math.sqrt(vp * vq);
  };
  const cutOnce2 = (f, box) => { const c = cutOnce(f, box); const W = Math.max(1, Math.round(box[2])), H = Math.max(1, Math.round(box[3])); return c ? { ...c, x0: 0, y0: 0, W, H } : { d: new Uint8ClampedArray(W * H * 4), m: new Uint8Array(W * H), w: W, x0: 0, y0: 0, W, H }; };
  const cache = new Map(); const cutOnce = (f, box) => { const k = f + box; if (!cache.has(k)) cache.set(k, cut(f, box)); return cache.get(k); };
  const cellCache = new Map(); const cellsOnce = (c, key, a, b) => { const k = `${key}|${a.toFixed(3)}|${b.toFixed(3)}`; if (!cellCache.has(k)) cellCache.set(k, cells(c, a, b)); return cellCache.get(k); };
  return pairs.map((p) => {
    const a = cutOnce(p.sFile, p.sBox), b = cutOnce(p.bFile, p.bBox); if (!a || !b) return {};
    const unit = Math.max(a.W, a.H) / N, A = cellsOnce(a, "s" + p.s, unit, unit); const drawnA = A.on.filter((v) => v > 0.5).length;
    const vec = (c, w) => { const y = 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]; return w ? [y, w * (c[0] - y), w * (c[2] - y)] : c; };
    const score = (P, Q, w) => { let both = 0, either = 0, ss = 0, tt = 0, st = 0; const s = [0, 0, 0], q = [0, 0, 0];
      for (let i = 0; i < P.on.length; i++) { const u = P.on[i] > 0.5, v = Q.on[i] > 0.5; if (u || v) either++; if (!u || !v) continue; both++; const x = vec([P.col[i * 3], P.col[i * 3 + 1], P.col[i * 3 + 2]], w), y = vec([Q.col[i * 3], Q.col[i * 3 + 1], Q.col[i * 3 + 2]], w); for (let k = 0; k < 3; k++) { s[k] += x[k]; q[k] += y[k]; ss += x[k] * x[k]; tt += y[k] * y[k]; st += x[k] * y[k]; } }
      if (both < 10) return 0; const cov = st - (s[0] * q[0] + s[1] * q[1] + s[2] * q[2]) / both, va = ss - (s[0] ** 2 + s[1] ** 2 + s[2] ** 2) / both, vb = tt - (q[0] ** 2 + q[1] ** 2 + q[2] ** 2) / both; return va > 0 && vb > 0 ? (cov / Math.sqrt(va * vb)) * (both / either) : 0; };
    const M = 24; const Sa = cells(a, a.W / M, a.H / M), Sb = cells(b, b.W / M, b.H / M);
    // same scale, centres of the visible boxes on each other, the part that both have
    const w = Math.min(p.sBox[2], p.bBox[2]), h = Math.min(p.sBox[3], p.bBox[3]);
    const mid = (f, box) => cutOnce2(f, [box[0] + (box[2] - w) / 2, box[1] + (box[3] - h) / 2, w, h]);
    const Ca = cells(mid(p.sFile, p.sBox), w / M, h / M), Cb = cells(mid(p.bFile, p.bBox), w / M, h / M);
    const o = {}; for (const [k, ww] of [["rgb", 0], ["w1", 1], ["w2", 2], ["w3", 3]]) { o[k + "_a"] = score(Sa, Sb, ww); o[k + "_m"] = Math.max(o[k + "_a"], score(Ca, Cb, ww)); }
    return o;
  });
}
