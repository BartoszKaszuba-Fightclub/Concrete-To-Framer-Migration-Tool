// Places every canvas component so a designer can open the branch and see each one.
// Run with the Framer exec tool: parameter "program" gets this whole file.
// ComponentNode refuses left/top. The move goes on each variant root.
// Auto-height $rect values are placeholders, so an unset height uses the folder size below.
// Pages sit at the top of the canvas. Components start below them.
const { tree } = api
const branch = tree.getActiveBranch()
if (!branch.baseId) throw new Error("On main. Nothing was moved. Switch to the run branch first.")

const GAP = 100
const PAGE_AUTO_H = 12000
const FOLDER_ORDER = ["Buttons", "Navigation", "Cards", "Forms", "Specials", "Templates"]
const FALLBACK = {
  Buttons: { w: 400, h: 120 },
  Navigation: { w: 1440, h: 160 },
  Cards: { w: 360, h: 480 },
  Forms: { w: 480, h: 400 },
  Specials: { w: 320, h: 200 },
  Templates: { w: 1440, h: 2500 },
  Other: { w: 400, h: 400 },
}

function px(value, fallback) {
  const n = parseFloat(value)
  return Number.isFinite(n) ? n : fallback
}

let pageBottom = 0
const pages = tree.getNodesOfTypes("WebPageNode")
for (const page of pages) {
  const serialized = await tree.serialize(page.id, { depth: 1, attributeFilter: ["left", "top", "width", "height"] })
  for (const bp of serialized.children || []) {
    const top = px(bp.top, 0)
    const h = px(bp.height, PAGE_AUTO_H)
    if (top + h > pageBottom) pageBottom = top + h
  }
}

const assets = await tree.serialize("assetsEntityRoot", { depth: 1 })
const folderByName = {}
for (const folder of assets.children || []) folderByName[folder.name] = folder

const componentFolder = {}
for (const name of FOLDER_ORDER) {
  const folder = folderByName[name]
  if (!folder) continue
  const refs = (await tree.serialize(folder.id, { depth: 1 })).children || []
  for (const ref of refs) {
    const id = ref.reference || (ref.type === "ComponentNode" ? ref.id : null)
    if (id) componentFolder[id] = name
  }
}

const components = tree.getNodesOfTypes("ComponentNode")
const groups = {}
for (const name of FOLDER_ORDER.concat(["Other"])) groups[name] = []
for (const component of components) {
  groups[componentFolder[component.id] || "Other"].push(component)
}

const placed = []
let y = pageBottom + GAP
for (const folder of FOLDER_ORDER.concat(["Other"])) {
  const row = groups[folder]
  if (!row.length) continue
  let x = 0
  let rowH = 0
  const stackTemplates = folder === "Templates"
  for (const component of row) {
    if (stackTemplates) x = 0
    const serialized = await tree.serialize(component.id, { depth: 0, attributeFilter: ["$variants"] })
    const variants = serialized.$variants || []
    const fallback = FALLBACK[folder]
    let cursorX = x
    let blockW = 0
    let blockH = 0
    const gesture = []
    for (const variant of variants) {
      const node = tree.get(variant.id)
      const w = px(node && node.width, fallback.w)
      const h = px(node && node.height, fallback.h)
      if (variant.gesture === "hover" || variant.gesture === "pressed") {
        gesture.push({ id: variant.id, w, h, source: variant.$inheritsFrom || variants[0].id })
        continue
      }
      tree.patch(variant.id, { left: cursorX + "px", top: y + "px" })
      placed.push({ component: component.name, variant: variant.name || variant.id, left: cursorX, top: y, w, h, folder })
      cursorX += w + GAP
      blockW += w + GAP
      if (h > blockH) blockH = h
    }
    for (const item of gesture) {
      const source = variants.find((v) => v.id === item.source) || variants[0]
      const sourceNode = tree.get(source.id)
      const left = parseFloat(sourceNode.left) || 0
      const top = (parseFloat(sourceNode.top) || 0) + px(sourceNode.height, fallback.h) + GAP
      tree.patch(item.id, { left: left + "px", top: top + "px" })
      placed.push({ component: component.name, variant: item.id, left, top, w: item.w, h: item.h, folder })
      if (top + item.h - y > blockH) blockH = top + item.h - y
    }
    if (stackTemplates) {
      y += Math.max(blockH, fallback.h) + GAP
    } else {
      x += Math.max(blockW, fallback.w)
      if (blockH > rowH) rowH = blockH
    }
  }
  if (!stackTemplates) y += rowH + GAP
}

const overlaps = []
for (let i = 0; i < placed.length; i++) {
  for (let j = i + 1; j < placed.length; j++) {
    const a = placed[i]
    const b = placed[j]
    const hit = a.left < b.left + b.w && a.left + a.w > b.left && a.top < b.top + b.h && a.top + a.h > b.top
    if (hit) overlaps.push([a.component + "/" + a.variant, b.component + "/" + b.variant])
  }
}

return { branch: branch.id, pageBottom, startY: pageBottom + GAP, placed: placed.length, overlaps, positions: placed }
