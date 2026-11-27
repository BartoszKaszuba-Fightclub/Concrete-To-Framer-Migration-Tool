// Section 07 at 390: apply the patch list to the replica, then sweep overflow.
// Set REPLICA to the real replica id (the variant program 1 made, after Framer renamed it).
// Status from the script: needs-worker, blockers listed in 07.json. Patch what is listed, the worker handles the rest.
const REPLICA = "__REPLICA__"
const DATA = {"primary":"WYjinsmtt","roots":[{"root":"cmp-041","capture":"n-000428","plan":{"n-000428":{"k":"frame","o":["n-000429"]},"n-000429":{"k":"frame","o":["n-000430"]},"n-000430":{"k":"frame","o":["n-000432"]},"n-000432":{"k":"frame","o":["n-000433"]},"n-000433":{"k":"frame","o":["n-000434","n-000445","n-000517"]},"n-000434":{"k":"frame","o":["n-000435"]},"n-000435":{"k":"frame","o":["n-000436"]},"n-000436":{"k":"frame","o":["n-000437"]},"n-000437":{"k":"frame","o":["n-000439","n-000441"]},"n-000439":{"k":"text","o":[]},"n-000441":{"k":"text","o":[]},"n-000445":{"k":"frame","o":["n-000446"]},"n-000446":{"k":"frame","o":["n-000446/row1","n-000446/row2","n-000446/row3"]},"n-000446/row1":{"k":"frame","o":["n-000447","n-000454","n-000461","n-000468"]},"n-000446/row2":{"k":"frame","o":["n-000475","n-000482","n-000489","n-000496"]},"n-000446/row3":{"k":"frame","o":["n-000503","n-000510"]},"n-000447":{"k":"frame","o":["n-000448"]},"n-000448":{"k":"frame","o":["n-000449"]},"n-000449":{"k":"frame","o":["n-000450","n-000451","n-000453"]},"n-000450":{"k":"leaf","o":[]},"n-000451":{"k":"text","o":[]},"n-000453":{"k":"leaf","o":[]},"n-000454":{"k":"frame","o":["n-000455"]},"n-000455":{"k":"frame","o":["n-000456"]},"n-000456":{"k":"frame","o":["n-000457","n-000458","n-000460"]},"n-000457":{"k":"leaf","o":[]},"n-000458":{"k":"text","o":[]},"n-000460":{"k":"leaf","o":[]},"n-000461":{"k":"frame","o":["n-000462"]},"n-000462":{"k":"frame","o":["n-000463"]},"n-000463":{"k":"frame","o":["n-000464","n-000465","n-000467"]},"n-000464":{"k":"leaf","o":[]},"n-000465":{"k":"text","o":[]},"n-000467":{"k":"leaf","o":[]},"n-000468":{"k":"frame","o":["n-000469"]},"n-000469":{"k":"frame","o":["n-000470"]},"n-000470":{"k":"frame","o":["n-000471","n-000472","n-000474"]},"n-000471":{"k":"leaf","o":[]},"n-000472":{"k":"text","o":[]},"n-000474":{"k":"leaf","o":[]},"n-000475":{"k":"frame","o":["n-000476"]},"n-000476":{"k":"frame","o":["n-000477"]},"n-000477":{"k":"frame","o":["n-000478","n-000479","n-000481"]},"n-000478":{"k":"leaf","o":[]},"n-000479":{"k":"text","o":[]},"n-000481":{"k":"leaf","o":[]},"n-000482":{"k":"frame","o":["n-000483"]},"n-000483":{"k":"frame","o":["n-000484"]},"n-000484":{"k":"frame","o":["n-000485","n-000486","n-000488"]},"n-000485":{"k":"leaf","o":[]},"n-000486":{"k":"text","o":[]},"n-000488":{"k":"leaf","o":[]},"n-000489":{"k":"frame","o":["n-000490"]},"n-000490":{"k":"frame","o":["n-000491"]},"n-000491":{"k":"frame","o":["n-000492","n-000493","n-000495"]},"n-000492":{"k":"leaf","o":[]},"n-000493":{"k":"text","o":[]},"n-000495":{"k":"leaf","o":[]},"n-000496":{"k":"frame","o":["n-000497"]},"n-000497":{"k":"frame","o":["n-000498"]},"n-000498":{"k":"frame","o":["n-000499","n-000500","n-000502"]},"n-000499":{"k":"leaf","o":[]},"n-000500":{"k":"text","o":[]},"n-000502":{"k":"leaf","o":[]},"n-000503":{"k":"frame","o":["n-000504"]},"n-000504":{"k":"frame","o":["n-000505"]},"n-000505":{"k":"frame","o":["n-000506","n-000507","n-000509"]},"n-000506":{"k":"leaf","o":[]},"n-000507":{"k":"text","o":[]},"n-000509":{"k":"leaf","o":[]},"n-000510":{"k":"frame","o":["n-000511"]},"n-000511":{"k":"frame","o":["n-000512"]},"n-000512":{"k":"frame","o":["n-000513","n-000514","n-000516"]},"n-000513":{"k":"leaf","o":[]},"n-000514":{"k":"text","o":[]},"n-000516":{"k":"leaf","o":[]},"n-000517":{"k":"frame","o":["n-000518"]},"n-000518":{"k":"frame","o":["n-000519"]},"n-000519":{"k":"frame","o":["n-000520"]},"n-000520":{"k":"frame","o":["n-000521"]},"n-000521":{"k":"frame","o":["n-000522"]},"n-000522":{"k":"frame","o":["n-000523"]},"n-000523":{"k":"text","o":[]}}}],"patch":{"n-000428":{"width":"390px","padding":"62.98px 0px 62.99px 0px"},"n-000429":{"width":"390px","padding":"0px 12px 0px 12px"},"n-000430":{"width":"366px"},"n-000432":{"width":"366px"},"n-000433":{"width":"342px"},"n-000434":{"width":"342px","padding":"0px 12px 0px 12px"},"n-000435":{"width":"318px","padding":"0px 0px 0px 0px"},"n-000436":{"width":"318px","padding":"0px 12px 40px 12px"},"n-000437":{"width":"294px","gap":"32px"},"n-000439":{"fontSize":"32px","lineHeight":"36.8px"},"n-000441":{"fontSize":"15.008px","lineHeight":"26.0139px"},"n-000445":{"width":"342px"},"n-000447":{"width":"366px"},"n-000448":{"width":"342px"},"n-000449":{"width":"326px"},"n-000451":{"width":"208px"},"n-000454":{"width":"366px"},"n-000455":{"width":"342px"},"n-000456":{"width":"326px"},"n-000458":{"width":"208px"},"n-000461":{"width":"366px"},"n-000462":{"width":"342px"},"n-000463":{"width":"326px"},"n-000465":{"width":"208px"},"n-000468":{"width":"366px"},"n-000469":{"width":"342px"},"n-000470":{"width":"326px"},"n-000472":{"width":"208px"},"n-000475":{"width":"366px"},"n-000476":{"width":"342px"},"n-000477":{"width":"326px"},"n-000479":{"width":"208px"},"n-000482":{"width":"366px"},"n-000483":{"width":"342px"},"n-000484":{"width":"326px"},"n-000486":{"width":"208px"},"n-000489":{"width":"366px"},"n-000490":{"width":"342px"},"n-000491":{"width":"326px"},"n-000493":{"width":"208px"},"n-000496":{"width":"366px"},"n-000497":{"width":"342px"},"n-000498":{"width":"326px"},"n-000500":{"width":"208px"},"n-000503":{"width":"366px"},"n-000504":{"width":"342px"},"n-000505":{"width":"326px"},"n-000507":{"width":"208px"},"n-000510":{"width":"366px"},"n-000511":{"width":"342px"},"n-000512":{"width":"326px"},"n-000514":{"width":"208px"},"n-000517":{"width":"342px","padding":"0px 12px 0px 12px"},"n-000518":{"width":"318px","padding":"0px 0px 0px 0px"},"n-000519":{"width":"318px","padding":"40px 12px 0px 12px"},"n-000520":{"width":"294px","padding":"0px 0px 0px 0px"},"n-000521":{"width":"294px"},"n-000522":{"width":"294px","padding":"13.19px 41.62px 13.19px 41.61px"}}}
const { tree } = api
const px = v => /px$/.test(String(v)) ? parseFloat(v) : null
const kindOf = n => n.type === "RichTextNode" ? "text" : (n.type === "FrameNode" ? "frame" : "leaf")
const map = {}, spacerOf = {}, labelOf = {}
const kidsOf = async n => { const k = []; for (const c of n.children || []) k.push(await tree.get(typeof c === "string" ? c : c.id)); return k }
const walk = async (fid, pid, PLAN) => {
  const n = await tree.get(fid); map[pid] = fid
  const all = await kidsOf(n), want = PLAN[pid].o
  // a link is a text node in the plan and a button frame with one text child in Framer: keep the label for font patches
  if (PLAN[pid].k === "text" && kindOf(n) === "frame") { const t = all.filter(c => kindOf(c) === "text"); if (t.length === 1) labelOf[pid] = t[0].id }
  let kids = all, spare = all.length - want.length, pending = null, kept = []
  if (spare > 0) { kept = []; for (const k of all) { if (spare > 0 && kindOf(k) === "frame" && !(k.children || []).length) { pending = k.id; spare--; } else { kept.push({ k, sp: pending }); pending = null } } } else kept = all.map(k => ({ k, sp: null }))
  if (kept.length !== want.length) return
  for (let i = 0; i < kept.length; i++) {
    const { k, sp } = kept[i], pk = PLAN[want[i]] && PLAN[want[i]].k
    if (sp) spacerOf[want[i]] = sp
    if (pk === kindOf(k) || (pk === "text" && kindOf(k) === "frame") || (pk === "leaf" && kindOf(k) === "frame")) await walk(k.id, want[i], PLAN)
  }
}
const prim = await tree.get(DATA.primary)
if (DATA.roots.length === 1) await walk(DATA.primary, DATA.roots[0].capture, DATA.roots[0].plan)
else { const kids = await kidsOf(prim); if (kids.length === DATA.roots.length) for (let i = 0; i < kids.length; i++) await walk(kids[i].id, DATA.roots[i].capture, DATA.roots[i].plan) }
const rootCapture = DATA.roots[0].capture
const missing = []; let applied = 0
for (const [key, set] of Object.entries(DATA.patch)) {
  const s = { ...set }
  // font fields go to the label of a button frame, everything else stays on the frame
  if (labelOf[key] && (s.fontSize || s.lineHeight)) {
    const ts = {}; for (const f of ["fontSize", "lineHeight"]) if (s[f]) { ts[f] = s[f]; delete s[f] }
    if (ts.fontSize) ts.textStylePreset = null
    tree.patch(REPLICA + labelOf[key], ts)
  }
  else if (s.fontSize) s.textStylePreset = null
  if (!Object.keys(s).length) { applied++; continue }
  let target
  if (key.startsWith("spacer:")) { const sp = spacerOf[key.slice(7)]; target = sp && REPLICA + sp }
  else if (key === rootCapture && DATA.roots.length === 1 && map[key] === DATA.primary) target = REPLICA
  else target = map[key] && REPLICA + map[key]
  if (!target) { missing.push(key); continue }
  tree.patch(target, s); applied++
}
const changes = []
const sweep = async (nid, parentInner) => {
  const n = await tree.get(nid); if (!n) return
  let w = px(n.width)
  if (n.position !== "absolute" && parentInner != null && w != null && w > parentInner + 0.5) { changes.push({ layer: n.name, old: n.width, parentInner }); tree.patch(nid, { width: "1fr" }); w = parentInner }
  const inner = w != null ? w - (px(n.paddingLeft) || 0) - (px(n.paddingRight) || 0) : parentInner
  for (const c of n.children || []) await sweep(typeof c === "string" ? c : c.id, inner)
}
const root = await tree.get(REPLICA)
const rin = px(root.width) - (px(root.paddingLeft) || 0) - (px(root.paddingRight) || 0)
for (const c of root.children || []) await sweep(typeof c === "string" ? c : c.id, rin)
return { matched: Object.keys(map).length, total: Object.keys(DATA.roots[0].plan).length, applied, missing, swept: changes.length }
