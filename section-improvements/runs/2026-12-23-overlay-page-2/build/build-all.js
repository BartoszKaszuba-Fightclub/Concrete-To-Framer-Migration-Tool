const { tree } = api
const active = tree.getActiveBranch()
if (!active || active.id !== "xr6qnc5k0") throw new Error("Not on run branch: " + JSON.stringify(active))

const C = {
  paper: "DQppP4v5d",
  ink: "P5MyEf2gt",
  bar: "TlGCYAL6m",
  nav: "Hn0aQ6ReW",
  yellow: "x4BNlhFyO",
  track: "AtjxWqGYY",
}
const folders = {
  Buttons: "zf7bRL66B",
  Navigation: "EfMS9ezNy",
  Cards: "rRbRcb6qu",
  Templates: "xYVNOSGwo",
}
const phoneSvg = '<svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M2.15594 1.26992C2.73444 0.978618 3.41777 0.978618 3.99627 1.26992C4.31185 1.42886 4.5826 1.71121 4.90578 2.03296L5.03828 2.16479C5.25103 2.3766 5.43566 2.55484 5.56228 2.74873C6.00292 3.4236 6.00301 4.29443 5.56228 4.96927C5.43565 5.16313 5.25102 5.34141 5.03828 5.5532C5.01857 5.57282 5.00342 5.58794 4.99034 5.60114C4.98012 5.61145 4.97193 5.61863 4.96637 5.62444C4.96624 5.62505 4.96649 5.62577 4.96637 5.62644L4.9657 5.62777C4.96784 5.63246 4.97064 5.63854 4.97436 5.64642C4.98086 5.66017 4.98854 5.67601 4.999 5.69769C5.43881 6.60963 6.03897 7.46545 6.80004 8.22318C7.46603 8.88611 8.20757 9.42625 8.99659 9.84447L9.33749 10.0163L9.38942 10.0409C9.39764 10.0447 9.40394 10.0474 9.40873 10.0495C9.4101 10.0494 9.41169 10.0498 9.41339 10.0495C9.41508 10.0493 9.41673 10.0485 9.41805 10.0482C9.42391 10.0427 9.43153 10.0352 9.44202 10.0249C9.45536 10.0118 9.47074 9.99677 9.49063 9.97697C9.70346 9.76509 9.88215 9.58151 10.0766 9.45563C10.7524 9.01819 11.6232 9.01822 12.2991 9.45563C12.4936 9.58152 12.6727 9.76501 12.8857 9.97697L13.0182 10.1088C13.3411 10.4303 13.6246 10.7002 13.7845 11.015C14.0782 11.593 14.0782 12.2761 13.7845 12.854C13.6245 13.169 13.3411 13.4394 13.0182 13.7609L12.911 13.8674C12.572 14.2049 12.3217 14.4609 11.9781 14.6531C11.6044 14.8621 11.0676 15.0012 10.6392 15C10.2509 14.9989 9.97125 14.9159 9.59982 14.8109C7.43031 14.1978 5.38294 13.0406 3.67601 11.3413C1.96913 9.64198 0.806561 7.6031 0.190434 5.44201C0.0850943 5.07254 0.00115993 4.79327 8.59653e-06 4.40531C-0.00126229 3.97717 0.138486 3.44126 0.348899 3.06832C0.54217 2.7258 0.800375 2.47683 1.13923 2.13949L1.24643 2.03296C1.56962 1.7112 1.84034 1.42885 2.15594 1.26992ZM3.38305 2.48839C3.19032 2.39134 2.96189 2.39134 2.76916 2.48839C2.69706 2.52478 2.60676 2.60263 2.20854 2.99908L2.10134 3.10561C1.72051 3.48474 1.61828 3.59428 1.53672 3.73881C1.44228 3.90635 1.36304 4.20969 1.36361 4.40132C1.36412 4.5719 1.3891 4.67447 1.50144 5.06848C2.0206 6.88943 2.97116 8.6148 4.35515 10.0848L4.63812 10.3751L4.92975 10.6568C6.40653 12.0347 8.1403 12.9813 9.97069 13.4985C10.3662 13.6103 10.4704 13.6359 10.6432 13.6364C10.8372 13.6369 11.1432 13.5577 11.3123 13.4633C11.4581 13.3817 11.5682 13.2796 11.9488 12.9006L12.056 12.7941C12.4551 12.3968 12.5326 12.3072 12.5687 12.2361C12.6651 12.0465 12.6651 11.8227 12.5687 11.6329C12.5326 11.5618 12.4551 11.4721 12.056 11.0749H12.0554L11.9235 10.9431C11.6614 10.6821 11.6024 10.6289 11.558 10.6002C11.3331 10.4547 11.0425 10.4546 10.8176 10.6002C10.7732 10.6289 10.7147 10.6823 10.4527 10.9431C10.39 11.0056 10.3068 11.0918 10.2051 11.1641L10.2044 11.1635C9.91461 11.3698 9.53486 11.4539 9.18302 11.3959L9.03387 11.3626C8.91628 11.3284 8.82095 11.2812 8.7489 11.2467V11.246C7.69595 10.7427 6.70945 10.0569 5.83793 9.1893C4.96637 8.32157 4.27714 7.33921 3.77122 6.29027C3.73678 6.21887 3.68851 6.12358 3.65404 6.00596V6.0053C3.53953 5.61386 3.61718 5.16359 3.85511 4.83277L3.91104 4.76086C3.96879 4.69206 4.02878 4.6336 4.07617 4.58642C4.33817 4.32557 4.39173 4.2674 4.4204 4.22354C4.56524 4.00175 4.56516 3.71628 4.4204 3.49446C4.39174 3.45057 4.33844 3.39202 4.07617 3.13091L3.94367 2.99908C3.54549 2.60268 3.45514 2.52479 3.38305 2.48839ZM8.24687 3.25742C8.31872 2.88783 8.67692 2.6463 9.04653 2.7181C9.84251 2.87273 10.5744 3.26059 11.1485 3.83203H11.1492C11.7235 4.40371 12.1134 5.13369 12.2691 5.92806C12.3415 6.29758 12.1006 6.65596 11.7311 6.72839C11.3617 6.80072 11.0032 6.55987 10.9308 6.1904C10.8275 5.6636 10.5689 5.17897 10.1871 4.79882C9.8051 4.41855 9.31718 4.16022 8.78619 4.05708C8.41665 3.9852 8.17508 3.627 8.24687 3.25742ZM8.99126 0.00417652C10.5229 0.173577 11.9516 0.856803 13.0428 1.94174C14.1341 3.02674 14.8233 4.44916 14.9956 5.976C15.0379 6.35016 14.7685 6.68812 14.3944 6.73039C14.0202 6.77262 13.6823 6.5033 13.64 6.12914C13.5026 4.91121 12.9532 3.77536 12.0813 2.90853C11.2095 2.04172 10.0671 1.49537 8.84145 1.35981C8.46719 1.31841 8.19749 0.981022 8.23888 0.606752C8.28042 0.232677 8.61714 -0.037134 8.99126 0.00417652Z" fill="#FFCC00"></path></svg>'
const prevSvg = '<svg class="bi" width="16" height="16" fill="currentColor" viewBox="0 0 18 16"><path fill-rule="evenodd" d="M11.354 1.646a.5.5 0 0 1 0 .708L5.707 8l5.647 5.646a.5.5 0 0 1-.708.708l-6-6a.5.5 0 0 1 0-.708l6-6a.5.5 0 0 1 .708 0" fill="#FEFEFE"></path></svg>'
const nextSvg = '<svg class="bi" width="16" height="16" fill="currentColor" viewBox="0 0 16 16"><path fill-rule="evenodd" d="M4.646 1.646a.5.5 0 0 1 .708 0l6 6a.5.5 0 0 1 0 .708l-6 6a.5.5 0 0 1-.708-.708L10.293 8 4.646 2.354a.5.5 0 0 1 0-.708" fill="#FEFEFE"></path></svg>'

const URLS = {
  logo: "https://framerusercontent.com/images/4qh2LoqHnCJMnK5NwzSOigsk.webp",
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
    fontName: opts.fontName,
    fontSize: opts.fontSize,
    fontWeight: opts.fontWeight,
    lineHeight: opts.lineHeight,
    letterSpacing: "0em",
    textColor: tree.token(opts.color || C.paper),
    textAlignment: opts.align || "start",
    textTransform: opts.textTransform || "none",
  })
  if (opts.tag) tree.patch(node, { tag: opts.tag })
  if (opts.href) tree.patch(node, { link: { href: opts.href } })
  return node
}

function makeYellowButton(spec) {
  const c = tree.insert("ComponentNode", spec.cid, { parent: tree.root, name: spec.name })
  place(folders.Buttons, c.id)
  const labelVar = tree.var(c, { type: "string", name: "Label", initialValue: spec.label })
  const root = tree.insert("FrameNode", spec.cid + "-root", {
    parent: c,
    name: spec.rootName,
    layout: "stack",
    stackDirection: "vertical",
    stackDistribution: "start",
    stackAlignment: "start",
    width: spec.width + "px",
    height: "auto",
    fill: tree.token(C.yellow),
    radius: spec.radius,
    overflow: "clip",
    link: { href: spec.href },
  })
  const inner = tree.insert("FrameNode", spec.cid + "-inner", {
    parent: root,
    name: spec.innerName,
    layout: "stack",
    stackDirection: "vertical",
    stackDistribution: "center",
    stackAlignment: "center",
    padding: spec.pad,
    width: "1fr",
    height: "auto",
    overflow: "clip",
  })
  const text = tree.insert("RichTextNode", spec.cid + "-text", {
    parent: inner,
    name: spec.textName,
    text: tree.ref(labelVar, c),
    width: "1fr",
    height: "auto",
    fontName: "ZType-Cn",
    fontSize: spec.fontSize,
    fontWeight: 758,
    lineHeight: spec.lineHeight,
    letterSpacing: "0em",
    textColor: tree.token(C.ink),
    textAlignment: "center",
  })
  return { component: c.id, primary: root.id, label: labelVar.id, text: text.id }
}

function makeArrowButton(spec) {
  const c = tree.insert("ComponentNode", spec.cid, { parent: tree.root, name: spec.name })
  place(folders.Buttons, c.id)
  const root = tree.insert("FrameNode", spec.cid + "-root", {
    parent: c,
    name: spec.rootName,
    layout: "stack",
    stackDirection: "vertical",
    stackDistribution: "start",
    stackAlignment: "start",
    padding: "1px 0px 0px 1px",
    width: "40px",
    height: "40px",
    fill: null,
    radius: "6px",
    border: "1px solid " + tree.token(C.paper),
    opacity: spec.opacity,
    overflow: "clip",
  })
  const inner = tree.insert("FrameNode", spec.cid + "-inner", {
    parent: root,
    name: spec.innerName,
    layout: "stack",
    stackDirection: "vertical",
    stackDistribution: "center",
    stackAlignment: "center",
    padding: "10px",
    width: "40px",
    height: "auto",
    overflow: "clip",
  })
  tree.insert("SVGNode", spec.cid + "-icon", {
    parent: inner,
    name: spec.iconName,
    svg: spec.svg,
    width: "20px",
    height: "20px",
  })
  return { component: c.id, primary: root.id }
}

const BTN = {}
BTN.contact = makeYellowButton({
  cid: "btn-contact", name: "Contact", rootName: "Section n-000053", innerName: "Intro n-000054", textName: "Text n-000055",
  label: "Contact", href: "https://www.zeppelin-cat.nl/nl/contact", width: 83.02, radius: "4px", pad: "10px 16px 10px 16px",
  fontSize: "16px", lineHeight: "24px",
})
BTN.prijslijst = makeYellowButton({
  cid: "btn-prijslijst", name: "Bekijk de prijslijst", rootName: "Section n-000316", innerName: "Intro n-000317", textName: "Text n-000318",
  label: "Bekijk de prijslijst", href: "https://www.zeppelin-cat.nl/nl/nieuws/gouden-deals", width: 183.25, radius: "6px", pad: "8px 20px 8px 20px",
  fontSize: "20px", lineHeight: "30px",
})
BTN.aanbod = makeYellowButton({
  cid: "btn-aanbod", name: "Bekijk het aanbod", rootName: "Section n-000332", innerName: "Intro n-000333", textName: "Text n-000334",
  label: "Bekijk het aanbod", href: "https://www.zeppelin-cat.nl/verhuur", width: 183.14, radius: "6px", pad: "8px 20px 8px 20px",
  fontSize: "20px", lineHeight: "30px",
})
BTN.voorwaarden = makeYellowButton({
  cid: "btn-voorwaarden", name: "Check de voorwaarden", rootName: "Section n-000348", innerName: "Intro n-000349", textName: "Text n-000350",
  label: "Check de voorwaarden", href: "https://www.zeppelin-cat.nl/ambassador-club", width: 221.41, radius: "6px", pad: "8px 20px 8px 20px",
  fontSize: "20px", lineHeight: "30px",
})
BTN.central = makeYellowButton({
  cid: "btn-central", name: "Meer informatie Cat Central", rootName: "Section n-000364", innerName: "Intro n-000365", textName: "Text n-000366",
  label: "Meer informatie", href: "https://www.zeppelin-cat.nl/nl/services/CAT-Central", width: 169.69, radius: "6px", pad: "8px 20px 8px 20px",
  fontSize: "20px", lineHeight: "30px",
})
BTN.service = makeYellowButton({
  cid: "btn-service", name: "Meer informatie Servicebelofte", rootName: "Section n-000380", innerName: "Intro n-000381", textName: "Text n-000382",
  label: "Meer informatie", href: "https://www.zeppelin-cat.nl/nl/services/servicebelofte", width: 169.69, radius: "6px", pad: "8px 20px 8px 20px",
  fontSize: "20px", lineHeight: "30px",
})
BTN.prev = makeArrowButton({
  cid: "btn-prev", name: "Previous", rootName: "Section n-000388", innerName: "Content n-000389", iconName: "Icon n-000390",
  svg: prevSvg, opacity: 0.35,
})
BTN.next = makeArrowButton({
  cid: "btn-next", name: "Next", rootName: "Section n-000391", innerName: "Content n-000392", iconName: "Icon n-000393",
  svg: nextSvg, opacity: 1,
})
BTN.graaf = makeYellowButton({
  cid: "btn-graaf", name: "Bekijk graafmachines", rootName: "Section n-000411", innerName: "Intro n-000412", textName: "Text n-000413",
  label: "Bekijk graafmachines", href: "https://www.zeppelin-cat.nl/nl/modellen/graafmachines", width: 213.36, radius: "6px", pad: "8px 20px 8px 20px",
  fontSize: "20px", lineHeight: "30px",
})
BTN.wiel = makeYellowButton({
  cid: "btn-wiel", name: "Bekijk wielladers", rootName: "Section n-000423", innerName: "Intro n-000424", textName: "Text n-000425",
  label: "Bekijk wielladers", href: "https://www.zeppelin-cat.nl/nl/modellen/wielladers", width: 176.17, radius: "6px", pad: "8px 20px 8px 20px",
  fontSize: "20px", lineHeight: "30px",
})
BTN.bulldozer = makeYellowButton({
  cid: "btn-bulldozer", name: "Bekijk bulldozers", rootName: "Section n-000435", innerName: "Intro n-000436", textName: "Text n-000437",
  label: "Bekijk bulldozers", href: "https://www.zeppelin-cat.nl/nl/modellen/bulldozers", width: 176.97, radius: "6px", pad: "8px 20px 8px 20px",
  fontSize: "20px", lineHeight: "30px",
})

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
    fontName: "ZType-Cn",
    fontSize: "64px",
    fontWeight: spec.titleWeight,
    lineHeight: "64px",
    textTransform: "uppercase",
    tag: spec.titleTag,
  })
  textLayer(content, spec.cid + "-body", spec.bodyName, spec.body, {
    width: spec.bodyWidth,
    fontName: "ZTypeVar",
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
    fontName: "ZTypeVar",
    fontSize: "32px",
    fontWeight: 700,
    lineHeight: "32px",
  })
  textLayer(content, spec.cid + "-body", spec.bodyName, spec.body, {
    width: "1fr",
    fontName: "ZTypeVar",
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

const CARD = {}
CARD.voorraad = makeHeroCard({
  cid: "card-voorraad", name: "Voorraadactie card", asset: "designer", alt: "Designer (2).png",
  rootName: "Card n-000304", photoName: "Photo n-000312", contentName: "Content n-000313",
  titleName: "Card title n-000314", bodyName: "Card text n-000315", buttonName: "Button Bekijk de prijslijst n-000316",
  title: "Voorraadactie", titleTag: "h1", titleWeight: 668, titleWidth: "1fr",
  body: "Direct beschikbare machines, scherpe actieprijzen.", bodyWidth: "auto",
  padding: "358.11px 504.69px 40px 40px",
  button: BTN.prijslijst.component, buttonWidth: "183.25px",
})
CARD.rental = makeHeroCard({
  cid: "card-rental", name: "Zeppelin Rental", asset: "rental", alt: "rental_cat_zeppelin_rental_caterpillar_testimonial.jpg",
  rootName: "Card n-000320", photoName: "Photo n-000328", contentName: "Content n-000329",
  titleName: "Card title n-000330", bodyName: "Card text n-000331", buttonName: "Button Bekijk het aanbod n-000332",
  title: "Zeppelin Rental", titleTag: "h2", titleWeight: 700, titleWidth: "464px",
  body: "Bij Zeppelin Rental huurt u professioneel materieel zolang u het nodig heeft. Flexibel, betrouwbaar en met duidelijke kosten vooraf. En natuurlijk kunt u tijdens de huur altijd op ons rekenen voor ondersteuning of advies.",
  bodyWidth: "1fr",
  padding: "274.44px 322.26px 40px 40px",
  button: BTN.aanbod.component, buttonWidth: "183.14px",
})
CARD.ambassador = makeHeroCard({
  cid: "card-ambassador", name: "CAT Ambassador Club", asset: "ambassador", alt: "Open_Dag_Compact_Rent.webp",
  rootName: "Card n-000336", photoName: "Photo n-000344", contentName: "Content n-000345",
  titleName: "Card title n-000346", bodyName: "Card text n-000347", buttonName: "Button Check de voorwaarden n-000348",
  title: "CAT Ambassador Club", titleTag: "h2", titleWeight: 700, titleWidth: "1fr",
  body: "Draag nieuwe klanten aan, ontvang beloningen en word onderdeel van ons exclusieve ambassadeurs netwerk.",
  bodyWidth: "629px",
  padding: "330.22px 316.22px 40px 40px",
  button: BTN.voorwaarden.component, buttonWidth: "221.41px",
})
CARD.central = makeHeroCard({
  cid: "card-central", name: "Cat Central nu beschikbaar in Nederland", asset: "central", alt: "CatCentral_Fahrerkabine.jpg",
  rootName: "Card n-000352", photoName: "Photo n-000360", contentName: "Content n-000361",
  titleName: "Card title n-000362", bodyName: "Card text n-000363", buttonName: "Button Meer informatie n-000364",
  title: "Cat Central nu beschikbaar in Nederland", titleTag: "h2", titleWeight: 700, titleWidth: "1fr",
  body: "Bekijk machinegegevens, ontvang meldingen, raadpleeg technische documentatie, plan onderhoud en bestel onderdelen, allemaal vanuit één gebruiksvriendelijke app.",
  bodyWidth: "629px",
  padding: "238.33px 40px 40px 40px",
  button: BTN.central.component, buttonWidth: "169.69px",
})
CARD.service = makeHeroCard({
  cid: "card-service", name: "Zeppelin Servicebelofte", asset: "service", alt: "Zeppelin_Site_Home.jpeg",
  rootName: "Card n-000368", photoName: "Photo n-000376", contentName: "Content n-000377",
  titleName: "Card title n-000378", bodyName: "Card text n-000379", buttonName: "Button Meer informatie n-000380",
  title: "Zeppelin Servicebelofte", titleTag: "h2", titleWeight: 700, titleWidth: "1fr",
  body: "Met onze Zeppelin Servicebelofte beschermt u meer dan alleen uw machine. Dankzij snelle beschikbaarheid van onderdelen en vlotte reparaties beperken wij de stilstand en verhogen wij de inzetbaarheid van uw machine, zodat u zich volledig kunt richten op uw werkzaamheden.",
  bodyWidth: "629px",
  padding: "274.44px 244.47px 40px 40px",
  button: BTN.service.component, buttonWidth: "169.69px",
})
CARD.graaf = makeMachineCard({
  cid: "card-graaf", name: "Graafmachines", asset: "graaf", alt: "CAT graafmachine middelgroot",
  rootName: "Photo n-000403", photoName: "Image n-000407", contentName: "Content n-000408",
  titleName: "Text n-000409", bodyName: "Text n-000410", buttonName: "Button Bekijk graafmachines n-000411",
  title: "Graafmachines", titleWidth: "231px",
  body: "Kracht, precisie en slimme technologie voor elke klus.",
  padding: "260.22px 32px 24px 32px",
  button: BTN.graaf.component, buttonWidth: "213.36px",
})
CARD.wiel = makeMachineCard({
  cid: "card-wiel", name: "Wielladers", asset: "wiel", alt: "BRM00761.webp",
  rootName: "Photo n-000415", photoName: "Image n-000419", contentName: "Content n-000420",
  titleName: "Text n-000421", bodyName: "Text n-000422", buttonName: "Button Bekijk wielladers n-000423",
  title: "Wielladers", titleWidth: "161px",
  body: "Hoge productiviteit met maximaal comfort voor de machinist.",
  padding: "232.33px 32px 24px 32px",
  button: BTN.wiel.component, buttonWidth: "176.17px",
})
CARD.bull = makeMachineCard({
  cid: "card-bull", name: "Bulldozers", asset: "bull", alt: "CAT D5 Middelgrote bulldozer Malaga 2",
  rootName: "Photo n-000427", photoName: "Image n-000431", contentName: "Content n-000432",
  titleName: "Text n-000433", bodyName: "Text n-000434", buttonName: "Button Bekijk bulldozers n-000435",
  title: "Bulldozers", titleWidth: "159px",
  body: "Gebouwd voor zware inzet en maximale duwkracht.",
  padding: "260.22px 32px 24px 32px",
  button: BTN.bulldozer.component, buttonWidth: "176.97px",
})

// --- Header overlay ---
const overlay = tree.insert("ComponentNode", "tpl-overlay", { parent: tree.root, name: "Header overlay" })
place(folders.Templates, overlay.id)
place(folders.Navigation, overlay.id)
const overlayRoot = tree.insert("FrameNode", "tpl-overlay-root", {
  parent: overlay,
  name: "Section n-000005",
  layout: "stack",
  stackDirection: "vertical",
  stackDistribution: "start",
  stackAlignment: "start",
  gap: "0px",
  width: "1440px",
  height: "108px",
  overflow: "visible",
})
const topBar = tree.insert("FrameNode", "tpl-overlay-top", {
  parent: overlayRoot,
  name: "Row n-000006",
  layout: "stack",
  stackDirection: "horizontal",
  stackDistribution: "start",
  stackAlignment: "start",
  gap: "739.44px",
  padding: "11.59px 166px 11.61px 166px",
  width: "1440px",
  height: "48px",
  fill: tree.token(C.bar),
})
const phone = tree.insert("FrameNode", "tpl-overlay-phone", {
  parent: topBar,
  name: "Text n-000008",
  layout: "stack",
  stackDirection: "horizontal",
  stackDistribution: "start",
  stackAlignment: "center",
  gap: "4px",
  width: "122px",
  height: "24.8px",
  link: { href: "tel:088 - 7377500" },
})
tree.insert("SVGNode", "tpl-overlay-phone-icon", {
  parent: phone,
  name: "Icon n-000010",
  svg: phoneSvg,
  width: "15px",
  height: "15px",
})
textLayer(phone, "tpl-overlay-phone-text", "Text n-000009", "088 - 7377500", {
  width: "auto",
  fontName: "ZTypeVar",
  fontSize: "16px",
  fontWeight: 400,
  lineHeight: "24.8px",
})
const links = tree.insert("FrameNode", "tpl-overlay-links", {
  parent: topBar,
  name: "Row n-000011",
  layout: "stack",
  stackDirection: "horizontal",
  stackDistribution: "start",
  stackAlignment: "start",
  gap: "2.67px",
  width: "246.97px",
  height: "auto",
})
function linkItem(parent, wrapId, textId, wrapName, textName, label, href, width, pipe) {
  const wrap = tree.insert("FrameNode", wrapId, {
    parent,
    name: wrapName,
    layout: "stack",
    stackDirection: "horizontal",
    stackDistribution: "start",
    stackAlignment: "center",
    padding: "0px 16px 0px 16px",
    width: width,
    height: "24px",
    link: { href },
  })
  textLayer(wrap, textId, textName, label, {
    width: "1fr",
    fontName: "ZType-Cn",
    fontSize: "16px",
    fontWeight: 400,
    lineHeight: "24px",
  })
  if (pipe) {
    textLayer(parent, wrapId + "-pipe", pipe.name, "|", {
      width: "auto",
      fontName: "ZType-Cn",
      fontSize: "16px",
      fontWeight: 400,
      lineHeight: "24px",
    })
  }
}
linkItem(links, "tpl-overons", "tpl-overons-t", "Text n-000013", "Label n-000013", "Over ons", "https://www.zeppelin-cat.nl/nl/over-ons", "85px", { name: "Divider n-000012" })
linkItem(links, "tpl-locaties", "tpl-locaties-t", "Text n-000015", "Label n-000015", "Locaties", "https://www.zeppelin-cat.nl/nl/locaties", "82px", { name: "Divider n-000014" })
linkItem(links, "tpl-nieuws", "tpl-nieuws-t", "Text n-000017", "Label n-000017", "Nieuws", "https://www.zeppelin-cat.nl/nl/nieuws", "44px", null)

const nav = tree.insert("FrameNode", "tpl-overlay-nav", {
  parent: overlayRoot,
  name: "Navigation n-000018",
  htmlTag: "nav",
  layout: "stack",
  stackDirection: "horizontal",
  stackDistribution: "start",
  stackAlignment: "center",
  gap: "873.03px",
  padding: "8px 166px 8px 166px",
  width: "1440px",
  height: "60px",
  fill: tree.token(C.nav),
  overflow: "visible",
})
const logoFrame = tree.insert("FrameNode", "tpl-overlay-logo", {
  parent: nav,
  name: "Image n-000021",
  width: "135.95px",
  height: "36px",
  fill: assets.logo,
  overflow: "clip",
  link: { href: "https://www.zeppelin-cat.nl/nl" },
})
tree.patch(logoFrame, { altText: "Logo Zeppelin CAT" })
const contactControls = tree.insert("FrameNode", "tpl-overlay-controls", {
  parent: nav,
  name: "Row n-000022",
  layout: "stack",
  stackDirection: "horizontal",
  stackDistribution: "start",
  stackAlignment: "center",
  width: "99.02px",
  height: "auto",
})
tree.insert("ComponentInstanceNode", "tpl-overlay-btn", {
  parent: contactControls,
  name: "Button Contact n-000053",
  component: BTN.contact.component,
  width: "83.02px",
  height: "44px",
})

const menu = tree.insert("FrameNode", "tpl-overlay-menu", {
  parent: overlayRoot,
  name: "Menu n-000063",
  position: "absolute",
  left: "0px",
  top: "48px",
  layout: "stack",
  stackDirection: "horizontal",
  stackDistribution: "start",
  stackAlignment: "center",
  gap: "16px",
  padding: "0px 0px 0px 316.45px",
  width: "1440px",
  height: "60px",
  overflow: "visible",
})
const menuItems = [
  { id: "n-000064", link: "n-000065", drop: "n-000067", label: "Modellen", href: "https://www.zeppelin-cat.nl/nl/modellen", width: "78.27px" },
  { id: "n-000109", link: "n-000110", drop: "n-000112", label: "Verhuur", href: "https://www.zeppelin-cat.nl/verhuur", width: "71.14px" },
  { id: "n-000142", link: "n-000143", drop: "n-000145", label: "Gebruikt", href: "https://www.zeppelin-cat.nl/nl/gebruikt", width: "75.23px" },
  { id: "n-000181", link: "n-000182", drop: "n-000184", label: "Services", href: "https://www.zeppelin-cat.nl/nl/services", width: "73.88px" },
  { id: "n-000209", link: "n-000210", drop: "n-000212", label: "Onderhoud", href: "https://www.zeppelin-cat.nl/nl/onderhoud", width: "90.09px" },
  { id: "n-000233", link: "n-000234", drop: "n-000236", label: "Duurzame oplossingen", href: "https://www.zeppelin-cat.nl/nl/duurzame-oplossingen", width: "163.06px" },
  { id: "n-000251", link: "n-000252", drop: "n-000254", label: "Recycling", href: "https://www.zeppelin-cat.nl/recycling", width: "80.95px" },
  { id: "n-000267", link: "n-000268", drop: "n-000270", label: "Werken bij", href: "https://www.zeppelin-cat.nl/nl/werken-bij", width: "86.45px" },
]
for (const item of menuItems) {
  const li = tree.insert("FrameNode", "menu-" + item.id, {
    parent: menu,
    name: "Item " + item.label + " " + item.id,
    layout: "stack",
    stackDirection: "horizontal",
    stackDistribution: "start",
    stackAlignment: "center",
    gap: "4px",
    width: item.width,
    height: "60px",
    link: { href: item.href },
  })
  textLayer(li, "menu-t-" + item.link, "Text " + item.link, item.label, {
    width: "auto",
    fontName: "ZType-Cn",
    fontSize: "16px",
    fontWeight: 700,
    lineHeight: "24.8px",
  })
  tree.insert("FrameNode", "menu-d-" + item.drop, {
    parent: li,
    name: "Dropdown " + item.drop,
    visible: false,
    width: "0px",
    height: "0px",
  })
}

// --- Voorraadactie ---
const hero = tree.insert("ComponentNode", "tpl-hero", { parent: tree.root, name: "Voorraadactie" })
place(folders.Templates, hero.id)
const heroRoot = tree.insert("FrameNode", "tpl-hero-root", {
  parent: hero,
  name: "Carousel n-000299",
  htmlTag: "section",
  layout: "stack",
  stackDirection: "vertical",
  stackDistribution: "start",
  stackAlignment: "center",
  gap: "32px",
  padding: "188px 174px 160px 174px",
  width: "1440px",
  height: "1020px",
  fill: tree.token(C.ink),
  overflow: "hidden",
})
const cards = tree.insert("FrameNode", "tpl-hero-cards", {
  parent: heroRoot,
  name: "Cards n-000302",
  layout: "stack",
  stackDirection: "horizontal",
  stackDistribution: "start",
  stackAlignment: "start",
  gap: "24px",
  width: "1092px",
  height: "600px",
  overflow: "clip",
})
;[
  ["Card Voorraadactie n-000303", CARD.voorraad.component],
  ["Card Zeppelin Rental n-000319", CARD.rental.component],
  ["Card CAT Ambassador Club n-000335", CARD.ambassador.component],
  ["Card Cat Central nu beschikbaar n-000351", CARD.central.component],
  ["Card Zeppelin Servicebelofte n-000367", CARD.service.component],
].forEach((pair, i) => {
  tree.insert("ComponentInstanceNode", "tpl-hero-card-" + i, {
    parent: cards,
    name: pair[0],
    component: pair[1],
    width: "990.53px",
    height: "600px",
  })
})
const controls = tree.insert("FrameNode", "tpl-hero-controls", {
  parent: heroRoot,
  name: "Row n-000385",
  layout: "stack",
  stackDirection: "horizontal",
  stackDistribution: "start",
  stackAlignment: "center",
  gap: "0px",
  padding: "0px 12px 0px 12px",
  width: "1116px",
  height: "40px",
})
const track = tree.insert("FrameNode", "tpl-hero-track", {
  parent: controls,
  name: "Decoration n-000386",
  width: "956px",
  height: "7px",
  fill: tree.token(C.track),
  radius: "2px",
})
tree.insert("FrameNode", "tpl-hero-fill", {
  parent: track,
  name: "Shape n-000387",
  position: "absolute",
  left: "0px",
  top: "0px",
  width: "206.77px",
  height: "7px",
  fill: tree.token(C.yellow),
  radius: "2px",
})
tree.insert("ComponentInstanceNode", "tpl-hero-prev", {
  parent: controls,
  name: "Button n-000388",
  component: BTN.prev.component,
  width: "40px",
  height: "40px",
  paddingLeft: "48px",
})
tree.insert("ComponentInstanceNode", "tpl-hero-next", {
  parent: controls,
  name: "Button n-000391",
  component: BTN.next.component,
  width: "40px",
  height: "40px",
  paddingLeft: "8px",
})

// --- Machines ---
const machines = tree.insert("ComponentNode", "tpl-machines", { parent: tree.root, name: "Machines die het verschil maken" })
place(folders.Templates, machines.id)
const machinesRoot = tree.insert("FrameNode", "tpl-machines-root", {
  parent: machines,
  name: "Section n-000395",
  layout: "stack",
  stackDirection: "vertical",
  stackDistribution: "start",
  stackAlignment: "center",
  padding: "0px 174px 160px 174px",
  width: "1440px",
  height: "818px",
  fill: tree.token(C.ink),
})
const machinesInner = tree.insert("FrameNode", "tpl-machines-inner", {
  parent: machinesRoot,
  name: "Content n-000395",
  layout: "stack",
  stackDirection: "vertical",
  stackDistribution: "start",
  stackAlignment: "center",
  gap: "80px",
  width: "1092px",
  height: "auto",
})
const machinesHead = tree.insert("FrameNode", "tpl-machines-head", {
  parent: machinesInner,
  name: "Row n-000396",
  layout: "stack",
  stackDirection: "horizontal",
  stackDistribution: "start",
  stackAlignment: "start",
  gap: "0px",
  width: "1116px",
  height: "auto",
})
const titleCol = tree.insert("FrameNode", "tpl-machines-titlecol", {
  parent: machinesHead,
  name: "Title col n-000397",
  layout: "stack",
  stackDirection: "vertical",
  stackDistribution: "start",
  stackAlignment: "start",
  padding: "0px 12px 0px 12px",
  width: "558px",
  height: "auto",
})
textLayer(titleCol, "tpl-machines-title", "Card title n-000398", "Machines die het verschil maken", {
  width: "1fr",
  fontName: "ZType-Cn",
  fontSize: "64px",
  fontWeight: 700,
  lineHeight: "64px",
  textTransform: "uppercase",
  tag: "h2",
})
const bodyCol = tree.insert("FrameNode", "tpl-machines-bodycol", {
  parent: machinesHead,
  name: "Body col n-000399",
  layout: "stack",
  stackDirection: "vertical",
  stackDistribution: "start",
  stackAlignment: "start",
  padding: "28.33px 12px 16px 12px",
  width: "558px",
  height: "auto",
})
textLayer(bodyCol, "tpl-machines-body", "Card text n-000400", "Deze CAT machines worden veel ingezet binnen bouw, infra en grondverzet vanwege hun kracht, efficiëntie en betrouwbaarheid in uiteenlopende werkomstandigheden.", {
  width: "1fr",
  fontName: "ZTypeVar",
  fontSize: "18px",
  fontWeight: 400,
  lineHeight: "27.9px",
})
const machineCards = tree.insert("FrameNode", "tpl-machines-cards", {
  parent: machinesInner,
  name: "Cards n-000401",
  layout: "stack",
  stackDirection: "horizontal",
  stackDistribution: "start",
  stackAlignment: "start",
  gap: "0px",
  width: "1116px",
  height: "auto",
})
;[
  ["wrap-graaf", "Card Graafmachines n-000402", CARD.graaf.component],
  ["wrap-wiel", "Card Wielladers n-000414", CARD.wiel.component],
  ["wrap-bull", "Card Bulldozers n-000426", CARD.bull.component],
].forEach((row) => {
  const wrap = tree.insert("FrameNode", row[0], {
    parent: machineCards,
    name: row[1],
    layout: "stack",
    stackDirection: "vertical",
    stackDistribution: "start",
    stackAlignment: "center",
    padding: "0px 12px 0px 12px",
    width: "372px",
    height: "450px",
  })
  tree.insert("ComponentInstanceNode", row[0] + "-inst", {
    parent: wrap,
    name: row[1] + " instance",
    component: row[2],
    width: "348px",
    height: "450px",
  })
})

return {
  branch: active,
  overlay: { component: overlay.id, primary: overlayRoot.id },
  voorraadactie: { component: hero.id, primary: heroRoot.id },
  machines: { component: machines.id, primary: machinesRoot.id },
  buttons: Object.fromEntries(Object.entries(BTN).map(([k, v]) => [k, v.component])),
  cards: Object.fromEntries(Object.entries(CARD).map(([k, v]) => [k, v.component])),
}
