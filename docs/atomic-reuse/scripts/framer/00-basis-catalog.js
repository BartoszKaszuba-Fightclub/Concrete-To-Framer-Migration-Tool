// @step Read Basis catalogue (read-only)
const { tree } = api
const comps = tree.getNodesOfTypes("ComponentNode")
const out = { components: [], colorStyles: [], textStyles: [] }
const sig = (n, d = 0) => {
  if (d > 6) return ""
  const t = n.type.replace("Node", "").replace("ComponentInstance", "I").replace("RichText", "T").replace("Frame", "F")
  const kids = (n.children || []).map(c => sig(c, d + 1)).filter(Boolean)
  return kids.length ? `${t}(${kids.join(",")})` : t
}
for (const c of comps) {
  const variants = (c.children || []).filter(v => v.type === "FrameNode" || v.type === "VariantNode" || true)
  const primary = variants[0]
  let url = null; try { url = await api.components.url(c.id) } catch (e) { url = "err:" + e.message }
  const refs = await tree.getDescendantReferencesOfTypes(c.id, "ColorStyleTokenNode", "TextStylePresetNode")
  let layers = 0, texts = 0, images = 0, instances = []
  if (primary) for (const n of tree.walk(primary.id)) { layers++; if (n.type === "RichTextNode") texts++; if (n.backgroundImage) images++; if (n.type === "ComponentInstanceNode") instances.push(n.$componentDisplayName || n.component) }
  out.components.push({
    id: c.id, name: c.name, url,
    variables: (c.variables || []).map(v => ({ id: v.id, name: v.name, type: v.type })),
    variants: variants.map(v => ({ id: v.id, name: v.name, gesture: v.gesture || null, width: v.width, height: v.height, layout: v.layout, dir: v.stackDirection, padding: v.padding, gap: v.gap, fill: typeof v.fill === "string" ? v.fill.slice(0, 40) : null, radius: v.radius })),
    primary: primary ? { layers, texts, images, structure: sig(primary).slice(0, 300), instances: [...new Set(instances)] } : null,
    styles: refs.map(r => (r.type === "TextStylePresetNode" ? "T:" : "C:") + r.name)
  })
}
for (const s of tree.getNodesOfTypes("ColorStyleTokenNode")) out.colorStyles.push({ id: s.id, name: s.name, light: s.light, dark: s.dark })
for (const s of tree.getNodesOfTypes("TextStylePresetNode")) out.textStyles.push({ id: s.id, name: s.name, font: s.font || s.fontFamily, size: s.fontSize, weight: s.fontWeight, lh: s.lineHeight, ls: s.letterSpacing, bps: s.breakpoints ? s.breakpoints.length : 0 })
return JSON.stringify(out)