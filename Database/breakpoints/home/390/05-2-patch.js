// Section 05 at 390: apply the patch list to the replica, then sweep overflow.
// Set REPLICA to the real replica id (the variant program 1 made, after Framer renamed it).
// Status from the script: needs-worker, blockers listed in 05.json. Patch what is listed, the worker handles the rest.
const REPLICA = "__REPLICA__"
const DATA = {"primary":"snDgEdKPG","roots":[{"root":"cmp-049","capture":"n-000215","plan":{"n-000215":{"k":"frame","o":["n-000216"]},"n-000216":{"k":"frame","o":["n-000217"]},"n-000217":{"k":"frame","o":["n-000218"]},"n-000218":{"k":"frame","o":["n-000220","n-000221"]},"n-000220":{"k":"text","o":[]},"n-000221":{"k":"text","o":[]}}},{"root":"cmp-050","capture":"n-000222","plan":{"n-000222":{"k":"frame","o":["n-000223"]},"n-000223":{"k":"frame","o":["n-000227"]},"n-000227":{"k":"frame","o":["n-000228"]},"n-000228":{"k":"frame","o":["n-000228/row1","n-000228/row2"]},"n-000228/row1":{"k":"frame","o":["n-000229","n-000235","n-000241","n-000247","n-000253","n-000259"]},"n-000228/row2":{"k":"frame","o":["n-000265","n-000271"]},"n-000229":{"k":"frame","o":["n-000230"]},"n-000230":{"k":"frame","o":["n-000231"]},"n-000231":{"k":"frame","o":["n-000234"]},"n-000234":{"k":"leaf","o":[]},"n-000235":{"k":"frame","o":["n-000236"]},"n-000236":{"k":"frame","o":["n-000237"]},"n-000237":{"k":"frame","o":["n-000240"]},"n-000240":{"k":"leaf","o":[]},"n-000241":{"k":"frame","o":["n-000242"]},"n-000242":{"k":"frame","o":["n-000243"]},"n-000243":{"k":"frame","o":["n-000246"]},"n-000246":{"k":"leaf","o":[]},"n-000247":{"k":"frame","o":["n-000248"]},"n-000248":{"k":"frame","o":["n-000249"]},"n-000249":{"k":"frame","o":["n-000252"]},"n-000252":{"k":"leaf","o":[]},"n-000253":{"k":"frame","o":["n-000254"]},"n-000254":{"k":"frame","o":["n-000255"]},"n-000255":{"k":"frame","o":["n-000258"]},"n-000258":{"k":"leaf","o":[]},"n-000259":{"k":"frame","o":["n-000260"]},"n-000260":{"k":"frame","o":["n-000261"]},"n-000261":{"k":"frame","o":["n-000264"]},"n-000264":{"k":"leaf","o":[]},"n-000265":{"k":"frame","o":["n-000266"]},"n-000266":{"k":"frame","o":["n-000267"]},"n-000267":{"k":"frame","o":["n-000270"]},"n-000270":{"k":"leaf","o":[]},"n-000271":{"k":"frame","o":["n-000272"]},"n-000272":{"k":"frame","o":["n-000273"]},"n-000273":{"k":"frame","o":["n-000276"]},"n-000276":{"k":"leaf","o":[]}}},{"root":"cmp-051","capture":"n-000277","plan":{"n-000277":{"k":"frame","o":["n-000278"]},"n-000278":{"k":"frame","o":["n-000279"]},"n-000279":{"k":"frame","o":["n-000280"]},"n-000280":{"k":"frame","o":["n-000281"]},"n-000281":{"k":"frame","o":["n-000282"]},"n-000282":{"k":"frame","o":["n-000283"]},"n-000283":{"k":"text","o":[]}}}],"patch":{"n-000215":{"width":"390px","padding":"0px 12px 0px 12px"},"n-000216":{"width":"366px","padding":"0px 0px 0px 0px"},"n-000217":{"width":"366px","padding":"0px 12px 40px 12px"},"n-000218":{"width":"342px","gap":"32.01px"},"n-000220":{"fontSize":"32px","lineHeight":"36.8px"},"n-000221":{"fontSize":"15.008px","lineHeight":"26.0139px"},"n-000222":{"width":"390px","padding":"0px 0px 0px 0px"},"n-000223":{"width":"390px","padding":"0px 24px 0px 24px"},"n-000227":{"width":"342px"},"n-000229":{"width":"179px"},"n-000230":{"width":"163px","padding":"2px 14px 2px 14px"},"n-000235":{"width":"179px"},"n-000236":{"width":"163px","padding":"2px 14px 2px 14px"},"n-000241":{"width":"179px"},"n-000242":{"width":"163px","padding":"2px 14px 2px 14px"},"n-000247":{"width":"179px"},"n-000248":{"width":"163px","padding":"2px 14px 2px 14px"},"n-000253":{"width":"179px"},"n-000254":{"width":"163px","padding":"2px 14px 2px 14px"},"n-000259":{"width":"179px"},"n-000260":{"width":"163px","padding":"2px 14px 2px 14px"},"n-000265":{"width":"179px"},"n-000266":{"width":"163px","padding":"2px 14px 2px 14px"},"n-000271":{"width":"179px"},"n-000272":{"width":"163px","padding":"2px 14px 2px 14px"},"n-000277":{"width":"390px","padding":"0px 12px 0px 12px"},"n-000278":{"width":"366px","padding":"0px 0px 0px 0px"},"n-000279":{"width":"366px","padding":"40px 12px 0px 12px"},"n-000280":{"width":"342px","padding":"0px 0px 0px 0px"},"n-000281":{"width":"342px"},"n-000282":{"width":"342px","padding":"13.19px 66.53px 13.19px 66.53px"}}}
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
