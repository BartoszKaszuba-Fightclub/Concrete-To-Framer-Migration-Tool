// @step 03-cards.js: cards

const { tree } = api
const T0 = Date.now(), LOG = []
let SEQ = 0
const uid = p => (p || "n") + Date.now().toString(36).slice(-4) + (SEQ++).toString(36)
const all = t => { try { return tree.getNodesOfTypes(t) || [] } catch (e) { return [] } }
const byName = (t, name) => all(t).find(n => n.name === name)
// Re-runs: a component with instances cannot be removed, so its instances go first.
const removeComp = c => { if (!c) return; for (const i of all("ComponentInstanceNode")) if (i.component === c.id) try { tree.remove(i.id) } catch (e) {} tree.remove(c.id) }
const COLORS = () => Object.fromEntries(all("ColorStyleTokenNode").map(n => [n.name, n.id]))
const TEXTS = () => Object.fromEntries(all("TextStylePresetNode").map(n => [n.name, n.id]))
let CI = COLORS(), TI = TEXTS()
const col = v => typeof v === "string" && v.startsWith("@") ? (CI[v.slice(1)] ? tree.token(CI[v.slice(1)]) : (LOG.push("missing colour " + v), null)) : v
// Host for a temporary external instance (R7b copy): the primary breakpoint of the page. Never a frame picked by
// name: "Desktop" is also the variant of every built component, and makeExternalComponentLocal on an instance
// inside a component fails ("The unlink operation did not complete"; baseline run 2026-12-10).
async function pageHost(name) {
  const pages = all("WebPageNode"), page = pages.find(p => p.name === name) || pages[0]
  const ser = await tree.serialize(page.id, { depth: 1, attributeFilter: ["name", "$isPrimary"] })
  return (ser.children || []).find(c => c.$isPrimary) || (ser.children || [])[0] || page
}
const ASSETS = {}
async function asset(url) { if (!url) return null; if (!(url in ASSETS)) { for (let k = 0; k < 2 && !(url in ASSETS); k++) try { ASSETS[url] = await tree.assetReference(url) } catch (e) { if (k) { LOG.push("image failed " + url.slice(-50) + ": " + String(e.message || e).slice(0, 80)); ASSETS[url] = null } } } return ASSETS[url] }
// spec props -> Framer attributes; insert=true drops nulls (nothing to reset on a new layer)
// A new FrameNode gets a white fill by default; a layer without a captured background is made transparent
const CLEAR = "rgba(0, 0, 0, 0)"
async function attrs(p, insert) {
  const o = {}
  for (const [k, v] of Object.entries(p || {})) {
    if (v === null && insert) continue
    if (k === "fill" && v === null) o.fill = CLEAR
    else if (k === "fill" || k === "borderColor") o[k] = col(v)
    else if (k === "textColor") o.textColor = col(v)
    else if (k === "fillImage") { const a = await asset(v); if (a) o.fill = a }
    else if (k === "border") { const m = String(v).match(/^([\d.]+px) (\w+) (.+)$/); if (m) { o.borderWidth = m[1]; o.borderStyle = m[2]; o.borderColor = col(m[3]) } }
    else if (k === "boxShadows") o.boxShadows = v
    else o[k] = v
  }
  return o
}
async function node(s, parent, ctx) {
  const base = { parent, name: s.n }
  let n, a = await attrs(s.p, true)
  if (s.t === "T") {
    const ts = TI[s.ts]
    n = tree.insert("RichTextNode", uid("t"), { ...base, ...a, text: s.v?.text ? tree.ref(ctx.V[s.v.text], ctx.comp) : s.tx, ...(ts ? { textStylePreset: ts } : {}), ...(s.href ? { link: { href: s.href, openInNewTab: false } } : {}) })
  } else if (s.t === "I") {
    const fill = s.v?.fill ? tree.ref(ctx.V[s.v.fill], ctx.comp) : await asset(s.src)
    n = tree.insert("FrameNode", uid("i"), { ...base, ...a, ...(fill ? { fill } : {}) })
  } else if (s.t === "S") {
    const f = a.textColor; delete a.textColor
    n = tree.insert("SVGNode", uid("s"), { ...base, ...a, svg: s.svg, ...(f ? { fill: f } : {}) })
  } else if (s.t === "B") {
    const B = ctx.button
    if (!B) { LOG.push("no button component"); return null }
    // inside a card the label and link are bound to card variables, so each card instance shows its own button
    const c = { [B.titleKey]: s.v?.title && ctx.V[s.v.title] ? tree.ref(ctx.V[s.v.title], ctx.comp) : s.tx }
    const vid = B.variants?.[s.variant]; if (vid) c[B.variantKey] = vid
    if (B.linkKey && s.v?.blink && ctx.V[s.v.blink]) c[B.linkKey] = tree.ref(ctx.V[s.v.blink], ctx.comp)
    else if (B.linkKey && s.href) c[B.linkKey] = s.href
    n = tree.insert("ComponentInstanceNode", uid("b"), { ...base, ...a, name: "Button", component: B.id, ...c })
  } else if (s.t === "C") {
    const K = ctx.cards[s.comp]
    if (!K) { LOG.push("no card " + s.comp); return null }
    const c = {}
    for (const [k, v] of Object.entries(s.values || {})) { const id = K.vars[k]; if (!id) continue; c["$control__" + id] = k === "Image" ? await asset(v) : v }
    n = tree.insert("ComponentInstanceNode", uid("c"), { ...base, ...a, component: K.id, ...c })
  } else {
    const link = s.v?.link ? { link: tree.ref(ctx.V[s.v.link], ctx.comp) } : s.href ? { link: { href: s.href, openInNewTab: false } } : {}
    n = tree.insert("FrameNode", uid("f"), { ...base, fill: CLEAR, ...a, ...link })
  }
  ctx.ids.push([s, n.id])
  for (const c of s.c || []) await node(c, n.id, ctx)
  return n.id
}
async function controlsOf(compId) {
  const r = (await api.controls.components([compId]))[compId]
  return r?.controls || {}
}
async function cardsIndex() {
  const out = {}
  for (const c of all("ComponentNode")) {
    if (!/^Card /.test(c.name)) continue
    const ser = await tree.serialize(c.id, { depth: 0, attributeFilter: ["variables", "$variants"] })
    out[c.name] = { id: c.id, vars: Object.fromEntries((ser.variables || []).map(v => [v.name, v.id])), variants: Object.fromEntries((ser.$variants || []).map(v => [v.name, v.id])) }
  }
  return out
}
async function buttonIndex() {
  const b = byName("ComponentNode", "Primary Button")
  if (!b) return null
  const ctl = await controlsOf(b.id)
  const e = Object.entries(ctl)
  const ser = await tree.serialize(b.id, { depth: 0, attributeFilter: ["$variants"] })
  const names = (ser.$variants || []).map(v => v.name)
  // A copied component keeps its original variant ids as control values: pair the control's options with its titles,
  // else with the variant names in order.
  // Basis has two frames per size (the second is the hover state); the control takes the first frame's id per name.
  const variants = {}
  for (const v of ser.$variants || []) if (!(v.name in variants)) variants[v.name] = v.id
  return { id: b.id, variants, variantKey: "$control__variant", titleKey: e.find(([k, v]) => v?.type === "string")?.[0], linkKey: e.find(([k, v]) => v?.type === "link" || /^External URL/.test(String(v?.type || "")))?.[0] }
}
// One component with a Desktop primary (1440) and Tablet and Phone variants from the per-width overrides,
// plus a Wide variant (1920) when the spec carries one (r[1920], kept only where 1920 differs from 1440).
async function makeComponent(name, spec, vars, ctx) {
  removeComp(byName("ComponentNode", name))
  const comp = tree.insert("ComponentNode", uid("k"), { parent: tree.root, name })
  ctx.comp = comp; ctx.V = {}; ctx.ids = []
  for (const v of vars || []) ctx.V[v.name] = tree.var(comp, { type: v.type, name: v.name, ...(v.initial !== undefined ? { initialValue: v.initial } : {}) })
  const rootSpec = { ...spec, n: "Desktop" }
  const rootId = await node(rootSpec, comp.id, ctx)
  const variants = { Desktop: rootId }
  for (const [w, nm] of [[810, "Tablet"], [390, "Phone"], ...(spec.wide ? [[1920, "Wide"]] : [])]) {
    const rv = tree.createVariant(rootId, uid("v"), { gesture: null, name: nm, ...(await attrs(spec.r?.[w], true)) })
    variants[nm] = rv.id
    let patched = 0
    for (const [s, id] of ctx.ids) {
      if (s === rootSpec) continue
      const a = await attrs(s.r?.[w], false)
      if (s.t === "C" && ctx.cards?.[s.comp]?.variants?.[nm]) a.$control__variant = ctx.cards[s.comp].variants[nm]
      if (s.t === "T" && s.ts && a.fontSize) delete a.fontSize
      if (Object.keys(a).length) { tree.patch(rv.id + id, a); patched++ }
    }
    LOG.push(name + " " + nm + ": " + patched + " layer overrides")
  }
  return { comp, variants }
}
// check: FNV-1a hash of DATA as the program received it; index.json holds the expected value, so a stale
// or spliced copy pasted by the runner is caught by the coordinator
const fnv = str => { let h = 0x811c9dc5; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0 } return h.toString(16).padStart(8, "0") }
const done = extra => JSON.stringify({ ms: Date.now() - T0, check: fnv(JSON.stringify(DATA)), log: LOG, ...extra })

const DATA = {"cards":[{"name":"Card 009","spec":{"d":"n-000041","n":"Card","t":"F","p":{"layout":"stack","height":"auto","stackDirection":"vertical","gap":"0px","stackAlignment":"start","stackDistribution":"start","width":"991px"},"c":[{"d":"n-000042","n":"Group","t":"F","p":{"width":"100%","radius":"16px","layout":"stack","height":"auto","stackDirection":"vertical","gap":"0px","stackAlignment":"start","stackDistribution":"start","overflow":"clip"},"c":[{"d":"n-000043","n":"Image wrapper","t":"F","p":{"width":"100%","layout":"stack","height":"0px","stackDirection":"vertical","gap":"0px","stackAlignment":"start","stackDistribution":"start"},"c":[{"d":"n-000050","n":"Image – Designer (2).png","t":"I","src":"https://www.zeppelin-cat.nl/cdn-cgi/image/width=1600,fit=scale-down,quality=75,format=auto/https://zeppelinequipment-concretecms-production.s3.eu-central-1.amazonaws.com/9617/9622/2688/Designer_2.png","alt":"Designer (2).png","p":{"position":"absolute","top":"0px","left":"0px","right":"0px","width":null,"bottom":null,"height":"600px"},"r":{"390":{"height":"640px"},"810":{"height":"640px"}},"v":{"fill":"Image"}}]},{"d":"n-000051","n":"Text group","t":"F","p":{"width":"100%","fill":"linear-gradient(0deg, rgb(0, 0, 0), rgba(0, 0, 0, 0.12), rgba(0, 0, 0, 0.06))","radius":"16px","layout":"stack","padding":"40px 505px 40px 40px","height":"600px","stackDirection":"vertical","gap":"32px","stackAlignment":"start","stackDistribution":"end"},"r":{"390":{"padding":"16px 16px 16px 16px","height":"640px","gap":"24px"},"810":{"padding":"16px 156px 16px 16px","height":"640px","gap":"24px"},"1920":{"padding":"40px 923px 40px 40px"}},"c":[{"d":"n-000052","n":"Heading – Voorraadactie","t":"T","tx":"Voorraadactie","tag":"h1","href":null,"p":{"width":"auto"},"ts":"H1","v":{"text":"Headline"}},{"d":"n-000053","n":"Body – Direct beschikbare machines,…","t":"T","tx":"Direct beschikbare machines, scherpe actieprijzen.","tag":"p","href":null,"p":{"width":"auto"},"r":{"390":{"width":"100%"}},"ts":"Body Large","v":{"text":"Description"}},{"d":"n-000054","n":"Button – Bekijk de prijslijst","t":"B","tx":"Bekijk de prijslijst","href":"https://www.zeppelin-cat.nl/nl/nieuws/gouden-deals","variant":"L","p":{"width":"auto"},"ts":null,"v":{"title":"Button Label","blink":"Button Link"}}]}]}],"r":{"390":{"width":"304px","height":"auto"},"810":{"width":"609px","height":"auto"},"1920":{"width":"1409px","height":"auto"}},"wide":true},"vars":[{"name":"Image","type":"image"},{"name":"Headline","type":"string","initial":"Voorraadactie"},{"name":"Description","type":"string","initial":"Direct beschikbare machines, scherpe actieprijzen."},{"name":"Button Label","type":"string","initial":"Bekijk de prijslijst"},{"name":"Button Link","type":"link"}],"wide":true,"stats":{"nodes":8,"frames":4,"texts":2,"images":1,"svgs":0,"buttons":1,"instances":0,"spacers":0,"lines":0,"overrides":16}},{"name":"Card 011","spec":{"d":"n-000140","n":"Card","t":"F","p":{"layout":"stack","height":"auto","stackDirection":"vertical","gap":"0px","stackAlignment":"start","stackDistribution":"start","width":"372px"},"c":[{"d":"n-000141","n":"Group","t":"F","p":{"width":"100%","radius":"12px","layout":"stack","height":"auto","stackDirection":"vertical","gap":"0px","stackAlignment":"start","stackDistribution":"start","overflow":"clip"},"c":[{"d":"n-000142","n":"Image wrapper","t":"F","p":{"width":"100%","layout":"stack","height":"0px","stackDirection":"vertical","gap":"0px","stackAlignment":"start","stackDistribution":"start"},"c":[{"d":"n-000145","n":"Image – CAT graafmachine middelgroot","t":"I","src":"https://www.zeppelin-cat.nl/cdn-cgi/image/width=768,fit=scale-down,quality=75,format=auto/https://zeppelinequipment-concretecms-production.s3.eu-central-1.amazonaws.com/3317/6976/5644/cat-digger.webp","alt":"CAT graafmachine middelgroot","p":{"position":"absolute","top":"0px","left":"0px","right":"0px","width":null,"bottom":null,"height":"450px"},"r":{"390":{"height":"240px"},"810":{"height":"240px"}},"v":{"fill":"Image"}}]},{"d":"n-000146","n":"Text group","t":"F","p":{"width":"100%","fill":"linear-gradient(rgba(0, 0, 0, 0), rgba(0, 0, 0, 0.525), rgba(0, 0, 0, 0.7))","radius":"12px","layout":"stack","padding":"24px 32px 24px 32px","height":"450px","stackDirection":"vertical","gap":"16px","stackAlignment":"start","stackDistribution":"end"},"r":{"390":{"padding":"16px 113px 16px 16px","height":"240px","gap":"24px"},"810":{"padding":"16px 443px 16px 16px","height":"240px","gap":"24px"}},"c":[{"d":"n-000147","n":"Heading – Graafmachines","t":"T","tx":"Graafmachines","tag":"p","href":null,"p":{"width":"auto"},"ts":"H2 Small","v":{"text":"Description"}},{"d":"n-000148","n":"Body – Kracht, precisie en slimme…","t":"T","tx":"Kracht, precisie en slimme technologie voor elke klus.","tag":"p","href":null,"p":{"width":"100%"},"r":{"390":{"visible":false},"810":{"visible":false}},"ts":"Body Large","v":{"text":"Text 2"}},{"d":"n-000149","n":"Button – Bekijk graafmachines","t":"B","tx":"Bekijk graafmachines","href":"https://www.zeppelin-cat.nl/nl/modellen/graafmachines","variant":"L","p":{"width":"auto"},"ts":null,"v":{"title":"Button Label","blink":"Button Link"}}]}]}],"r":{"390":{"width":"366px","height":"auto"},"810":{"width":"696px","height":"auto"}}},"vars":[{"name":"Image","type":"image"},{"name":"Description","type":"string","initial":"Graafmachines"},{"name":"Text 2","type":"string","initial":"Kracht, precisie en slimme technologie voor elke klus."},{"name":"Button Label","type":"string","initial":"Bekijk graafmachines"},{"name":"Button Link","type":"link"}],"wide":false,"stats":{"nodes":8,"frames":4,"texts":2,"images":1,"svgs":0,"buttons":1,"instances":0,"spacers":0,"lines":0,"overrides":14}},{"name":"Card 012","spec":{"d":"n-000186","n":"Card","t":"F","p":{"layout":"stack","height":"auto","stackDirection":"vertical","gap":"0px","stackAlignment":"start","stackDistribution":"start","width":"930px"},"r":{"390":{"height":"auto","width":"366px"},"810":{"height":"auto","width":"696px"},"1920":{"height":"auto","width":"1313px"}},"c":[{"d":"n-000187","n":"Row","t":"F","p":{"width":"100%","radius":"12px","layout":"stack","padding":"0px 0px 40px 0px","height":"auto","stackDirection":"horizontal","gap":"24px","stackAlignment":"start","stackDistribution":"start"},"r":{"390":{"padding":"0px 0px 0px 0px","stackDirection":"vertical"},"810":{"padding":"0px 0px 0px 0px","stackDirection":"vertical"}},"c":[{"d":"n-000188","n":"Column","t":"F","p":{"width":"1fr","radius":"8px","layout":"stack","height":"auto","stackDirection":"vertical","gap":"0px","stackAlignment":"start","stackDistribution":"start","overflow":"clip"},"r":{"390":{"width":"100%"},"810":{"width":"100%"}},"c":[{"d":"n-000192","n":"Image – CAT 320 Z-line Graafmachine…","t":"I","src":"https://www.zeppelin-cat.nl/cdn-cgi/image/width=768,fit=scale-down,quality=75,format=auto/https://zeppelinequipment-concretecms-production.s3.eu-central-1.amazonaws.com/6617/7133/1437/Pon_Equipment_8.webp","alt":"CAT 320 Z-line Graafmachine middelgroot v10","outer":["n-000189"],"p":{"width":"100%","height":"320px"},"r":{"390":{"height":"200px"},"810":{"height":"200px"},"1920":{"height":"366px"}},"v":{"fill":"Image"}}]},{"d":"n-000193","n":"Column","t":"F","p":{"width":"1fr","layout":"stack","padding":"12px 0px 0px 0px","height":"auto","stackDirection":"vertical","gap":"0px","stackAlignment":"end","stackDistribution":"start"},"r":{"390":{"width":"100%","padding":"0px 0px 0px 0px","stackAlignment":"start"},"810":{"width":"100%","padding":"0px 0px 0px 0px","stackAlignment":"start"},"1920":{"gap":"16px"}},"c":[{"d":"n-000194","n":"Heading – Elektrische machines","t":"T","tx":"Elektrische machines","tag":"p","href":null,"p":{"width":"100%"},"ts":"H2 Small","v":{"text":"Description"}},{"t":"X","n":"Spacer","p":{"visible":true,"height":"16px","width":"1px"},"r":{"1920":{"visible":false}}},{"d":"n-000195","n":"Body – Elektrische machines…","t":"T","tx":"Elektrische machines verminderen lokale uitstoot en geluid zonder concessies aan prestaties. Geschikt voor binnenstedelijke projecten, zero-emissiezones en locaties met strenge milieueisen. Wij adviseren over inzet, laadinfrastructuur en energiebehoefte, zodat elektrificatie praktisch uitvoerbaar wordt.","tag":"p","href":null,"p":{"width":"100%"},"ts":"Body Large","v":{"text":"Text 2"}},{"t":"X","n":"Spacer","p":{"visible":true,"height":"19px","width":"1px"},"r":{"390":{"height":"24px"},"810":{"height":"24px"},"1920":{"height":"89px"}}},{"d":"n-000196","n":"Button – Bekijk elektrische machines","t":"B","tx":"Bekijk elektrische machines","href":"https://www.zeppelin-cat.nl/nl/duurzame-oplossingen/elektrische-machines","variant":"L","p":{"width":"auto"},"r":{"390":{"width":"100%"},"810":{"width":"100%"}},"ts":null,"v":{"title":"Button Label","blink":"Button Link"}}]}]}],"wide":true},"vars":[{"name":"Image","type":"image"},{"name":"Description","type":"string","initial":"Elektrische machines"},{"name":"Text 2","type":"string","initial":"Elektrische machines verminderen lokale uitstoot en geluid zonder concessies aan prestaties. Geschikt voor binnenstedelijke projecten, zero-emissiezones en locaties met strenge milieueisen. Wij adviseren over inzet, laadinfrastructuur en energiebehoefte, zodat elektrificatie praktisch uitvoerbaar wordt."},{"name":"Button Label","type":"string","initial":"Bekijk elektrische machines"},{"name":"Button Link","type":"link"}],"wide":true,"stats":{"nodes":10,"frames":4,"texts":2,"images":1,"svgs":0,"buttons":1,"instances":0,"spacers":2,"lines":0,"overrides":28}},{"name":"Card 016","spec":{"d":"n-000263","n":"Card","t":"F","p":{"layout":"stack","height":"auto","stackDirection":"vertical","gap":"0px","stackAlignment":"start","stackDistribution":"start","width":"324px"},"c":[{"d":"n-000264","n":"Group","t":"F","p":{"width":"100%","fill":"@Surface Secondary","radius":"12px","layout":"stack","height":"auto","stackDirection":"vertical","gap":"0px","stackAlignment":"start","stackDistribution":"start"},"c":[{"d":"n-000265","n":"Group","t":"F","p":{"width":"100%","layout":"stack","padding":"32px 32px 32px 32px","height":"auto","stackDirection":"vertical","gap":"16px","stackAlignment":"start","stackDistribution":"start"},"r":{"390":{"padding":"24px 24px 24px 24px"},"810":{"padding":"24px 24px 24px 24px"}},"c":[{"d":"n-000266","n":"Group","t":"F","p":{"width":"100%","layout":"stack","height":"auto","stackDirection":"vertical","gap":"8px","stackAlignment":"start","stackDistribution":"start"},"c":[{"d":"n-000267","n":"Icon – card icon","t":"S","svg":"<svg fill=\"rgba(255, 204, 0, 1)\" class=\"card-icon\" xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\"><use href=\"/packages/enorm_blackbox/themes/enorm/assets/icons/icons/Add-Circle-Bold--Streamline-Ultimate.svg#icon\" xlink:href=\"/packages/enorm_blackbox/themes/enorm/assets/icons/icons/Add-Circle-Bold--Streamline-Ultimate.svg#icon\" x=\"0\" y=\"0\" width=\"100%\" height=\"100%\"></use></svg>","p":{"width":"56px","height":"56px"}},{"d":"n-000268","n":"Heading – Officiële CAT dealer van…","t":"T","tx":"Officiële CAT dealer van Nederland","tag":"h2","href":null,"p":{"width":"100%"},"ts":"H2 Medium","v":{"text":"Headline"}}]},{"d":"n-000270","n":"Body – Directe toegang tot originele…","t":"T","tx":"Directe toegang tot originele CAT machines, onderdelen en kennis.","tag":"p","href":null,"outer":["n-000269"],"p":{"width":"100%"},"ts":"Body","v":{"text":"Description"}}]}]}],"r":{"390":{"width":"301px","height":"auto"},"810":{"width":"595px","height":"auto"}}},"vars":[{"name":"Headline","type":"string","initial":"Officiële CAT dealer van Nederland"},{"name":"Description","type":"string","initial":"Directe toegang tot originele CAT machines, onderdelen en kennis."}],"wide":false,"stats":{"nodes":7,"frames":4,"texts":2,"images":0,"svgs":1,"buttons":0,"instances":0,"spacers":0,"lines":0,"overrides":6}}]}

const out = {}
const button = await buttonIndex()
for (const k of DATA.cards) { const ctx = { cards: {}, button }; const r = await makeComponent(k.name, k.spec, k.vars, ctx); out[k.name] = { id: r.comp.id, layers: ctx.ids.length } }
return done({ ...out, button })
