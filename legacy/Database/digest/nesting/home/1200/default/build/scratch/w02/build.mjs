const { tree } = api
const active = tree.getActiveBranch()
if (!active || active.id === "main") {
  throw new Error("Refusing to write: active branch is " + (active && active.id))
}

const NAME = "Kenniscentrum en distributeur van premium trekhaken en draagsystemen"
const existing = tree.getNodesOfTypes("ComponentNode").find((n) => n.name === NAME)
if (existing) {
  return { stopped: "exists", id: existing.id, branch: active }
}

const heroAsset = await tree.assetReference("https://framerusercontent.com/images/wqHsX7ewVAwAXouO00H6YrpIWm8.webp")

const BLACK = tree.token("ZvHhXBniJ")
const RED = tree.token("fXfG7h2Iv")
const WHITE = tree.token("uPduEtbhh")
const NAVY = tree.token("IsjTT9nH9")
const CHARCOAL = tree.token("FYlJqa2hG")

const H1 = "kViSPq6gM"
const H2 = "xGlID83Lw"
const BODY_BLACK = "Y7kAfk2da"
const BODY_WHITE = "OzZKt_MG3"
const LINK = "CveD_1Pg1"
const SMALL = "fmKDLxbp7"

const ARROW = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path fill="rgb(255, 255, 255)" d="M320 0c-17.7 0-32 14.3-32 32s14.3 32 32 32l82.7 0L201.4 265.4c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L448 109.3l0 82.7c0 17.7 14.3 32 32 32s32-14.3 32-32l0-160c0-17.7-14.3-32-32-32L320 0zM80 32C35.8 32 0 67.8 0 112L0 432c0 44.2 35.8 80 80 80l320 0c44.2 0 80-35.8 80-80l0-112c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 112c0 8.8-7.2 16-16 16L80 448c-8.8 0-16-7.2-16-16l0-320c0-8.8 7.2-16 16-16l112 0c17.7 0 32-14.3 32-32s-14.3-32-32-32L80 32z"></path></svg>`

const CHECK = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 15 13"><path fill="#3AAA35" stroke="#3AAA35" stroke-width="0.5" d="M12.4971 0.726379C12.9058 0.20773 13.678 0.0984562 14.2295 0.468567L14.4922 0.645325L14.459 0.675598C14.8165 1.07808 14.8583 1.67447 14.5049 2.12286L6.50488 12.2723C6.28619 12.5511 5.95405 12.7178 5.59668 12.7459C5.23405 12.7743 4.88158 12.6495 4.62402 12.4119L0.623047 8.72052C0.125536 8.26102 0.125266 7.50603 0.623047 7.04669C1.10932 6.59797 1.89151 6.59818 2.37793 7.04669L5.35059 9.79083L12.4971 0.726379Z"></path></svg>`

const component = tree.insert("ComponentNode", "org-02", {
  parent: tree.root,
  name: NAME,
})

tree.insert("VirtualReferenceNode", "ref-org-02", {
  parent: "ZNdhwlcvD",
  reference: component.id,
})

function stack(id, parent, attrs) {
  return tree.insert("FrameNode", id, {
    parent,
    layout: "stack",
    stackDirection: "vertical",
    stackDistribution: "start",
    stackAlignment: "start",
    gap: "0px",
    height: "auto",
    overflow: "visible",
    ...attrs,
  })
}

function rich(id, parent, preset, copy, width) {
  return tree.insert("RichTextNode", id, {
    parent,
    name: id,
    width,
    height: "auto",
    text: copy,
    textStylePreset: preset,
    textAlignment: "start",
  })
}

const root = stack("n-000055", component.id, {
  name: "Hero",
  htmlTag: "div",
  width: "1200px",
  height: "auto",
  padding: "80px 30px 80px 30px",
  fill: BLACK,
  overflow: "hidden",
  position: "relative",
})

tree.insert("FrameNode", "n-000055-before", {
  parent: root.id,
  name: "Navy wash",
  position: "absolute",
  left: "-760px",
  top: "-649px",
  width: "1520px",
  height: "1242px",
  fill: NAVY,
  zIndex: 0,
})

const inner = stack("n-000056", root.id, {
  name: "Inner",
  htmlTag: "div",
  width: "1140px",
  padding: "0px 4px 0px 4px",
  zIndex: 1,
})

const heroCol = stack("n-000057", inner.id, {
  name: "Hero column",
  htmlTag: "div",
  width: "1132px",
})

const photoSlot = stack("n-000058", heroCol.id, {
  name: "Photo slot",
  htmlTag: "div",
  width: "1132px",
  height: "0px",
  padding: "0px",
  overflow: "visible",
})

const photoWrap = stack("n-000059", photoSlot.id, {
  name: "Photo wrap",
  htmlTag: "div",
  position: "absolute",
  left: "956px",
  top: "-160px",
  right: null,
  bottom: null,
  width: "364px",
  height: "auto",
})

const picture = stack("n-000060", photoWrap.id, {
  name: "Picture",
  width: "364px",
})

const photo = tree.insert("FrameNode", "n-000063", {
  parent: picture.id,
  name: "Hero automerken",
  width: "364px",
  height: "365px",
  fill: heroAsset,
  radius: "182px",
  overflow: "clip",
})

const titleBlock = stack("n-000064", heroCol.id, {
  name: "Title block",
  htmlTag: "div",
  width: "1132px",
  padding: "0px 12px 80px 12px",
})

const titleWrap = stack("n-000065-wrap", titleBlock.id, {
  name: "Title wrap",
  htmlTag: "div",
  width: "1fr",
  padding: "0px 160px 0px 0px",
})
const title = rich("n-000065", titleWrap.id, H1, "Kenniscentrum en distributeur van premium trekhaken en draagsystemen", "1fr")

const lower = stack("n-000066", inner.id, {
  name: "Columns",
  htmlTag: "div",
  width: "1132px",
})

const lowerPad = stack("n-000067", lower.id, {
  name: "Columns pad",
  htmlTag: "div",
  width: "1132px",
  padding: "0px 12px 0px 12px",
})

const grid = tree.insert("FrameNode", "n-000068", {
  parent: lowerPad.id,
  name: "Columns grid",
  htmlTag: "div",
  layout: "grid",
  width: "1108px",
  height: "auto",
  gridColumnCount: 2,
  gridColumnWidth: "538px",
  gridRowHeightType: "fit",
  gridAlignment: "start",
  gap: "11.99px 32px",
  overflow: "visible",
})

rich("n-000069", grid.id, H2, "Zakelijk", "538px")
rich("n-000089", grid.id, H2, "Particulier", "538px")

function cardShell(id, parent, fill) {
  return stack(id, parent, {
    name: id,
    htmlTag: "div",
    width: "538px",
    fill,
    radius: "16px",
  })
}

function cardPad(id, parent, padding, gap) {
  return stack(id, parent, {
    name: id,
    htmlTag: "div",
    width: "538px",
    padding,
    gap,
  })
}

const c1 = stack("n-000070", grid.id, { name: "Card zakelijk 1", htmlTag: "div", width: "538px" })
const c1shell = cardShell("n-000071", c1.id, WHITE)
const c1pad = cardPad("n-000072", c1shell.id, "24px 24px 50px 24px", "24px")
const c1text = stack("n-000073", c1pad.id, { name: "Card title", htmlTag: "div", width: "490px" })
rich("n-000074", c1text.id, BODY_BLACK, "Ik wil gebruik maken van de TowMotive portal", "1fr")
const b1 = stack("n-000075-wrap", c1pad.id, {
  name: "Account aanmaken",
  width: "auto",
  padding: "13.2px 26px 13.2px 26px",
  fill: RED,
  radius: "48px",
  borderWidth: "2px",
  borderStyle: "solid",
  borderColor: RED,
})
rich("n-000075", b1.id, LINK, "Account aanmaken", "auto")

const c3 = stack("n-000090", grid.id, { name: "Card particulier 1", htmlTag: "div", width: "538px" })
const c3shell = cardShell("n-000091", c3.id, CHARCOAL)
const c3pad = cardPad("n-000092", c3shell.id, "24px 24px 24px 24px", "24px")
const c3text = stack("n-000093", c3pad.id, { name: "Card title", htmlTag: "div", width: "490px" })
rich("n-000094", c3text.id, BODY_WHITE, "Laat uw trekhaak monteren bij onze partner Trekhaakcentrum", "1fr")
const b3 = stack("n-000095", c3pad.id, {
  name: "Trekhaakcentrum",
  stackDirection: "horizontal",
  stackAlignment: "center",
  width: "auto",
  gap: "12px",
  padding: "13.2px 26px 13.2px 26px",
  fill: RED,
  radius: "48px",
  borderWidth: "2px",
  borderStyle: "solid",
  borderColor: RED,
})
rich("n-000095-text", b3.id, LINK, "Trekhaakcentrum", "auto")
tree.insert("SVGNode", "n-000096", {
  parent: b3.id,
  name: "External",
  svg: ARROW,
  width: "18px",
  height: "18px",
  intrinsicWidth: "18px",
  intrinsicHeight: "18px",
})

const c2 = stack("n-000076", grid.id, { name: "Card zakelijk 2", htmlTag: "div", width: "538px" })
const c2shell = cardShell("n-000077", c2.id, WHITE)
const c2pad = cardPad("n-000078", c2shell.id, "24px 24px 23.99px 24px", "24px")
const c2body = stack("n-000079", c2pad.id, { name: "Card body", htmlTag: "div", width: "490px", gap: "24px" })
rich("n-000080", c2body.id, BODY_BLACK, "Ik wil alle mogelijkheden van de portal ontdekken", "1fr")

const list = stack("n-000081", c2body.id, {
  name: "Voordelen",
  width: "490px",
  padding: "0px 4.41px 0px 0px",
  gap: "5.59px",
})

const items = [
  ["n-000082", "Artikel opzoeken", "24px"],
  ["n-000083", "Prijs berekenen", "24px"],
  ["n-000084", "Offerte uitbrengen", "24px"],
  ["n-000085", "Bestelling opvolgen", "24px"],
  ["n-000086", "Montage uitbesteden", "24px"],
  ["n-000087", "Productinformatie", "0px"],
]
const rows = [
  ["n-000081-row1", items.slice(0, 3)],
  ["n-000081-row2", items.slice(3, 5)],
  ["n-000081-row3", items.slice(5, 6)],
]
for (const [rowId, rowItems] of rows) {
  const gap = rowItems.length > 1 ? rowItems[0][2] : "0px"
  const row = stack(rowId, list.id, {
    name: rowId,
    stackDirection: "horizontal",
    width: "1fr",
    gap,
    padding: "0px",
  })
  for (const [id, label] of rowItems) {
    const wrap = stack(id + "-wrap", row.id, {
      name: label,
      stackDirection: "horizontal",
      stackAlignment: "center",
      width: "auto",
      padding: "0px 0px 0px 21.6px",
      position: "relative",
    })
    tree.insert("SVGNode", id + "-icon", {
      parent: wrap.id,
      name: "Check",
      svg: CHECK,
      width: "15px",
      height: "13px",
      intrinsicWidth: "15px",
      intrinsicHeight: "13px",
      position: "absolute",
      left: "0px",
      top: "6.5px",
    })
    rich(id, wrap.id, SMALL, label, "auto")
  }
}

const b2 = stack("n-000088-wrap", c2pad.id, {
  name: "Bekijk voordelen",
  width: "auto",
  padding: "13.2px 26px 13.2px 26px",
  fill: RED,
  radius: "48px",
  borderWidth: "2px",
  borderStyle: "solid",
  borderColor: RED,
})
rich("n-000088", b2.id, LINK, "Bekijk voordelen", "auto")

const c4 = stack("n-000097", grid.id, { name: "Card particulier 2", htmlTag: "div", width: "538px" })
const c4shell = cardShell("n-000098", c4.id, CHARCOAL)
const c4pad = cardPad("n-000099", c4shell.id, "24px 24px 23.99px 24px", "85.19px")
const c4text = stack("n-000100", c4pad.id, { name: "Card title", htmlTag: "div", width: "490px" })
rich("n-000101", c4text.id, BODY_WHITE, "Koop ook als particulier de producten uit ons assortiment via de webshop van onze partner trekhaken.nl", "1fr")
const b4 = stack("n-000102", c4pad.id, {
  name: "trekhaken.nl",
  stackDirection: "horizontal",
  stackAlignment: "center",
  width: "auto",
  gap: "12px",
  padding: "13.2px 26px 13.2px 26px",
  fill: RED,
  radius: "48px",
  borderWidth: "2px",
  borderStyle: "solid",
  borderColor: RED,
})
rich("n-000102-text", b4.id, LINK, "trekhaken.nl", "auto")
tree.insert("SVGNode", "n-000103", {
  parent: b4.id,
  name: "External",
  svg: ARROW,
  width: "18px",
  height: "18px",
  intrinsicWidth: "18px",
  intrinsicHeight: "18px",
})

tree.patch(title.id, { tag: "h1" })
tree.patch("n-000069", { tag: "h2" })
tree.patch("n-000089", { tag: "h2" })
tree.patch(photo.id, { altText: "hero-automerken.webp" })

tree.patch(b1.id, { link: { href: "https://towmotive.com/account-aanmaken" } })
tree.patch(b2.id, { link: { href: "https://towmotive.com/voordelen-towmotive-portal" } })
tree.patch(b3.id, { link: { href: "https://www.trekhaakcentrum.nl/" } })
tree.patch(b4.id, { link: { href: "https://trekhaken.nl/" } })

const texts = [
  ["n-000065", "Titel", "Kenniscentrum en distributeur van premium trekhaken en draagsystemen"],
  ["n-000069", "Zakelijk", "Zakelijk"],
  ["n-000074", "Portal gebruiken", "Ik wil gebruik maken van de TowMotive portal"],
  ["n-000075", "Account aanmaken", "Account aanmaken"],
  ["n-000080", "Portal ontdekken", "Ik wil alle mogelijkheden van de portal ontdekken"],
  ["n-000082", "Artikel opzoeken", "Artikel opzoeken"],
  ["n-000083", "Prijs berekenen", "Prijs berekenen"],
  ["n-000084", "Offerte uitbrengen", "Offerte uitbrengen"],
  ["n-000085", "Bestelling opvolgen", "Bestelling opvolgen"],
  ["n-000086", "Montage uitbesteden", "Montage uitbesteden"],
  ["n-000087", "Productinformatie", "Productinformatie"],
  ["n-000088", "Bekijk voordelen", "Bekijk voordelen"],
  ["n-000089", "Particulier", "Particulier"],
  ["n-000094", "Trekhaak monteren", "Laat uw trekhaak monteren bij onze partner Trekhaakcentrum"],
  ["n-000095-text", "Trekhaakcentrum", "Trekhaakcentrum"],
  ["n-000101", "Webshop", "Koop ook als particulier de producten uit ons assortiment via de webshop van onze partner trekhaken.nl"],
  ["n-000102-text", "trekhaken.nl", "trekhaken.nl"],
]
const varErrors = []
for (const [nodeId, varName, value] of texts) {
  try {
    const variable = tree.var(component, { type: "string", name: varName, initialValue: value })
    tree.patch(nodeId, { text: tree.ref(variable, component) })
  } catch (error) {
    varErrors.push(nodeId + " " + (error && error.message ? error.message : String(error)))
  }
}
try {
  const imageVar = tree.var(component, { type: "image", name: "Hero automerken", initialValue: heroAsset })
  tree.patch(photo.id, { fill: tree.ref(imageVar, component) })
} catch (error) {
  varErrors.push("image " + (error && error.message ? error.message : String(error)))
}

const shot = await tree.screenshot(root.id)
const branch = tree.getActiveBranch()
return {
  componentId: component.id,
  rootId: root.id,
  photoId: photo.id,
  branch,
  varErrors,
  shot,
}
