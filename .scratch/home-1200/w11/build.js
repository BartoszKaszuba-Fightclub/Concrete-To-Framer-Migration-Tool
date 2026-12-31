const { tree } = api
const missing = []
const active = tree.getActiveBranch()
if (!active || active.id === "main") {
  throw new Error("Refusing to write: active branch is " + (active && active.id))
}

const NAME = "Brieltjenspolder 30"
const PREVIEW_BP = "m2_EHatS2"
const BLACK = "KWBGWnBwN"
const RED = "kz_GE3xcY"
const WHITE05 = "ubMMBq50L"
const LOGO = "https://framerusercontent.com/images/tohniGnRJVjBWicCWYbeKmi4tig.svg"
const frames = {"n-000592":{"id":"n-000592","kind":"frame","tag":"footer","width":"1200px","height":"auto","direction":"vertical","padding":"64px 0px 64px 0px","gap":"63.99px","distribution":"start","alignment":"start","order":["n-000593","n-000655"],"spacers":[],"wrapper":null},"n-000593":{"id":"n-000593","kind":"frame","tag":"div","width":"1200px","height":"auto","direction":"vertical","padding":"0px 30px 0px 30px","gap":"0px","distribution":"start","alignment":"start","order":["n-000594"],"spacers":[],"wrapper":null},"n-000594":{"id":"n-000594","kind":"frame","tag":"div","width":"1140px","height":"auto","direction":"vertical","padding":"0px 4px 0px 4px","gap":"0px","distribution":"start","alignment":"start","order":["n-000595"],"spacers":[],"wrapper":null},"n-000595":{"id":"n-000595","kind":"frame","tag":"div","width":"1132px","height":"auto","direction":"horizontal","padding":"0px 0px 64px 0px","gap":"0px","distribution":"space-between","alignment":"start","order":["n-000596","n-000608","n-000623","n-000640"],"spacers":[],"wrapper":null},"n-000596":{"id":"n-000596","kind":"frame","tag":"div","width":"377.33px","height":"auto","direction":"vertical","padding":"0px 12px 0px 12px","gap":"0px","distribution":"start","alignment":"start","order":["n-000597"],"spacers":[],"wrapper":null},"n-000597":{"id":"n-000597","kind":"frame","tag":"div","width":"353.33px","height":"auto","direction":"vertical","padding":"0px 0px 0px 0px","gap":"0px","distribution":"start","alignment":"start","order":["n-000598","n-000600","n-000601","n-000602","n-000603","n-000605"],"spacers":[{"before":"n-000600","size":"32px"},{"before":"n-000601","size":"15.99px"},{"before":"n-000602","size":"16px"},{"before":"n-000603","size":"15.99px"}],"wrapper":null},"n-000598":{"id":"n-000598","kind":"leaf","tag":"img","width":"190px","height":"45px","padding":"0px","gap":"0px","distribution":"start","alignment":"start","order":[],"spacers":[],"wrapper":null},"n-000600":{"id":"n-000600","kind":"text","tag":"p","width":"1fr","height":"auto","padding":"0px","gap":"0px","distribution":"start","alignment":"start","order":[],"spacers":[],"wrapper":null},"n-000601":{"id":"n-000601","kind":"text","tag":"p","width":"1fr","height":"auto","padding":"0px","gap":"0px","distribution":"start","alignment":"start","order":[],"spacers":[],"wrapper":null},"n-000602":{"id":"n-000602","kind":"text","tag":"p","width":"1fr","height":"auto","padding":"0px","gap":"0px","distribution":"start","alignment":"start","order":[],"spacers":[],"wrapper":null},"n-000603":{"id":"n-000603","kind":"text","tag":"p","width":"1fr","height":"auto","padding":"0px","gap":"0px","distribution":"start","alignment":"start","order":[],"spacers":[],"wrapper":null},"n-000605":{"id":"n-000605","kind":"frame","tag":"div","width":"353.33px","height":"auto","direction":"vertical","padding":"32px 143.53px 0px 0px","gap":"0px","distribution":"start","alignment":"start","order":["n-000606"],"spacers":[],"wrapper":null},"n-000606":{"id":"n-000606","kind":"frame","tag":"a","width":"209.8px","height":"auto","direction":"vertical","padding":"13.19px 26px 13.19px 26px","gap":"0px","distribution":"start","alignment":"start","order":["n-000607"],"spacers":[],"wrapper":null},"n-000607":{"id":"n-000607","kind":"text","tag":"span","width":"1fr","height":"auto","padding":"0px","gap":"0px","distribution":"start","alignment":"start","order":[],"spacers":[],"wrapper":null},"n-000608":{"id":"n-000608","kind":"frame","tag":"div","width":"188.66px","height":"auto","direction":"vertical","padding":"0px 12px 64.35px 12px","gap":"0px","distribution":"start","alignment":"start","order":["n-000609"],"spacers":[],"wrapper":null},"n-000609":{"id":"n-000609","kind":"frame","tag":"div","width":"164.66px","height":"auto","direction":"vertical","padding":"0px 0px 0px 0px","gap":"24px","distribution":"start","alignment":"start","order":["n-000611","n-000612"],"spacers":[],"wrapper":null},"n-000611":{"id":"n-000611","kind":"text","tag":"h6","width":"1fr","height":"auto","padding":"0px","gap":"0px","distribution":"start","alignment":"start","order":[],"spacers":[],"wrapper":null},"n-000612":{"id":"n-000612","kind":"frame","tag":"ul","width":"164.66px","height":"auto","direction":"vertical","padding":"0px 0px 0px 0px","gap":"11.99px","distribution":"start","alignment":"start","order":["n-000613","n-000615","n-000617","n-000619","n-000621"],"spacers":[],"wrapper":null},"n-000613":{"id":"n-000613","kind":"text","tag":"li","width":"1fr","height":"auto","padding":"0px","gap":"0px","distribution":"start","alignment":"start","order":[],"spacers":[],"wrapper":null},"n-000615":{"id":"n-000615","kind":"text","tag":"li","width":"1fr","height":"auto","padding":"0px","gap":"0px","distribution":"start","alignment":"start","order":[],"spacers":[],"wrapper":null},"n-000617":{"id":"n-000617","kind":"text","tag":"li","width":"1fr","height":"auto","padding":"0px","gap":"0px","distribution":"start","alignment":"start","order":[],"spacers":[],"wrapper":null},"n-000619":{"id":"n-000619","kind":"text","tag":"li","width":"1fr","height":"auto","padding":"0px","gap":"0px","distribution":"start","alignment":"start","order":[],"spacers":[],"wrapper":null},"n-000621":{"id":"n-000621","kind":"text","tag":"li","width":"1fr","height":"auto","padding":"0px","gap":"0px","distribution":"start","alignment":"start","order":[],"spacers":[],"wrapper":null},"n-000623":{"id":"n-000623","kind":"frame","tag":"div","width":"188.66px","height":"auto","direction":"vertical","padding":"0px 12px 52.35px 12px","gap":"0px","distribution":"start","alignment":"start","order":["n-000624"],"spacers":[],"wrapper":null},"n-000624":{"id":"n-000624","kind":"frame","tag":"div","width":"164.66px","height":"auto","direction":"vertical","padding":"0px 0px 0px 0px","gap":"24px","distribution":"start","alignment":"start","order":["n-000626","n-000627"],"spacers":[],"wrapper":null},"n-000626":{"id":"n-000626","kind":"text","tag":"h6","width":"1fr","height":"auto","padding":"0px","gap":"0px","distribution":"start","alignment":"start","order":[],"spacers":[],"wrapper":null},"n-000627":{"id":"n-000627","kind":"frame","tag":"ul","width":"164.66px","height":"auto","direction":"vertical","padding":"0px 0px 0px 0px","gap":"11.99px","distribution":"start","alignment":"start","order":["n-000628","n-000630","n-000632","n-000634","n-000636","n-000638"],"spacers":[],"wrapper":null},"n-000628":{"id":"n-000628","kind":"text","tag":"li","width":"1fr","height":"auto","padding":"0px","gap":"0px","distribution":"start","alignment":"start","order":[],"spacers":[],"wrapper":null},"n-000630":{"id":"n-000630","kind":"text","tag":"li","width":"1fr","height":"auto","padding":"0px","gap":"0px","distribution":"start","alignment":"start","order":[],"spacers":[],"wrapper":null},"n-000632":{"id":"n-000632","kind":"text","tag":"li","width":"1fr","height":"auto","padding":"0px","gap":"0px","distribution":"start","alignment":"start","order":[],"spacers":[],"wrapper":null},"n-000634":{"id":"n-000634","kind":"text","tag":"li","width":"1fr","height":"auto","padding":"0px","gap":"0px","distribution":"start","alignment":"start","order":[],"spacers":[],"wrapper":null},"n-000636":{"id":"n-000636","kind":"text","tag":"li","width":"1fr","height":"auto","padding":"0px","gap":"0px","distribution":"start","alignment":"start","order":[],"spacers":[],"wrapper":null},"n-000638":{"id":"n-000638","kind":"text","tag":"li","width":"1fr","height":"auto","padding":"0px","gap":"0px","distribution":"start","alignment":"start","order":[],"spacers":[],"wrapper":null},"n-000640":{"id":"n-000640","kind":"frame","tag":"div","width":"188.66px","height":"auto","direction":"vertical","padding":"0px 12px 38.83px 12px","gap":"0px","distribution":"start","alignment":"start","order":["n-000641"],"spacers":[],"wrapper":null},"n-000641":{"id":"n-000641","kind":"frame","tag":"div","width":"164.66px","height":"auto","direction":"vertical","padding":"0px 0px 0px 0px","gap":"24px","distribution":"start","alignment":"start","order":["n-000643","n-000644"],"spacers":[],"wrapper":null},"n-000643":{"id":"n-000643","kind":"text","tag":"h6","width":"1fr","height":"auto","padding":"0px","gap":"0px","distribution":"start","alignment":"start","order":[],"spacers":[],"wrapper":null},"n-000644":{"id":"n-000644","kind":"frame","tag":"ul","width":"164.66px","height":"auto","direction":"vertical","padding":"0px 0px 0px 0px","gap":"11.99px","distribution":"start","alignment":"start","order":["n-000645","n-000647","n-000649","n-000651","n-000653"],"spacers":[],"wrapper":null},"n-000645":{"id":"n-000645","kind":"text","tag":"li","width":"1fr","height":"auto","padding":"0px","gap":"0px","distribution":"start","alignment":"start","order":[],"spacers":[],"wrapper":null},"n-000647":{"id":"n-000647","kind":"text","tag":"li","width":"1fr","height":"auto","padding":"0px","gap":"0px","distribution":"start","alignment":"start","order":[],"spacers":[],"wrapper":null},"n-000649":{"id":"n-000649","kind":"text","tag":"li","width":"1fr","height":"auto","padding":"0px","gap":"0px","distribution":"start","alignment":"start","order":[],"spacers":[],"wrapper":null},"n-000651":{"id":"n-000651","kind":"text","tag":"li","width":"1fr","height":"auto","padding":"0px","gap":"0px","distribution":"start","alignment":"start","order":[],"spacers":[],"wrapper":null},"n-000653":{"id":"n-000653","kind":"text","tag":"li","width":"1fr","height":"auto","padding":"0px","gap":"0px","distribution":"start","alignment":"start","order":[],"spacers":[],"wrapper":null},"n-000655":{"id":"n-000655","kind":"frame","tag":"div","width":"1200px","height":"auto","direction":"vertical","padding":"0px 30px 0px 30px","gap":"0px","distribution":"start","alignment":"start","order":["n-000656"],"spacers":[],"wrapper":null},"n-000656":{"id":"n-000656","kind":"frame","tag":"div","width":"1140px","height":"auto","direction":"vertical","padding":"0px 4px 0px 4px","gap":"0px","distribution":"start","alignment":"start","order":["n-000657"],"spacers":[],"wrapper":null},"n-000657":{"id":"n-000657","kind":"frame","tag":"div","width":"1132px","height":"auto","direction":"horizontal","padding":"0px 0px 0px 0px","gap":"0px","distribution":"start","alignment":"start","order":["n-000658","n-000665"],"spacers":[],"wrapper":null},"n-000658":{"id":"n-000658","kind":"frame","tag":"div","width":"566px","height":"auto","direction":"vertical","padding":"0px 12px 8px 12px","gap":"0px","distribution":"start","alignment":"start","order":["n-000660"],"spacers":[],"wrapper":null},"n-000660":{"id":"n-000660","kind":"frame","tag":"div","width":"542px","height":"auto","direction":"horizontal","padding":"0px 193.16px 0px 0px","gap":"0px","distribution":"start","alignment":"start","order":["n-000661","n-000663"],"spacers":[],"wrapper":null},"n-000661":{"id":"n-000661","kind":"text","tag":"p","width":"144px","height":"auto","padding":"0px","gap":"0px","distribution":"start","alignment":"start","order":[],"spacers":[],"wrapper":{"padding":"0px 24px 0px 0px","carries":"fill, border, radius, and padding of this node; the text layer inside carries the type"}},"n-000663":{"id":"n-000663","kind":"text","tag":"p","width":"181px","height":"auto","padding":"0px","gap":"0px","distribution":"start","alignment":"start","order":[],"spacers":[],"wrapper":null},"n-000665":{"id":"n-000665","kind":"frame","tag":"div","width":"566px","height":"auto","direction":"vertical","padding":"0px 12px 0px 12px","gap":"0px","distribution":"start","alignment":"start","order":["n-000667"],"spacers":[],"wrapper":null},"n-000667":{"id":"n-000667","kind":"frame","tag":"div","width":"542px","height":"auto","direction":"horizontal","padding":"0px 0px 8px 27.14px","gap":"0px","distribution":"start","alignment":"start","order":["n-000668","n-000670","n-000672","n-000674"],"spacers":[],"wrapper":null},"n-000668":{"id":"n-000668","kind":"text","tag":"p","width":"90px","height":"auto","padding":"0px","gap":"0px","distribution":"start","alignment":"start","order":[],"spacers":[],"wrapper":{"padding":"0px 12px 0px 0px","carries":"fill, border, radius, and padding of this node; the text layer inside carries the type"}},"n-000670":{"id":"n-000670","kind":"text","tag":"p","width":"117px","height":"auto","padding":"0px","gap":"0px","distribution":"start","alignment":"start","order":[],"spacers":[],"wrapper":{"padding":"0px 12px 0px 0px","carries":"fill, border, radius, and padding of this node; the text layer inside carries the type"}},"n-000672":{"id":"n-000672","kind":"text","tag":"p","width":"68px","height":"auto","padding":"0px","gap":"0px","distribution":"start","alignment":"start","order":[],"spacers":[],"wrapper":{"padding":"0px 12px 0px 0px","carries":"fill, border, radius, and padding of this node; the text layer inside carries the type"}},"n-000674":{"id":"n-000674","kind":"text","tag":"p","width":"206px","height":"auto","padding":"0px","gap":"0px","distribution":"start","alignment":"start","order":[],"spacers":[],"wrapper":null}}
const texts = {"n-000600":{"text":"Brieltjenspolder 30","preset":"WCjiYyhNZ","tag":null,"href":null,"linkOn":null,"anchorId":null},"n-000601":{"text":"4921 PJ Made","preset":"WCjiYyhNZ","tag":null,"href":null,"linkOn":null,"anchorId":null},"n-000602":{"text":"Telefonisch bereikbaar:","preset":"WCjiYyhNZ","tag":null,"href":null,"linkOn":null,"anchorId":null},"n-000603":{"text":"Ma-Vr: 8:00 - 16:30","preset":"yueOCSrtZ","tag":null,"href":null,"linkOn":null,"anchorId":null},"n-000607":{"text":"Neem contact op","preset":"ej02zBMmv","tag":null,"href":null,"linkOn":null,"anchorId":null},"n-000611":{"text":"Producten","preset":"ltTdee3GW","tag":"h6","href":null,"linkOn":null,"anchorId":null},"n-000613":{"text":"Trekhaken","preset":"WCjiYyhNZ","tag":null,"href":"https://towmotive.com/producten/trekhaken","linkOn":"self","anchorId":"n-000614"},"n-000615":{"text":"Trekhaak Accessoires","preset":"WCjiYyhNZ","tag":null,"href":"https://towmotive.com/producten/accessoires","linkOn":"self","anchorId":"n-000616"},"n-000617":{"text":"Kabelsets","preset":"WCjiYyhNZ","tag":null,"href":"https://towmotive.com/producten/kabelsets","linkOn":"self","anchorId":"n-000618"},"n-000619":{"text":"Fietsendragers","preset":"WCjiYyhNZ","tag":null,"href":"https://towmotive.com/producten/fietsendragers","linkOn":"self","anchorId":"n-000620"},"n-000621":{"text":"Bagageboxen","preset":"WCjiYyhNZ","tag":null,"href":"https://towmotive.com/producten/bagageboxen","linkOn":"self","anchorId":"n-000622"},"n-000626":{"text":"Automerken","preset":"ltTdee3GW","tag":"h6","href":null,"linkOn":null,"anchorId":null},"n-000628":{"text":"Audi","preset":"WCjiYyhNZ","tag":null,"href":"https://towmotive.com/automerken/audi","linkOn":"self","anchorId":"n-000629"},"n-000630":{"text":"BMW","preset":"WCjiYyhNZ","tag":null,"href":"https://towmotive.com/automerken/bmw","linkOn":"self","anchorId":"n-000631"},"n-000632":{"text":"Mercedes","preset":"WCjiYyhNZ","tag":null,"href":"https://towmotive.com/automerken/mercedes","linkOn":"self","anchorId":"n-000633"},"n-000634":{"text":"Volkswagen","preset":"WCjiYyhNZ","tag":null,"href":"https://towmotive.com/automerken/volkswagen","linkOn":"self","anchorId":"n-000635"},"n-000636":{"text":"Skoda","preset":"WCjiYyhNZ","tag":null,"href":"https://towmotive.com/automerken/skoda","linkOn":"self","anchorId":"n-000637"},"n-000638":{"text":"Alle automerken","preset":"WCjiYyhNZ","tag":null,"href":"https://towmotive.com/automerken","linkOn":"self","anchorId":"n-000639"},"n-000643":{"text":"Handig","preset":"ltTdee3GW","tag":"h6","href":null,"linkOn":null,"anchorId":null},"n-000645":{"text":"Over ons","preset":"WCjiYyhNZ","tag":null,"href":"https://towmotive.com/over-ons","linkOn":"self","anchorId":"n-000646"},"n-000647":{"text":"Waarom TowMotive?","preset":"WCjiYyhNZ","tag":null,"href":"https://towmotive.com/waarom-towmotive","linkOn":"self","anchorId":"n-000648"},"n-000649":{"text":"Contact","preset":"WCjiYyhNZ","tag":null,"href":"https://towmotive.com/contact","linkOn":"self","anchorId":"n-000650"},"n-000651":{"text":"Account aanmaken","preset":"WCjiYyhNZ","tag":null,"href":"https://towmotive.com/account-aanmaken","linkOn":"self","anchorId":"n-000652"},"n-000653":{"text":"Inloggen","preset":"WCjiYyhNZ","tag":null,"href":"https://partnerportal.towmotive.com/login","linkOn":"self","anchorId":"n-000654"},"n-000661":{"text":"+31 85 - 000 4123","preset":"WCjiYyhNZ","tag":null,"href":"tel:+31850004123","linkOn":"wrapper","anchorId":"n-000662"},"n-000663":{"text":"info@towmotive.com","preset":"WCjiYyhNZ","tag":null,"href":"mailto:info@towmotive.com","linkOn":"self","anchorId":"n-000664"},"n-000668":{"text":"Disclaimer","preset":"vp_o7LJ6N","tag":null,"href":"https://towmotive.com/disclaimer","linkOn":"wrapper","anchorId":"n-000669"},"n-000670":{"text":"Privacy policy","preset":"vp_o7LJ6N","tag":null,"href":"https://towmotive.com/privacy-policy","linkOn":"wrapper","anchorId":"n-000671"},"n-000672":{"text":"Cookies","preset":"vp_o7LJ6N","tag":null,"href":"https://towmotive.com/cookies","linkOn":"wrapper","anchorId":"n-000673"},"n-000674":{"text":"Algemene voorwaarden","preset":"vp_o7LJ6N","tag":null,"href":"https://towmotive.com/algemene-voorwaarden","linkOn":"self","anchorId":"n-000675"}}
const omitted = [{"id":"n-000614","href":"https://towmotive.com/producten/trekhaken","label":"Trekhaken","kind":"external","status":"value"},{"id":"n-000616","href":"https://towmotive.com/producten/accessoires","label":"Trekhaak Accessoires","kind":"external","status":"value"},{"id":"n-000618","href":"https://towmotive.com/producten/kabelsets","label":"Kabelsets","kind":"external","status":"value"},{"id":"n-000620","href":"https://towmotive.com/producten/fietsendragers","label":"Fietsendragers","kind":"external","status":"value"},{"id":"n-000622","href":"https://towmotive.com/producten/bagageboxen","label":"Bagageboxen","kind":"external","status":"value"},{"id":"n-000629","href":"https://towmotive.com/automerken/audi","label":"Audi","kind":"external","status":"value"},{"id":"n-000631","href":"https://towmotive.com/automerken/bmw","label":"BMW","kind":"external","status":"value"},{"id":"n-000633","href":"https://towmotive.com/automerken/mercedes","label":"Mercedes","kind":"external","status":"value"},{"id":"n-000635","href":"https://towmotive.com/automerken/volkswagen","label":"Volkswagen","kind":"external","status":"value"},{"id":"n-000637","href":"https://towmotive.com/automerken/skoda","label":"Skoda","kind":"external","status":"value"},{"id":"n-000639","href":"https://towmotive.com/automerken","label":"Alle automerken","kind":"external","status":"value"},{"id":"n-000646","href":"https://towmotive.com/over-ons","label":"Over ons","kind":"external","status":"value"},{"id":"n-000648","href":"https://towmotive.com/waarom-towmotive","label":"Waarom TowMotive?","kind":"external","status":"value"},{"id":"n-000650","href":"https://towmotive.com/contact","label":"Contact","kind":"external","status":"value"},{"id":"n-000652","href":"https://towmotive.com/account-aanmaken","label":"Account aanmaken","kind":"external","status":"value"},{"id":"n-000654","href":"https://partnerportal.towmotive.com/login","label":"Inloggen","kind":"external","status":"value"},{"id":"n-000662","href":"tel:+31850004123","label":"+31 85 - 000 4123","kind":"phone","status":"value"},{"id":"n-000664","href":"mailto:info@towmotive.com","label":"info@towmotive.com","kind":"email","status":"value"},{"id":"n-000669","href":"https://towmotive.com/disclaimer","label":"Disclaimer","kind":"external","status":"value"},{"id":"n-000671","href":"https://towmotive.com/privacy-policy","label":"Privacy policy","kind":"external","status":"value"},{"id":"n-000673","href":"https://towmotive.com/cookies","label":"Cookies","kind":"external","status":"value"},{"id":"n-000675","href":"https://towmotive.com/algemene-voorwaarden","label":"Algemene voorwaarden","kind":"external","status":"value"}]

function patch(id, attrs, label) {
  try {
    tree.patch(id, attrs)
    return true
  } catch (e) {
    missing.push(label + ": " + (e && e.message ? e.message : String(e)))
    return false
  }
}

const component = tree.getNodesOfTypes("ComponentNode").find((n) => n.name === NAME)
if (!component) throw new Error("Component missing: " + NAME)
const comp = tree.get(component.id)
const primary = (comp.children || []).find((k) => k.$isPrimary) || (comp.children || [])[0]
if (!primary) throw new Error("Primary variant missing")
const already = (tree.get(primary.id).children || []).some((k) => k.name && String(k.name).indexOf("n-000593") !== -1)
if (already) {
  let preview = [...tree.walk(PREVIEW_BP)].find((n) => n.name === "preview 11")
  if (!preview) {
    preview = tree.insert("ComponentInstanceNode", "preview-11", {
      parent: PREVIEW_BP,
      name: "preview 11",
      component: component.id,
      width: "1200px",
      height: "auto",
    })
  }
  return {
    already: true,
    branch: { id: active.id, title: active.title, baseId: active.baseId },
    componentId: component.id,
    primaryId: primary.id,
    previewId: preview && preview.id,
    missing,
  }
}
for (const k of tree.get(primary.id).children || []) tree.remove(k.id)

const asset = await tree.assetReference(LOGO)
const ids = {}
ids["n-000592"] = primary.id

patch(primary.id, {
  name: "n-000592 footer",
  layout: "stack",
  stackDirection: "vertical",
  stackDistribution: "start",
  stackAlignment: "start",
  width: "1200px",
  height: "auto",
  padding: "64px 0px 64px 0px",
  gap: "63.99px",
  overflow: "visible",
  htmlTag: "footer",
}, "n-000592 layout")
patch(primary.id, { fill: tree.token(BLACK) }, "n-000592 fill")

function stackAttrs(entry) {
  const attrs = {
    name: entry.id + " " + entry.tag,
    layout: "stack",
    stackDirection: entry.direction || "vertical",
    stackDistribution: entry.distribution || "start",
    stackAlignment: entry.alignment || "start",
    width: entry.width,
    height: entry.height || "auto",
    overflow: "visible",
  }
  if (entry.distribution !== "space-between" && entry.gap && entry.gap !== "0px") attrs.gap = entry.gap
  if (entry.padding && entry.padding !== "0px" && entry.padding !== "0px 0px 0px 0px") attrs.padding = entry.padding
  if (entry.tag === "div" || entry.tag === "footer") attrs.htmlTag = entry.tag
  if (entry.id === "n-000595") attrs.position = "relative"
  return attrs
}

function addText(entry, parent, width, name) {
  const c = texts[entry.id]
  const node = tree.insert("RichTextNode", name, {
    parent,
    name,
    width,
    height: "auto",
    text: c.text,
    textStylePreset: c.preset,
    textAlignment: "left",
  })
  ids[entry.id] = node.id
  if (c.tag) patch(node.id, { tag: c.tag }, entry.id + " tag")
  if (c.linkOn === "self" && c.href) patch(node.id, { link: { href: c.href } }, entry.id + " link.href " + c.href)
  try {
    const variable = tree.var(component, { type: "string", name: entry.id, initialValue: c.text })
    patch(node.id, { text: tree.ref(variable, component) }, "text variable " + entry.id)
  } catch (e) {
    missing.push("text variable " + entry.id + ": " + (e && e.message ? e.message : String(e)))
  }
  return node
}

function build(entry, parent) {
  if (entry.kind === "frame") {
    const node = tree.insert("FrameNode", entry.id, { parent, ...stackAttrs(entry) })
    ids[entry.id] = node.id
    if (entry.id === "n-000606") {
      patch(node.id, { fill: tree.token(RED) }, "n-000606 fill")
      patch(node.id, { radius: "48px" }, "n-000606 radius")
      patch(node.id, { borderWidth: "2px", borderStyle: "solid", borderColor: tree.token(RED) }, "n-000606 borderWidth borderStyle borderColor")
      patch(node.id, { link: { href: "https://towmotive.com/contact" } }, "n-000606 link.href https://towmotive.com/contact")
    }
    for (const childId of entry.order) {
      const sp = (entry.spacers || []).find((s) => s.before === childId)
      if (sp) {
        const vertical = entry.direction !== "horizontal"
        tree.insert("FrameNode", entry.id + "-sp-" + childId, {
          parent: node.id,
          name: entry.id + " spacer " + childId,
          width: vertical ? "1fr" : sp.size,
          height: vertical ? sp.size : "1fr",
        })
      }
      build(frames[childId], node.id)
    }
    if (entry.id === "n-000595") {
      tree.insert("FrameNode", "n-000595-before", {
        parent: node.id,
        name: "n-000595 ::before",
        position: "absolute",
        left: "12px",
        top: "375.438px",
        width: "1108px",
        height: "1px",
        fill: tree.token(WHITE05),
      })
    }
    return node
  }
  if (entry.kind === "leaf") {
    const node = tree.insert("FrameNode", entry.id, {
      parent,
      name: entry.id + " logo",
      width: entry.width,
      height: entry.height,
      fill: asset,
      overflow: "clip",
    })
    ids[entry.id] = node.id
    try {
      const variable = tree.var(component, { type: "image", name: "n-000598", initialValue: asset })
      patch(node.id, { fill: tree.ref(variable, component) }, "image variable n-000598")
    } catch (e) {
      missing.push("image variable n-000598: " + (e && e.message ? e.message : String(e)))
    }
    patch(node.id, { altText: "" }, "n-000598 altText")
    return node
  }
  if (entry.kind === "text") {
    const c = texts[entry.id]
    if (entry.wrapper) {
      const wrap = tree.insert("FrameNode", entry.id + "-wrap", {
        parent,
        name: entry.id + " wrap",
        layout: "stack",
        stackDirection: "horizontal",
        stackDistribution: "start",
        stackAlignment: "start",
        width: entry.width,
        height: "auto",
        padding: entry.wrapper.padding,
        overflow: "visible",
      })
      ids[entry.id + "-wrap"] = wrap.id
      if (c.linkOn === "wrapper" && c.href) patch(wrap.id, { link: { href: c.href } }, entry.id + " link.href " + c.href)
      return addText(entry, wrap.id, "1fr", entry.id + "-text")
    }
    return addText(entry, parent, entry.width, entry.id + " " + c.text)
  }
}

for (const childId of frames["n-000592"].order) build(frames[childId], primary.id)

for (const item of omitted) {
  try {
    const hidden = tree.insert("FrameNode", "hidden-" + item.id, {
      parent: primary.id,
      name: item.id,
      visible: false,
      position: "absolute",
      left: "0px",
      top: "0px",
      width: "1px",
      height: "1px",
    })
    patch(hidden.id, { link: { href: item.href } }, item.id + " hidden link.href " + item.href)
  } catch (e) {
    missing.push("hidden " + item.id + ": " + (e && e.message ? e.message : String(e)))
  }
}

let preview = [...tree.walk(PREVIEW_BP)].find((n) => n.name === "preview 11")
if (!preview) {
  try {
    preview = tree.insert("ComponentInstanceNode", "preview-11", {
      parent: PREVIEW_BP,
      name: "preview 11",
      component: component.id,
      width: "1200px",
      height: "auto",
    })
  } catch (e) {
    missing.push("preview instance: " + (e && e.message ? e.message : String(e)))
  }
}

let native = 0
let code = 0
for (const node of tree.walk(component.id)) {
  if (node.id === component.id) continue
  if (node.type === "CodeComponentNode" || node.type === "CodeFileNode") code += 1
  else native += 1
}

const rootNow = tree.get(primary.id)
const h6 = ids["n-000611"] ? tree.serialize(ids["n-000611"]) : null
const btn = ids["n-000606"] ? tree.serialize(ids["n-000606"]) : null
const logo = ids["n-000598"] ? tree.get(ids["n-000598"]) : null
function pick(node, keys) {
  if (!node) return null
  const out = {}
  for (const k of keys) if (node[k] !== undefined) out[k] = node[k]
  return out
}

return {
  already: false,
  branch: { id: active.id, title: active.title, baseId: active.baseId },
  componentId: component.id,
  primaryId: primary.id,
  primaryIs: rootNow && rootNow.$isPrimary,
  previewId: preview && preview.id,
  native,
  code,
  missing,
  root: pick(rootNow, ["name", "width", "height", "fill", "padding", "gap", "htmlTag", "layout", "stackDirection"]),
  h6: pick(h6, ["name", "textStylePreset", "tag", "width", "textAlignment"]),
  button: pick(btn, ["name", "fill", "radius", "borderWidth", "borderStyle", "borderColor", "border", "link", "padding"]),
  logo: pick(logo, ["name", "width", "height", "altText", "overflow"]),
}
