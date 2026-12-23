const { tree } = api
const active = tree.getActiveBranch()
if (!active || active.id === "main" || !active.baseId) throw new Error("Not on the run branch: " + JSON.stringify(active))
const DATA = {"colours": [{"name": "color/rgba-0-0-0-0-15", "light": "rgba(0, 0, 0, 0.15)"}, {"name": "color/rgba-0-0-0-0", "light": "rgba(0, 0, 0, 0)"}, {"name": "color/rgba-0-0-0-1", "light": "rgba(0, 0, 0, 1)"}, {"name": "color/rgba-108-117-125-1", "light": "rgba(108, 117, 125, 1)"}, {"name": "color/rgba-13-110-253-1", "light": "rgba(13, 110, 253, 1)"}, {"name": "color/rgba-227-6-19-1", "light": "rgba(227, 6, 19, 1)"}, {"name": "color/rgba-248-248-248-1", "light": "rgba(248, 248, 248, 1)"}, {"name": "color/rgba-255-255-255-0-35", "light": "rgba(255, 255, 255, 0.35)"}, {"name": "color/rgba-255-255-255-0-5", "light": "rgba(255, 255, 255, 0.5)"}, {"name": "color/rgba-255-255-255-0-7", "light": "rgba(255, 255, 255, 0.7)"}, {"name": "color/rgba-255-255-255-1", "light": "rgba(255, 255, 255, 1)"}, {"name": "color/rgba-33-37-41-1", "light": "rgba(33, 37, 41, 1)"}, {"name": "color/rgba-33-41-53-1", "light": "rgba(33, 41, 53, 1)"}, {"name": "color/rgba-51-51-51-1", "light": "rgba(51, 51, 51, 1)"}, {"name": "color/rgba-91-91-91-1", "light": "rgba(91, 91, 91, 1)"}], "texts": [{"name": "text/h1/poppins-48px-700-55-2px-0em-none", "tag": "h1", "fontName": "Poppins", "fontWeight": 700, "fontSize": "48px", "lineHeight": "55.2px", "letterSpacing": "0em", "textTransform": "none", "colorStyle": "color/rgba-255-255-255-1"}, {"name": "text/h2/poppins-24px-700-27-6px-0em-none", "tag": "h2", "fontName": "Poppins", "fontWeight": 700, "fontSize": "24px", "lineHeight": "27.6px", "letterSpacing": "0em", "textTransform": "none", "colorStyle": "color/rgba-255-255-255-1"}, {"name": "text/h2/poppins-56px-700-64-4px-0em-none", "tag": "h2", "fontName": "Poppins", "fontWeight": 700, "fontSize": "56px", "lineHeight": "64.4px", "letterSpacing": "0em", "textTransform": "none", "colorStyle": "color/rgba-33-37-41-1"}, {"name": "text/h2/poppins-56px-700-64-4px-0em-none-2", "tag": "h2", "fontName": "Poppins", "fontWeight": 700, "fontSize": "56px", "lineHeight": "64.4px", "letterSpacing": "0em", "textTransform": "none", "colorStyle": "color/rgba-255-255-255-1"}, {"name": "text/h3/poppins-40px-700-46px-0em-none", "tag": "h3", "fontName": "Poppins", "fontWeight": 700, "fontSize": "40px", "lineHeight": "46px", "letterSpacing": "0em", "textTransform": "none", "colorStyle": "color/rgba-33-37-41-1"}, {"name": "text/h5/poppins-28px-700-32px-0em-none", "tag": "h5", "fontName": "Poppins", "fontWeight": 700, "fontSize": "28px", "lineHeight": "32px", "letterSpacing": "0em", "textTransform": "none", "colorStyle": "color/rgba-255-255-255-1"}, {"name": "text/h6/poppins-20px-700-23px-0em-none", "tag": "h6", "fontName": "Poppins", "fontWeight": 700, "fontSize": "20px", "lineHeight": "23px", "letterSpacing": "0em", "textTransform": "none", "colorStyle": "color/rgba-255-255-255-1"}, {"name": "text/button/poppins-16px-400-24px-0em-none", "tag": "p", "fontName": "Poppins", "fontWeight": 400, "fontSize": "16px", "lineHeight": "24px", "letterSpacing": "0em", "textTransform": "none", "colorStyle": "color/rgba-33-41-53-1"}, {"name": "text/button/poppins-20px-400-20px-0em-none", "tag": "p", "fontName": "Poppins", "fontWeight": 400, "fontSize": "20px", "lineHeight": "20px", "letterSpacing": "0em", "textTransform": "none", "colorStyle": "color/rgba-255-255-255-1"}, {"name": "text/link/poppins-16px-400-24px-0em-none", "tag": "p", "fontName": "Poppins", "fontWeight": 400, "fontSize": "16px", "lineHeight": "24px", "letterSpacing": "0em", "textTransform": "none", "colorStyle": "color/rgba-13-110-253-1"}, {"name": "text/link/poppins-16px-400-24px-0em-none-2", "tag": "p", "fontName": "Poppins", "fontWeight": 400, "fontSize": "16px", "lineHeight": "24px", "letterSpacing": "0em", "textTransform": "none", "colorStyle": "color/rgba-33-37-41-1"}, {"name": "text/link/poppins-16px-600-30px-0em-none", "tag": "p", "fontName": "Poppins", "fontWeight": 600, "fontSize": "16px", "lineHeight": "30px", "letterSpacing": "0em", "textTransform": "none", "colorStyle": "color/rgba-255-255-255-1"}, {"name": "text/link/poppins-17-008px-400-25-512px-0em-none", "tag": "p", "fontName": "Poppins", "fontWeight": 400, "fontSize": "17.008px", "lineHeight": "25.512px", "letterSpacing": "0em", "textTransform": "none", "colorStyle": "color/rgba-255-255-255-1"}, {"name": "text/link/poppins-17-008px-400-25-512px-0em-none-2", "tag": "p", "fontName": "Poppins", "fontWeight": 400, "fontSize": "17.008px", "lineHeight": "25.512px", "letterSpacing": "0em", "textTransform": "none", "colorStyle": "color/rgba-255-255-255-0-7"}, {"name": "text/link/poppins-18px-600-27px-0em-none", "tag": "p", "fontName": "Poppins", "fontWeight": 600, "fontSize": "18px", "lineHeight": "27px", "letterSpacing": "0em", "textTransform": "none", "colorStyle": "color/rgba-255-255-255-1"}, {"name": "text/link/poppins-18px-600-27px-0em-none-2", "tag": "p", "fontName": "Poppins", "fontWeight": 600, "fontSize": "18px", "lineHeight": "27px", "letterSpacing": "0em", "textTransform": "none", "colorStyle": "color/rgba-227-6-19-1"}, {"name": "text/body/poppins-15-008px-400-22-512px-0em-none", "tag": "p", "fontName": "Poppins", "fontWeight": 400, "fontSize": "15.008px", "lineHeight": "22.512px", "letterSpacing": "0em", "textTransform": "none", "colorStyle": "color/rgba-255-255-255-0-35"}, {"name": "text/body/poppins-15px-400-26px-0em-none", "tag": "p", "fontName": "Poppins", "fontWeight": 400, "fontSize": "15px", "lineHeight": "26px", "letterSpacing": "0em", "textTransform": "none", "colorStyle": "color/rgba-91-91-91-1"}, {"name": "text/body/poppins-16px-400-24px-0em-none", "tag": "p", "fontName": "Poppins", "fontWeight": 400, "fontSize": "16px", "lineHeight": "24px", "letterSpacing": "0em", "textTransform": "none", "colorStyle": "color/rgba-255-255-255-1"}, {"name": "text/body/poppins-16px-600-24px-0em-none", "tag": "p", "fontName": "Poppins", "fontWeight": 600, "fontSize": "16px", "lineHeight": "24px", "letterSpacing": "0em", "textTransform": "none", "colorStyle": "color/rgba-33-37-41-1"}, {"name": "text/body/swiper-icons-16px-400-16px-0em-none", "tag": "p", "fontName": "swiper-icons", "fontWeight": 400, "fontSize": "16px", "lineHeight": "16px", "letterSpacing": "0em", "textTransform": "none", "colorStyle": "color/rgba-33-41-53-1"}, {"name": "text/body/poppins-17-008px-400-28-0132px-0em-none", "tag": "p", "fontName": "Poppins", "fontWeight": 400, "fontSize": "17.008px", "lineHeight": "28.0132px", "letterSpacing": "0em", "textTransform": "none", "colorStyle": "color/rgba-33-37-41-1"}, {"name": "text/body/poppins-17-008px-400-28-0132px-0em-none-2", "tag": "p", "fontName": "Poppins", "fontWeight": 400, "fontSize": "17.008px", "lineHeight": "28.0132px", "letterSpacing": "0em", "textTransform": "none", "colorStyle": "color/rgba-255-255-255-1"}, {"name": "text/body/poppins-17-008px-700-25-512px-0em-none", "tag": "p", "fontName": "Poppins", "fontWeight": 700, "fontSize": "17.008px", "lineHeight": "25.512px", "letterSpacing": "0em", "textTransform": "none", "colorStyle": "color/rgba-255-255-255-1"}, {"name": "text/body/poppins-17px-700-26px-0em-none", "tag": "p", "fontName": "Poppins", "fontWeight": 700, "fontSize": "17px", "lineHeight": "26px", "letterSpacing": "0em", "textTransform": "none", "colorStyle": "color/rgba-0-0-0-1"}, {"name": "text/body/poppins-17px-700-26px-0em-none-2", "tag": "p", "fontName": "Poppins", "fontWeight": 700, "fontSize": "17px", "lineHeight": "26px", "letterSpacing": "0em", "textTransform": "none", "colorStyle": "color/rgba-255-255-255-1"}, {"name": "text/body/poppins-17px-700-28px-0em-none", "tag": "p", "fontName": "Poppins", "fontWeight": 700, "fontSize": "17px", "lineHeight": "28px", "letterSpacing": "0em", "textTransform": "none", "colorStyle": "color/rgba-33-37-41-1"}, {"name": "text/body/poppins-28px-900-32px-0em-none", "tag": "p", "fontName": "Poppins", "fontWeight": 900, "fontSize": "28px", "lineHeight": "32px", "letterSpacing": "0em", "textTransform": "none", "colorStyle": "color/rgba-255-255-255-1"}], "skipped": ["text/button/poppins-0px-400-0px-0em-none"]}
const folderNames = ["Buttons","Navigation","Cards","Templates","Forms","Specials","Colors","Text"]
const existingFolders = tree.getNodesOfTypes("VirtualFolderNode")
const folders = {}
for (const name of folderNames) {
  const found = existingFolders.find(n => n.name === name)
  if (found) folders[name] = found.id
  else {
    const node = tree.insert("VirtualFolderNode", "folder-" + name.toLowerCase(), { parent: "assetsEntityRoot", name })
    folders[name] = node.id
  }
}
const colourIds = {}
const existingColours = tree.getNodesOfTypes("ColorStyleTokenNode")
for (const c of DATA.colours) {
  const found = existingColours.find(n => n.name === c.name)
  if (found) colourIds[c.name] = found.id
  else {
    const node = tree.insert("ColorStyleTokenNode", "c-" + c.name.replace(/[^a-z0-9]+/gi, "-"), { name: c.name, light: c.light })
    colourIds[c.name] = node.id
  }
}
const existingRefs = tree.getNodesOfTypes("VirtualReferenceNode")
function placeRef(folderId, id, prefix) {
  const already = existingRefs.find(n => n.reference === id)
  if (already) return { id, ref: already.id, reused: true }
  const ref = tree.insert("VirtualReferenceNode", prefix + id, { parent: folderId, reference: id })
  existingRefs.push(ref)
  return { id, ref: ref.id, reused: false }
}
const colourRefs = DATA.colours.map(c => ({ name: c.name, ...placeRef(folders.Colors, colourIds[c.name], "cref-") }))
const textIds = {}
const textErrors = []
const existingTexts = tree.getNodesOfTypes("TextStylePresetNode")
for (const t of DATA.texts) {
  const found = existingTexts.find(n => n.name === t.name)
  if (found) { textIds[t.name] = found.id; continue }
  const colorId = colourIds[t.colorStyle]
  if (!colorId) { textErrors.push("missing colour " + t.colorStyle + " for " + t.name); continue }
  try {
    const node = tree.insert("TextStylePresetNode", "t-" + t.name.replace(/[^a-z0-9]+/gi, "-"), {
      name: t.name,
      tag: t.tag,
      fontName: t.fontName,
      fontStyle: "normal",
      fontWeight: t.fontWeight,
      fontSize: t.fontSize,
      lineHeight: t.lineHeight,
      letterSpacing: t.letterSpacing,
      textTransform: t.textTransform,
      textColor: tree.token(colorId),
      textAlignment: "start",
      textDecoration: "none",
    })
    textIds[t.name] = node.id
  } catch (e) {
    textErrors.push(t.name + ": " + String(e && e.message || e))
  }
}
const textRefs = Object.keys(textIds).map(name => ({ name, ...placeRef(folders.Text, textIds[name], "tref-") }))
let page = tree.getNodesOfTypes("WebPageNode").find(n => n.path === "/agent-preview")
if (!page) page = tree.insert("WebPageNode", "page-agent-preview", { parent: tree.root, name: "agent preview", path: "/agent-preview" })
const serialized = await tree.serialize(page.id, { depth: 1 })
const bp = (serialized.children || [])[0]
if (!bp) throw new Error("Preview page has no breakpoint")
tree.patch(bp.id, { name: "Desktop", width: "1440px", height: "auto", layout: "stack", stackDirection: "vertical" })
const foldersNow = tree.getNodesOfTypes("VirtualFolderNode").filter(n => folderNames.includes(n.name)).map(n => ({ id: n.id, name: n.name }))
const colourFolderKids = tree.getDescendantsOfTypes(folders.Colors, "VirtualReferenceNode").length
const textFolderKids = tree.getDescendantsOfTypes(folders.Text, "VirtualReferenceNode").length
return JSON.stringify({ branch: active, folders, foldersNow, colourIds, textIds, colourRefs: colourRefs.length, textRefs: textRefs.length, colourFolderKids, textFolderKids, textErrors, skipped: DATA.skipped, page: { id: page.id, path: page.path }, breakpoint: { id: bp.id, name: bp.name } })
