#!/usr/bin/env node
// TEST ONLY. Runs the logic of NN-W-run.js through the Framer Server API (npm framer-api) from Node.
// Screenshots go to files, not into an agent's context. Only touches replicas named "bp-api-*".
//   node --env-file=.env .scratch/bp-api/api-run.mjs --out .scratch/bp-api/out --rows 09-810,09-390 [--fonts style|skip]
import { connect } from "framer-api";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, resolve } from "node:path";

const a = process.argv.slice(2);
const arg = (k, d = null) => { const i = a.indexOf(`--${k}`); return i >= 0 ? a[i + 1] : d; };
const out = arg("out"), rows = arg("rows").split(","), fonts = arg("fonts", "style");
const PROJECT = "B64kxxljgwceYGrBUPBt", BRANCH = "zy4twb3k1";
const now = () => performance.now();

const t0 = now();
const framer = await connect(PROJECT, process.env.FRAMER_TOKEN);
const timing = { connect: Math.round(now() - t0) };
const report = [];
try {
  const br = (await framer.getBranches()).find((b) => b.id === BRANCH);
  await br.switch();
  if ((await framer.getActiveBranch()).id !== BRANCH) throw new Error("not on the run branch: stop");
  const comps = await framer.getNodesWithType("ComponentNode");
  const styleCache = {};

  for (const row of rows) {
    const [NN, W] = row.split("-");
    const runFile = join(out, W, `${NN}-${W}-run.js`), text = readFileSync(runFile, "utf8");
    const DATA = JSON.parse(text.match(/\nconst DATA = (.*)\n/)[1]);
    const FIX = eval("(" + (text.match(/\nconst FIX = (\{[\s\S]*?\n\})\nconst DATA/)[1]) + ")");
    const T = {}; let t = now();
    const r = { row, refused: [], missing: [], fontsSkipped: 0, fontsStyled: 0 };

    // component and variants
    let comp = null, variants = [];
    for (const c of comps) { const k = await c.getChildren(); if (k.some((v) => v.id === DATA.primary)) { comp = c; variants = k; break; } }
    if (!comp) { r.error = "component not found"; report.push(r); continue; }
    const old = variants.find((v) => v.id !== DATA.primary && v.width === DATA.width && !v.gesture);
    if (old && !/^bp-api-/.test(old.name || "")) { r.error = `replica ${old.id} (${old.name}) exists and was not made by this test: left alone`; report.push(r); continue; }
    // No resetOverrides in this API: a clean state means a new replica.
    if (old) await framer.removeNodes([old.id]);
    const rep = await comp.addVariant(DATA.primary, { name: `bp-api-${W}-${NN}`, width: DATA.width });
    T.variant = Math.round(now() - t); t = now();

    // primary tree and replica tree; a replica layer points to its primary layer through originalId
    const prim = {}, parentOf = {}, kids = {};
    const walk = async (n, into, par) => { into[n.id] = n; if (par) parentOf[n.id] = par; const k = await n.getChildren(); kids[n.id] = k.map((c) => c.id); await Promise.all(k.map((c) => walk(c, into, n.id))); };
    const primNode = variants.find((v) => v.id === DATA.primary);
    await walk(primNode, prim, null);
    const repNodes = {}; await walk(rep, repNodes, null);
    const repOf = { [DATA.primary]: rep.id };
    for (const n of Object.values(repNodes)) if (n.originalId) repOf[n.originalId] = n.id;
    T.walk = Math.round(now() - t); t = now();

    const map = {}, labelOf = {}, spacerOf = {};
    for (const n of Object.values(prim)) {
      const m = /^(n-\d+)(?:([-\s])(.*))?$/.exec(n.name || ""); if (!m) continue;
      if (!m[2]) map[m[1]] = n.id;
      else if (m[2] === " " && /^spacer$/i.test(m[3])) spacerOf[m[1]] = n.id;
      else if (m[2] === " ") map[m[1]] ||= n.id;
      else if (m[3] === "text" || m[3] === "label") labelOf[m[1]] = n.id;
    }
    // fallback: walk the plan order (same rule as the exec program)
    const kindOf = (n) => (n.constructor.name === "TextNode" ? "text" : n.constructor.name === "FrameNode" ? "frame" : "leaf");
    const pwalk = (fid, pid, PLAN) => {
      const n = prim[fid]; if (!n || !PLAN[pid]) return;
      map[pid] ||= fid;
      const all = (kids[fid] || []).map((c) => prim[c]), want = PLAN[pid].o;
      if (PLAN[pid].k === "text" && kindOf(n) === "frame") { const tx = all.filter((c) => kindOf(c) === "text"); if (tx.length === 1) labelOf[pid] ||= tx[0].id; }
      let spare = all.length - want.length, pending = null; const kept = [];
      for (const k of all) { if (spare > 0 && kindOf(k) === "frame" && !(kids[k.id] || []).length) { pending = k.id; spare--; } else { kept.push({ k, sp: pending }); pending = null; } }
      if (kept.length !== want.length) return;
      kept.forEach(({ k, sp }, i) => { if (sp) spacerOf[want[i]] ||= sp; pwalk(k.id, want[i], PLAN); });
    };
    r.byName = Object.keys(map).length;
    if (DATA.roots.length === 1) pwalk(DATA.primary, DATA.roots[0].capture, DATA.roots[0].plan);
    else { const k = kids[DATA.primary] || []; if (k.length === DATA.roots.length) k.forEach((c, i) => pwalk(c, DATA.roots[i].capture, DATA.roots[i].plan)); }
    if (DATA.roots.length === 1) map[DATA.roots[0].capture] ||= DATA.primary;
    const total = new Set(DATA.roots.flatMap((x) => Object.keys(x.plan))).size;
    r.matched = `${Object.keys(map).length}/${total}`;
    r.replicaMapped = `${Object.keys(repOf).length}/${Object.keys(prim).length}`;
    const target = (pid) => (map[pid] ? repOf[map[pid]] : null);

    const fill = (pid, v) => {
      if (v !== "1fr") return v;
      const pp = parentOf[map[pid]]; if (!pp) return v;
      const par = repNodes[repOf[pp]] || prim[pp];
      if (!par || par.width === "auto") return null;
      return par.layout === "stack" || par.layout === "grid" ? v : "100%";
    };
    const put = async (key, nid, set) => { try { await framer.setAttributes(nid, set); r.applied = (r.applied || 0) + 1; } catch (e) { r.refused.push({ key, set, error: String(e.message || e).slice(0, 160) }); } };
    // Font size: TextNode has no fontSize attribute here. Option "style": a text style per size, copied from the layer's own style.
    const setFont = async (key, nid, font) => {
      if (fonts === "skip") { r.fontsSkipped++; return; }
      const n = repNodes[nid] || (await framer.getNode(nid));
      const cur = n && n.inlineTextStyle;
      const k = `${cur ? cur.id : "none"}|${font.fontSize}|${font.lineHeight || ""}`;
      try {
        if (!styleCache[k]) {
          const base = cur ? { font: cur.font, color: cur.color, letterSpacing: cur.letterSpacing, alignment: cur.alignment, transform: cur.transform } : {};
          styleCache[k] = await framer.createTextStyle({ ...base, name: `bp-api/${font.fontSize}-${font.lineHeight || "auto"}`, fontSize: font.fontSize, ...(font.lineHeight ? { lineHeight: font.lineHeight } : {}) });
        }
        await framer.setAttributes(nid, { inlineTextStyle: styleCache[k] }); r.fontsStyled++;
      } catch (e) { r.refused.push({ key, set: font, error: "font: " + String(e.message || e).slice(0, 160) }); }
    };
    const apply = async (key, set0, fromFix) => {
      const set = { ...set0 }; let pid = key, label = false;
      if (key.startsWith("spacer:")) { const sp = spacerOf[key.slice(7)]; return sp && repOf[sp] ? put(key, repOf[sp], set) : r.missing.push(key); }
      if (key.startsWith("name:")) { const n = Object.values(prim).find((x) => x.name === key.slice(5)); return n && repOf[n.id] ? put(key, repOf[n.id], set) : r.missing.push(key); }
      if (key.endsWith(":text")) { pid = key.slice(0, -5); label = true; }
      if (set.$order) { const order = set.$order; delete set.$order; const par = target(pid); for (const [i, c] of order.entries()) { try { await framer.setParent(target(c), par, i); } catch (e) { r.refused.push({ key, set: { $order: c }, error: String(e.message || e).slice(0, 160) }); } } }
      if (set.width) { const w = fromFix ? set.width : fill(pid, set.width); if (w == null) delete set.width; else set.width = w; }
      const font = {}; for (const f of ["fontSize", "lineHeight", "letterSpacing"]) if (f in set) { font[f] = set[f]; delete set[f]; }
      const tgt = target(pid); if (!tgt) return r.missing.push(key);
      const textId = labelOf[pid] && repOf[labelOf[pid]] ? repOf[labelOf[pid]] : tgt;
      if (label) return put(key, textId, set);
      if (font.fontSize) await setFont(key, textId, font);
      if (Object.keys(set).length) await put(key, tgt, set);
    };
    for (const [k, v] of Object.entries(DATA.patch)) await apply(k, v, false);
    for (const [k, v] of Object.entries(FIX)) await apply(k, v, true);
    T.patch = Math.round(now() - t); t = now();

    // screenshots to files
    const dir = join(out, W, "api"); mkdirSync(dir, { recursive: true });
    const ids = ["root", ...DATA.shots.filter((p) => map[p] && map[p] !== DATA.primary)];
    const shots = {};
    await Promise.all(ids.map(async (p) => {
      const nid = p === "root" ? rep.id : repOf[map[p]]; if (!nid) return;
      try { const s = await framer.screenshot(nid, { format: "png", scale: 1 }); const f = resolve(dir, `${NN}-${W}-${p}.png`); writeFileSync(f, s.data); shots[p] = f; }
      catch (e) { r.refused.push({ key: "shot:" + p, error: String(e.message || e).slice(0, 160) }); }
    }));
    T.shots = Math.round(now() - t);
    r.replica = rep.id; r.shots = shots; r.timing = T;
    writeFileSync(join(out, W, `${NN}-${W}-result.json`), JSON.stringify(r, null, 1));
    report.push(r);
    console.log(`${row}: replica ${rep.id}, matched ${r.matched}, replica layers ${r.replicaMapped}, applied ${r.applied || 0}, refused ${r.refused.length}, missing ${r.missing.length}, fonts styled ${r.fontsStyled} skipped ${r.fontsSkipped}, ms ${JSON.stringify(T)}`);
    for (const x of r.refused.slice(0, 4)) console.log("   refused", x.key, JSON.stringify(x.set || {}), x.error);
  }
} finally { await framer.disconnect(); }
timing.total = Math.round(now() - t0);
console.log("timing", JSON.stringify(timing));
