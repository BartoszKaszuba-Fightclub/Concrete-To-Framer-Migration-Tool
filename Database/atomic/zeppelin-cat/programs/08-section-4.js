// @step 08-section-4.js: section-4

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

const DATA = {"name":"Section 4 Wat vraagt uw","spec":{"d":"n-000246","n":"Section","t":"F","p":{"fill":"@Brand","layout":"stack","padding":"160px 0px 160px 0px","height":"auto","stackDirection":"vertical","gap":"0px","stackAlignment":"center","stackDistribution":"start","overflow":"clip","width":"1440px"},"r":{"390":{"padding":"80px 0px 80px 0px","width":"390px"},"810":{"padding":"80px 0px 80px 0px","width":"810px"},"1920":{"width":"1920px"}},"c":[{"d":"n-000247","n":"Group","t":"F","p":{"position":"absolute","top":"0px","left":"0px","right":"0px","width":null,"bottom":"0px","height":null,"layout":"stack","stackDirection":"vertical","gap":"0px","stackAlignment":"start","stackDistribution":"start"},"c":[{"d":"n-000248","n":"Background image","t":"F","p":{"position":"absolute","top":"0px","right":"0px","left":null,"width":"768px","bottom":"0px","height":null,"fillImage":"https://www.zeppelin-cat.nl/packages/enorm_blackbox/themes/enorm/dist/images/container-decoration-black-Bphc4Ant.svg","layout":"stack","stackDirection":"vertical","gap":"0px","stackAlignment":"start","stackDistribution":"start"},"r":{"390":{"width":"293px"},"810":{"width":"560px"}},"c":[]}]},{"d":"n-000249","n":"Container","t":"F","container":true,"p":{"width":"100%","layout":"stack","maxWidth":"1140px","padding":"0px 24px 0px 24px","height":"auto","stackDirection":"vertical","gap":"0px","stackAlignment":"start","stackDistribution":"start"},"r":{"390":{"maxWidth":null},"810":{"maxWidth":"720px"},"1920":{"maxWidth":"1600px"}},"c":[{"d":"n-000252","n":"Content","t":"F","outer":["n-000251","n-000250"],"p":{"width":"100%","layout":"stack","height":"auto","stackDirection":"vertical","gap":"80px","stackAlignment":"start","stackDistribution":"start"},"r":{"390":{"gap":"24px"},"810":{"gap":"24px"}},"c":[{"t":"L","n":"Row","p":{"width":"100%","layout":"stack","height":"auto","stackDirection":"horizontal","gap":"24px","stackAlignment":"end","stackDistribution":"start"},"r":{"390":{"stackDirection":"vertical","stackAlignment":"start"},"810":{"stackDirection":"vertical","stackAlignment":"start"}},"c":[{"d":"n-000255","n":"Heading – Wat vraagt uw bouwplaats…","t":"T","tx":"Wat vraagt uw bouwplaats vandaag?","tag":"h2","href":null,"outer":["n-000254","n-000253"],"p":{"width":"1fr","textColor":"@Text Secondary"},"r":{"390":{"width":"100%"},"810":{"width":"100%"}},"ts":"H1"},{"d":"n-000258","n":"Body – Elke bouwplaats is anders. De…","t":"T","tx":"Elke bouwplaats is anders. De juiste oplossing begint daarom met de juiste vragen. Kopen of huren? Nieuw of gebruikt? Elektrisch of conventioneel? Zeppelin Equipment denkt mee over inzet, planning en continuïteit.","tag":"p","href":null,"outer":["n-000257","n-000256"],"p":{"width":"1fr","textColor":"@Text Secondary"},"r":{"390":{"width":"100%"},"810":{"width":"100%"}},"ts":"Body Large"}]},{"d":"n-000261","n":"Carousel","t":"F","outer":["n-000260","n-000259"],"p":{"width":"100%","layout":"stack","padding":"0px 24px 0px 0px","height":"auto","stackDirection":"vertical","gap":"0px","stackAlignment":"start","stackDistribution":"start","overflow":"clip"},"r":{"390":{"padding":"0px 0px 0px 0px"},"810":{"padding":"0px 0px 0px 0px"}},"c":[{"d":"n-000262","n":"Slides","t":"F","p":{"width":"100%","layout":"stack","height":"auto","stackDirection":"vertical","gap":"24px","stackAlignment":"start","stackDistribution":"start"},"r":{"390":{"stackDirection":"horizontal"},"810":{"stackDirection":"horizontal"},"1920":{"stackDirection":"horizontal","stackDistribution":"space-between"}},"c":[{"t":"L","n":"Row","p":{"width":"100%","layout":"stack","height":"auto","stackDirection":"horizontal","gap":"48px","stackAlignment":"start","stackDistribution":"start"},"r":{"390":{"width":"952px","gap":"24px"},"810":{"width":"1832px","gap":"24px"},"1920":{"width":"1134px"}},"c":[{"d":"n-000263","n":"Card 016","t":"C","comp":"Card 016","sig":"sig-016","p":{"width":"1fr"},"values":{"Headline":"Officiële CAT dealer van Nederland","Description":"Directe toegang tot originele CAT machines, onderdelen en kennis."}},{"d":"n-000271","n":"Card 016","t":"C","comp":"Card 016","sig":"sig-016","p":{"width":"1fr"},"values":{"Headline":"100 jaar ervaring","Description":"Bewezen expertise binnen bouw-, infra- en industriële projecten, van voorbereiding tot uitvoering."}},{"d":"n-000279","n":"Card 016","t":"C","comp":"Card 016","sig":"sig-016","p":{"width":"1fr"},"values":{"Headline":"24/7 service & support","Description":"Ondersteuning gericht op minimale stilstand en maximale beschikbaarheid van materieel."}}]},{"d":"n-000287","n":"Card 016","t":"C","comp":"Card 016","sig":"sig-016","p":{"width":"100%"},"r":{"390":{"width":"301px"},"810":{"width":"595px"},"1920":{"width":"1fr"}},"values":{"Headline":"Advies op maat","Description":"Oplossingen afgestemd op inzet, planning en operationele omstandigheden."}}]}]}]}]}],"wide":true}}

const ctx = { cards: await cardsIndex(), button: await buttonIndex() }
const r = await makeComponent(DATA.name, DATA.spec, [], ctx)
return done({ id: r.comp.id, layers: ctx.ids.length, variants: Object.keys(r.variants) })
