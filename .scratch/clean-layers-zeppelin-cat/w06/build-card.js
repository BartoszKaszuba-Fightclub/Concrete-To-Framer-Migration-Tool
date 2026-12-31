const { tree } = api
const missing = []
const branch = tree.getActiveBranch()
if (!branch || branch.id !== "csqb8mv57") throw new Error("Not on run branch: " + JSON.stringify(branch))

const existing = tree.getNodesOfTypes("ComponentNode").find(c => c.name === "Feature Card")
if (existing) {
  const s = await tree.serialize(existing.id, { depth: 1, attributeFilter: ["name", "$variants", "variables"] })
  return { already: true, id: existing.id, primary: s.$variants && s.$variants[0] && s.$variants[0].id, variables: s.variables, branch }
}

const yellow = "LT8urZYg9"
const ink = "hR7lWAFu4"
const titlePreset = "qS7Vin5MZ"
const bodyPreset = "h_YeLNHfK"
const iconUrl = "https://framerusercontent.com/images/dJ871D9BjMs7pUwrotQZhU.svg"
const iconAsset = await tree.assetReference(iconUrl)

function safePatch(id, attrs, label) {
  try { tree.patch(id, attrs) }
  catch (err) { missing.push(label + " rejected: " + (err && err.message ? err.message : String(err)) + " value " + JSON.stringify(attrs)) }
}

const component = tree.insert("ComponentNode", "feature-card", { parent: tree.root, name: "Feature Card" })
const iconVar = tree.var(component, { type: "image", name: "Icon", initialValue: iconAsset })
const titleVar = tree.var(component, { type: "string", name: "Title", initialValue: "Officiële CAT dealer van Nederland" })
const bodyVar = tree.var(component, { type: "string", name: "Body", initialValue: "Directe toegang tot originele CAT machines, onderdelen en kennis." })

const root = tree.insert("FrameNode", "n-000263", {
  parent: component.id,
  name: "Stack n-000263",
  width: "324px",
  height: "auto",
  layout: "stack",
  stackDirection: "vertical",
  stackDistribution: "start",
  stackAlignment: "start",
  gap: "0px",
  padding: "0px",
  htmlTag: "div",
})

const fillFrame = tree.insert("FrameNode", "n-000264", {
  parent: root.id,
  name: "Stack n-000264",
  width: "1fr",
  height: "auto",
  layout: "stack",
  stackDirection: "vertical",
  stackDistribution: "start",
  stackAlignment: "start",
  gap: "0px",
  padding: "0px",
  fill: tree.token(ink),
  radius: "12px",
  overflow: "clip",
  htmlTag: "div",
})

const inner = tree.insert("FrameNode", "n-000265", {
  parent: fillFrame.id,
  name: "Stack n-000265",
  width: "1fr",
  height: "auto",
  layout: "stack",
  stackDirection: "vertical",
  stackDistribution: "start",
  stackAlignment: "start",
  gap: "16px",
  padding: "32px 32px 32px 32px",
  htmlTag: "div",
})

const head = tree.insert("FrameNode", "n-000266", {
  parent: inner.id,
  name: "Stack n-000266",
  width: "260px",
  height: "auto",
  layout: "stack",
  stackDirection: "vertical",
  stackDistribution: "start",
  stackAlignment: "start",
  gap: "8px",
  padding: "0px",
  htmlTag: "div",
})

const icon = tree.insert("FrameNode", "n-000267", {
  parent: head.id,
  name: "Icon n-000267",
  width: "56px",
  height: "56px",
  fill: tree.ref(iconVar, component),
  overflow: "clip",
})
safePatch(icon.id, { fillImagePositionX: "center", fillImagePositionY: "center" }, "icon image position")

const title = tree.insert("RichTextNode", "n-000268", {
  parent: head.id,
  name: "Title n-000268",
  width: "1fr",
  height: "auto",
  text: tree.ref(titleVar, component),
  textStylePreset: titlePreset,
  textAlignment: "left",
})
safePatch(title.id, { tag: "h2" }, "tag n-000268")

const body = tree.insert("RichTextNode", "n-000270", {
  parent: inner.id,
  name: "Text n-000270",
  width: "1fr",
  height: "auto",
  text: tree.ref(bodyVar, component),
  textStylePreset: bodyPreset,
  textAlignment: "left",
})
safePatch(body.id, { tag: "p" }, "tag n-000270")

tree.insert("VirtualReferenceNode", "cref-feature-card", { parent: "DHHtb8Fwd", reference: component.id })

const serialized = await tree.serialize(component.id, { depth: 4, attributeFilter: ["name", "width", "height", "layout", "padding", "gap", "fill", "radius", "text", "textStylePreset", "fontName", "fontSize", "fontWeight", "lineHeight", "textColor", "tag", "$variants", "variables"] })
const primary = serialized.$variants && serialized.$variants[0]
if (primary) safePatch(primary.id, { name: "Desktop" }, "rename primary")

return {
  branch: tree.getActiveBranch(),
  id: component.id,
  primary: primary && primary.id,
  vars: { icon: iconVar.id, title: titleVar.id, body: bodyVar.id },
  missing,
  tree: serialized,
}
