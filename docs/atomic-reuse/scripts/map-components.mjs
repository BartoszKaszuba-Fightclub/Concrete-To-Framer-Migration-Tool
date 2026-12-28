// Milestone 3: map every block of the page to the nearest Basis component (R2 script route),
// decide copy-adjust, variant or new component (R1), pick a folder (R4) and a CMS plan (R9).
// Usage: node docs/atomic-reuse/scripts/map-components.mjs
// Output: Database/atomic/<site>/components-plan.json
//         MODE=basis: Database/atomic/<site>/components-plan-basis.json (Basis first, see toBasis below)
import fs from "node:fs"
import { loadCapture, visibleFn, hasOwnText, textOf, writeOut, SITE, BASE } from "./capture-lib.mjs"

const t0 = Date.now()
const { N } = loadCapture(BASE)
const vis = visibleFn(N)
const catalog = JSON.parse(fs.readFileSync("Database/basis/catalog.json"))
// The repeated groups (buttons, cards, sections) come from framer-assets.mjs, run on the 1440 base capture:
//   node docs/atomic-reuse/scripts/framer-assets.mjs Database/digest/nesting/<site>/1440/default \
//     Database/digest/tokens/<site>/1200/tokens.json Database/atomic/<site>/framer-assets-1440.json
// (tokens.json only supplies the colour names; no 1440 tokens.json exists.) The groups are the same as in the
// old 1200 file (checked 2026-12-10: 20 of 20 groups with identical node ids). Override with ASSETS=<path>.
const assets = JSON.parse(fs.readFileSync(process.env.ASSETS || `Database/atomic/${SITE}/framer-assets-${BASE}.json`))
const PLAN_COLLECTION_LIMIT = Number(process.env.CMS_LIMIT || 2) // Basic plan: 2 collections

const desc = id => { const out = []; const q = [id]; while (q.length) { const x = q.shift(); out.push(x); for (const c of N[x]?.children || []) q.push(c) } return out }
function slotsOf(id) {
  const s = { text: 0, image: 0, link: 0, icon: 0, layers: 0 }
  for (const d of desc(id)) {
    const n = N[d]; if (!n || !vis(d)) continue
    s.layers++
    if (hasOwnText(n) && textOf(N, d).trim()) s.text++
    if (n.tag === "img") s.image++
    if (n.tag === "a" && n.href) s.link++
    if (n.tag === "svg" || n.tag === "i") s.icon++
  }
  return s
}
const dist = (a, b) => Math.abs(a.text - (b.text || 0)) + 2 * Math.abs(a.image - (b.image || 0)) + Math.abs(Math.min(a.link, 1) - Math.min(b.link || 0, 1)) + Math.abs(Math.min(a.icon, 1) - Math.min(b.icon || 0, 1))
const candidates = (slots, folder) => catalog.components.filter(c => !folder || c.folder === folder)
  .map(c => ({ id: c.id, name: c.name, score: dist(slots, c.slots), layers: c.layers }))
  .sort((a, b) => a.score - b.score || Math.abs(a.layers - slots.layers) - Math.abs(b.layers - slots.layers)).slice(0, 3)

const blocks = []
// Buttons: text buttons with a fill become variants of one copied Primary Button (R1: same layers, other values).
const btnVariant = { "sig-001": "M", "sig-002": "L", "sig-004": "Dark" }
for (const b of assets.components.buttons) {
  const slots = slotsOf(b.nodeIds[0])
  const cands = candidates(slots, "Buttons")
  const text = b.kind === "text button"
  blocks.push({
    id: b.id, kind: "button", folder: "Buttons", count: b.count, nodeIds: b.nodeIds, size: b.size, slots, candidates: cands,
    decision: text ? "copy-adjust" : "new",
    component: text ? "Primary Button" : "Icon Button",
    basis: text ? "z9dmxKTeC" : null,
    variant: text ? btnVariant[b.id] || "L" : null,
    why: text ? "Same layers as the Basis Primary Button (a frame with one text and optional icons); size, font, radius and fill differ, so the difference is a variant (R1)." :
      `Only an icon and a 1 px border; the nearest Basis candidate ${cands[0].name} has another structure, so a new component (R1).`
  })
}
// Cards: repeated groups become new components in Cards, built from the first occurrence.
const cmsOrder = [...assets.components.cards].sort((a, b) => b.count - a.count)
const collections = new Set(cmsOrder.filter(c => c.count >= 4).slice(0, PLAN_COLLECTION_LIMIT).map(c => c.id))
const allCardNodes = new Set(assets.components.cards.flatMap(c => c.nodeIds))
const sameShape = c => { const k = JSON.stringify(slotsOf(c.nodeIds[0])); return c.nodeIds.every(id => JSON.stringify(slotsOf(id)) === k) }
for (const c of assets.components.cards) {
  const slots = slotsOf(c.nodeIds[0])
  const nests = c.nodeIds.some(id => desc(id).slice(1).some(d => allCardNodes.has(d)))
  if (nests || !sameShape(c)) {
    blocks.push({ id: c.id, kind: "card", folder: null, count: c.count, nodeIds: c.nodeIds, size: c.size, slots, decision: "inline",
      why: nests ? "The group holds another repeated group, so it is a layout column, not a card: built inline in its section." : "The occurrences have different content slots, so they are not one component: built inline in its section." })
    continue
  }
  const cands = candidates(slots, "Cards")
  blocks.push({
    id: c.id, kind: "card", folder: "Cards", count: c.count, nodeIds: c.nodeIds, size: c.size, slots, candidates: cands,
    decision: "new", component: `Card ${c.id.replace("sig-", "")}`,
    why: `Nearest Basis card ${cands[0].name} (distance ${cands[0].score}) has another layer tree; adding layers means a new component (R1). Variables are named after the Basis Card variables.`,
    cms: collections.has(c.id) ? { collection: `Cards ${c.id.replace("sig-", "")}`, items: c.count, why: "Repeated, editor-owned content with 4 or more items (R9)" } :
      { collection: null, why: c.count >= 4 ? `Collection limit ${PLAN_COLLECTION_LIMIT} reached` : "Fewer than 4 items: component properties (R9)" }
  })
}
for (const n of assets.components.navigation) {
  const slots = slotsOf(n.id), folder = ["header", "footer"].includes(n.tag) ? "Navigation" : "Templates"
  const cands = candidates(slots, n.tag === "header" ? "Navigation" : null)
  const basisName = n.tag === "header" ? "Navigation" : "Footer"
  blocks.push({
    id: n.id, kind: n.tag, folder, nodeIds: [n.id], size: n.size, slots, candidates: cands,
    nearestBasis: basisName, decision: "new", component: n.tag === "header" ? "Header" : "Footer",
    why: `The Basis ${basisName} (a slot-free shell with nested Nav Links) differs in layer tree; rebuilt from the source as a new component, recorded as a deviation from the plan, which asked to start from the Basis ${basisName}.`
  })
}
for (const t of assets.components.templates) {
  blocks.push({ id: t.id, kind: "section", folder: "Templates", nodeIds: [t.id], size: t.size, slots: slotsOf(t.id), decision: "new", component: `Section ${t.order} ${t.heading.split(" ").slice(0, 3).join(" ")}`.replace(/[^\w ]/g, "").trim(), why: "Page sections are components in Templates, built as Section > Container > Content (R5)." })
}
// MODE=basis (plan, Decisions "Basis first", work order item 18): every block except a section starts from its
// nearest Basis component, copied and adjusted (decision "copy-adjust" always). Written to components-plan-basis.json;
// the default run and its components-plan.json stay as they are (the baseline of the time comparison).
const MODE = process.env.MODE || "default"
if (MODE === "basis") toBasis(blocks)
const summary = blocks.reduce((a, b) => (a[b.decision] = (a[b.decision] || 0) + 1, a), {})
const out = { site: SITE, generated: new Date().toISOString().slice(0, 10), ms: Date.now() - t0, mode: MODE === "basis" ? "basis" : undefined, collectionLimit: PLAN_COLLECTION_LIMIT, summary, blocks }
writeOut(MODE === "basis" ? "components-plan-basis.json" : "components-plan.json", out)
console.log(`components-plan: ${blocks.length} blocks`, summary, `${out.ms} ms`)
for (const b of blocks) console.log(b.id, b.kind, b.decision, b.component, b.variant || "", b.basisName ? `<- ${b.basisName} score ${b.score} layers ${b.layerDiff >= 0 ? "+" : ""}${b.layerDiff}` : "", "->", (b.candidates || []).map(c => `${c.name}(${c.score})`).join(", "), b.cms?.collection || "")

// ---------- MODE=basis ----------
// Rules (plan, Decisions "Basis first"): header -> Navigation, footer -> Footer, cards -> nearest Cards component,
// icon button -> nearest Buttons component with an icon, form -> Form. Score = the slot distance above (dist);
// layerDiff = source layers minus Basis layers (positive: layers to add, negative: layers to hide or remove).
function toBasis(blocks) {
  const byName = n => catalog.components.find(c => c.name === n)
  const pick = (b, c, rule) => {
    b.decision = "copy-adjust"; b.folder ||= c.folder
    b.basis = c.id; b.basisName = c.name; b.basisUrl = c.url
    b.score = dist(b.slots, c.slots); b.layerDiff = b.slots.layers - c.layers; b.basisLayers = c.layers
    b.rule = rule
  }
  for (const b of blocks) {
    if (b.kind === "section") continue
    if (b.kind === "button" && b.component === "Primary Button") { pick(b, byName("Primary Button"), "text button -> Primary Button (variant per size, as in the default run)"); continue }
    if (b.kind === "button") {
      // nearest Buttons component that has an icon slot (Social Button: a frame with one icon)
      const c = byName(candidates(b.slots, "Buttons").find(x => byName(x.name).slots.icon > 0)?.name || "Social Button")
      pick(b, c, "icon button -> nearest Buttons component with an icon"); b.why = `Copied from the Basis ${c.name} (one icon in a frame); the icon becomes the Icon property, the border and size are adjusted.`
      continue
    }
    if (b.kind === "card" && b.decision === "inline") {
      // a Bootstrap row or column holding text and other groups: layout of its section, not a part (see the hand-back)
      b.decision = "layout"; b.folder = null
      b.why += " Basis mode: a layout row or column of its section (Section > Container > Content), not a component; the groups inside it are instances."
      continue
    }
    if (b.kind === "card") { const c = byName(b.candidates[0].name); pick(b, c, "card -> nearest Cards component"); b.why = `Copied from the Basis ${c.name} (distance ${b.score}) and adjusted: matching layers reused, missing layers added, surplus layers removed.`; continue }
    if (b.kind === "header") { pick(b, byName("Navigation"), "header -> Navigation"); b.why = "Copied from the Basis Navigation and adjusted to the captured header."; continue }
    if (b.kind === "footer") { pick(b, byName("Footer"), "footer -> Footer"); b.why = "Copied from the Basis Footer and adjusted to the captured footer; the newsletter form inside it is an instance of the form component."; continue }
  }
  // forms (framer-assets forms): form -> Form when the catalog has one
  const form = byName("Form")
  for (const f of assets.components.forms || []) {
    if (!form) break
    const slots = slotsOf(f.id)
    const b = { id: f.id, kind: "form", folder: "Forms", count: 1, nodeIds: [f.id], size: f.size, slots, candidates: candidates(slots, "Forms"), component: "Newsletter Form", inShell: f.inShell }
    pick(b, form, "form -> Form"); b.why = `Copied from the Basis Form; fields and labels adjusted to the captured form (${f.fields.length} visible field).`
    blocks.splice(blocks.findIndex(x => x.kind === f.inShell), 0, b)
  }
  // specials (framer-assets specials): text columns repeated in a row; layout as the inline cards above
  for (const sp of assets.components.specials || []) {
    blocks.push({ id: sp.id, kind: "special", folder: null, count: sp.count, nodeIds: sp.nodeIds, size: sp.size, slots: slotsOf(sp.nodeIds[0]), decision: "layout",
      why: "Two text columns of one row (Bootstrap col-lg-6): layout of the section, not a component." })
  }
}
