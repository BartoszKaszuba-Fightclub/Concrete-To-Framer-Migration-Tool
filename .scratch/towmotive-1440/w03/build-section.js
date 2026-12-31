// @step Build brief 03 organism Waarom kiest u voor TowMotive?
const { tree } = api
const missing = []
const rejected = []
const active = tree.getActiveBranch()
if (!active || !active.baseId || active.id === "main") {
  throw new Error("Refusing to write: active branch is " + (active && active.id))
}

const WHITE = tree.token("YDDaMLOjI")
const DARK = tree.token("bjvj4WhJJ")
const CHECK_SVG = "<svg width='20' height='17' viewBox='0 0 20 17' fill='none' xmlns='http://www.w3.org/2000/svg'><path d='M16.4834 1.31836C16.9859 0.699132 17.933 0.569693 18.6094 1.01074L18.8828 1.18945L18.8516 1.21582C19.3283 1.69695 19.397 2.4385 18.9482 2.99219L8.66309 15.6816L8.66211 15.6807C8.39338 16.0135 7.98572 16.2116 7.54688 16.2451C7.10258 16.2789 6.66938 16.1309 6.35254 15.8467L1.20996 11.2324C0.597039 10.6825 0.596998 9.77745 1.20996 9.22754C1.80721 8.69192 2.76709 8.6918 3.36426 9.22754L7.24609 12.7109L16.4834 1.31836Z' fill='#3AAA35' stroke='#3AAA35' stroke-width='0.5'/></svg>"

function findComponent(name) {
  return tree.getNodesOfTypes("ComponentNode").find((n) => n.name === name) || null
}
function primaryOf(component) {
  const kids = (tree.getNode(component.id) || component).children || []
  return kids.find((n) => n.$isPrimary) || kids[0] || null
}
function ensureFolderRef(folderId, componentId, alias) {
  const existing = [...tree.walk(folderId)].find((n) => n.type === "VirtualReferenceNode" && n.reference === componentId)
  if (existing) return existing
  return tree.insert("VirtualReferenceNode", alias, { parent: folderId, reference: componentId })
}
function tryPatch(id, attrs, label) {
  try {
    tree.patch(id, attrs)
    return true
  } catch (error) {
    rejected.push(label + ": " + (error && error.message ? error.message : String(error)))
    return false
  }
}
function frame(id, parent, attrs) {
  return tree.insert("FrameNode", id, { parent, layout: "stack", height: "auto", overflow: "visible", ...attrs })
}

const outline = findComponent("Outline Button")
const primaryBtn = findComponent("Primary Button")
if (!outline) throw new Error("Outline Button missing")
if (!primaryBtn) throw new Error("Primary Button missing")

const photoAsset = await tree.assetReference("https://framerusercontent.com/images/gnwIquf1C7vV0eR8bbf5nInRUA.png")

let section = findComponent("Waarom kiest u voor TowMotive?")
let created = false
if (!section) {
  created = true
  section = tree.insert("ComponentNode", "w03-section", { parent: tree.root, name: "Waarom kiest u voor TowMotive?" })

  const root = frame("w03-n105", section.id, {
    name: "n-000105",
    htmlTag: "div",
    stackDirection: "vertical",
    stackDistribution: "start",
    stackAlignment: "start",
    gap: "0px",
    padding: "120px 150px 120px 150px",
    width: "1440px",
  })

  const n106 = frame("w03-n106", root.id, {
    name: "n-000106",
    htmlTag: "div",
    stackDirection: "vertical",
    stackDistribution: "start",
    stackAlignment: "center",
    gap: "0px",
    padding: "0px",
    width: "1140px",
  })

  const n107 = frame("w03-n107", n106.id, {
    name: "n-000107",
    htmlTag: "div",
    stackDirection: "horizontal",
    stackDistribution: "start",
    stackAlignment: "start",
    gap: "0px",
    padding: "0px",
    width: "1188px",
  })

  const n108 = frame("w03-n108", n107.id, {
    name: "n-000108",
    htmlTag: "div",
    stackDirection: "vertical",
    stackDistribution: "start",
    stackAlignment: "start",
    gap: "48px",
    padding: "51.21px 40px 51.2px 40px",
    width: "594px",
  })

  const n109 = frame("w03-n109", n108.id, {
    name: "n-000109",
    htmlTag: "div",
    stackDirection: "vertical",
    stackDistribution: "start",
    stackAlignment: "start",
    gap: "40px",
    padding: "0px",
    width: "514px",
  })

  const heading = tree.insert("RichTextNode", "w03-n110", {
    parent: n109.id,
    name: "n-000110",
    width: "1fr",
    height: "auto",
    text: "Waarom kiest u voor TowMotive?",
    textStylePreset: "g6_iTAC3z",
    textAlignment: "start",
  })
  tree.patch(heading.id, { tag: "h2" })

  const body = tree.insert("RichTextNode", "w03-n112", {
    parent: n109.id,
    name: "n-000112",
    width: "1fr",
    height: "auto",
    text: "TowMotive maakt ondernemen eenvoudiger voor uw bedrijf. Met onze gebruiksvriendelijke portal, hoogwaardige producten en deskundige ondersteuning levert u uw klanten altijd snel de beste oplossing.",
    textStylePreset: "CZJoxbyaF",
    textAlignment: "start",
    opacity: 0.6,
  })
  tree.patch(body.id, { tag: "p" })

  const n113 = frame("w03-n113", n108.id, {
    name: "n-000113",
    htmlTag: "div",
    stackDirection: "vertical",
    stackDistribution: "start",
    stackAlignment: "start",
    gap: "12px",
    padding: "0px 213.98px 0px 0px",
    width: "514px",
  })

  const n114wrap = frame("w03-n114-wrap", n113.id, {
    name: "n-000114 wrap",
    stackDirection: "vertical",
    stackDistribution: "start",
    stackAlignment: "start",
    gap: "0px",
    padding: "0px",
    width: "auto",
  })
  tryPatch(n114wrap.id, { link: { href: "https://towmotive.com/waarom-towmotive" } }, "n-000114 wrap href")
  const primaryInst = tree.insert("ComponentInstanceNode", "w03-n114", {
    parent: n114wrap.id,
    name: "n-000114 Alle TowMotive voordelen >",
    component: primaryBtn.id,
    width: "auto",
    height: "auto",
  })
  tryPatch(primaryInst.id, { $control__NldIv4yUa: "Alle TowMotive voordelen >" }, "Primary Button label")

  const n115wrap = frame("w03-n115-wrap", n113.id, {
    name: "n-000115 wrap",
    stackDirection: "vertical",
    stackDistribution: "start",
    stackAlignment: "start",
    gap: "0px",
    padding: "0px",
    width: "auto",
  })
  tryPatch(n115wrap.id, { link: { href: "https://towmotive.com/adviesgesprek-aanvragen" } }, "n-000115 wrap href")
  const outlineInst = tree.insert("ComponentInstanceNode", "w03-n115", {
    parent: n115wrap.id,
    name: "n-000115 Adviesgesprek >",
    component: outline.id,
    width: "auto",
    height: "auto",
  })
  tryPatch(outlineInst.id, { $control__Tjrv2QwXi: "Adviesgesprek >" }, "Outline Button label")

  const n116 = frame("w03-n116", n107.id, {
    name: "n-000116",
    htmlTag: "div",
    stackDirection: "vertical",
    stackDistribution: "start",
    stackAlignment: "start",
    gap: "0px",
    padding: "0px 40px 0px 40px",
    width: "594px",
  })

  const n117 = frame("w03-n117", n116.id, {
    name: "n-000117",
    htmlTag: "div",
    stackDirection: "vertical",
    stackDistribution: "start",
    stackAlignment: "start",
    gap: "0px",
    padding: "0px",
    width: "514px",
  })

  const photo = frame("w03-n118", n117.id, {
    name: "n-000118",
    width: "514px",
    height: "550px",
    fill: photoAsset,
    fillImagePositionX: "center",
    fillImagePositionY: "center",
    radius: "24px",
    overflow: "clip",
  })
  tryPatch(photo.id, { altText: "towmotive-portal-image-on-computer-final.png" }, "n-000118 altText")

  const n119 = frame("w03-n119", n117.id, {
    name: "n-000119",
    htmlTag: "div",
    position: "absolute",
    left: "0px",
    top: "440px",
    stackDirection: "vertical",
    stackDistribution: "start",
    stackAlignment: "start",
    gap: "8px",
    padding: "24px",
    width: "449px",
    height: "auto",
    fill: WHITE,
    radius: "12px",
  })
  tryPatch(n119.id, { boxShadows: ["0px 4px 4px 0px rgba(0, 0, 0, 0.25)"] }, "n-000119 shadow")

  const items = [
    { id: "n-000121", text: "Een zorgvuldig geselecteerde productselectie", lines: 1 },
    { id: "n-000122", text: "Het gehele assortiment snel leverbaar", lines: 1 },
    { id: "n-000123", text: "Trekhaken leverbaar voor nieuwe modellen zodra ze uitkomen", lines: 2 },
  ]
  for (const item of items) {
    const row = frame("w03-" + item.id + "-wrap", n119.id, {
      name: item.id + " wrap",
      stackDirection: "horizontal",
      stackDistribution: "start",
      stackAlignment: item.lines > 1 ? "start" : "center",
      gap: "13px",
      padding: "0px",
      width: "1fr",
    })
    const iconWrap = frame("w03-" + item.id + "-icon", row.id, {
      name: item.id + "-before",
      stackDirection: "vertical",
      stackDistribution: "center",
      stackAlignment: "center",
      width: "18px",
      height: item.lines > 1 ? "24px" : "15px",
      padding: "0px",
    })
    tree.insert("SVGNode", "w03-" + item.id + "-svg", {
      parent: iconWrap.id,
      name: item.id + "-before-svg",
      svg: CHECK_SVG,
      width: "18px",
      height: "15px",
      intrinsicWidth: "20px",
      intrinsicHeight: "17px",
    })
    const label = tree.insert("RichTextNode", "w03-" + item.id, {
      parent: row.id,
      name: item.id,
      width: "1fr",
      height: "auto",
      text: item.text,
      textStylePreset: "I_YmF0gev",
      textAlignment: "start",
    })
    tree.patch(label.id, { tag: "p" })
  }

  try {
    const headingVar = tree.var(section, { type: "string", name: "Heading", initialValue: "Waarom kiest u voor TowMotive?" })
    tree.patch(heading.id, { text: tree.ref(headingVar, section) })
  } catch (error) {
    missing.push("Heading variable: " + (error && error.message ? error.message : String(error)))
  }
  try {
    const bodyVar = tree.var(section, { type: "string", name: "Body", initialValue: "TowMotive maakt ondernemen eenvoudiger voor uw bedrijf. Met onze gebruiksvriendelijke portal, hoogwaardige producten en deskundige ondersteuning levert u uw klanten altijd snel de beste oplossing." })
    tree.patch(body.id, { text: tree.ref(bodyVar, section) })
  } catch (error) {
    missing.push("Body variable: " + (error && error.message ? error.message : String(error)))
  }
  for (const item of items) {
    try {
      const v = tree.var(section, { type: "string", name: item.id, initialValue: item.text })
      const node = [...tree.walk(section.id)].find((n) => n.name === item.id && n.type === "RichTextNode")
      if (node) tree.patch(node.id, { text: tree.ref(v, section) })
    } catch (error) {
      missing.push("Text variable " + item.id + ": " + (error && error.message ? error.message : String(error)))
    }
  }
  try {
    const imageVar = tree.var(section, { type: "image", name: "Portal image", initialValue: photoAsset })
    tree.patch(photo.id, { fill: tree.ref(imageVar, section) })
    tryPatch(photo.id, { altText: "towmotive-portal-image-on-computer-final.png" }, "n-000118 altText after variable")
  } catch (error) {
    missing.push("Portal image variable: " + (error && error.message ? error.message : String(error)))
  }
}

ensureFolderRef("yBoxivHHl", section.id, "w03-ref-section")
const live = tree.getNode(section.id)
const primary = primaryOf(live)
const serialized = await tree.serialize(section.id, { depth: 6 })
return {
  created,
  branch: tree.getActiveBranch(),
  componentId: section.id,
  primaryId: primary && primary.id,
  missing,
  rejected,
  childCount: serialized && serialized.children ? serialized.children.length : 0,
}
