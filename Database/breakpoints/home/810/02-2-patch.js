// Section 02 at 810: apply the patch list to the replica, then sweep overflow.
// Set REPLICA to the real replica id (the variant program 1 made, after Framer renamed it).
// Status from the script: needs-worker, blockers listed in 02.json. Patch what is listed, the worker handles the rest.
const REPLICA = "__REPLICA__"
const DATA = {"primary":"A_afHX7yv","roots":[{"root":"clip-02","capture":"n-000055","plan":{"n-000055":{"k":"frame","o":["n-000056"]},"n-000056":{"k":"frame","o":["n-000057","n-000066"]},"n-000057":{"k":"frame","o":["n-000058","n-000064"]},"n-000058":{"k":"frame","o":["n-000059"]},"n-000059":{"k":"frame","o":["n-000060"]},"n-000060":{"k":"frame","o":["n-000063"]},"n-000063":{"k":"leaf","o":[]},"n-000064":{"k":"frame","o":["n-000065"]},"n-000065":{"k":"text","o":[]},"n-000066":{"k":"frame","o":["n-000067"]},"n-000067":{"k":"frame","o":["n-000068"]},"n-000068":{"k":"frame","o":["n-000069","n-000089","n-000070","n-000090","n-000076","n-000097"]},"n-000069":{"k":"text","o":[]},"n-000070":{"k":"frame","o":["n-000071"]},"n-000071":{"k":"frame","o":["n-000072"]},"n-000072":{"k":"frame","o":["n-000073","n-000075"]},"n-000073":{"k":"frame","o":["n-000074"]},"n-000074":{"k":"text","o":[]},"n-000075":{"k":"text","o":[]},"n-000076":{"k":"frame","o":["n-000077"]},"n-000077":{"k":"frame","o":["n-000078"]},"n-000078":{"k":"frame","o":["n-000079","n-000088"]},"n-000079":{"k":"frame","o":["n-000080","n-000081"]},"n-000080":{"k":"text","o":[]},"n-000081":{"k":"frame","o":["n-000081/row1","n-000081/row2","n-000081/row3"]},"n-000081/row1":{"k":"frame","o":["n-000082","n-000083","n-000084"]},"n-000081/row2":{"k":"frame","o":["n-000085","n-000086"]},"n-000081/row3":{"k":"frame","o":["n-000087"]},"n-000082":{"k":"text","o":[]},"n-000083":{"k":"text","o":[]},"n-000084":{"k":"text","o":[]},"n-000085":{"k":"text","o":[]},"n-000086":{"k":"text","o":[]},"n-000087":{"k":"text","o":[]},"n-000088":{"k":"text","o":[]},"n-000089":{"k":"text","o":[]},"n-000090":{"k":"frame","o":["n-000091"]},"n-000091":{"k":"frame","o":["n-000092"]},"n-000092":{"k":"frame","o":["n-000093","n-000095"]},"n-000093":{"k":"frame","o":["n-000094"]},"n-000094":{"k":"text","o":[]},"n-000095":{"k":"frame","o":["n-000096"]},"n-000096":{"k":"leaf","o":[]},"n-000097":{"k":"frame","o":["n-000098"]},"n-000098":{"k":"frame","o":["n-000099"]},"n-000099":{"k":"frame","o":["n-000100","n-000102"]},"n-000100":{"k":"frame","o":["n-000101"]},"n-000101":{"k":"text","o":[]},"n-000102":{"k":"frame","o":["n-000103"]},"n-000103":{"k":"leaf","o":[]}}}],"patch":{"n-000055":{"width":"810px","padding":"160px 45px 48px 45px"},"n-000056":{"width":"720px","padding":"0px 12px 0px 12px"},"n-000057":{"width":"696px"},"n-000058":{"width":"696px","padding":"0px 0px 16px 582px"},"n-000059":{"width":"212px"},"n-000060":{"width":"212px"},"n-000063":{"width":"212px","height":"212px"},"n-000064":{"width":"696px","padding":"0px 12px 64px 12px"},"n-000065":{"fontSize":"32px","lineHeight":"36.8px"},"n-000066":{"width":"696px"},"n-000067":{"width":"696px"},"n-000069":{"width":"1fr"},"n-000071":{"width":"672px"},"n-000072":{"width":"672px","padding":"24px 24px 24px 24px"},"n-000073":{"width":"624px"},"n-000077":{"width":"672px"},"n-000078":{"width":"672px","padding":"24px 24px 24px 24px"},"n-000082":{"width":"1fr"},"n-000083":{"width":"1fr"},"n-000084":{"width":"1fr"},"n-000085":{"width":"1fr"},"n-000086":{"width":"1fr"},"n-000087":{"width":"1fr"},"n-000089":{"width":"1fr"},"n-000091":{"width":"672px"},"n-000092":{"width":"672px"},"n-000093":{"width":"624px"},"n-000095":{"padding":"17.69px 26px 17.69px 202.95px"},"n-000098":{"width":"672px"},"n-000099":{"width":"672px","padding":"24px 24px 24px 24px","gap":"24px"},"n-000100":{"width":"624px"},"n-000102":{"padding":"17.68px 26px 17.7px 153.08px"}}}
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
