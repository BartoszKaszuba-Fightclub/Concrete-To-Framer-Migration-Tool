// @step 05-section-1.js: section-1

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

const DATA = {"name":"Section 1 Voorraadactie","spec":{"d":"n-000032","n":"Section","t":"F","p":{"fill":"@Surface Secondary","layout":"stack","padding":"188px 0px 160px 0px","height":"auto","stackDirection":"vertical","gap":"0px","stackAlignment":"center","stackDistribution":"start","overflow":"clip","width":"1440px"},"r":{"390":{"padding":"148px 0px 80px 0px","width":"390px"},"810":{"padding":"148px 0px 80px 0px","width":"810px"},"1920":{"width":"1920px"}},"c":[{"d":"n-000033","n":"Container","t":"F","container":true,"p":{"width":"100%","layout":"stack","maxWidth":"1140px","padding":"0px 24px 0px 24px","height":"auto","stackDirection":"vertical","gap":"0px","stackAlignment":"start","stackDistribution":"start"},"r":{"390":{"maxWidth":null},"810":{"maxWidth":"720px"},"1920":{"maxWidth":"1600px"}},"c":[{"d":"n-000035","n":"Content","t":"F","outer":["n-000034"],"p":{"width":"100%","layout":"stack","height":"auto","stackDirection":"vertical","gap":"160px","stackAlignment":"start","stackDistribution":"start"},"r":{"390":{"gap":"80px"},"810":{"gap":"80px"}},"c":[{"d":"n-000039","n":"Carousel","t":"F","outer":["n-000038","n-000037","n-000036"],"p":{"width":"100%","layout":"stack","height":"auto","stackDirection":"vertical","gap":"32px","stackAlignment":"start","stackDistribution":"start","overflow":"clip"},"c":[{"d":"n-000040","n":"Slides","t":"F","p":{"width":"100%","layout":"stack","height":"auto","stackDirection":"horizontal","gap":"24px","stackAlignment":"start","stackDistribution":"start"},"r":{"390":{"gap":"16px"}},"c":[{"d":"n-000041","n":"Card 009","t":"C","comp":"Card 009","sig":"sig-009","p":{"width":"991px"},"r":{"390":{"width":"304px"},"810":{"width":"609px"},"1920":{"width":"1409px"}},"values":{"Image":"https://www.zeppelin-cat.nl/cdn-cgi/image/width=1600,fit=scale-down,quality=75,format=auto/https://zeppelinequipment-concretecms-production.s3.eu-central-1.amazonaws.com/9617/9622/2688/Designer_2.png","Headline":"Voorraadactie","Description":"Direct beschikbare machines, scherpe actieprijzen.","Button Label":"Bekijk de prijslijst","Button Link":"https://www.zeppelin-cat.nl/nl/nieuws/gouden-deals"}},{"d":"n-000057","n":"Card 009","t":"C","comp":"Card 009","sig":"sig-009","p":{"width":"991px"},"r":{"390":{"width":"304px"},"810":{"width":"609px"},"1920":{"width":"1409px"}},"values":{"Image":"https://www.zeppelin-cat.nl/cdn-cgi/image/width=1600,fit=scale-down,quality=75,format=auto/https://zeppelinequipment-concretecms-production.s3.eu-central-1.amazonaws.com/2017/8540/4293/rental_cat_zeppelin_rental_caterpillar_testimonial.jpg","Headline":"Zeppelin Rental","Description":"Bij Zeppelin Rental huurt u professioneel materieel zolang u het nodig heeft. Flexibel, betrouwbaar en met duidelijke kosten vooraf. En natuurlijk kunt u tijdens de huur altijd op ons rekenen voor ondersteuning of advies.","Button Label":"Bekijk het aanbod","Button Link":"https://www.zeppelin-cat.nl/verhuur"}},{"d":"n-000073","n":"Card 009","t":"C","comp":"Card 009","sig":"sig-009","p":{"width":"991px"},"r":{"390":{"width":"304px"},"810":{"width":"609px"},"1920":{"width":"1409px"}},"values":{"Image":"https://zeppelinequipment-concretecms-production.s3.eu-central-1.amazonaws.com/1517/7554/7719/Open_Dag_Compact_Rent.webp","Headline":"CAT Ambassador Club","Description":"Draag nieuwe klanten aan, ontvang beloningen en word onderdeel van ons exclusieve ambassadeurs netwerk.","Button Label":"Check de voorwaarden","Button Link":"https://www.zeppelin-cat.nl/ambassador-club"}},{"d":"n-000089","n":"Card 009","t":"C","comp":"Card 009","sig":"sig-009","p":{"width":"991px"},"r":{"390":{"width":"304px"},"810":{"width":"609px"},"1920":{"width":"1409px"}},"values":{"Image":"https://zeppelinequipment-concretecms-production.s3.eu-central-1.amazonaws.com/9017/8593/5015/CatCentral_Fahrerkabine.jpg","Headline":"Cat Central nu beschikbaar in Nederland","Description":"Bekijk machinegegevens, ontvang meldingen, raadpleeg technische documentatie, plan onderhoud en bestel onderdelen, allemaal vanuit één gebruiksvriendelijke app.","Button Label":"Meer informatie","Button Link":"https://www.zeppelin-cat.nl/nl/services/CAT-Central"}},{"d":"n-000105","n":"Card 009","t":"C","comp":"Card 009","sig":"sig-009","p":{"width":"991px"},"r":{"390":{"width":"304px"},"810":{"width":"609px"},"1920":{"width":"1409px"}},"values":{"Image":"https://zeppelinequipment-concretecms-production.s3.eu-central-1.amazonaws.com/6017/8177/6294/Zeppelin_Site_Home.jpeg","Headline":"Zeppelin Servicebelofte","Description":"Met onze Zeppelin Servicebelofte beschermt u meer dan alleen uw machine. Dankzij snelle beschikbaarheid van onderdelen en vlotte reparaties beperken wij de stilstand en verhogen wij de inzetbaarheid van uw machine, zodat u zich volledig kunt richten op uw werkzaamheden.","Button Label":"Meer informatie","Button Link":"https://www.zeppelin-cat.nl/nl/services/servicebelofte"}}]},{"d":"n-000123","n":"Row","t":"F","outer":["n-000122","n-000121"],"p":{"width":"100%","layout":"stack","height":"auto","stackDirection":"horizontal","stackAlignment":"center","stackDistribution":"space-between"},"c":[{"d":"n-000124","n":"Column","t":"F","p":{"width":"1fr","fill":"@Surface Quinary","radius":"2px","layout":"stack","height":"7px","stackDirection":"vertical","gap":"0px","stackAlignment":"start","stackDistribution":"start"},"c":[{"d":"n-000125","n":"Group","t":"F","p":{"position":"absolute","top":"0px","left":"0px","right":null,"width":"207px","bottom":"0px","height":null,"fill":"@Brand","radius":"2px","layout":"stack","stackDirection":"vertical","gap":"0px","stackAlignment":"start","stackDistribution":"start"},"r":{"390":{"width":"45px"},"810":{"width":"115px"},"1920":{"width":"308px"}},"c":[]}]},{"d":"n-000126","n":"Arrow","t":"F","p":{"width":"40px","border":"1px solid @Border Strong","radius":"6px","layout":"stack","padding":"1px 0px 0px 1px","height":"auto","stackDirection":"vertical","gap":"0px","stackAlignment":"start","stackDistribution":"start"},"c":[{"d":"n-000127","n":"Icon wrapper","t":"F","p":{"width":"100%","radius":"6px","layout":"stack","padding":"10px 10px 10px 10px","height":"auto","stackDirection":"vertical","gap":"0px","stackAlignment":"center","stackDistribution":"start","overflow":"clip"},"c":[{"d":"n-000128","n":"Icon","t":"S","svg":"<svg class=\"bi\" width=\"16\" height=\"16\" fill=\"rgba(254, 254, 254, 1)\" viewBox=\"0 0 18 16\"><path fill-rule=\"evenodd\" d=\"M11.354 1.646a.5.5 0 0 1 0 .708L5.707 8l5.647 5.646a.5.5 0 0 1-.708.708l-6-6a.5.5 0 0 1 0-.708l6-6a.5.5 0 0 1 .708 0\"></path></svg>","p":{"width":"20px","height":"20px"}}]}]},{"d":"n-000129","n":"Arrow","t":"F","p":{"width":"40px","border":"1px solid @Border Strong","radius":"6px","layout":"stack","padding":"1px 0px 0px 1px","height":"auto","stackDirection":"vertical","gap":"0px","stackAlignment":"start","stackDistribution":"start"},"c":[{"d":"n-000130","n":"Icon wrapper","t":"F","p":{"width":"100%","radius":"6px","layout":"stack","padding":"10px 10px 10px 10px","height":"auto","stackDirection":"vertical","gap":"0px","stackAlignment":"center","stackDistribution":"start","overflow":"clip"},"c":[{"d":"n-000131","n":"Icon","t":"S","svg":"<svg class=\"bi\" width=\"16\" height=\"16\" fill=\"rgba(254, 254, 254, 1)\" viewBox=\"0 0 16 16\"><path fill-rule=\"evenodd\" d=\"M4.646 1.646a.5.5 0 0 1 .708 0l6 6a.5.5 0 0 1 0 .708l-6 6a.5.5 0 0 1-.708-.708L10.293 8 4.646 2.354a.5.5 0 0 1 0-.708\"></path></svg>","p":{"width":"20px","height":"20px"}}]}]}]}]},{"d":"n-000133","n":"Group","t":"F","p":{"width":"100%","layout":"stack","height":"auto","stackDirection":"vertical","gap":"80px","stackAlignment":"start","stackDistribution":"start"},"r":{"390":{"gap":"40px"},"810":{"gap":"40px"}},"c":[{"d":"n-000134","n":"Row","t":"F","p":{"width":"100%","layout":"stack","height":"auto","stackDirection":"horizontal","gap":"24px","stackAlignment":"center","stackDistribution":"start"},"r":{"390":{"stackDirection":"vertical","stackAlignment":"start"},"810":{"stackDirection":"vertical","stackAlignment":"start"}},"c":[{"d":"n-000136","n":"Heading – Machines die het verschil…","t":"T","tx":"Machines die het verschil maken","tag":"h2","href":null,"outer":["n-000135"],"p":{"width":"1fr"},"r":{"390":{"width":"100%"},"810":{"width":"100%"}},"ts":"H1 Medium"},{"d":"n-000138","n":"Body – Deze CAT machines worden veel…","t":"T","tx":"Deze CAT machines worden veel ingezet binnen bouw, infra en grondverzet vanwege hun kracht, efficiëntie en betrouwbaarheid in uiteenlopende werkomstandigheden.","tag":"p","href":null,"outer":["n-000137"],"p":{"width":"1fr"},"r":{"390":{"width":"100%"},"810":{"width":"100%"}},"ts":"Body Large"}]},{"d":"n-000139","n":"Card grid","t":"F","p":{"width":"100%","layout":"stack","height":"auto","stackDirection":"horizontal","gap":"24px","stackAlignment":"start","stackDistribution":"start"},"r":{"390":{"stackDirection":"vertical"},"810":{"stackDirection":"vertical"}},"c":[{"d":"n-000140","n":"Card 011","t":"C","comp":"Card 011","sig":"sig-011","p":{"width":"1fr"},"r":{"390":{"width":"100%"},"810":{"width":"100%"}},"values":{"Image":"https://www.zeppelin-cat.nl/cdn-cgi/image/width=768,fit=scale-down,quality=75,format=auto/https://zeppelinequipment-concretecms-production.s3.eu-central-1.amazonaws.com/3317/6976/5644/cat-digger.webp","Description":"Graafmachines","Text 2":"Kracht, precisie en slimme technologie voor elke klus.","Button Label":"Bekijk graafmachines","Button Link":"https://www.zeppelin-cat.nl/nl/modellen/graafmachines"}},{"d":"n-000152","n":"Card 011","t":"C","comp":"Card 011","sig":"sig-011","p":{"width":"1fr"},"r":{"390":{"width":"100%"},"810":{"width":"100%"}},"values":{"Image":"https://www.zeppelin-cat.nl/cdn-cgi/image/width=768,fit=scale-down,quality=75,format=auto/https://zeppelinequipment-concretecms-production.s3.eu-central-1.amazonaws.com/9417/7133/8386/BRM00761.webp","Description":"Wielladers","Text 2":"Hoge productiviteit met maximaal comfort voor de machinist.","Button Label":"Bekijk wielladers","Button Link":"https://www.zeppelin-cat.nl/nl/modellen/wielladers"}},{"d":"n-000164","n":"Card 011","t":"C","comp":"Card 011","sig":"sig-011","p":{"width":"1fr"},"r":{"390":{"width":"100%"},"810":{"width":"100%"}},"values":{"Image":"https://www.zeppelin-cat.nl/cdn-cgi/image/width=768,fit=scale-down,quality=75,format=auto/https://zeppelinequipment-concretecms-production.s3.eu-central-1.amazonaws.com/8017/7132/1280/DEF_Header_beeld.webp","Description":"Bulldozers","Text 2":"Gebouwd voor zware inzet en maximale duwkracht.","Button Label":"Bekijk bulldozers","Button Link":"https://www.zeppelin-cat.nl/nl/modellen/bulldozers"}}]}]}]}]}],"wide":true}}

const ctx = { cards: await cardsIndex(), button: await buttonIndex() }
const r = await makeComponent(DATA.name, DATA.spec, [], ctx)
return done({ id: r.comp.id, layers: ctx.ids.length, variants: Object.keys(r.variants) })
