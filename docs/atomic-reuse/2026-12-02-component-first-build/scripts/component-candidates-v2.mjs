// Read-only experiment: classify the repeated groups the capture already finds.
// Version 2 of component-candidates.mjs: heading level and list length no longer count as structure.
// Usage: node component-candidates-v2.mjs <capture folder>
// For each group of repeated siblings (components.json, kind molecule) it compares the
// whole subtree of every instance with the first one:
//   content  - only text, image url/alt or link href differ  -> one component, these become properties
//   variant  - same structure, some visual style differs     -> one component with a variant
//   distinct - the structure differs below the first level   -> not the same component
// It also counts wrapper layers: a node with one child and no visual style of its own.
import { readFileSync } from "node:fs"
import { join } from "node:path"

const cap = process.argv[2]
const s = JSON.parse(readFileSync(join(cap, "structure.json"), "utf8"))
const cp = JSON.parse(readFileSync(join(cap, "computed.json"), "utf8")).nodes
const inv = JSON.parse(readFileSync(join(cap, "components.json"), "utf8"))
const N = s.nodes

const VISUAL = ["fontFamily","fontSize","fontWeight","lineHeight","letterSpacing","textTransform","color","backgroundColor",
  "paddingTop","paddingRight","paddingBottom","paddingLeft","rowGap","columnGap","flexDirection",
  "borderTopWidth","borderTopColor","borderTopLeftRadius","boxShadow"]
const visible = (n) => n && n.render?.display !== "none" && n.render?.visibility !== "hidden" && n.box?.width > 0 && n.box?.height > 0
const kids = (id) => (N[id]?.children ?? []).filter((c) => visible(N[c]))
// v2: a heading level (h1 or h2) is content, and a run of identical children is a list of any length.
const tagOf = (id) => (/^h[1-6]$/.test(N[id].tag) ? "heading" : N[id].tag)
const shape = (id) => {
  const parts = kids(id).map(shape)
  const runs = parts.filter((p, i) => p !== parts[i - 1])
  return `${tagOf(id)}(${runs.map((p) => (parts.filter((q) => q === p).length > 1 ? p + "*" : p)).join(",")})`
}
const text = (id) => (N[id].content ?? []).filter((p) => typeof p === "string").join("").trim()
const walk = (id, path = "0", out = []) => { out.push([path, id]); kids(id).forEach((c, i) => walk(c, `${path}.${i}`, out)); return out }
const count = (id) => walk(id).length

function isWrapper(id) {
  const n = N[id], c = cp[id] ?? {}
  if (kids(id).length !== 1 || text(id)) return false
  const paint = (c.backgroundColor && !/rgba\(0, 0, 0, 0\)|transparent/.test(c.backgroundColor)) || (c.backgroundImage && c.backgroundImage !== "none")
  const border = parseFloat(c.borderTopWidth || "0") > 0
  const pad = ["paddingTop","paddingRight","paddingBottom","paddingLeft"].some((k) => parseFloat(c[k] || "0") > 0)
  return !paint && !border && !pad && !n.media?.length && !n.href
}

const groups = inv.definitions.filter((d) => d.kind === "molecule").map((d) => {
  const [first, ...rest] = d.instanceIds
  const base = walk(first)
  let verdict = "content"; const props = new Set(); const styleDiffs = new Set()
  for (const other of rest) {
    if (shape(other) !== shape(first)) { verdict = "distinct"; continue }
    const o = walk(other)
    base.forEach(([path, a], i) => {
      const b = o[i]?.[1]
      if (!b) return
      if (text(a) !== text(b)) props.add(`text@${path}`)
      if ((N[a].media?.[0]?.url ?? "") !== (N[b].media?.[0]?.url ?? "")) props.add(`image@${path}`)
      if ((N[a].href ?? "") !== (N[b].href ?? "")) props.add(`link@${path}`)
      for (const k of VISUAL) if ((cp[a]?.[k] ?? "") !== (cp[b]?.[k] ?? "")) styleDiffs.add(`${k}@${path}`)
    })
  }
  if (verdict !== "distinct" && styleDiffs.size) verdict = "variant"
  const box = N[first].box
  const wrappers = base.filter(([, id]) => isWrapper(id)).length
  return { id: d.id, n: d.instanceIds.length, tag: N[first].tag, size: `${Math.round(box.width)}x${Math.round(box.height)}`,
    label: (inv.records.find((r) => r.nodeId === first)?.label ?? "").slice(0, 40),
    layersEach: count(first), wrappersEach: wrappers, verdict, props: [...props].length, styleDiffs: [...styleDiffs].slice(0, 4) }
})

// Nesting: which groups sit inside an instance of another group.
const inside = (child, parent) => { for (let p = N[child]?.parentId; p; p = N[p]?.parentId) if (p === parent) return true; return false }
for (const g of groups) {
  const d = inv.definitions.find((x) => x.id === g.id)
  g.contains = groups.filter((h) => h.id !== g.id && inv.definitions.find((x) => x.id === h.id).instanceIds.some((c) => inside(c, d.instanceIds[0]))).map((h) => h.id)
  const btn = inv.records.filter((r) => r.kind === "button" && inside(r.nodeId, d.instanceIds[0])).map((r) => r.signatureId)
  if (btn.length) g.contains.push(...new Set(btn.map((b) => `button ${b}`)))
}

const all = Object.keys(N).filter((id) => visible(N[id]))
console.log(`visible nodes ${all.length}, wrapper nodes ${all.filter(isWrapper).length}`)
console.log("| group | copies | tag | size | first label | layers each | wrappers each | verdict | content props | style diffs | contains |")
console.log("|---|---|---|---|---|---|---|---|---|---|---|")
for (const g of groups) console.log(`| ${g.id} | ${g.n} | ${g.tag} | ${g.size} | ${g.label} | ${g.layersEach} | ${g.wrappersEach} | ${g.verdict} | ${g.props} | ${g.styleDiffs.join(" ") || "none"} | ${g.contains.join(", ") || "none"} |`)
const tally = groups.reduce((t, g) => ((t[g.verdict] = (t[g.verdict] || 0) + 1), t), {})
console.log("verdicts", JSON.stringify(tally))

// Cross-parent merge: groups whose first instances share the full structure and visual style
// are the same component, even when they sit under different parents (e.g. footer link columns).
const deepKey = (id) => walk(id).map(([p, n]) => `${p}:${N[n].tag}:${VISUAL.map((k) => cp[n]?.[k] ?? "").join("|")}`).join(";")
const merged = new Map()
for (const g of groups) {
  const first = inv.definitions.find((x) => x.id === g.id).instanceIds[0]
  const k = deepKey(first)
  merged.set(k, [...(merged.get(k) ?? []), `${g.id}(${g.n})`])
}
console.log(`groups ${groups.length} -> after cross-parent merge ${merged.size}`)
for (const v of merged.values()) if (v.length > 1) console.log("same component:", v.join(" + "))
