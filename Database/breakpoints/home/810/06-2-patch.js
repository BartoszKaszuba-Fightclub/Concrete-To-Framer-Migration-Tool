// Section 06 at 810: apply the patch list to the replica, then sweep overflow.
// Set REPLICA to the real replica id (the variant program 1 made, after Framer renamed it).
// Status from the script: needs-worker, blockers listed in 06.json. Patch what is listed, the worker handles the rest.
const REPLICA = "__REPLICA__"
const DATA = {"primary":"sUfe4cRO7","roots":[{"root":"cmp-040","capture":"n-000284","plan":{"n-000284":{"k":"frame","o":["n-000285"]},"n-000285":{"k":"frame","o":["n-000286"]},"n-000286":{"k":"frame","o":["n-000287"]},"n-000287":{"k":"frame","o":["n-000288"]},"n-000288":{"k":"frame","o":["n-000291","n-000298","n-000427"]},"n-000291":{"k":"frame","o":["n-000292","n-000295"]},"n-000292":{"k":"frame","o":["n-000294"]},"n-000294":{"k":"text","o":[]},"n-000295":{"k":"frame","o":["n-000296"]},"n-000296":{"k":"frame","o":["n-000297"]},"n-000297":{"k":"text","o":[]},"n-000298":{"k":"frame","o":["n-000300","n-000413"]},"n-000300":{"k":"frame","o":["n-000301","n-000315","n-000329","n-000343","n-000357","n-000371","n-000385","n-000399"]},"n-000301":{"k":"frame","o":["n-000302"]},"n-000302":{"k":"frame","o":["n-000303","n-000307"]},"n-000303":{"k":"frame","o":[]},"n-000306":{"k":"leaf","o":[]},"n-000307":{"k":"frame","o":["n-000308"]},"n-000308":{"k":"frame","o":["n-000309","n-000313"]},"n-000309":{"k":"frame","o":["n-000310"]},"n-000310":{"k":"text","o":[]},"n-000313":{"k":"frame","o":["n-000314"]},"n-000314":{"k":"leaf","o":[]},"n-000315":{"k":"frame","o":["n-000316"]},"n-000316":{"k":"frame","o":["n-000317","n-000321"]},"n-000317":{"k":"frame","o":[]},"n-000320":{"k":"leaf","o":[]},"n-000321":{"k":"frame","o":["n-000322"]},"n-000322":{"k":"frame","o":["n-000323","n-000327"]},"n-000323":{"k":"frame","o":["n-000324"]},"n-000324":{"k":"text","o":[]},"n-000327":{"k":"frame","o":["n-000328"]},"n-000328":{"k":"leaf","o":[]},"n-000329":{"k":"frame","o":["n-000330"]},"n-000330":{"k":"frame","o":["n-000331","n-000335"]},"n-000331":{"k":"frame","o":[]},"n-000334":{"k":"leaf","o":[]},"n-000335":{"k":"frame","o":["n-000336"]},"n-000336":{"k":"frame","o":["n-000337","n-000341"]},"n-000337":{"k":"frame","o":["n-000338"]},"n-000338":{"k":"text","o":[]},"n-000341":{"k":"frame","o":["n-000342"]},"n-000342":{"k":"leaf","o":[]},"n-000343":{"k":"frame","o":["n-000344"]},"n-000344":{"k":"frame","o":["n-000345","n-000349"]},"n-000345":{"k":"frame","o":[]},"n-000348":{"k":"leaf","o":[]},"n-000349":{"k":"frame","o":["n-000350"]},"n-000350":{"k":"frame","o":["n-000351","n-000355"]},"n-000351":{"k":"frame","o":["n-000352"]},"n-000352":{"k":"text","o":[]},"n-000355":{"k":"frame","o":["n-000356"]},"n-000356":{"k":"leaf","o":[]},"n-000357":{"k":"frame","o":["n-000358"]},"n-000358":{"k":"frame","o":["n-000359","n-000363"]},"n-000359":{"k":"frame","o":[]},"n-000362":{"k":"leaf","o":[]},"n-000363":{"k":"frame","o":["n-000364"]},"n-000364":{"k":"frame","o":["n-000365","n-000369"]},"n-000365":{"k":"frame","o":["n-000366"]},"n-000366":{"k":"text","o":[]},"n-000369":{"k":"frame","o":["n-000370"]},"n-000370":{"k":"leaf","o":[]},"n-000371":{"k":"frame","o":["n-000372"]},"n-000372":{"k":"frame","o":["n-000373","n-000377"]},"n-000373":{"k":"frame","o":[]},"n-000376":{"k":"leaf","o":[]},"n-000377":{"k":"frame","o":["n-000378"]},"n-000378":{"k":"frame","o":["n-000379","n-000383"]},"n-000379":{"k":"frame","o":["n-000380"]},"n-000380":{"k":"text","o":[]},"n-000383":{"k":"frame","o":["n-000384"]},"n-000384":{"k":"leaf","o":[]},"n-000385":{"k":"frame","o":["n-000386"]},"n-000386":{"k":"frame","o":["n-000387","n-000391"]},"n-000387":{"k":"frame","o":[]},"n-000390":{"k":"leaf","o":[]},"n-000391":{"k":"frame","o":["n-000392"]},"n-000392":{"k":"frame","o":["n-000393","n-000397"]},"n-000393":{"k":"frame","o":["n-000394"]},"n-000394":{"k":"text","o":[]},"n-000397":{"k":"frame","o":["n-000398"]},"n-000398":{"k":"leaf","o":[]},"n-000399":{"k":"frame","o":["n-000400"]},"n-000400":{"k":"frame","o":["n-000401","n-000405"]},"n-000401":{"k":"frame","o":[]},"n-000404":{"k":"leaf","o":[]},"n-000405":{"k":"frame","o":["n-000406"]},"n-000406":{"k":"frame","o":["n-000407","n-000411"]},"n-000407":{"k":"frame","o":["n-000408"]},"n-000408":{"k":"text","o":[]},"n-000411":{"k":"frame","o":["n-000412"]},"n-000412":{"k":"leaf","o":[]},"n-000413":{"k":"frame","o":["n-000414"]},"n-000414":{"k":"frame","o":["n-000415","n-000417","n-000424"]},"n-000415":{"k":"frame","o":["n-000416"]},"n-000416":{"k":"leaf","o":[]},"n-000417":{"k":"frame","o":["n-000418","n-000419","n-000420","n-000421","n-000422","n-000423"]},"n-000418":{"k":"leaf","o":[]},"n-000419":{"k":"leaf","o":[]},"n-000420":{"k":"leaf","o":[]},"n-000421":{"k":"leaf","o":[]},"n-000422":{"k":"leaf","o":[]},"n-000423":{"k":"leaf","o":[]},"n-000424":{"k":"frame","o":["n-000425"]},"n-000425":{"k":"leaf","o":[]},"n-000427":{"k":"text","o":[]}}}],"patch":{"n-000284":{"width":"810px","padding":"40px 45px 40px 45px"},"n-000285":{"width":"720px","padding":"0px 12px 0px 12px"},"n-000286":{"width":"696px"},"n-000287":{"width":"696px","padding":"0px 12px 0px 12px"},"spacer:n-000298":{"height":"40px"},"n-000288":{"width":"672px"},"n-000291":{"width":"696px","stackDirection":"vertical"},"n-000292":{"width":"696px","padding":"0px 12px 40px 12px"},"n-000294":{"fontSize":"32px","lineHeight":"36.8px"},"n-000295":{"width":"696px","padding":"0px 12px 0px 12px"},"n-000296":{"width":"672px"},"n-000297":{"fontSize":"15.008px","lineHeight":"26.0139px"},"n-000298":{"width":"672px"},"n-000300":{"width":"672px","gap":"16px"},"n-000301":{"width":"328px"},"n-000302":{"width":"328px"},"n-000303":{"width":"328px"},"n-000306":{"width":"328px","height":"280px","left":"0px","top":"0px"},"n-000307":{"width":"328px","padding":"216px 24px 24px 24px"},"n-000308":{"width":"280px"},"n-000315":{"width":"328px"},"n-000316":{"width":"328px"},"n-000317":{"width":"328px"},"n-000320":{"width":"328px","height":"280px","left":"0px","top":"0px"},"n-000321":{"width":"328px","padding":"216px 24px 24px 24px"},"n-000322":{"width":"280px"},"n-000329":{"width":"328px"},"n-000330":{"width":"328px"},"n-000331":{"width":"328px"},"n-000334":{"width":"328px","height":"280px","left":"0px","top":"0px"},"n-000335":{"width":"328px","padding":"216px 24px 24px 24px"},"n-000336":{"width":"280px"},"n-000343":{"width":"328px"},"n-000344":{"width":"328px"},"n-000345":{"width":"328px"},"n-000348":{"width":"328px","height":"280px","left":"0px","top":"0px"},"n-000349":{"width":"328px","padding":"184px 24px 24px 24px"},"n-000350":{"width":"280px"},"n-000351":{"width":"224px"},"n-000357":{"width":"328px"},"n-000358":{"width":"328px"},"n-000359":{"width":"328px"},"n-000362":{"width":"328px","height":"280px","left":"0px","top":"0px"},"n-000363":{"width":"328px","padding":"184px 24px 24px 24px"},"n-000364":{"width":"280px"},"n-000365":{"width":"224px"},"n-000371":{"width":"328px"},"n-000372":{"width":"328px"},"n-000373":{"width":"328px"},"n-000376":{"width":"328px","height":"280px","left":"0px","top":"0px"},"n-000377":{"width":"328px","padding":"216px 24px 24px 24px"},"n-000378":{"width":"280px"},"n-000385":{"width":"328px"},"n-000386":{"width":"328px"},"n-000387":{"width":"328px"},"n-000390":{"width":"328px","height":"280px","left":"0px","top":"0px"},"n-000391":{"width":"328px","padding":"216px 24px 24px 24px"},"n-000392":{"width":"280px"},"n-000399":{"width":"328px"},"n-000400":{"width":"328px"},"n-000401":{"width":"328px"},"n-000404":{"width":"328px","height":"280px","left":"0px","top":"0px"},"n-000405":{"width":"328px","padding":"184px 24px 24px 24px"},"n-000406":{"width":"280px","stackAlignment":"end"},"n-000407":{"width":"224px"},"n-000413":{"width":"672px","padding":"32px 211px 0px 211px"}}}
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
