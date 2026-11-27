// Section 09 at 810: apply the patch list to the replica, then sweep overflow.
// Set REPLICA to the real replica id (the variant program 1 made, after Framer renamed it).
// Status from the script: patchable
const REPLICA = "__REPLICA__"
const DATA = {"primary":"bcLbcIjnB","roots":[{"root":"cmp-038","capture":"n-000542","plan":{"n-000542":{"k":"frame","o":["n-000543"]},"n-000543":{"k":"frame","o":["n-000544","n-000550","n-000580"]},"n-000544":{"k":"frame","o":["n-000545"]},"n-000545":{"k":"frame","o":["n-000546"]},"n-000546":{"k":"frame","o":["n-000547","n-000549"]},"n-000547":{"k":"text","o":[]},"n-000549":{"k":"text","o":[]},"n-000550":{"k":"frame","o":["n-000551"]},"n-000551":{"k":"frame","o":["n-000552","n-000559","n-000566","n-000573"]},"n-000552":{"k":"frame","o":["n-000553"]},"n-000553":{"k":"frame","o":["n-000554","n-000556"]},"n-000554":{"k":"frame","o":["n-000555"]},"n-000555":{"k":"leaf","o":[]},"n-000556":{"k":"frame","o":["n-000557","n-000558"]},"n-000557":{"k":"text","o":[]},"n-000558":{"k":"text","o":[]},"n-000559":{"k":"frame","o":["n-000560"]},"n-000560":{"k":"frame","o":["n-000561","n-000563"]},"n-000561":{"k":"frame","o":["n-000562"]},"n-000562":{"k":"leaf","o":[]},"n-000563":{"k":"frame","o":["n-000564","n-000565"]},"n-000564":{"k":"text","o":[]},"n-000565":{"k":"text","o":[]},"n-000566":{"k":"frame","o":["n-000567"]},"n-000567":{"k":"frame","o":["n-000568","n-000570"]},"n-000568":{"k":"frame","o":["n-000569"]},"n-000569":{"k":"leaf","o":[]},"n-000570":{"k":"frame","o":["n-000571","n-000572"]},"n-000571":{"k":"text","o":[]},"n-000572":{"k":"text","o":[]},"n-000573":{"k":"frame","o":["n-000574"]},"n-000574":{"k":"frame","o":["n-000575","n-000577"]},"n-000575":{"k":"frame","o":["n-000576"]},"n-000576":{"k":"leaf","o":[]},"n-000577":{"k":"frame","o":["n-000578","n-000579"]},"n-000578":{"k":"text","o":[]},"n-000579":{"k":"text","o":[]},"n-000580":{"k":"frame","o":["n-000581"]},"n-000581":{"k":"frame","o":["n-000582"]},"n-000582":{"k":"frame","o":["n-000583"]},"n-000583":{"k":"text","o":[]}}}],"patch":{"n-000542":{"width":"810px","padding":"64px 45px 64px 45px"},"spacer:n-000580":{"height":"24px"},"n-000543":{"width":"720px","padding":"0px 12px 0px 12px"},"n-000544":{"width":"696px","padding":"0px 0px 0px 0px"},"n-000545":{"width":"696px"},"n-000546":{"width":"672px","gap":"31.99px"},"n-000547":{"fontSize":"32px","lineHeight":"36.8px"},"n-000549":{"fontSize":"15.008px","lineHeight":"26.0139px"},"n-000550":{"width":"672px"},"n-000551":{"layout":"grid","gridColumnCount":2,"gap":"0px 0px","width":"696px"},"n-000552":{"width":"348px","padding":"0px 12px 40px 12px"},"n-000553":{"width":"324px","padding":"0px 33.84px 0px 0px","gap":"24px","stackDistribution":"start"},"n-000556":{"width":"232.16px","gap":"4.01px"},"n-000559":{"width":"348px","padding":"0px 12px 40px 12px"},"n-000560":{"width":"324px","padding":"0px 39.03px 0px 0px","gap":"24px","stackDistribution":"start"},"n-000563":{"width":"226.97px"},"n-000566":{"width":"348px","padding":"0px 12px 40px 12px"},"n-000567":{"width":"324px","padding":"0px 65.97px 0px 0px","gap":"24px","stackDistribution":"start"},"n-000570":{"gap":"4px"},"n-000573":{"width":"348px","padding":"0px 12px 40px 12px"},"n-000574":{"width":"324px","padding":"0px 34.97px 0px 0px","gap":"24px","stackDistribution":"start"},"n-000577":{"width":"222.53px"},"n-000580":{"width":"696px"},"n-000581":{"width":"696px"},"n-000582":{"width":"672px","padding":"0px 231.11px 0px 231.09px"},"n-000583":{"width":"1fr"}}}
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
