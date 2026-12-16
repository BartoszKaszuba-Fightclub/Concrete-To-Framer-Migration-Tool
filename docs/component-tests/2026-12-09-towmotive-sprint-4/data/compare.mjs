// Scores M3–M18 and the measurable requirements per width from m-<width>.json.
// node .scratch/towmotive-sprint4/compare.mjs > results.json
import { readFileSync } from "node:fs";

const DYN = new Set(JSON.parse(readFileSync(".scratch/towmotive-sprint4/dynamic.json", "utf8")));
const STARTS = [[3, "01"], [55, "02"], [105, "03"], [124, "04"], [213, "05"], [284, "06"], [428, "07"], [524, "08"], [542, "09"], [584, "10"], [592, "11"]];
const sec = (id) => { const n = Number(id.slice(2, 8)); let s = "--"; for (const [a, k] of STARTS) if (n >= a) s = k; return s; };
const px = (v) => (v === "normal" ? 0 : parseFloat(v));
const rgba = (c) => { const m = /rgba?\(([^)]+)\)/.exec(c || ""); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p[3] ?? 1]; };
const sameColor = (a, b) => { const x = rgba(a), y = rgba(b); if (!x || !y) return a === b; if (x[3] === 0 && y[3] === 0) return true; return x.every((v, i) => Math.abs(v - y[i]) <= (i === 3 ? 0.02 : 2)); };
const transparent = (c) => { const x = rgba(c); return !x || x[3] === 0; };
const fam = (f) => (f || "").split(",")[0].replace(/["']/g, "").trim().toLowerCase();
const norm = (t) => (t || "").replace(/\s+/g, " ").trim().toLowerCase();
const lh = (f) => (f.lineHeight === "normal" ? Math.round(parseFloat(f.size) * 1.2 * 10) / 10 : parseFloat(f.lineHeight));
const inter = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
const absHref = (h) => { if (!h) return null; try { return new URL(h, "https://towmotive.com/").href.replace(/\/$/, ""); } catch { return h; } };
const hasBorder = (b) => [0, 3, 4, 5].some((i) => px(b[i]) > 0) && b[1] !== "none";

const results = {};
for (const W of [1200, 810, 390]) {
  const D = JSON.parse(readFileSync(`.scratch/towmotive-sprint4/m-${W}.json`, "utf8"));
  const F = D.framer.out, L = D.live.out;
  const m = {}; const add = (k, ok, row) => { (m[k] ||= { checked: 0, pass: 0, fails: [] }); m[k].checked++; if (ok) m[k].pass++; else m[k].fails.push(row); };
  const kidsOf = (id) => D.childrenOf[id] || [];
  const isLeafText = (id) => L[id] && L[id].text && !kidsOf(id).some((c) => L[c] && L[c].shown && L[c].text);
  const fOf = (id) => F[id] || F[id + "-text"];

  // Live content that Framer leaves out at this width, and Framer content the live page hides.
  const textPairs = [];
  for (const id of Object.keys(L)) {
    if (!L[id].shown || !isLeafText(id) || sec(id) === "--") continue;
    let f = F[id + "-text"] || (F[id] && F[id].text ? F[id] : null);
    // Fallback: Framer named the text layer after an ancestor (n-000143 holds the text of live n-000144).
    if (!f) { let a = id; for (let i = 0; i < 3 && !f; i++) { a = D.parentOf[a]; if (!a) break; for (const k of [a + "-text", a]) if (!f && F[k] && norm(F[k].text) === norm(L[id].text)) f = F[k]; } }
    textPairs.push({ id, l: L[id], f, dyn: DYN.has(id) });
  }
  for (const id of Object.keys(F)) { const b = id.replace("-text", ""); if (!L[b] || !L[b].shown) add("visibility", false, { id, sec: sec(b), name: F[id].name, issue: "shown in Framer, hidden live", text: F[id].text.slice(0, 40) }); }
  for (const { id, l, f, dyn } of textPairs) {
    if (!f) { add("visibility", false, { id, sec: sec(id), issue: "shown live, missing in Framer", text: l.text.slice(0, 40) }); if (!dyn) add("content", false, { id, sec: sec(id), live: l.text.slice(0, 60), framer: "missing" }); continue; }
    add("visibility", true, {});
    const s = sec(id), lf = l.font, ff = f.font, t = l.text.slice(0, 40);
    if (!dyn) add("content", norm(l.text) === norm(f.text), { id, sec: s, live: l.text.slice(0, 60), framer: f.text.slice(0, 60) });
    add("M3", fam(lf.family) === fam(ff.family), { id, sec: s, t, live: fam(lf.family), framer: fam(ff.family) });
    add("M4", Math.abs(px(lf.size) - px(ff.size)) <= 0.5, { id, sec: s, t, live: lf.size, framer: ff.size });
    add("M5", lf.weight === ff.weight, { id, sec: s, t, live: lf.weight, framer: ff.weight });
    add("M6", Math.abs(lh(lf) - lh(ff)) <= 1, { id, sec: s, t, live: lf.lineHeight, framer: ff.lineHeight });
    add("M7", Math.abs(px(lf.letterSpacing) - px(ff.letterSpacing)) <= 0.2, { id, sec: s, t, live: lf.letterSpacing, framer: ff.letterSpacing });
    add("M11", sameColor(lf.color, ff.color), { id, sec: s, t, live: lf.color, framer: ff.color });
    if (!dyn) add("M17", l.lines === f.lines, { id, sec: s, t, live: l.lines, framer: f.lines });
    const ltag = l.head || "text", ftag = f.head || "text";
    if (ltag !== "text" || ftag !== "text") add("headings", ltag === ftag, { id, sec: s, t, live: ltag, framer: ftag });
    const lcut = l.clipped || l.textClip, fcut = f.clipped || f.textClip;
    add("M15", !fcut || lcut, { id, sec: s, t, live: lcut, framer: fcut });
  }

  // Frame pairs.
  for (const id of Object.keys(F)) {
    if (id.endsWith("-text")) continue;
    const f = F[id], l = L[id], s = sec(id);
    if (!l || !l.shown) continue;
    const frameLike = !isLeafText(id) || F[id + "-text"];
    if (frameLike) {
      // M8 padding, rendered: the inset of the matched children inside the box, on each side.
      const kids = kidsOf(id).filter((c) => L[c] && L[c].shown && L[c].box.w > 0 && fOf(c) && fOf(c).box.w > 0);
      if (kids.length && !DYN.has(id)) {
        const inset = (side) => { const B = side === "l" ? l.box : f.box; const bs = kids.map((c) => (side === "l" ? L[c] : fOf(c)).box); return [Math.min(...bs.map((b) => b.y)) - B.y, B.x + B.w - Math.max(...bs.map((b) => b.x + b.w)), B.y + B.h - Math.max(...bs.map((b) => b.y + b.h)), Math.min(...bs.map((b) => b.x)) - B.x].map((v) => Math.round(v * 10) / 10); };
        const li = inset("l"), fi = inset("f");
        if (li.some((v) => v > 0.5) || fi.some((v) => v > 0.5)) add("M8", li.every((v, i) => Math.abs(v - fi[i]) <= 2), { id, sec: s, name: f.name, live: li.join(" "), framer: fi.join(" ") });
      }
      const lFill = !transparent(l.bg), fFill = !transparent(f.bg);
      if (lFill || fFill) add("M12", lFill === fFill && sameColor(l.bg, f.bg), { id, sec: s, name: f.name, live: l.bg, framer: f.bg });
      if (l.isImg && !DYN.has(id)) add("M12", f.hasImg, { id, sec: s, name: f.name, live: "image " + l.imgSrc, framer: f.hasImg ? "image" : "no image" });
      const lb = hasBorder(l.border), fb = hasBorder(f.border);
      if (lb || fb) add("M13", lb === fb && Math.abs(px(l.border[0]) - px(f.border[0])) <= 0.5 && sameColor(l.border[2], f.border[2]), { id, sec: s, name: f.name, live: lb ? l.border.slice(0, 3).join(" ") : "none", framer: fb ? f.border.slice(0, 3).join(" ") : "none" });
      if (l.isImg && !DYN.has(id)) add("alt", (l.alt || "") === (f.alt || ""), { id, sec: s, name: f.name, live: l.alt, framer: f.alt });
    }
    if (f.clipped && !l.clipped && !frameLike) add("M15", false, { id, sec: s, name: f.name, live: "not clipped", framer: "cut by an ancestor" });
    if (!DYN.has(id)) add("box", Math.abs(l.box.w - f.box.w) <= 2 && Math.abs(l.box.h - f.box.h) <= 2 && Math.abs(l.box.x - f.box.x) <= 2, { id, sec: s, name: f.name, live: `${l.box.x},${l.box.w}x${l.box.h}`, framer: `${f.box.x},${f.box.w}x${f.box.h}` });
    const lh2 = l.href && absHref(l.href), fh = f.href && absHref(f.href);
    if (lh2 && !DYN.has(id) && !kidsOf(id).some((c) => L[c] && L[c].href === l.href)) add("links", lh2 === fh, { id, sec: s, live: lh2, framer: fh });
  }

  // M14: page-level horizontal overflow (layers that run past the viewport and are not clipped).
  const wide = D.framer.doc.wide || [];
  m.M14 = { checked: 1, pass: D.framer.doc.scrollWidth <= W ? 1 : 0, fails: wide.slice(0, 15), scrollWidth: D.framer.doc.scrollWidth, liveScrollWidth: D.live.doc.scrollWidth };

  // Spacing between siblings (M9 margin-driven, M10 gap-driven) and stacking (M18), per live parent.
  const box = (id, side) => (side === "f" ? fOf(id).box : L[id].box);
  for (const p of Object.keys(D.childrenOf)) {
    const kids = kidsOf(p).filter((c) => L[c] && L[c].shown && L[c].box.h > 0 && fOf(c) && fOf(c).box.h > 0);
    if (kids.length < 2 || kids.some((c) => DYN.has(c))) continue;
    const order = (side) => [...kids].sort((a, b) => { const A = box(a, side), B = box(b, side); return Math.abs(A.y - B.y) > Math.min(A.h, B.h) / 2 ? A.y - B.y : A.x - B.x; });
    const arr = (side, ids) => ids.slice(1).map((c, i) => { const A = box(ids[i], side), B = box(c, side); return Math.min(A.y + A.h, B.y + B.h) - Math.max(A.y, B.y) > Math.min(A.h, B.h) / 2 ? "row" : "col"; }).join(",");
    const lo = order("l"), fo = order("f");
    add("M18", lo.join() === fo.join() && arr("l", lo) === arr("f", fo), { parent: p, sec: sec(p), name: (F[p] || {}).name, live: arr("l", lo) + " | " + lo.join(" "), framer: arr("f", fo) + " | " + fo.join(" ") });
    const lp = L[p], useGap = lp && (px(lp.gap[0]) > 0 || px(lp.gap[1]) > 0);
    for (let i = 1; i < lo.length; i++) {
      const a = lo[i - 1], b = lo[i], A = box(a, "l"), B = box(b, "l"), FA = box(a, "f"), FB = box(b, "f");
      const row = arr("l", [a, b]) === "row";
      const ld = row ? B.x - (A.x + A.w) : B.y - (A.y + A.h), fd = row ? FB.x - (FA.x + FA.w) : FB.y - (FA.y + FA.h);
      const marg = [L[a].margin, L[b].margin].flat().some((v) => px(v) !== 0);
      if (!useGap && !marg) continue;
      add(useGap ? "M10" : "M9", Math.abs(ld - fd) <= 2, { parent: p, sec: sec(p), between: `${a}→${b}`, live: Math.round(ld * 10) / 10, framer: Math.round(fd * 10) / 10 });
    }
  }

  // M16: two Framer text layers that intersect when their live counterparts do not.
  const tp = textPairs.filter((x) => x.f); const bad = new Set(); m.M16 = { checked: tp.length, pass: 0, fails: [] };
  for (let i = 0; i < tp.length; i++) for (let j = i + 1; j < tp.length; j++) {
    const a = tp[i], b = tp[j]; if (sec(a.id) !== sec(b.id)) continue;
    const fo = inter(a.f.box, b.f.box), lo = inter(a.l.box, b.l.box);
    if (fo > 4 && lo <= 4) { bad.add(a.id); bad.add(b.id); m.M16.fails.push({ sec: sec(a.id), a: a.l.text.slice(0, 30), b: b.l.text.slice(0, 30), area: Math.round(fo) }); }
  }
  m.M16.pass = tp.length - bad.size;

  // Section heights: union of the boxes of each section's matched, shown layers.
  const secs = {};
  for (const id of Object.keys(F)) { const b = id.replace("-text", ""); if (!L[b] || !L[b].shown || F[id].box.h <= 0) continue; const s = sec(b); (secs[s] ||= { l: [], f: [] }); secs[s].l.push(L[b].box); secs[s].f.push(F[id].box); }
  const span = (bs) => Math.round(Math.max(...bs.map((b) => b.y + b.h)) - Math.min(...bs.map((b) => b.y)));
  m.sections = Object.keys(secs).sort().map((s) => ({ sec: s, live: span(secs[s].l), framer: span(secs[s].f) }));
  m.page = { liveHeight: D.live.doc.height, framerHeight: D.framer.doc.height, liveFonts: [...new Set(D.live.doc.fontsLoaded)], framerFonts: [...new Set(D.framer.doc.fontsLoaded)] };
  results[W] = m;
}
console.log(JSON.stringify(results, null, 1));
