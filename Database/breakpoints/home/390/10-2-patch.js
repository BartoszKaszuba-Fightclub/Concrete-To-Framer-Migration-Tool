// Section 10 at 390: apply the patch list to the replica, then sweep overflow.
// Set REPLICA to the real replica id (the variant program 1 made, after Framer renamed it).
// Status from the script: patchable
const REPLICA = "__REPLICA__"
const DATA = {"primary":"r4nX0PwB9","roots":[{"root":"cmp-042","capture":"n-000584","plan":{"n-000584":{"k":"frame","o":["n-000585"]},"n-000585":{"k":"frame","o":["n-000586","n-000589"]},"n-000586":{"k":"frame","o":["n-000587"]},"n-000587":{"k":"text","o":[]},"n-000589":{"k":"frame","o":["n-000590","n-000591"]},"n-000590":{"k":"text","o":[]},"n-000591":{"k":"text","o":[]}}}],"patch":{"n-000584":{"width":"390px","padding":"64px 0px 64px 0px"},"n-000585":{"width":"390px","padding":"0px 12px 0px 12px","gap":"40px","stackDirection":"vertical","stackAlignment":"start"},"n-000586":{"width":"366px"},"n-000587":{"fontSize":"32px","lineHeight":"36.8px"},"n-000589":{"width":"366px","gap":"15.99px","stackDirection":"vertical","stackDistribution":"start"},"n-000590":{"width":"1fr"},"n-000591":{"width":"1fr"}}}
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
