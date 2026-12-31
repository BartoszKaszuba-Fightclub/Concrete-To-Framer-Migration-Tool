const { tree } = api
const missing = []
const branch = tree.getActiveBranch()
if (!branch || branch.id !== "csqb8mv57") throw new Error("Not on run branch: " + JSON.stringify(branch))

const existing = tree.getNodesOfTypes("ComponentNode").find(c => c.name === "Wat vraagt uw bouwplaats vandaag?")
if (existing) {
  const s = await tree.serialize(existing.id, { depth: 1, attributeFilter: ["name", "$variants"] })
  return { already: true, id: existing.id, primary: s.$variants && s.$variants[0] && s.$variants[0].id, branch }
}

const cardId = "q9sV9GNlU"
const iconCtl = "JQzelz6ta"
const titleCtl = "wZnmsfBss"
const bodyCtl = "btl08fohZ"
const yellow = "LT8urZYg9"
const inkText = "wgq9ZF5cY"
const bodyPreset = "bkUmbUGiA"

const decoAsset = await tree.assetReference("https://framerusercontent.com/images/EAJ0X9fukpMwCopAiCqwVS7QqtQ.svg")
const iconAssets = {
  n263: await tree.assetReference("https://framerusercontent.com/images/dJ871D9BjMs7pUwrotQZhU.svg"),
  n271: await tree.assetReference("https://framerusercontent.com/images/4VGv8Nrf9VvyvvnrORW8NdOFOlc.svg"),
  n279: await tree.assetReference("https://framerusercontent.com/images/4iDwtj0xAZGB5ZQeNIqWKNROtBA.svg"),
  n287: await tree.assetReference("https://framerusercontent.com/images/Luo86LZbiPmot6E7SXhRrR4Rofo.svg"),
}

function safePatch(id, attrs, label) {
  try { tree.patch(id, attrs) }
  catch (err) { missing.push(label + " rejected: " + (err && err.message ? err.message : String(err)) + " value " + JSON.stringify(attrs)) }
}

function stack(parent, alias, attrs) {
  return tree.insert("FrameNode", alias, Object.assign({
    parent,
    layout: "stack",
    stackDirection: "vertical",
    stackDistribution: "start",
    stackAlignment: "start",
    gap: "0px",
    height: "auto",
    fill: null,
  }, attrs))
}

const component = tree.insert("ComponentNode", "tpl-06", { parent: tree.root, name: "Wat vraagt uw bouwplaats vandaag?" })
const headingVar = tree.var(component, { type: "string", name: "Heading", initialValue: "Wat vraagt uw bouwplaats vandaag?" })
const copyVar = tree.var(component, { type: "string", name: "Copy", initialValue: "Elke bouwplaats is anders. De juiste oplossing begint daarom met de juiste vragen. Kopen of huren? Nieuw of gebruikt? Elektrisch of conventioneel? Zeppelin Equipment denkt mee over inzet, planning en continuïteit." })
const decoVar = tree.var(component, { type: "image", name: "Decoration", initialValue: decoAsset })

const root = stack(component.id, "n-000246", {
  name: "Stack n-000246",
  width: "1440px",
  padding: "0px 150px 0px 150px",
  fill: tree.token(yellow),
  htmlTag: "section",
  overflowX: "hidden",
  overflowY: "auto",
})

const decoWrap = stack(root.id, "n-000247", {
  name: "Stack n-000247",
  position: "absolute",
  left: "0px",
  top: "0px",
  width: "1440px",
  height: "1142px",
  htmlTag: "div",
})

const deco = stack(decoWrap.id, "n-000248", {
  name: "Shape n-000248",
  position: "absolute",
  left: "672px",
  top: "0px",
  width: "768px",
  height: "1142px",
  fill: tree.ref(decoVar, component),
  htmlTag: "div",
})
safePatch(deco.id, { fillImagePositionX: "right", fillImagePositionY: "bottom" }, "deco position")

const content = stack(root.id, "n-000249", {
  name: "Stack n-000249",
  width: "1140px",
  padding: "160px 12px 160px 12px",
  htmlTag: "div",
})

const rows = stack(content.id, "n-000252", {
  name: "Stack n-000252",
  width: "1116px",
  gap: "80px",
  htmlTag: "div",
})

const row1 = stack(rows.id, "n-000252-row1", {
  name: "Row n-000252/row1",
  width: "1fr",
  stackDirection: "horizontal",
  htmlTag: "div",
})

const colTitle = stack(row1.id, "n-000253", {
  name: "Stack n-000253",
  width: "558px",
  padding: "0px 12px 0px 12px",
  htmlTag: "div",
})

const heading = tree.insert("RichTextNode", "n-000255", {
  parent: colTitle.id,
  name: "Title n-000255",
  width: "1fr",
  height: "auto",
  text: tree.ref(headingVar, component),
  textAlignment: "left",
})
safePatch(heading.id, {
  fontName: "ZType-Cn",
  fontSize: "64px",
  fontWeight: 668,
  lineHeight: "64px",
  letterSpacing: "0em",
  textTransform: "uppercase",
  textColor: tree.token(inkText),
}, "heading type")
safePatch(heading.id, { tag: "h2" }, "tag n-000255")

const colCopy = stack(row1.id, "n-000256", {
  name: "Stack n-000256",
  width: "558px",
  padding: "0px 12px 0px 12px",
  htmlTag: "div",
})

const copy = tree.insert("RichTextNode", "n-000258", {
  parent: colCopy.id,
  name: "Text n-000258",
  width: "1fr",
  height: "auto",
  text: tree.ref(copyVar, component),
  textStylePreset: bodyPreset,
  textAlignment: "left",
})
safePatch(copy.id, { tag: "p" }, "tag n-000258")

const row2 = stack(rows.id, "n-000252-row2", {
  name: "Row n-000252/row2",
  width: "1fr",
  stackDirection: "horizontal",
  htmlTag: "div",
})

const cardsCol = stack(row2.id, "n-000259", {
  name: "Stack n-000259",
  width: "1116px",
  padding: "0px 12px 0px 12px",
  htmlTag: "div",
})

const cards = stack(cardsCol.id, "n-000262", {
  name: "Stack n-000262",
  width: "1092px",
  padding: "0px 24px 0px 0px",
  gap: "24px",
  htmlTag: "div",
})

const cardsRow1 = stack(cards.id, "n-000262-row1", {
  name: "Row n-000262/row1",
  width: "1fr",
  stackDirection: "horizontal",
  gap: "48px",
  htmlTag: "div",
})

function cardInstance(parent, alias, name, width, height, icon, title, body) {
  return tree.insert("ComponentInstanceNode", alias, {
    parent,
    name,
    component: cardId,
    width,
    height,
    [`$control__${iconCtl}`]: icon,
    [`$control__${titleCtl}`]: title,
    [`$control__${bodyCtl}`]: body,
  })
}

cardInstance(cardsRow1.id, "n-000263", "Card Officiële CAT dealer van n-000263", "324px", "316px", iconAssets.n263, "Officiële CAT dealer van Nederland", "Directe toegang tot originele CAT machines, onderdelen en kennis.")
cardInstance(cardsRow1.id, "n-000271", "Card 100 jaar ervaring n-000271", "324px", "316px", iconAssets.n271, "100 jaar ervaring", "Bewezen expertise binnen bouw-, infra- en industriële projecten, van voorbereiding tot uitvoering.")
cardInstance(cardsRow1.id, "n-000279", "Card 24/7 service & support n-000279", "324px", "316px", iconAssets.n279, "24/7 service & support", "Ondersteuning gericht op minimale stilstand en maximale beschikbaarheid van materieel.")

const cardsRow2 = stack(cards.id, "n-000262-row2", {
  name: "Row n-000262/row2",
  width: "1fr",
  stackDirection: "horizontal",
  htmlTag: "div",
})

cardInstance(cardsRow2.id, "n-000287", "Card Advies op maat n-000287", "1068px", "210px", iconAssets.n287, "Advies op maat", "Oplossingen afgestemd op inzet, planning en operationele omstandigheden.")

tree.insert("VirtualReferenceNode", "cref-tpl-06", { parent: "nhuslc1bs", reference: component.id })

const serialized = await tree.serialize(component.id, { depth: 2, attributeFilter: ["name", "width", "height", "$variants"] })
const primary = serialized.$variants && serialized.$variants[0]
return {
  branch: tree.getActiveBranch(),
  id: component.id,
  primary: primary && primary.id,
  vars: { heading: headingVar.id, copy: copyVar.id, deco: decoVar.id },
  missing,
  serialized,
}
