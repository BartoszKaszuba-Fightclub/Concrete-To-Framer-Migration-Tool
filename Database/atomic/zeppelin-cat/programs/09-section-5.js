// @step 09-section-5.js: section-5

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

const DATA = {"name":"Section 5 Samen vooruit Kom","spec":{"d":"n-000296","n":"Section","t":"F","p":{"fill":"@Surface Tertiary","layout":"stack","padding":"160px 0px 160px 0px","height":"auto","stackDirection":"vertical","gap":"0px","stackAlignment":"center","stackDistribution":"start","overflow":"clip","width":"1440px"},"r":{"390":{"padding":"80px 0px 80px 0px","width":"390px"},"810":{"padding":"80px 0px 80px 0px","width":"810px"},"1920":{"width":"1920px"}},"c":[{"d":"n-000297","n":"Container","t":"F","container":true,"p":{"width":"100%","layout":"stack","maxWidth":"1140px","padding":"0px 24px 0px 24px","height":"auto","stackDirection":"vertical","gap":"0px","stackAlignment":"start","stackDistribution":"start"},"r":{"390":{"maxWidth":null},"810":{"maxWidth":"720px"},"1920":{"maxWidth":"1600px"}},"c":[{"d":"n-000299","n":"Content","t":"F","outer":["n-000298"],"p":{"width":"100%","layout":"stack","height":"auto","stackDirection":"vertical","gap":"0px","stackAlignment":"start","stackDistribution":"start"},"c":[{"d":"n-000300","n":"Row","t":"F","reordered":true,"p":{"width":"100%","layout":"stack","height":"auto","stackDirection":"horizontal","gap":"24px","stackAlignment":"start","stackDistribution":"start"},"r":{"390":{"stackDirection":"vertical","gap":"0px"},"810":{"stackDirection":"vertical","gap":"0px"}},"c":[{"d":"n-000307","n":"Column","t":"F","p":{"width":"1fr","layout":"stack","height":"624px","stackDirection":"vertical","gap":"0px","stackAlignment":"start","stackDistribution":"center"},"r":{"390":{"width":"100%","height":"auto","gap":"32px","stackDistribution":"start","padding":"0px 0px 32px 0px"},"810":{"width":"100%","height":"auto","gap":"32px","stackDistribution":"start","padding":"0px 0px 32px 0px"}},"c":[{"d":"n-000308","n":"Heading – Samen vooruit. Kom werken…","t":"T","tx":"Samen vooruit. Kom werken bij Zeppelin Equipment","tag":"h2","href":null,"p":{"width":"100%","textColor":"@Text Tertiary"},"ts":"H1"},{"t":"X","n":"Spacer","p":{"visible":true,"height":"40px","width":"1px"},"r":{"390":{"visible":false},"810":{"visible":false}}},{"d":"n-000310","n":"Body – Bij Zeppelin Equipment werk je…","t":"T","tx":"Bij Zeppelin Equipment werk je samen met collega’s en klanten aan veilige, efficiënte en toekomstbestendige bouwplaatsen. Je bent geen schakel op afstand, maar onderdeel van de dagelijkse operatie. Hier draait het om vakmanschap, verantwoordelijkheid en samenwerking. Samen zorgen wij dat techniek blijft presteren en projecten doorgaan.","tag":"p","href":null,"outer":["n-000309"],"p":{"width":"100%","textColor":"@Text Inverse"},"ts":"Body Large"},{"t":"X","n":"Spacer","p":{"visible":true,"height":"44px","width":"1px"},"r":{"390":{"visible":false},"810":{"visible":false}}},{"d":"n-000311","n":"Button – Onze vacatures","t":"B","tx":"Onze vacatures","href":"https://www.zeppelin-cat.nl/nl/werken-bij","variant":"L","p":{"width":"auto"},"r":{"390":{"width":"100%"},"810":{"width":"100%"}},"ts":null}]},{"d":"n-000306","n":"Image – Werken bij Zeppelin Equipment 3","t":"I","src":"https://www.zeppelin-cat.nl/cdn-cgi/image/width=768,fit=scale-down,quality=75,format=auto/https://zeppelinequipment-concretecms-production.s3.eu-central-1.amazonaws.com/7017/7270/1289/Jobs_at_Pon86288-3.webp","alt":"Werken bij Zeppelin Equipment 3","outer":["n-000303","n-000302","n-000301"],"p":{"width":"1fr","height":"624px"},"r":{"390":{"width":"100%","height":"272px"},"810":{"width":"100%","height":"447px"}}}]},{"t":"X","n":"Spacer","p":{"visible":true,"height":"160px","width":"1px"},"r":{"390":{"height":"80px"},"810":{"height":"80px"}}},{"d":"n-000317","n":"Heading – Meer dan machines alleen","t":"T","tx":"Meer dan machines alleen","tag":"h2","href":null,"outer":["n-000316","n-000315","n-000314"],"p":{"width":"534px","textColor":"@Text Secondary"},"r":{"390":{"width":"100%"},"810":{"width":"100%"},"1920":{"width":"764px"}},"ts":"H1 Medium"},{"t":"X","n":"Spacer","p":{"visible":true,"height":"108px","width":"1px"},"r":{"390":{"height":"100px"},"810":{"height":"100px"}}},{"d":"n-000320","n":"Row","t":"F","p":{"width":"100%","layout":"stack","height":"auto","stackDirection":"horizontal","gap":"24px","stackAlignment":"start","stackDistribution":"start"},"r":{"390":{"stackDirection":"vertical","gap":"32px"},"810":{"stackDirection":"vertical","gap":"32px"}},"c":[{"d":"n-000323","n":"Label – Onze dienstverlening stopt…","t":"T","tx":"Onze dienstverlening stopt niet bij levering. Wij ondersteunen klanten gedurende de volledige levenscyclus van hun materieel. Van advies bij aanschaf en inzet tot onderhoud, revisie en digitale ondersteuning.","tag":"p","href":null,"outer":["n-000322","n-000321"],"p":{"width":"1fr"},"r":{"390":{"width":"100%"},"810":{"width":"100%"}},"ts":"Label XL"},{"d":"n-000328","n":"Body – Denk aan maatwerk engineering,…","t":"T","tx":"Denk aan maatwerk engineering, rebuilds, condition monitoring en oplossingen voor elektrificatie en energiebeheer. Alles is gericht op maximale inzetbaarheid en minimale stilstand. Sinds 1926 zijn wij officieel dealer van Caterpillar en bouwen wij al decennialang aan een sterke en duurzame relatie tussen klanten en fabrikant.","tag":"p","href":null,"outer":["n-000327","n-000326"],"p":{"width":"1fr","textColor":"@Text Secondary"},"r":{"390":{"width":"100%"},"810":{"width":"100%"}},"ts":"Body Large"}]}]}]}],"wide":true}}

const ctx = { cards: await cardsIndex(), button: await buttonIndex() }
const r = await makeComponent(DATA.name, DATA.spec, [], ctx)
return done({ id: r.comp.id, layers: ctx.ids.length, variants: Object.keys(r.variants) })
