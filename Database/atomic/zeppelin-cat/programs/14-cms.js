// @step 14-cms.js: cms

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

const DATA = {"cms":[{"collection":"Cards 009","component":"Card 009","vars":[{"name":"Image","type":"image"},{"name":"Headline","type":"string","initial":"Voorraadactie"},{"name":"Description","type":"string","initial":"Direct beschikbare machines, scherpe actieprijzen."},{"name":"Button Label","type":"string","initial":"Bekijk de prijslijst"},{"name":"Button Link","type":"link"}],"items":[{"Image":"https://www.zeppelin-cat.nl/cdn-cgi/image/width=1600,fit=scale-down,quality=75,format=auto/https://zeppelinequipment-concretecms-production.s3.eu-central-1.amazonaws.com/9617/9622/2688/Designer_2.png","Headline":"Voorraadactie","Description":"Direct beschikbare machines, scherpe actieprijzen.","Button Label":"Bekijk de prijslijst","Button Link":"https://www.zeppelin-cat.nl/nl/nieuws/gouden-deals"},{"Image":"https://www.zeppelin-cat.nl/cdn-cgi/image/width=1600,fit=scale-down,quality=75,format=auto/https://zeppelinequipment-concretecms-production.s3.eu-central-1.amazonaws.com/2017/8540/4293/rental_cat_zeppelin_rental_caterpillar_testimonial.jpg","Headline":"Zeppelin Rental","Description":"Bij Zeppelin Rental huurt u professioneel materieel zolang u het nodig heeft. Flexibel, betrouwbaar en met duidelijke kosten vooraf. En natuurlijk kunt u tijdens de huur altijd op ons rekenen voor ondersteuning of advies.","Button Label":"Bekijk het aanbod","Button Link":"https://www.zeppelin-cat.nl/verhuur"},{"Image":"https://zeppelinequipment-concretecms-production.s3.eu-central-1.amazonaws.com/1517/7554/7719/Open_Dag_Compact_Rent.webp","Headline":"CAT Ambassador Club","Description":"Draag nieuwe klanten aan, ontvang beloningen en word onderdeel van ons exclusieve ambassadeurs netwerk.","Button Label":"Check de voorwaarden","Button Link":"https://www.zeppelin-cat.nl/ambassador-club"},{"Image":"https://zeppelinequipment-concretecms-production.s3.eu-central-1.amazonaws.com/9017/8593/5015/CatCentral_Fahrerkabine.jpg","Headline":"Cat Central nu beschikbaar in Nederland","Description":"Bekijk machinegegevens, ontvang meldingen, raadpleeg technische documentatie, plan onderhoud en bestel onderdelen, allemaal vanuit één gebruiksvriendelijke app.","Button Label":"Meer informatie","Button Link":"https://www.zeppelin-cat.nl/nl/services/CAT-Central"},{"Image":"https://zeppelinequipment-concretecms-production.s3.eu-central-1.amazonaws.com/6017/8177/6294/Zeppelin_Site_Home.jpeg","Headline":"Zeppelin Servicebelofte","Description":"Met onze Zeppelin Servicebelofte beschermt u meer dan alleen uw machine. Dankzij snelle beschikbaarheid van onderdelen en vlotte reparaties beperken wij de stilstand en verhogen wij de inzetbaarheid van uw machine, zodat u zich volledig kunt richten op uw werkzaamheden.","Button Label":"Meer informatie","Button Link":"https://www.zeppelin-cat.nl/nl/services/servicebelofte"}],"section":"Section 1 Voorraadactie"},{"collection":"Cards 016","component":"Card 016","vars":[{"name":"Headline","type":"string","initial":"Officiële CAT dealer van Nederland"},{"name":"Description","type":"string","initial":"Directe toegang tot originele CAT machines, onderdelen en kennis."}],"items":[{"Headline":"Officiële CAT dealer van Nederland","Description":"Directe toegang tot originele CAT machines, onderdelen en kennis."},{"Headline":"100 jaar ervaring","Description":"Bewezen expertise binnen bouw-, infra- en industriële projecten, van voorbereiding tot uitvoering."},{"Headline":"24/7 service & support","Description":"Ondersteuning gericht op minimale stilstand en maximale beschikbaarheid van materieel."},{"Headline":"Advies op maat","Description":"Oplossingen afgestemd op inzet, planning en operationele omstandigheden."}],"section":"Section 4 Wat vraagt uw"}]}

const out = []
for (const k of DATA.cms) {
  const old = all("CollectionNode").find(c => c.name === k.collection); if (old) tree.remove(old.id)
  const col = tree.insert("CollectionNode", uid("col"), { parent: "contentManagementEntityRoot", name: k.collection })
  const V = {}
  const title = tree.var(col, { type: "string", name: "Title" })
  V.slug = tree.var(col, { type: "slug", name: "Slug", associatedStringVariable: title.id })
  for (const v of k.vars) V[v.name] = v.name === "Headline" ? title : tree.var(col, { type: v.type === "link" ? "link" : v.type, name: v.name })
  let i = 0
  for (const it of k.items) {
    const c = {}
    for (const [n, val] of Object.entries(it)) { const vr = V[n]; if (!vr) continue; c["$control__" + vr.id] = n === "Image" ? await asset(val) : val }
    const slug = String(it.Headline || "item-" + i).toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "item-" + i
    tree.insert("CollectionItemNode", uid("it"), { parent: col.id, ["$control__" + title.id]: it.Headline || "Item " + (i + 1), ["$control__" + V.slug.id]: slug, ...c })
    i++
  }
  // replace the static card instances in the section component by one Collection List
  const sec = byName("ComponentNode", k.section)
  const card = byName("ComponentNode", k.component)
  let listed = 0
  if (sec && card) {
    const insts = [...tree.walk(sec.id)].filter(n => n.type === "ComponentInstanceNode" && n.component === card.id)
    const primary = insts.filter(n => !insts.some(o => o.id !== n.id && n.id.endsWith(o.id) && n.id.length > o.id.length))
    const parents = new Set(primary.map(n => tree.getParentNodeFor(n.id)?.id))
    // A Collection List repeats one layout in one parent: cards spread over rows of different shape stay static.
    if (parents.size > 1) LOG.push(k.collection + ": instances in " + parents.size + " parents, kept static")
    else if (primary.length) {
      const first = primary[0]
      const parentId = tree.getParentNodeFor(first.id)?.id
      const ser = await tree.serialize(card.id, { depth: 0, attributeFilter: ["variables"] })
      const cv = Object.fromEntries((ser.variables || []).map(v => [v.name, v.id]))
      for (const p of primary.slice(1)) tree.remove(p.id)
      const list = tree.insert("FrameNode", uid("cl"), { parent: parentId, name: k.collection + " List", width: "100%", height: "auto", layout: "stack", stackDirection: "horizontal", gap: "24px" })
      tree.move(first.id, list.id, 0)
      tree.patch(list.id, { collectionList: { collection: col.id, repeatedDescendantId: first.id } })
      const b = {}
      for (const v of k.vars) if (cv[v.name] && V[v.name]) b["$control__" + cv[v.name]] = tree.ref(V[v.name], list)
      tree.patch(first.id, b)
      listed = primary.length
    }
  }
  out.push({ collection: k.collection, items: i, section: k.section, replaced: listed })
}
return done({ cms: out })
