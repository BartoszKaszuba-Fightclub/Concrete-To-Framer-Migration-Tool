const { tree } = api
const active = tree.getActiveBranch()
if (!active || active.id !== "copsduql5") throw new Error("Not on run branch: " + JSON.stringify(active))

const C = {
  paper: "Q0c6ee8cQ",
}
const folders = { Cards: "mv7KOMFyz" }
const BTN = {
  prijslijst: "xHn2Cxepe",
  aanbod: "bufq0XZ4B",
  voorwaarden: "RNPgOsO2r",
  central: "psGT9WDg9",
  service: "ThpWEsXW4",
  graaf: "qjbU1C4Mr",
  wiel: "DiPbw_D9H",
  bulldozer: "O2idu4ycf",
}
const URLS = {
  designer: "https://framerusercontent.com/images/ylWPXecMfMMmnNi6fnLePjoils.png",
  rental: "https://framerusercontent.com/images/KVUSdIbAUAK2xyZY5s6i1SEQ4E.jpg",
  ambassador: "https://framerusercontent.com/images/pd3QCT15WsO9ZWoO9810OviwI.jpg",
  central: "https://framerusercontent.com/images/Rs944MrXSp60NoTP95xNWjilOs.jpg",
  service: "https://framerusercontent.com/images/zBLf8HeEW4UOXUtXrTQA2dRFcQ.jpg",
  graaf: "https://framerusercontent.com/images/Aw60E4hdMPS3aI2KmZEjNaJONH0.webp",
  wiel: "https://framerusercontent.com/images/cjGldl96q8N8HJ2CiEWlTnyyavI.webp",
  bull: "https://framerusercontent.com/images/AoGEVpdL0d9RAa5bQiugpRbiOIA.webp",
}

const assets = {}
for (const [k, url] of Object.entries(URLS)) assets[k] = await tree.assetReference(url)

function place(folderId, id) {
  tree.insert("VirtualReferenceNode", "ref-" + id, { parent: folderId, reference: id })
}

function textLayer(parent, id, name, text, opts) {
  const node = tree.insert("RichTextNode", id, {
    parent,
    name,
    text,
    width: opts.width,
    height: "auto",
    fontSize: opts.fontSize,
    fontWeight: opts.fontWeight,
    lineHeight: opts.lineHeight,
    letterSpacing: "0em",
    textColor: tree.token(C.paper),
    textAlignment: "start",
    textTransform: opts.textTransform || "none",
  })
  if (opts.tag) tree.patch(node, { tag: opts.tag })
  return node
}

function makeHeroCard(spec) {
  const c = tree.insert("ComponentNode", spec.cid, { parent: tree.root, name: spec.name })
  place(folders.Cards, c.id)
  const root = tree.insert("FrameNode", spec.cid + "-root", {
    parent: c,
    name: spec.rootName,
    layout: "stack",
    stackDirection: "vertical",
    stackDistribution: "start",
    stackAlignment: "start",
    width: "990.53px",
    height: "600px",
    radius: "16px",
    overflow: "hidden",
  })
  const photo = tree.insert("FrameNode", spec.cid + "-photo", {
    parent: root,
    name: spec.photoName,
    position: "absolute",
    left: "0px",
    top: "0px",
    width: "990.53px",
    height: "600px",
    fill: assets[spec.asset],
    fillImagePositionX: "center",
    fillImagePositionY: "center",
    overflow: "clip",
  })
  tree.patch(photo, { altText: spec.alt })
  const content = tree.insert("FrameNode", spec.cid + "-content", {
    parent: root,
    name: spec.contentName,
    layout: "stack",
    stackDirection: "vertical",
    stackDistribution: "start",
    stackAlignment: "start",
    gap: "32px",
    padding: spec.padding,
    width: "990.53px",
    height: "600px",
    fill: "linear-gradient(0deg, rgb(0, 0, 0), rgba(0, 0, 0, 0.12), rgba(0, 0, 0, 0.06))",
  })
  textLayer(content, spec.cid + "-title", spec.titleName, spec.title, {
    width: spec.titleWidth,
    fontSize: "64px",
    fontWeight: spec.titleWeight,
    lineHeight: "64px",
    textTransform: "uppercase",
    tag: spec.titleTag,
  })
  textLayer(content, spec.cid + "-body", spec.bodyName, spec.body, {
    width: spec.bodyWidth,
    fontSize: "18px",
    fontWeight: 400,
    lineHeight: "27.9px",
  })
  tree.insert("ComponentInstanceNode", spec.cid + "-btn", {
    parent: content,
    name: spec.buttonName,
    component: spec.button,
    width: spec.buttonWidth,
    height: "46px",
  })
  return { component: c.id, primary: root.id }
}

function makeMachineCard(spec) {
  const c = tree.insert("ComponentNode", spec.cid, { parent: tree.root, name: spec.name })
  place(folders.Cards, c.id)
  const root = tree.insert("FrameNode", spec.cid + "-root", {
    parent: c,
    name: spec.rootName,
    layout: "stack",
    stackDirection: "vertical",
    stackDistribution: "start",
    stackAlignment: "start",
    width: "348px",
    height: "450px",
    radius: "12px",
    overflow: "hidden",
  })
  const photo = tree.insert("FrameNode", spec.cid + "-photo", {
    parent: root,
    name: spec.photoName,
    position: "absolute",
    left: "0px",
    top: "0px",
    width: "348px",
    height: "450px",
    fill: assets[spec.asset],
    fillImagePositionX: "center",
    fillImagePositionY: "center",
    overflow: "clip",
  })
  tree.patch(photo, { altText: spec.alt })
  const content = tree.insert("FrameNode", spec.cid + "-content", {
    parent: root,
    name: spec.contentName,
    layout: "stack",
    stackDirection: "vertical",
    stackDistribution: "start",
    stackAlignment: "start",
    gap: "16px",
    padding: spec.padding,
    width: "348px",
    height: "450px",
    fill: "linear-gradient(rgba(0, 0, 0, 0), rgba(0, 0, 0, 0.525), rgba(0, 0, 0, 0.7))",
  })
  textLayer(content, spec.cid + "-title", spec.titleName, spec.title, {
    width: spec.titleWidth,
    fontSize: "32px",
    fontWeight: 700,
    lineHeight: "32px",
  })
  textLayer(content, spec.cid + "-body", spec.bodyName, spec.body, {
    width: "1fr",
    fontSize: "18px",
    fontWeight: 400,
    lineHeight: "27.9px",
  })
  tree.insert("ComponentInstanceNode", spec.cid + "-btn", {
    parent: content,
    name: spec.buttonName,
    component: spec.button,
    width: spec.buttonWidth,
    height: "46px",
  })
  return { component: c.id, primary: root.id }
}

const made = {}
made.voorraad = makeHeroCard({
  cid: "card-voorraad", name: "Voorraadactie", asset: "designer", alt: "Designer (2).png",
  rootName: "Card n-000042", photoName: "Photo n-000050", contentName: "Content n-000051",
  titleName: "Card title n-000052", bodyName: "Card text n-000053", buttonName: "Button Bekijk de prijslijst n-000054",
  title: "Voorraadactie", titleTag: "h1", titleWeight: 668, titleWidth: "1fr",
  body: "Direct beschikbare machines, scherpe actieprijzen.", bodyWidth: "auto",
  padding: "358.11px 504.69px 40px 40px",
  button: BTN.prijslijst, buttonWidth: "183.25px",
})
made.rental = makeHeroCard({
  cid: "card-rental", name: "Zeppelin Rental", asset: "rental", alt: "rental_cat_zeppelin_rental_caterpillar_testimonial.jpg",
  rootName: "Card n-000058", photoName: "Photo n-000066", contentName: "Content n-000067",
  titleName: "Card title n-000068", bodyName: "Card text n-000069", buttonName: "Button Bekijk het aanbod n-000070",
  title: "Zeppelin Rental", titleTag: "h2", titleWeight: 700, titleWidth: "464px",
  body: "Bij Zeppelin Rental huurt u professioneel materieel zolang u het nodig heeft. Flexibel, betrouwbaar en met duidelijke kosten vooraf. En natuurlijk kunt u tijdens de huur altijd op ons rekenen voor ondersteuning of advies.",
  bodyWidth: "1fr",
  padding: "274.44px 322.26px 40px 40px",
  button: BTN.aanbod, buttonWidth: "183.14px",
})
made.ambassador = makeHeroCard({
  cid: "card-ambassador", name: "CAT Ambassador Club", asset: "ambassador", alt: "Open_Dag_Compact_Rent.webp",
  rootName: "Card n-000074", photoName: "Photo n-000082", contentName: "Content n-000083",
  titleName: "Card title n-000084", bodyName: "Card text n-000085", buttonName: "Button Check de voorwaarden n-000086",
  title: "CAT Ambassador Club", titleTag: "h2", titleWeight: 700, titleWidth: "1fr",
  body: "Draag nieuwe klanten aan, ontvang beloningen en word onderdeel van ons exclusieve ambassadeurs netwerk.",
  bodyWidth: "629px",
  padding: "330.22px 316.22px 40px 40px",
  button: BTN.voorwaarden, buttonWidth: "221.41px",
})
made.central = makeHeroCard({
  cid: "card-central", name: "Cat Central nu beschikbaar in Nederland", asset: "central", alt: "CatCentral_Fahrerkabine.jpg",
  rootName: "Card n-000090", photoName: "Photo n-000098", contentName: "Content n-000099",
  titleName: "Card title n-000100", bodyName: "Card text n-000101", buttonName: "Button Meer informatie n-000102",
  title: "Cat Central nu beschikbaar in Nederland", titleTag: "h2", titleWeight: 700, titleWidth: "1fr",
  body: "Bekijk machinegegevens, ontvang meldingen, raadpleeg technische documentatie, plan onderhoud en bestel onderdelen, allemaal vanuit één gebruiksvriendelijke app.",
  bodyWidth: "629px",
  padding: "238.33px 40px 40px 40px",
  button: BTN.central, buttonWidth: "169.69px",
})
made.service = makeHeroCard({
  cid: "card-service", name: "Zeppelin Servicebelofte", asset: "service", alt: "Zeppelin_Site_Home.jpeg",
  rootName: "Card n-000106", photoName: "Photo n-000114", contentName: "Content n-000115",
  titleName: "Card title n-000116", bodyName: "Card text n-000117", buttonName: "Button Meer informatie n-000118",
  title: "Zeppelin Servicebelofte", titleTag: "h2", titleWeight: 700, titleWidth: "1fr",
  body: "Met onze Zeppelin Servicebelofte beschermt u meer dan alleen uw machine. Dankzij snelle beschikbaarheid van onderdelen en vlotte reparaties beperken wij de stilstand en verhogen wij de inzetbaarheid van uw machine, zodat u zich volledig kunt richten op uw werkzaamheden.",
  bodyWidth: "629px",
  padding: "274.44px 244.47px 40px 40px",
  button: BTN.service, buttonWidth: "169.69px",
})
made.graaf = makeMachineCard({
  cid: "card-graaf", name: "Graafmachines", asset: "graaf", alt: "CAT graafmachine middelgroot",
  rootName: "Photo n-000141", photoName: "Image n-000145", contentName: "Content n-000146",
  titleName: "Text n-000147", bodyName: "Text n-000148", buttonName: "Button Bekijk graafmachines n-000149",
  title: "Graafmachines", titleWidth: "231px",
  body: "Kracht, precisie en slimme technologie voor elke klus.",
  padding: "260.22px 32px 24px 32px",
  button: BTN.graaf, buttonWidth: "213.36px",
})
made.wiel = makeMachineCard({
  cid: "card-wiel", name: "Wielladers", asset: "wiel", alt: "BRM00761.webp",
  rootName: "Photo n-000153", photoName: "Image n-000157", contentName: "Content n-000158",
  titleName: "Text n-000159", bodyName: "Text n-000160", buttonName: "Button Bekijk wielladers n-000161",
  title: "Wielladers", titleWidth: "161px",
  body: "Hoge productiviteit met maximaal comfort voor de machinist.",
  padding: "232.33px 32px 24px 32px",
  button: BTN.wiel, buttonWidth: "176.17px",
})
made.bull = makeMachineCard({
  cid: "card-bull", name: "Bulldozers", asset: "bull", alt: "CAT D5 Middelgrote bulldozer Malaga 2",
  rootName: "Photo n-000165", photoName: "Image n-000169", contentName: "Content n-000170",
  titleName: "Text n-000171", bodyName: "Text n-000172", buttonName: "Button Bekijk bulldozers n-000173",
  title: "Bulldozers", titleWidth: "159px",
  body: "Gebouwd voor zware inzet en maximale duwkracht.",
  padding: "260.22px 32px 24px 32px",
  button: BTN.bulldozer, buttonWidth: "176.97px",
})

return JSON.stringify({ branch: active, made }, null, 2)
