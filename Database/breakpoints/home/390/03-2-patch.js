// Section 03 at 390: apply the patch list to the replica, then sweep overflow.
// Set REPLICA to the real replica id (the variant program 1 made, after Framer renamed it).
// Status from the script: patchable
const REPLICA = "__REPLICA__"
const DATA = {"primary":"v47wPgfXA","roots":[{"root":"cmp-036","capture":"n-000105","plan":{"n-000105":{"k":"frame","o":["n-000106"]},"n-000106":{"k":"frame","o":["n-000107"]},"n-000107":{"k":"frame","o":["n-000108","n-000116"]},"n-000108":{"k":"frame","o":["n-000109","n-000113"]},"n-000109":{"k":"frame","o":["n-000110","n-000112"]},"n-000110":{"k":"text","o":[]},"n-000112":{"k":"text","o":[]},"n-000113":{"k":"frame","o":["n-000114","n-000115"]},"n-000114":{"k":"text","o":[]},"n-000115":{"k":"text","o":[]},"n-000116":{"k":"frame","o":["n-000117"]},"n-000117":{"k":"frame","o":["n-000118"]},"n-000118":{"k":"leaf","o":[]},"n-000119":{"k":"frame","o":["n-000121","n-000122","n-000123"]},"n-000121":{"k":"text","o":[]},"n-000122":{"k":"text","o":[]},"n-000123":{"k":"text","o":[]}}}],"patch":{"n-000105":{"width":"390px","padding":"80px 0px 80px 0px"},"n-000106":{"width":"390px","padding":"0px 12px 0px 12px","stackAlignment":"start"},"n-000107":{"width":"366px","gap":"40px","stackDirection":"vertical"},"n-000108":{"width":"366px","padding":"0px 12px 0px 12px","gap":"40px"},"n-000109":{"width":"342px","gap":"32px"},"n-000110":{"fontSize":"32px","lineHeight":"36.8px"},"n-000112":{"fontSize":"15.008px","lineHeight":"26.0139px"},"n-000113":{"width":"342px","padding":"0px 0px 0px 0px","gap":"11.99px"},"n-000114":{"width":"1fr"},"n-000115":{"width":"1fr"},"n-000116":{"width":"366px","padding":"0px 12px 120px 12px"},"n-000117":{"width":"342px"},"n-000118":{"width":"342px","height":"320px"},"n-000119":{"width":"352px","left":"0px","top":"294.39px","height":"208px"}}}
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
