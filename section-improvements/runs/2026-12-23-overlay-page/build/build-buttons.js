const { tree } = api
const active = tree.getActiveBranch()
if (!active || active.id !== "copsduql5") throw new Error("Not on run branch: " + JSON.stringify(active))

const C = {
  yellow: "Q4jzydd_q",
  ink: "TkrYFu441",
  paper: "Q0c6ee8cQ",
}
const folders = { Buttons: "edvugP09T" }

function place(folderId, id) {
  tree.insert("VirtualReferenceNode", "ref-" + id, { parent: folderId, reference: id })
}

function makeYellowButton({ cid, name, rootName, innerName, textName, label, href, width, radius, pad, fontSize, lineHeight, weight }) {
  const c = tree.insert("ComponentNode", cid, { parent: tree.root, name })
  place(folders.Buttons, c.id)
  const root = tree.insert("FrameNode", cid + "-root", {
    parent: c,
    name: rootName,
    layout: "stack",
    stackDirection: "vertical",
    stackDistribution: "start",
    stackAlignment: "start",
    width: width + "px",
    height: "auto",
    fill: tree.token(C.yellow),
    radius: radius,
    overflow: "clip",
    link: { href },
  })
  const inner = tree.insert("FrameNode", cid + "-inner", {
    parent: root,
    name: innerName,
    layout: "stack",
    stackDirection: "vertical",
    stackDistribution: "center",
    stackAlignment: "center",
    padding: pad,
    width: "1fr",
    height: "auto",
    overflow: "clip",
  })
  const text = tree.insert("RichTextNode", cid + "-text", {
    parent: inner,
    name: textName,
    text: label,
    width: "auto",
    height: "auto",
    fontSize: fontSize,
    fontWeight: weight,
    lineHeight: lineHeight,
    letterSpacing: "0em",
    textColor: tree.token(C.ink),
    textAlignment: "center",
  })
  return { component: c.id, primary: root.id, text: text.id }
}

function makeArrowButton({ cid, name, rootName, innerName, iconName, svg, opacity }) {
  const c = tree.insert("ComponentNode", cid, { parent: tree.root, name })
  place(folders.Buttons, c.id)
  const root = tree.insert("FrameNode", cid + "-root", {
    parent: c,
    name: rootName,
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
    opacity: opacity,
    overflow: "clip",
  })
  const inner = tree.insert("FrameNode", cid + "-inner", {
    parent: root,
    name: innerName,
    layout: "stack",
    stackDirection: "vertical",
    stackDistribution: "center",
    stackAlignment: "center",
    padding: "10px",
    width: "40px",
    height: "auto",
    overflow: "clip",
  })
  const icon = tree.insert("SVGNode", cid + "-icon", {
    parent: inner,
    name: iconName,
    svg,
    width: "20px",
    height: "20px",
  })
  return { component: c.id, primary: root.id, icon: icon.id }
}

const prevSvg = '<svg class="bi" width="16" height="16" fill="currentColor" viewBox="0 0 18 16"><path fill-rule="evenodd" d="M11.354 1.646a.5.5 0 0 1 0 .708L5.707 8l5.647 5.646a.5.5 0 0 1-.708.708l-6-6a.5.5 0 0 1 0-.708l6-6a.5.5 0 0 1 .708 0" fill="#FEFEFE"></path></svg>'
const nextSvg = '<svg class="bi" width="16" height="16" fill="currentColor" viewBox="0 0 16 16"><path fill-rule="evenodd" d="M4.646 1.646a.5.5 0 0 1 .708 0l6 6a.5.5 0 0 1 0 .708l-6 6a.5.5 0 0 1-.708-.708L10.293 8 4.646 2.354a.5.5 0 0 1 0-.708" fill="#FEFEFE"></path></svg>'

const made = {}
made.contact = makeYellowButton({
  cid: "btn-contact", name: "Contact", rootName: "Section n-000023", innerName: "Intro n-000024", textName: "Text n-000025",
  label: "Contact", href: "https://www.zeppelin-cat.nl/nl/contact", width: 83.02, radius: "4px", pad: "10px 16px 10px 16px",
  fontSize: "16px", lineHeight: "24px", weight: 758,
})
made.prijslijst = makeYellowButton({
  cid: "btn-prijslijst", name: "Bekijk de prijslijst", rootName: "Section n-000054", innerName: "Intro n-000055", textName: "Text n-000056",
  label: "Bekijk de prijslijst", href: "https://www.zeppelin-cat.nl/nl/nieuws/gouden-deals", width: 183.25, radius: "6px", pad: "8px 20px 8px 20px",
  fontSize: "20px", lineHeight: "30px", weight: 758,
})
made.aanbod = makeYellowButton({
  cid: "btn-aanbod", name: "Bekijk het aanbod", rootName: "Section n-000070", innerName: "Intro n-000071", textName: "Text n-000072",
  label: "Bekijk het aanbod", href: "https://www.zeppelin-cat.nl/verhuur", width: 183.14, radius: "6px", pad: "8px 20px 8px 20px",
  fontSize: "20px", lineHeight: "30px", weight: 758,
})
made.voorwaarden = makeYellowButton({
  cid: "btn-voorwaarden", name: "Check de voorwaarden", rootName: "Section n-000086", innerName: "Intro n-000087", textName: "Text n-000088",
  label: "Check de voorwaarden", href: "https://www.zeppelin-cat.nl/ambassador-club", width: 221.41, radius: "6px", pad: "8px 20px 8px 20px",
  fontSize: "20px", lineHeight: "30px", weight: 758,
})
made.central = makeYellowButton({
  cid: "btn-central", name: "Meer informatie Cat Central", rootName: "Section n-000102", innerName: "Intro n-000103", textName: "Text n-000104",
  label: "Meer informatie", href: "https://www.zeppelin-cat.nl/nl/services/CAT-Central", width: 169.69, radius: "6px", pad: "8px 20px 8px 20px",
  fontSize: "20px", lineHeight: "30px", weight: 758,
})
made.service = makeYellowButton({
  cid: "btn-service", name: "Meer informatie Servicebelofte", rootName: "Section n-000118", innerName: "Intro n-000119", textName: "Text n-000120",
  label: "Meer informatie", href: "https://www.zeppelin-cat.nl/nl/services/servicebelofte", width: 169.69, radius: "6px", pad: "8px 20px 8px 20px",
  fontSize: "20px", lineHeight: "30px", weight: 758,
})
made.prev = makeArrowButton({
  cid: "btn-prev", name: "Previous", rootName: "Section n-000126", innerName: "Content n-000127", iconName: "Icon n-000128",
  svg: prevSvg, opacity: 0.35,
})
made.next = makeArrowButton({
  cid: "btn-next", name: "Next", rootName: "Section n-000129", innerName: "Content n-000130", iconName: "Icon n-000131",
  svg: nextSvg, opacity: 1,
})
made.graaf = makeYellowButton({
  cid: "btn-graaf", name: "Bekijk graafmachines", rootName: "Section n-000149", innerName: "Intro n-000150", textName: "Text n-000151",
  label: "Bekijk graafmachines", href: "https://www.zeppelin-cat.nl/nl/modellen/graafmachines", width: 213.36, radius: "6px", pad: "8px 20px 8px 20px",
  fontSize: "20px", lineHeight: "30px", weight: 758,
})
made.wiel = makeYellowButton({
  cid: "btn-wiel", name: "Bekijk wielladers", rootName: "Section n-000161", innerName: "Intro n-000162", textName: "Text n-000163",
  label: "Bekijk wielladers", href: "https://www.zeppelin-cat.nl/nl/modellen/wielladers", width: 176.17, radius: "6px", pad: "8px 20px 8px 20px",
  fontSize: "20px", lineHeight: "30px", weight: 758,
})
made.bulldozer = makeYellowButton({
  cid: "btn-bulldozer", name: "Bekijk bulldozers", rootName: "Section n-000173", innerName: "Intro n-000174", textName: "Text n-000175",
  label: "Bekijk bulldozers", href: "https://www.zeppelin-cat.nl/nl/modellen/bulldozers", width: 176.97, radius: "6px", pad: "8px 20px 8px 20px",
  fontSize: "20px", lineHeight: "30px", weight: 758,
})

return JSON.stringify({ branch: active, made }, null, 2)
