// Section 11 at 390: apply the patch list to the replica, then sweep overflow.
// Set REPLICA to the real replica id (the variant program 1 made, after Framer renamed it).
// Status from the script: needs-worker, blockers listed in 11.json. Patch what is listed, the worker handles the rest.
const REPLICA = "__REPLICA__"
const DATA = {"primary":"CkpHg0y8u","roots":[{"root":"clip-04","capture":"n-000592","plan":{"n-000592":{"k":"frame","o":["n-000593","n-000655"]},"n-000593":{"k":"frame","o":["n-000594"]},"n-000594":{"k":"frame","o":["n-000595"]},"n-000595":{"k":"frame","o":["n-000596","n-000608","n-000623","n-000640"]},"n-000596":{"k":"frame","o":["n-000597"]},"n-000597":{"k":"frame","o":["n-000598","n-000600","n-000601","n-000602","n-000603","n-000605"]},"n-000598":{"k":"leaf","o":[]},"n-000600":{"k":"text","o":[]},"n-000601":{"k":"text","o":[]},"n-000602":{"k":"text","o":[]},"n-000603":{"k":"text","o":[]},"n-000605":{"k":"frame","o":["n-000606"]},"n-000606":{"k":"frame","o":["n-000607"]},"n-000607":{"k":"text","o":[]},"n-000608":{"k":"frame","o":["n-000609"]},"n-000609":{"k":"frame","o":["n-000611","n-000612"]},"n-000611":{"k":"text","o":[]},"n-000612":{"k":"frame","o":["n-000613","n-000615","n-000617","n-000619","n-000621"]},"n-000613":{"k":"text","o":[]},"n-000615":{"k":"text","o":[]},"n-000617":{"k":"text","o":[]},"n-000619":{"k":"text","o":[]},"n-000621":{"k":"text","o":[]},"n-000623":{"k":"frame","o":["n-000624"]},"n-000624":{"k":"frame","o":["n-000626","n-000627"]},"n-000626":{"k":"text","o":[]},"n-000627":{"k":"frame","o":["n-000628","n-000630","n-000632","n-000634","n-000636","n-000638"]},"n-000628":{"k":"text","o":[]},"n-000630":{"k":"text","o":[]},"n-000632":{"k":"text","o":[]},"n-000634":{"k":"text","o":[]},"n-000636":{"k":"text","o":[]},"n-000638":{"k":"text","o":[]},"n-000640":{"k":"frame","o":["n-000641"]},"n-000641":{"k":"frame","o":["n-000643","n-000644"]},"n-000643":{"k":"text","o":[]},"n-000644":{"k":"frame","o":["n-000645","n-000647","n-000649","n-000651","n-000653"]},"n-000645":{"k":"text","o":[]},"n-000647":{"k":"text","o":[]},"n-000649":{"k":"text","o":[]},"n-000651":{"k":"text","o":[]},"n-000653":{"k":"text","o":[]},"n-000655":{"k":"frame","o":["n-000656"]},"n-000656":{"k":"frame","o":["n-000657"]},"n-000657":{"k":"frame","o":["n-000658","n-000665"]},"n-000658":{"k":"frame","o":["n-000660"]},"n-000660":{"k":"frame","o":["n-000661","n-000663"]},"n-000661":{"k":"text","o":[]},"n-000663":{"k":"text","o":[]},"n-000665":{"k":"frame","o":["n-000667"]},"n-000667":{"k":"frame","o":["n-000668","n-000670","n-000672","n-000674"]},"n-000668":{"k":"text","o":[]},"n-000670":{"k":"text","o":[]},"n-000672":{"k":"text","o":[]},"n-000674":{"k":"text","o":[]}}}],"patch":{"n-000592":{"width":"390px","padding":"64px 0px 63.99px 0px","gap":"0px"},"n-000594":{"width":"390px","padding":"0px 12px 0px 12px"},"n-000595":{"width":"366px","padding":"0px 0px 0px 0px","gap":"0px","stackDirection":"vertical","stackDistribution":"start"},"n-000596":{"width":"366px","padding":"0px 12px 32px 12px"},"spacer:n-000603":{"height":"16px"},"n-000597":{"width":"342px","padding":"0px 0px 32px 0px"},"n-000605":{"width":"342px","padding":"32px 0px 0px 0px"},"n-000606":{"width":"342px","padding":"13.19px 92.11px 13.19px 92.09px"},"n-000608":{"width":"366px","padding":"0px 12px 32px 12px"},"n-000609":{"width":"342px","padding":"0px 0px 48px 0px"},"n-000612":{"width":"342px"},"n-000623":{"width":"366px","padding":"0px 12px 32px 12px"},"n-000624":{"width":"342px","padding":"0px 0px 48px 0px"},"n-000627":{"width":"342px"},"n-000640":{"width":"366px","padding":"0px 12px 32px 12px"},"n-000641":{"width":"342px","padding":"0px 0px 48px 0px"},"n-000644":{"width":"342px"},"n-000656":{"width":"390px","padding":"0px 12px 0px 12px"},"n-000657":{"width":"366px","stackDirection":"vertical"},"n-000658":{"width":"366px","padding":"0px 12px 16px 12px"},"n-000660":{"width":"342px","padding":"0px 34.79px 0px 34.8px"},"n-000661":{"width":"111px","fontSize":"13.008px","lineHeight":"19.512px"},"n-000663":{"width":"139px","fontSize":"13.008px","lineHeight":"19.512px"},"n-000665":{"width":"366px"},"n-000668":{"width":"69px","fontSize":"13.008px","lineHeight":"19.512px"},"n-000670":{"width":"90px","fontSize":"13.008px","lineHeight":"19.512px"},"n-000672":{"width":"52px","fontSize":"13.008px","lineHeight":"19.512px"},"n-000674":{"width":"158px","fontSize":"13.008px","lineHeight":"19.512px"}}}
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
