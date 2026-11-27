// Section 04 at 390: apply the patch list to the replica, then sweep overflow.
// Set REPLICA to the real replica id (the variant program 1 made, after Framer renamed it).
// Status from the script: patchable
const REPLICA = "__REPLICA__"
const DATA = {"primary":"ckLjD7T_0","roots":[{"root":"cmp-039","capture":"n-000124","plan":{"n-000124":{"k":"frame","o":["n-000125"]},"n-000125":{"k":"frame","o":["n-000126"]},"n-000126":{"k":"frame","o":["n-000127","n-000131"]},"n-000127":{"k":"frame","o":["n-000128"]},"n-000128":{"k":"frame","o":["n-000129","n-000130"]},"n-000129":{"k":"text","o":[]},"n-000130":{"k":"text","o":[]},"n-000131":{"k":"frame","o":["n-000134"]},"n-000134":{"k":"frame","o":["n-000135"]},"n-000135":{"k":"frame","o":["n-000136","n-000149","n-000162","n-000175","n-000188","n-000201"]},"n-000136":{"k":"frame","o":["n-000137"]},"n-000137":{"k":"frame","o":["n-000139"]},"n-000138":{"k":"leaf","o":[]},"n-000139":{"k":"frame","o":["n-000140"]},"n-000140":{"k":"frame","o":["n-000141","n-000146"]},"n-000141":{"k":"frame","o":["n-000142"]},"n-000142":{"k":"frame","o":["n-000143"]},"n-000143":{"k":"text","o":[]},"n-000146":{"k":"frame","o":["n-000147"]},"n-000147":{"k":"frame","o":["n-000148"]},"n-000148":{"k":"leaf","o":[]},"n-000149":{"k":"frame","o":["n-000150"]},"n-000150":{"k":"frame","o":["n-000152"]},"n-000151":{"k":"leaf","o":[]},"n-000152":{"k":"frame","o":["n-000153"]},"n-000153":{"k":"frame","o":["n-000154","n-000159"]},"n-000154":{"k":"frame","o":["n-000155"]},"n-000155":{"k":"frame","o":["n-000156"]},"n-000156":{"k":"text","o":[]},"n-000159":{"k":"frame","o":["n-000160"]},"n-000160":{"k":"frame","o":["n-000161"]},"n-000161":{"k":"leaf","o":[]},"n-000162":{"k":"frame","o":["n-000163"]},"n-000163":{"k":"frame","o":["n-000165"]},"n-000164":{"k":"leaf","o":[]},"n-000165":{"k":"frame","o":["n-000166"]},"n-000166":{"k":"frame","o":["n-000167","n-000172"]},"n-000167":{"k":"frame","o":["n-000168"]},"n-000168":{"k":"frame","o":["n-000169"]},"n-000169":{"k":"text","o":[]},"n-000172":{"k":"frame","o":["n-000173"]},"n-000173":{"k":"frame","o":["n-000174"]},"n-000174":{"k":"leaf","o":[]},"n-000175":{"k":"frame","o":["n-000176"]},"n-000176":{"k":"frame","o":["n-000178"]},"n-000177":{"k":"leaf","o":[]},"n-000178":{"k":"frame","o":["n-000179"]},"n-000179":{"k":"frame","o":["n-000180","n-000185"]},"n-000180":{"k":"frame","o":["n-000181"]},"n-000181":{"k":"frame","o":["n-000182"]},"n-000182":{"k":"text","o":[]},"n-000185":{"k":"frame","o":["n-000186"]},"n-000186":{"k":"frame","o":["n-000187"]},"n-000187":{"k":"leaf","o":[]},"n-000188":{"k":"frame","o":["n-000189"]},"n-000189":{"k":"frame","o":["n-000191"]},"n-000190":{"k":"leaf","o":[]},"n-000191":{"k":"frame","o":["n-000192"]},"n-000192":{"k":"frame","o":["n-000193","n-000198"]},"n-000193":{"k":"frame","o":["n-000194"]},"n-000194":{"k":"frame","o":["n-000195"]},"n-000195":{"k":"text","o":[]},"n-000198":{"k":"frame","o":["n-000199"]},"n-000199":{"k":"frame","o":["n-000200"]},"n-000200":{"k":"leaf","o":[]},"n-000201":{"k":"frame","o":["n-000202"]},"n-000202":{"k":"frame","o":["n-000204"]},"n-000203":{"k":"leaf","o":[]},"n-000204":{"k":"frame","o":["n-000205"]},"n-000205":{"k":"frame","o":["n-000206","n-000211"]},"n-000206":{"k":"frame","o":["n-000207"]},"n-000207":{"k":"frame","o":["n-000208"]},"n-000208":{"k":"text","o":[]},"n-000211":{"k":"frame","o":["n-000212"]},"n-000212":{"k":"frame","o":["n-000213"]},"n-000213":{"k":"leaf","o":[]}}}],"patch":{"n-000124":{"width":"390px","padding":"70.98px 0px 70.98px 0px"},"n-000125":{"width":"390px","padding":"0px 12px 0px 12px"},"n-000126":{"width":"366px"},"n-000127":{"width":"366px","stackAlignment":"start"},"n-000128":{"width":"366px","padding":"0px 0px 16px 0px","gap":"32.01px","stackDirection":"vertical","stackAlignment":"start"},"n-000129":{"width":"1fr","fontSize":"32px","lineHeight":"36.8px"},"n-000130":{"width":"1fr","fontSize":"15.008px","lineHeight":"26.0139px"},"n-000131":{"width":"366px","padding":"0px 12px 0px 12px"},"n-000134":{"width":"342px"},"n-000135":{"layout":"stack","stackDirection":"vertical","width":"366px","gap":"18px","stackAlignment":"start","stackDistribution":"start"},"n-000136":{"width":"366px","padding":"0px 12px 0px 12px"},"n-000137":{"width":"342px"},"n-000138":{"width":"342px","height":"200px","left":"0px","top":"0px"},"n-000139":{"width":"342px","padding":"116px 24px 24px 24px"},"n-000140":{"width":"294px"},"n-000149":{"width":"366px","padding":"0px 12px 0px 12px"},"n-000150":{"width":"342px"},"n-000151":{"width":"342px","height":"200px","left":"0px","top":"0px"},"n-000152":{"width":"342px","padding":"116px 24px 24px 24px"},"n-000153":{"width":"294px","padding":"20px 0px 0px 0px","stackAlignment":"start"},"n-000154":{"width":"142.92px"},"n-000155":{"width":"142.92px"},"n-000162":{"width":"366px","padding":"0px 12px 0px 12px"},"n-000163":{"width":"342px"},"n-000164":{"width":"342px","height":"200px","left":"0px","top":"0px"},"n-000165":{"width":"342px","padding":"72px 24px 24px 24px"},"n-000166":{"width":"294px","padding":"0px 0px 0px 0px","stackAlignment":"end"},"n-000167":{"width":"238px"},"n-000168":{"width":"238px"},"n-000175":{"width":"366px","padding":"0px 12px 0px 12px"},"n-000176":{"width":"342px"},"n-000177":{"width":"342px","height":"200px","left":"0px","top":"0px"},"n-000178":{"width":"342px","padding":"116px 24px 24px 24px"},"n-000179":{"width":"294px"},"n-000188":{"width":"366px","padding":"0px 12px 0px 12px"},"n-000189":{"width":"342px"},"n-000190":{"width":"342px","height":"200px","left":"0px","top":"0px"},"n-000191":{"width":"342px","padding":"116px 24px 24px 24px"},"n-000192":{"width":"294px"},"n-000201":{"width":"366px","padding":"0px 12px 0px 12px"},"n-000202":{"width":"342px"},"n-000203":{"width":"342px","height":"200px","left":"0px","top":"0px"},"n-000204":{"width":"342px","padding":"116px 24px 24px 24px"},"n-000205":{"width":"294px"}}}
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
