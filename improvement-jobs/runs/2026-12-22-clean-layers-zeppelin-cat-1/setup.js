const { tree } = api
const active = tree.getActiveBranch()
if (!active || active.id === "main" || !active.baseId) throw new Error("Not on the run branch: " + JSON.stringify(active))
const DATA = {"colours":[{"name":"color/rgba-0-0-0-0-65","light":"rgba(0, 0, 0, 0.65)"},{"name":"color/rgba-0-0-0-1","light":"rgba(0, 0, 0, 1)"},{"name":"color/rgba-11-11-11-1","light":"rgba(11, 11, 11, 1)"},{"name":"color/rgba-13-110-253-1","light":"rgba(13, 110, 253, 1)"},{"name":"color/rgba-133-133-133-1","light":"rgba(133, 133, 133, 1)"},{"name":"color/rgba-182-182-182-1","light":"rgba(182, 182, 182, 1)"},{"name":"color/rgba-193-193-193-1","light":"rgba(193, 193, 193, 1)"},{"name":"color/rgba-231-231-231-1","light":"rgba(231, 231, 231, 1)"},{"name":"color/rgba-241-174-181-1","light":"rgba(241, 174, 181, 1)"},{"name":"color/rgba-248-215-218-1","light":"rgba(248, 215, 218, 1)"},{"name":"color/rgba-254-254-254-1","light":"rgba(254, 254, 254, 1)"},{"name":"color/rgba-255-204-0-1","light":"rgba(255, 204, 0, 1)"},{"name":"color/rgba-255-255-255-1","light":"rgba(255, 255, 255, 1)"},{"name":"color/rgba-33-37-41-1","light":"rgba(33, 37, 41, 1)"},{"name":"color/rgba-35-35-35-1","light":"rgba(35, 35, 35, 1)"},{"name":"color/rgba-59-59-59-1","light":"rgba(59, 59, 59, 1)"}],"texts":[{"name":"text/h2/ztypevar-40px-700-40px-0em-none","tag":"h2","fontName":"ZTypeVar","fontWeight":700,"fontSize":"40px","lineHeight":"40px","letterSpacing":"0em","textTransform":"none","colorStyle":"color/rgba-255-204-0-1"},{"name":"text/h2/ztype-cn-64px-700-64px-0em-uppercase","tag":"h2","fontName":"ZType-Cn","fontWeight":700,"fontSize":"64px","lineHeight":"64px","letterSpacing":"0em","textTransform":"uppercase","colorStyle":"color/rgba-254-254-254-1"},{"name":"text/h2/ztype-cn-64px-700-64px-0em-uppercase-2","tag":"h2","fontName":"ZType-Cn","fontWeight":700,"fontSize":"64px","lineHeight":"64px","letterSpacing":"0em","textTransform":"uppercase","colorStyle":"color/rgba-33-37-41-1"},{"name":"text/button/ztypevar-20px-400-0px-0em-none","tag":"p","fontName":"ZTypeVar","fontWeight":400,"fontSize":"20px","lineHeight":"0px","letterSpacing":"0em","textTransform":"none","colorStyle":"color/rgba-0-0-0-0-65"},{"name":"text/link/ztypevar-14px-400-21-7px-0em-none","tag":"p","fontName":"ZTypeVar","fontWeight":400,"fontSize":"14px","lineHeight":"21.7px","letterSpacing":"0em","textTransform":"none","colorStyle":"color/rgba-254-254-254-1"},{"name":"text/link/ztypevar-14px-400-28px-0-56px-none","tag":"p","fontName":"ZTypeVar","fontWeight":400,"fontSize":"14px","lineHeight":"28px","letterSpacing":"0.56px","textTransform":"none","colorStyle":"color/rgba-254-254-254-1"},{"name":"text/link/ztype-cn-16px-400-24px-0em-none","tag":"p","fontName":"ZType-Cn","fontWeight":400,"fontSize":"16px","lineHeight":"24px","letterSpacing":"0em","textTransform":"none","colorStyle":"color/rgba-254-254-254-1"},{"name":"text/link/ztypevar-16px-400-24-8px-0em-none","tag":"p","fontName":"ZTypeVar","fontWeight":400,"fontSize":"16px","lineHeight":"24.8px","letterSpacing":"0em","textTransform":"none","colorStyle":"color/rgba-254-254-254-1"},{"name":"text/link/ztypevar-16px-400-24px-0em-none","tag":"p","fontName":"ZTypeVar","fontWeight":400,"fontSize":"16px","lineHeight":"24px","letterSpacing":"0em","textTransform":"none","colorStyle":"color/rgba-254-254-254-1"},{"name":"text/link/ztypevar-18px-400-27-9px-0em-none","tag":"p","fontName":"ZTypeVar","fontWeight":400,"fontSize":"18px","lineHeight":"27.9px","letterSpacing":"0em","textTransform":"none","colorStyle":"color/rgba-13-110-253-1"},{"name":"text/link/ztypevar-20px-400-31px-0em-none","tag":"p","fontName":"ZTypeVar","fontWeight":400,"fontSize":"20px","lineHeight":"31px","letterSpacing":"0em","textTransform":"none","colorStyle":"color/rgba-0-0-0-1"},{"name":"text/link/ztypevar-32px-400-32px-0em-none","tag":"p","fontName":"ZTypeVar","fontWeight":400,"fontSize":"32px","lineHeight":"32px","letterSpacing":"0em","textTransform":"none","colorStyle":"color/rgba-254-254-254-1"},{"name":"text/body/font-awesome-6-pro-14px-900-14px-0em-none","tag":"p","fontName":"Font Awesome 6 Pro","fontWeight":900,"fontSize":"14px","lineHeight":"14px","letterSpacing":"0em","textTransform":"none","colorStyle":"color/rgba-11-11-11-1"},{"name":"text/body/ztype-cn-14px-400-21-7px-0em-none","tag":"p","fontName":"ZType-Cn","fontWeight":400,"fontSize":"14px","lineHeight":"21.7px","letterSpacing":"0em","textTransform":"none","colorStyle":"color/rgba-254-254-254-1"},{"name":"text/body/font-awesome-6-sharp-16px-900-16px-0em-uppercase","tag":"p","fontName":"Font Awesome 6 Sharp","fontWeight":900,"fontSize":"16px","lineHeight":"16px","letterSpacing":"0em","textTransform":"uppercase","colorStyle":"color/rgba-254-254-254-1"},{"name":"text/body/ztypevar-16px-400-26px-0em-none","tag":"p","fontName":"ZTypeVar","fontWeight":400,"fontSize":"16px","lineHeight":"26px","letterSpacing":"0em","textTransform":"none","colorStyle":"color/rgba-255-204-0-1"},{"name":"text/body/ztypevar-16px-400-26px-0em-none-2","tag":"p","fontName":"ZTypeVar","fontWeight":400,"fontSize":"16px","lineHeight":"26px","letterSpacing":"0em","textTransform":"none","colorStyle":"color/rgba-182-182-182-1"},{"name":"text/body/ztypevar-16px-600-28px-0em-uppercase","tag":"p","fontName":"ZTypeVar","fontWeight":600,"fontSize":"16px","lineHeight":"28px","letterSpacing":"0em","textTransform":"uppercase","colorStyle":"color/rgba-254-254-254-1"},{"name":"text/body/ztypevar-18px-400-18px-0em-none","tag":"p","fontName":"ZTypeVar","fontWeight":400,"fontSize":"18px","lineHeight":"18px","letterSpacing":"0em","textTransform":"none","colorStyle":"color/rgba-254-254-254-1"},{"name":"text/body/ztypevar-18px-400-27-9px-0em-none","tag":"p","fontName":"ZTypeVar","fontWeight":400,"fontSize":"18px","lineHeight":"27.9px","letterSpacing":"0em","textTransform":"none","colorStyle":"color/rgba-254-254-254-1"},{"name":"text/body/ztypevar-18px-400-27-9px-0em-none-2","tag":"p","fontName":"ZTypeVar","fontWeight":400,"fontSize":"18px","lineHeight":"27.9px","letterSpacing":"0em","textTransform":"none","colorStyle":"color/rgba-33-37-41-1"},{"name":"text/body/ztypevar-18px-400-27-9px-0em-none-3","tag":"p","fontName":"ZTypeVar","fontWeight":400,"fontSize":"18px","lineHeight":"27.9px","letterSpacing":"0em","textTransform":"none","colorStyle":"color/rgba-11-11-11-1"},{"name":"text/body/ztypevar-18px-600-28px-0em-uppercase","tag":"p","fontName":"ZTypeVar","fontWeight":600,"fontSize":"18px","lineHeight":"28px","letterSpacing":"0em","textTransform":"uppercase","colorStyle":"color/rgba-254-254-254-1"},{"name":"text/body/ztypevar-18px-700-27-9px-0em-none","tag":"p","fontName":"ZTypeVar","fontWeight":700,"fontSize":"18px","lineHeight":"27.9px","letterSpacing":"0em","textTransform":"none","colorStyle":"color/rgba-33-37-41-1"},{"name":"text/body/font-awesome-6-brands-32px-400-32px-0em-none","tag":"p","fontName":"Font Awesome 6 Brands","fontWeight":400,"fontSize":"32px","lineHeight":"32px","letterSpacing":"0em","textTransform":"none","colorStyle":"color/rgba-254-254-254-1"},{"name":"text/body/ztypevar-32px-700-32px-0em-none","tag":"p","fontName":"ZTypeVar","fontWeight":700,"fontSize":"32px","lineHeight":"32px","letterSpacing":"0em","textTransform":"none","colorStyle":"color/rgba-254-254-254-1"}],"skipped":[]}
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
