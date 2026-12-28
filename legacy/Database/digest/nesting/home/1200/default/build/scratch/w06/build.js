// @step Building the new-models card organism
const { tree } = api
const active = tree.getActiveBranch()
if (!active || active.id === "main") {
  return { error: "refusing to write on main", active }
}
const existing = tree.getNodesOfTypes("ComponentNode").find((c) => c.name === "Deze nieuwe modellen hebben nu een trekhaak beschikbaar")
if (existing) {
  return { already: existing.id, active }
}

const TOK = { white: "uPduEtbhh", grey: "EmAtdtd7S", navy: "IsjTT9nH9", black: "ZvHhXBniJ" }
const TEXT = { h2: "Y3OAmu_PR", body: "TXHAZZFKW", h5: "Qp7xJS_I3", link: "CveD_1Pg1" }
const missing = []
const ARROW = '<svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M0 20C0 8.95431 8.95431 0 20 0C31.0457 0 40 8.95431 40 20C40 31.0457 31.0457 40 20 40C8.95431 40 0 31.0457 0 20Z" fill="rgba(227, 6, 19, 1)"></path><path d="M17 26L23 20L17 14" fill="none" stroke="rgba(255, 255, 255, 1)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path></svg>'
const CHEV_L = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 512"><path fill="rgba(33, 41, 53, 1)" d="M9.4 233.4c-12.5 12.5-12.5 32.8 0 45.3l192 192c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L77.3 256 246.6 86.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0l-192 192z"></path></svg>'
const CHEV_R = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 512"><path fill="rgba(33, 41, 53, 1)" d="M310.6 233.4c12.5 12.5 12.5 32.8 0 45.3l-192 192c-12.5 12.5-32.8 12.5-45.3 0s-12.5-32.8 0-45.3L242.7 256 73.4 86.6c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0l192 192z"></path></svg>'

function stack(alias, parent, attrs) {
  const merged = Object.assign({
    parent,
    name: alias,
    layout: "stack",
    stackDirection: "vertical",
    stackDistribution: "start",
    stackAlignment: "start",
    gap: "0px",
    height: "auto",
    overflow: "visible",
  }, attrs)
  if (merged.gap === null) delete merged.gap
  return tree.insert("FrameNode", alias, merged)
}

const component = tree.insert("ComponentNode", "organism-06", {
  parent: tree.root,
  name: "Deze nieuwe modellen hebben nu een trekhaak beschikbaar",
})
tree.insert("VirtualReferenceNode", "ref-organism-06", {
  parent: "ZNdhwlcvD",
  reference: component.id,
  name: "Deze nieuwe modellen hebben nu een trekhaak beschikbaar",
})

const root = stack("n-000284", component, {
  name: "n-000284 section",
  stackDirection: "vertical",
  width: "1200px",
  padding: "80px 30px 80px 30px",
  overflow: "hidden",
  htmlTag: "section",
})
const n285 = stack("n-000285", root, { name: "n-000285", width: "1140px", padding: "0px 8px 0px 8px", htmlTag: "div" })
const n286 = stack("n-000286", n285, { name: "n-000286", width: "1124px", htmlTag: "div" })
const n287 = stack("n-000287", n286, { name: "n-000287", width: "1124px", padding: "0px 8px 0px 8px", htmlTag: "div" })
const n288 = stack("n-000288", n287, { name: "n-000288 section", width: "1108px", htmlTag: "section" })

const offset = stack("offset-n-000291", n288, {
  name: "offset-n-000291",
  width: "1fr",
  stackAlignment: "center",
  overflow: "visible",
})
const n291 = stack("n-000291", offset, { name: "n-000291", stackDirection: "horizontal", width: "1132px", htmlTag: "div" })
const n292 = stack("n-000292", n291, { name: "n-000292", width: "566px", padding: "0px 12px 0px 12px", htmlTag: "div" })
const heading = tree.insert("RichTextNode", "n-000294", {
  parent: n292,
  name: "n-000294 heading",
  width: "1fr",
  text: "Deze nieuwe modellen hebben nu een trekhaak beschikbaar",
  textStylePreset: TEXT.h2,
  textAlignment: "left",
})
tree.patch(heading.id, { tag: "h3" })

const n295 = stack("n-000295", n291, { name: "n-000295", width: "566px", padding: "89.47px 12px 0px 12px", htmlTag: "div" })
const n296 = stack("n-000296", n295, { name: "n-000296", width: "542px", htmlTag: "div" })
const intro = tree.insert("RichTextNode", "n-000297", {
  parent: n296,
  name: "n-000297 intro",
  width: "1fr",
  opacity: 0.6,
  text: "TowMotive werkt nauw samen met fabrikanten en ontwikkelteams, zodat wij razendsnel een passende trekhaak en kabelset beschikbaar hebben voor de nieuwste automodellen. Hieronder een greep uit de recente modellen die wij al ondersteunen, bekijk de volledige lijst van beschikbare modellen met een account in de portal. ",
  textStylePreset: TEXT.body,
  textAlignment: "left",
})
tree.patch(intro.id, { tag: "p" })

stack("spacer-before-n-000298", n288, { name: "spacer-before-n-000298", width: "1fr", height: "72px" })

const n298 = stack("n-000298", n288, { name: "n-000298", width: "1108px", htmlTag: "div" })
const n300 = stack("n-000300", n298, {
  name: "n-000300",
  stackDirection: "horizontal",
  width: "1108px",
  gap: "29.99px",
  overflow: "visible",
  htmlTag: "div",
})

const cards = [
  { col: "n-000301", inner: "n-000302", picture: "n-000303", img: "n-000306", wrap: "n-000307", pad: "256px 24px 24px 24px", row: "n-000308", align: "start", titleBox: "n-000309", titleW: "197.83px", title: "n-000310", label: "Chery Tiggo 8", link: "n-000313", href: "https://towmotive.com/automerken/chery/chery-tiggo-8", svg: "n-000314", alt: "Chery Tiggo 8.png" },
  { col: "n-000315", inner: "n-000316", picture: "n-000317", img: "n-000320", wrap: "n-000321", pad: "256px 24px 24px 24px", row: "n-000322", align: "start", titleBox: "n-000323", titleW: "194.66px", title: "n-000324", label: "Chery Tiggo 7", link: "n-000327", href: "https://towmotive.com/automerken/chery/chery-tiggo-7", svg: "n-000328", alt: "Chery Tiggo 7.png" },
  { col: "n-000329", inner: "n-000330", picture: "n-000331", img: "n-000334", wrap: "n-000335", pad: "256px 24px 24px 24px", row: "n-000336", align: "start", titleBox: "n-000337", titleW: "198.64px", title: "n-000338", label: "Chery Tiggo 4", link: "n-000341", href: "https://towmotive.com/automerken/chery/chery-tiggo-4", svg: "n-000342", alt: "Chery Tiggo 4.png" },
  { col: "n-000343", inner: "n-000344", picture: "n-000345", img: "n-000348", wrap: "n-000349", pad: "224px 24px 24px 24px", row: "n-000350", align: "end", titleBox: "n-000351", titleW: "245.33px", title: "n-000352", label: "Renault 5 E-Tech Electric", link: "n-000355", href: "https://towmotive.com/automerken/renault/renault-5-e-tech-electric", svg: "n-000356", alt: "Renault 5 E-Tech Electric.png" },
  { col: "n-000357", inner: "n-000358", picture: "n-000359", img: "n-000362", wrap: "n-000363", pad: "224px 24px 24px 24px", row: "n-000364", align: "end", titleBox: "n-000365", titleW: "245.33px", title: "n-000366", label: "Citroën C5 Aircross II", link: "n-000369", href: "https://towmotive.com/automerken/citroen/citroen-c5-aircross-ii", svg: "n-000370", alt: "Citroën C5 Aircross II (1).png" },
  { col: "n-000371", inner: "n-000372", picture: "n-000373", img: "n-000376", wrap: "n-000377", pad: "256px 24px 24px 24px", row: "n-000378", align: "start", titleBox: "n-000379", titleW: "125.28px", title: "n-000380", label: "BYD Seal", link: "n-000383", href: "https://towmotive.com/automerken/byd/byd-seal", svg: "n-000384", alt: "BYD Seal (1).png" },
  { col: "n-000385", inner: "n-000386", picture: "n-000387", img: "n-000390", wrap: "n-000391", pad: "256px 24px 24px 24px", row: "n-000392", align: "start", titleBox: "n-000393", titleW: "146.67px", title: "n-000394", label: "BYD Atto 2", link: "n-000397", href: "https://towmotive.com/automerken/byd/byd-atto-2", svg: "n-000398", alt: "BYD Atto 2.png" },
  { col: "n-000399", inner: "n-000400", picture: "n-000401", img: "n-000404", wrap: "n-000405", pad: "256px 24px 24px 24px", row: "n-000406", align: "start", titleBox: "n-000407", titleW: "231.41px", title: "n-000408", label: "BYD DM-i Sedan", link: "n-000411", href: "https://towmotive.com/automerken/byd/byd-dm-i-sedan", svg: "n-000412", alt: "BYD 6 DM-i Sedan.png" },
]

const imageNodes = {}
const titleNodes = {}
for (const c of cards) {
  const col = stack(c.col, n300, { name: c.col, width: "349.33px", htmlTag: "div" })
  const inner = stack(c.inner, col, {
    name: c.inner,
    width: "349.33px",
    fill: tree.token(TOK.white),
    radius: "16px",
    overflow: "hidden",
    htmlTag: "div",
  })
  const picture = tree.insert("FrameNode", c.picture, {
    parent: inner,
    name: c.picture,
    width: "349.33px",
    height: "0px",
  })
  const img = tree.insert("FrameNode", c.img, {
    parent: picture,
    name: c.img,
    position: "absolute",
    left: "0px",
    top: "0px",
    width: "349.33px",
    height: "320px",
    radius: "5px",
    overflow: "clip",
  })
  imageNodes[c.img] = { node: img, alt: c.alt, label: c.label }
  tree.insert("FrameNode", "before-" + c.inner, {
    parent: inner,
    name: "before-" + c.inner,
    position: "absolute",
    left: "0px",
    top: "0px",
    width: "349.33px",
    height: "320px",
    opacity: 0.4,
    fill: "linear-gradient(0deg, rgba(0, 0, 0, 1) 10%, rgba(0, 0, 0, 0) 100%)",
  })
  const wrap = stack(c.wrap, inner, {
    name: c.wrap,
    width: "349.33px",
    padding: c.pad,
    htmlTag: "div",
    zIndex: 1,
  })
  const row = stack(c.row, wrap, {
    name: c.row,
    stackDirection: "horizontal",
    stackDistribution: "space-between",
    stackAlignment: c.align,
    gap: null,
    width: "301.33px",
    htmlTag: "div",
  })
  const titleBox = stack(c.titleBox, row, {
    name: c.titleBox,
    width: c.titleW,
    padding: "0px 0px 8px 0px",
    htmlTag: "div",
  })
  const title = tree.insert("RichTextNode", c.title, {
    parent: titleBox,
    name: c.title + " " + c.label,
    width: "1fr",
    text: c.label,
    textStylePreset: TEXT.h5,
    textAlignment: "left",
  })
  tree.patch(title.id, { tag: "h5" })
  titleNodes[c.title] = { node: title, label: c.label }
  const link = stack(c.link, row, {
    name: c.link,
    width: "40px",
    link: { href: c.href },
  })
  tree.insert("SVGNode", c.svg, {
    parent: link,
    name: c.svg,
    svg: ARROW,
    width: "40px",
    height: "40px",
    overflow: "hidden",
  })
}

const n413 = stack("n-000413", n298, { name: "n-000413", width: "1108px", padding: "32px 429px 0px 429px", htmlTag: "div" })
const n414 = stack("n-000414", n413, {
  name: "n-000414",
  stackDirection: "horizontal",
  stackDistribution: "space-between",
  gap: null,
  width: "250px",
  htmlTag: "div",
})
const n415 = stack("n-000415", n414, { name: "n-000415", width: "12px", opacity: 0.35, htmlTag: "div" })
tree.insert("SVGNode", "n-000416", {
  parent: n415,
  name: "n-000416",
  svg: CHEV_L,
  width: "12px",
  height: "12px",
})
const n417 = stack("n-000417", n414, {
  name: "n-000417",
  stackDirection: "horizontal",
  gap: "4px",
  width: "74px",
  padding: "0px 0px 0px 26px",
  overflow: "hidden",
  htmlTag: "div",
})
const dots = [
  { id: "n-000418", w: "10px", h: "10px", r: "5px", fill: TOK.navy, opacity: 1 },
  { id: "n-000419", w: "8px", h: "8px", r: "4px", fill: TOK.black, opacity: 0.2 },
  { id: "n-000420", w: "8px", h: "8px", r: "4px", fill: TOK.black, opacity: 0.2 },
  { id: "n-000421", w: "8px", h: "8px", r: "4px", fill: TOK.black, opacity: 0.2 },
  { id: "n-000422", w: "8px", h: "8px", r: "4px", fill: TOK.black, opacity: 0.2 },
  { id: "n-000423", w: "8px", h: "8px", r: "4px", fill: TOK.black, opacity: 0.2 },
]
for (const d of dots) {
  tree.insert("FrameNode", d.id, {
    parent: n417,
    name: d.id,
    width: d.w,
    height: d.h,
    radius: d.r,
    fill: tree.token(d.fill),
    opacity: d.opacity,
  })
}
const n424 = stack("n-000424", n414, { name: "n-000424", width: "12px", htmlTag: "div" })
tree.insert("SVGNode", "n-000425", {
  parent: n424,
  name: "n-000425",
  svg: CHEV_R,
  width: "12px",
  height: "12px",
})

stack("spacer-before-n-000427", n288, { name: "spacer-before-n-000427", width: "1fr", height: "16px" })
const ctaWrap = stack("wrap-n-000427", n288, {
  name: "wrap-n-000427",
  stackDirection: "horizontal",
  stackAlignment: "center",
  stackDistribution: "center",
  width: "auto",
  padding: "13.2px 26px 13.2px 26px",
  fill: tree.token(TOK.grey),
  radius: "48px",
  borderWidth: "2px",
  borderStyle: "solid",
  borderColor: tree.token(TOK.grey),
  link: { href: "https://partnerportal.towmotive.com/login" },
})
const cta = tree.insert("RichTextNode", "n-000427", {
  parent: ctaWrap,
  name: "n-000427 cta",
  width: "1fr",
  text: "Zie het volledige assortiment",
  textStylePreset: TEXT.link,
  textAlignment: "left",
})

const URLS = {"n-000306": "https://framerusercontent.com/images/SkpZFb1oZAPVAZfjZkjzCXRwoh8.png", "n-000320": "https://framerusercontent.com/images/R8wbmZLNgpYGAJ68jCaaXRiRPAw.png", "n-000334": "https://framerusercontent.com/images/YCC1twk4ndZngABtci1QJn1MeFE.png", "n-000348": "https://framerusercontent.com/images/FoKmegKLN5OCv3qNNd6mFgqNK1o.png", "n-000362": "https://framerusercontent.com/images/FDPv4Fz0xxvDeunsOjpvlpya5g.png", "n-000376": "https://framerusercontent.com/images/26rSf0jRfijrxG9ZCjJNgQAZUc.png", "n-000390": "https://framerusercontent.com/images/k467wsacZNYKWJqwjuPhPSlU0.png", "n-000404": "https://framerusercontent.com/images/nbrmwkC3NYdVqrIGwfYlFkKLk.png"}
const assets = {}
for (const [id, url] of Object.entries(URLS)) {
  try {
    assets[id] = await tree.assetReference(url)
  } catch (e) {
    missing.push("asset " + id + " " + url + ": " + (e && e.message ? e.message : String(e)))
  }
}
for (const [id, info] of Object.entries(imageNodes)) {
  const asset = assets[id]
  if (!asset) continue
  tree.patch(info.node.id, { fill: asset, fillImagePositionX: "center", fillImagePositionY: "center" })
  try {
    tree.patch(info.node.id, { altText: info.alt })
  } catch (e) {
    missing.push("altText " + id + " " + info.alt + ": " + (e && e.message ? e.message : String(e)))
  }
  try {
    const variable = tree.var(component, { type: "image", name: "Photo " + info.label, initialValue: asset })
    tree.patch(info.node.id, { fill: tree.ref(variable, component) })
  } catch (e) {
    missing.push("image variable " + id + " " + info.label + ": " + (e && e.message ? e.message : String(e)))
  }
}

const textBinds = [
  { node: heading, name: "Heading", value: "Deze nieuwe modellen hebben nu een trekhaak beschikbaar" },
  { node: intro, name: "Intro", value: "TowMotive werkt nauw samen met fabrikanten en ontwikkelteams, zodat wij razendsnel een passende trekhaak en kabelset beschikbaar hebben voor de nieuwste automodellen. Hieronder een greep uit de recente modellen die wij al ondersteunen, bekijk de volledige lijst van beschikbare modellen met een account in de portal. " },
  { node: cta, name: "CTA", value: "Zie het volledige assortiment" },
]
for (const info of Object.values(titleNodes)) {
  textBinds.push({ node: info.node, name: info.label, value: info.label })
}
for (const b of textBinds) {
  try {
    const variable = tree.var(component, { type: "string", name: b.name, initialValue: b.value })
    tree.patch(b.node.id, { text: tree.ref(variable, component) })
  } catch (e) {
    missing.push("text variable " + b.name + ": " + (e && e.message ? e.message : String(e)))
  }
}

let shot = null
try {
  shot = await tree.screenshot(root.id)
} catch (e) {
  missing.push("screenshot: " + (e && e.message ? e.message : String(e)))
}

return {
  active,
  componentId: component.id,
  variantId: root.id,
  missing,
  shot,
  nativeLayers: 1 + 1,
}
