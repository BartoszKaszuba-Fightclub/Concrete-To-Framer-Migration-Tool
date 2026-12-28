#!/usr/bin/env node
// Milestone 2: Basis catalogue.
// Reads the raw read-only dumps of the Basis project and writes Database/basis/catalog.json:
// per component its slots (variable counts by type), variants, layer signature, linked styles,
// folder, and the text style of each text layer in walk order (for re-linking after a copy).
//
// Inputs (made with the programs in scripts/framer/00-*.js on the Basis project):
//   Database/basis/catalog-raw.json      (00-basis-catalog.js)
//   Database/basis/text-layer-map.json   (00-basis-text-layers.js)
// Usage: node docs/atomic-reuse/scripts/basis-catalog.mjs

import fs from "node:fs"

const raw = JSON.parse(fs.readFileSync("Database/basis/catalog-raw.json", "utf8"))
const layerMap = JSON.parse(fs.readFileSync("Database/basis/text-layer-map.json", "utf8"))
const textById = Object.fromEntries(raw.textStyles.map(t => [t.id, t.name]))
const colorById = Object.fromEntries(raw.colorStyles.map(c => [c.id, c.name]))

const folderOf = name => {
  if (/button/i.test(name)) return "Buttons"
  if (/^(navigation|nav link|nav menu|nav card|breadcrumb|tab|table of content|link list)$/i.test(name)) return "Navigation"
  if (/card|list item|price row|metric list|testimonial/i.test(name)) return "Cards"
  if (/form/i.test(name)) return "Forms"
  if (/footer/i.test(name)) return "Templates"
  return "Specials"
}

// Count of variables by kind; these are the "slots" a source block is matched against (R2).
const slotsOf = vars => {
  const s = { text: 0, image: 0, link: 0, icon: 0, toggle: 0, list: 0, number: 0, other: 0 }
  for (const v of vars) {
    if (v.type === "string" || v.type === "richtext") s.text++
    else if (v.type === "image") s.image++
    else if (v.type === "link") s.link++
    else if (v.type === "vectorsetitem") s.icon++
    else if (v.type === "boolean") s.toggle++
    else if (v.type === "array") s.list++
    else if (v.type === "number") s.number++
    else s.other++
  }
  return s
}

const components = raw.components.map(c => {
  const sizes = c.variants.filter(v => !v.gesture).map(v => ({ name: v.name, width: v.width, height: v.height }))
  return {
    id: c.id,
    name: c.name,
    url: c.url,
    folder: folderOf(c.name),
    slots: slotsOf(c.variables),
    variables: c.variables.map(v => ({ name: v.name, type: v.type })),
    variants: [...new Set(c.variants.filter(v => !v.gesture).map(v => v.name))],
    gestures: [...new Set(c.variants.filter(v => v.gesture).map(v => v.gesture))],
    sizes,
    structure: c.primary.structure,
    layers: c.primary.layers,
    texts: c.primary.texts,
    nested: c.primary.instances,
    styles: (c.styles || []).map(s => typeof s === "string" ? s : s.name || colorById[s.id] || textById[s.id] || s.id),
    textLayers: (layerMap[c.id] || []).map(([kind, ts, ls]) => ({ kind, textStyle: ts ? textById[ts] || ts : null, textStyleId: ts, linkStyleId: ls })),
  }
})

const out = {
  source: "Basis (Framer Agent UI Kit), read-only",
  generated: new Date().toISOString(),
  components,
  colorStyles: raw.colorStyles,
  textStyles: raw.textStyles,
}
fs.writeFileSync("Database/basis/catalog.json", JSON.stringify(out, null, 1))
const byFolder = {}
for (const c of components) byFolder[c.folder] = (byFolder[c.folder] || 0) + 1
console.log(`catalog.json: ${components.length} components ${JSON.stringify(byFolder)}, ${raw.colorStyles.length} colour styles, ${raw.textStyles.length} text styles`)
