// @step Read Basis text-layer style map (read-only)
// Run on the Basis project. Save the result as Database/basis/text-layer-map.json.
const { tree } = api
const out = {}
for (const c of tree.getNodesOfTypes("ComponentNode")) {
  const list = []
  for (const n of tree.walk(c.id)) {
    if (n.type === "RichTextNode" || n.type === "TextBlock" || n.type === "TextRun") list.push([n.type[0], n.textStylePreset || n.stylePresetParagraph || null, n.linkStylePreset || null])
  }
  out[c.id] = list
}
return JSON.stringify(out)
