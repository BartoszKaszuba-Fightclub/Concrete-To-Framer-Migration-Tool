const { tree } = api
const missing = []
const branchBefore = tree.getActiveBranch()

const existing = tree.getNodesOfTypes("ComponentNode")
const haveButton = existing.find(c => c.name === "cmp-015")
const haveSection = existing.find(c => c.name === "Meer inzicht, meer controle")
if (haveButton && haveSection) {
  return { already: true, buttonId: haveButton.id, sectionId: haveSection.id, branch: tree.getActiveBranch() }
}

const photoUrl = "https://framerusercontent.com/images/MKkJ6n1ieZNXKC7PG32VQfOL2Ds.webp"
const decoUrl = "https://framerusercontent.com/images/QHj9kXrwNatKEDHRvzFKjgKUDm4.svg"
const photoAsset = await tree.assetReference(photoUrl)
const decoAsset = await tree.assetReference(decoUrl)

const yellow = "GKd2PLvUJ"
const ink = "ZbqhPMQNN"
const paper = "OMB8EH0rG"
const bodyPreset = "GwcYkIIeQ"

function stack(parent, id, attrs) {
  return tree.insert("FrameNode", id, Object.assign({
    parent,
    name: id,
    layout: "stack",
    stackDirection: "vertical",
    stackDistribution: "start",
    stackAlignment: "start",
    gap: "0px",
    height: "auto",
  }, attrs))
}

function safePatch(id, attrs, label) {
  try {
    tree.patch(id, attrs)
  } catch (err) {
    missing.push(label + " rejected: " + (err && err.message ? err.message : String(err)) + " value " + JSON.stringify(attrs))
  }
}

let button = haveButton
let labelVar = null
if (!button) {
  button = tree.insert("ComponentNode", "cmp-015", { parent: tree.root, name: "cmp-015" })
  labelVar = tree.var(button, { type: "string", name: "n-000245", initialValue: "Onze services" })
  const outer = stack(button.id, "n-000243", {
    width: "150.41px",
    padding: "0px",
    fill: tree.token(yellow),
    radius: "6px",
    link: { href: "https://www.zeppelin-cat.nl/nl/services" },
  })
  const inner = stack(outer.id, "n-000244", {
    width: "150.41px",
    padding: "8px 20px 8px 20px",
    radius: "6px",
    overflow: "hidden",
  })
  const label = tree.insert("RichTextNode", "n-000245", {
    parent: inner.id,
    name: "n-000245",
    width: "1fr",
    height: "auto",
    text: tree.ref(labelVar, button),
    textAlignment: "center",
    fontName: "ZType-Cn",
    fontSize: "20px",
    fontWeight: 758,
    lineHeight: "30px",
    letterSpacing: "0em",
    textColor: tree.token(ink),
  })
  tree.insert("VirtualReferenceNode", "cref-cmp-015", { parent: "XtCdaupXs", reference: button.id })
  missing.push({ probe: "button-label", id: label.id })
}

let section = haveSection
if (!section) {
  section = tree.insert("ComponentNode", "org-05", { parent: tree.root, name: "Meer inzicht, meer controle" })
  const headingVar = tree.var(section, { type: "string", name: "n-000239", initialValue: "Meer inzicht, meer controle" })
  const p1Var = tree.var(section, { type: "string", name: "n-000241", initialValue: "Met data en connectiviteit ontstaat realtime inzicht in prestaties, onderhoud en brandstofverbruik. Dit maakt het mogelijk om onderbouwde keuzes te maken, onderhoud voorspelbaar te plannen en totale eigendomskosten (TCO) te beheersen." })
  const p2Var = tree.var(section, { type: "string", name: "n-000242", initialValue: "Meer inzicht betekent meer controle. En meer controle betekent betere resultaten." })
  const photoVar = tree.var(section, { type: "image", name: "n-000237", initialValue: photoAsset })
  const decoVar = tree.var(section, { type: "image", name: "n-000227", initialValue: decoAsset })

  const root = stack(section.id, "n-000225", {
    width: "1440px",
    padding: "0px 150px 0px 150px",
    fill: tree.token(ink),
    htmlTag: "section",
    overflowX: "hidden",
    overflowY: "auto",
  })

  const decoWrap = stack(root.id, "n-000226", {
    position: "absolute",
    left: "0px",
    top: "0px",
    width: "1440px",
    height: "784px",
    htmlTag: "div",
  })
  const deco = stack(decoWrap.id, "n-000227", {
    position: "absolute",
    left: "672px",
    top: "0px",
    width: "768px",
    height: "784px",
    htmlTag: "div",
    fill: tree.ref(decoVar, section),
    fillImagePositionX: "right",
    fillImagePositionY: "bottom",
  })

  const wrap = stack(root.id, "n-000228", {
    width: "1140px",
    padding: "0px 12px 160px 12px",
    htmlTag: "div",
  })
  const inner = stack(wrap.id, "n-000229", { width: "1116px", htmlTag: "div" })
  const inner2 = stack(inner.id, "n-000230", { width: "1116px", htmlTag: "div" })
  const row = stack(inner2.id, "n-000231", {
    width: "1116px",
    stackDirection: "horizontal",
    htmlTag: "div",
  })
  const colL = stack(row.id, "n-000232", {
    width: "558px",
    padding: "0px 12px 0px 12px",
    htmlTag: "div",
  })
  const pic = stack(colL.id, "n-000233", { width: "534px", htmlTag: "div" })
  const img = stack(pic.id, "n-000237", {
    width: "534px",
    height: "624px",
    fill: tree.ref(photoVar, section),
    radius: "12px",
    overflow: "clip",
    fillImagePositionX: "center",
    fillImagePositionY: "center",
  })
  safePatch(img.id, { altText: "Werken bij Zeppelin Equipment 1" }, "altText n-000237")

  const colR = stack(row.id, "n-000238", {
    width: "558px",
    padding: "85.38px 12px 85.39px 12px",
    htmlTag: "div",
  })
  const heading = tree.insert("RichTextNode", "n-000239", {
    parent: colR.id,
    name: "n-000239",
    width: "1fr",
    height: "auto",
    text: tree.ref(headingVar, section),
    textAlignment: "left",
    fontName: "ZType-Cn",
    fontSize: "64px",
    fontWeight: 668,
    lineHeight: "64px",
    letterSpacing: "0em",
    textTransform: "uppercase",
    textColor: tree.token(paper),
  })
  safePatch(heading.id, { tag: "h2" }, "tag n-000239")

  const copy = stack(colR.id, "n-000240", {
    width: "534px",
    padding: "40px 0px 0px 0px",
    htmlTag: "div",
  })
  const p1 = tree.insert("RichTextNode", "n-000241", {
    parent: copy.id,
    name: "n-000241",
    width: "1fr",
    height: "auto",
    text: tree.ref(p1Var, section),
    textStylePreset: bodyPreset,
    textAlignment: "left",
  })
  safePatch(p1.id, { tag: "p" }, "tag n-000241")
  const p2 = tree.insert("RichTextNode", "n-000242", {
    parent: copy.id,
    name: "n-000242",
    width: "1fr",
    height: "auto",
    text: tree.ref(p2Var, section),
    textStylePreset: bodyPreset,
    textAlignment: "left",
  })
  safePatch(p2.id, { tag: "p" }, "tag n-000242")

  tree.insert("ComponentInstanceNode", "n-000243-instance", {
    parent: colR.id,
    name: "n-000243 Onze services",
    component: button.id,
    width: "150.41px",
    height: "auto",
    padding: "44px 0px 0px 0px",
  })

  tree.insert("VirtualReferenceNode", "cref-org-05", { parent: "bQNfwvQzP", reference: section.id })
}

const buttonNode = tree.get(button.id)
const sectionNode = tree.get(section.id)
const readIds = ["n-000239", "n-000241", "n-000242", "n-000245", "n-000237", "n-000227", "n-000243"]
const reads = {}
for (const id of readIds) {
  const node = tree.get(id)
  if (!node) { reads[id] = null; continue }
  reads[id] = {
    id: node.id,
    name: node.name,
    type: node.type,
    fontName: node.fontName,
    fontSize: node.fontSize,
    fontWeight: node.fontWeight,
    lineHeight: node.lineHeight,
    letterSpacing: node.letterSpacing,
    textColor: node.textColor,
    textStylePreset: node.textStylePreset,
    textTransform: node.textTransform,
    tag: node.tag,
    fill: typeof node.fill === "string" ? node.fill.slice(0, 80) : node.fill,
    altText: node.altText,
    link: node.link,
    radius: node.radius,
    overflow: node.overflow,
    padding: node.padding,
    width: node.width,
    height: node.height,
  }
}

return {
  branchBefore,
  branch: tree.getActiveBranch(),
  buttonId: button.id,
  buttonPrimary: buttonNode && buttonNode.children && buttonNode.children[0] && buttonNode.children[0].id,
  sectionId: section.id,
  sectionPrimary: sectionNode && sectionNode.children && sectionNode.children[0] && sectionNode.children[0].id,
  labelVarId: labelVar && labelVar.id,
  reads,
  missing: missing.filter(m => !m.probe),
}
