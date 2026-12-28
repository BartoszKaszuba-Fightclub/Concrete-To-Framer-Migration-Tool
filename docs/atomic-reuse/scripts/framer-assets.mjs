// Groups the design tokens of one captured page the way the Framer Assets panel groups them:
//   components (buttons, navigation, cards, templates, forms, specials), textStyles, linkStyles, colors, vectors.
// The Atomic Design level (molecule or organism) does not decide the folder. Search bars go to navigation;
// a repeated group that fits no other folder goes to specials (author's decision, 2026-12-09).
// This is the grouping of the Assets panel in a real Framer project, as the author checked it on 2026-12-09.
// Read-only: it reads the capture and the existing tokens.json and writes one new file.
// Usage: node framer-assets.mjs <capture folder> <tokens.json> <output.json>
import { readFileSync, writeFileSync } from "node:fs"
import { join } from "node:path"

const [cap, tokensPath, outPath] = process.argv.slice(2)
const S = JSON.parse(readFileSync(join(cap, "structure.json"), "utf8"))
const C = JSON.parse(readFileSync(join(cap, "computed.json"), "utf8")).nodes
const INV = JSON.parse(readFileSync(join(cap, "components.json"), "utf8"))
const T = JSON.parse(readFileSync(tokensPath, "utf8"))
const N = S.nodes

// ---------- helpers ----------
const visible = (id) => {
  const n = N[id]
  return !!n && n.render?.display !== "none" && n.render?.visibility !== "hidden" && n.box?.width > 0 && n.box?.height > 0
}
const kids = (id) => (N[id]?.children ?? []).filter(visible)
const desc = (id, out = []) => { for (const c of kids(id)) { out.push(c); desc(c, out) } return out }
const ancestors = (id) => { const a = []; for (let p = N[id]?.parentId; p; p = N[p]?.parentId) a.push(p); return a }
const inside = (id, tag) => ancestors(id).some((p) => N[p].tag === tag)
const text = (id) => [id, ...desc(id)].flatMap((d) => (N[d].content ?? []).filter((p) => typeof p === "string")).join(" ").replace(/\s+/g, " ").trim()
const size = (id) => `${Math.round(N[id].box.width)}x${Math.round(N[id].box.height)}`
const rgba = (css) => {
  const m = css?.match(/rgba?\(([^)]+)\)/)
  if (!m) return null
  const [r, g, b, a = "1"] = m[1].split(",").map((s) => s.trim())
  return `rgba(${r}, ${g}, ${b}, ${Number(a)})`
}
const colourName = new Map(T.colours.map((c) => [c.framer.light, c.name]))
const colourOf = (css) => colourName.get(rgba(css)) ?? null
const transparent = (css) => !css || /rgba\(0, 0, 0, 0\)|transparent/.test(css)
const short = (s, n = 40) => (s.length > n ? s.slice(0, n - 1) + "…" : s)
const cls = (id) => (N[id].classes ?? []).join(".")

// ---------- colors: tokens.json colours plus where each one is used ----------
const use = new Map(T.colours.map((c) => [c.name, { text: 0, background: 0, border: 0 }]))
for (const id of Object.keys(N).filter(visible)) {
  const c = C[id]
  if (!c) continue
  const add = (css, k) => { const n = colourOf(css); if (n) use.get(n)[k]++ }
  if (text(id) && (N[id].content ?? []).some((p) => typeof p === "string" && p.trim())) add(c.color, "text")
  if (!transparent(c.backgroundColor)) add(c.backgroundColor, "background")
  if (parseFloat(c.borderTopWidth) > 0) add(c.borderTopColor, "border")
}
const colors = T.colours.map((c) => ({ name: c.name, value: c.framer.light, usedAs: use.get(c.name), framer: c.framer }))

// ---------- colour roles: background plus primary, secondary and tertiary by the 60-30-10 rule ----------
// Painted area per fill colour: an element's box counts for its own fill and is taken off the fill it covers.
// Images are not measured; they count as the fill they sit on.
const area = new Map()
const paint = (id, under) => {
  if (!visible(id)) return
  const bg = C[id]?.backgroundColor
  const own = transparent(bg) ? null : colourOf(bg) ?? rgba(bg)
  if (own) {
    const a = N[id].box.width * N[id].box.height
    area.set(own, (area.get(own) ?? 0) + a)
    if (under) area.set(under, area.get(under) - a)
  }
  for (const c of N[id].children ?? []) paint(c, own ?? under)
}
for (const r of S.roots) paint(r, null)
const totalArea = [...area.values()].filter((v) => v > 0).reduce((t, v) => t + v, 0)
const ranked = [...area.entries()].filter(([, v]) => v > 0).sort((x, y) => y[1] - x[1])
  .map(([color, v]) => ({ color, share: Math.round((1000 * v) / totalArea) / 10 }))
const TARGET = { primary: 60, secondary: 30, tertiary: 10 }
const colorRoles = {
  rule: "60-30-10: primary about 60 %, secondary about 30 %, tertiary (accent) about 10 % of the painted area",
  background: ranked[0] ? { color: ranked[0].color, share: ranked[0].share, why: "largest painted area, the colour behind the content" } : null,
  ...Object.fromEntries(["primary", "secondary", "tertiary"].map((role, i) => [role, ranked[i] ? { color: ranked[i].color, share: ranked[i].share, target: TARGET[role] } : null])),
  // Two roles whose shares lie within 5 points of each other cannot be told apart by area alone. Reason: arbitrary.
  needsCheck: ranked.slice(0, 3).flatMap((r, i, a) => (i && a[i - 1].share - r.share < 5 ? [`${a[i - 1].color} and ${r.color} differ by ${(a[i - 1].share - r.share).toFixed(1)} points`] : [])),
  ranked,
}

// ---------- text styles: tokens.json text styles ----------
const textStyles = T.textStyles.map((t) => ({ name: t.name, roles: t.roles, framer: t.framer }))

// ---------- buttons: one entry per button signature ----------
const buttonRecords = INV.records.filter((r) => r.kind === "button")
const buttonNodes = new Set(buttonRecords.map((r) => r.nodeId))
const isInButton = (id) => [id, ...ancestors(id)].some((p) => buttonNodes.has(p) || N[p].tag === "button")
const bySig = new Map()
for (const r of buttonRecords) bySig.set(r.signatureId, [...(bySig.get(r.signatureId) ?? []), r])
const buttons = [...bySig.entries()].map(([sig, rs]) => {
  const id = rs[0].nodeId, c = C[id] ?? {}
  const hasIcon = desc(id).some((d) => ["svg", "i", "img"].includes(N[d].tag))
  return {
    id: sig, count: rs.length, tag: N[id].tag, size: size(id),
    labels: [...new Set(rs.map((r) => r.label).filter(Boolean))].slice(0, 4),
    kind: rs.every((r) => !r.label) ? "icon button" : hasIcon ? "button with icon" : "text button",
    style: {
      fill: transparent(c.backgroundColor) ? null : colourOf(c.backgroundColor) ?? rgba(c.backgroundColor),
      text: colourOf(c.color), border: parseFloat(c.borderTopWidth) > 0 ? `${c.borderTopWidth} ${colourOf(c.borderTopColor)}` : null,
      radius: c.borderTopLeftRadius, padding: [c.paddingTop, c.paddingRight, c.paddingBottom, c.paddingLeft].join(" "),
      font: `${c.fontFamily?.split(",")[0]} ${c.fontSize} ${c.fontWeight}`,
    },
    nodeIds: rs.map((r) => r.nodeId),
  }
})

// ---------- navigation: header (with its nav bar) and footer, with their repeated link groups ----------
// The header can measure 0 px high while its fixed nav bar is visible, so the header counts when a descendant is visible.
const shellIds = Object.keys(N).filter((id) => ["header", "footer"].includes(N[id].tag) && desc(id).length > 0 && !ancestors(id).some((p) => ["header", "footer"].includes(N[p].tag)))
const molecules = INV.definitions.filter((d) => d.kind === "molecule")
const shellOf = (id) => shellIds.find((s) => s === id || ancestors(id).includes(s)) ?? null
const navigation = shellIds.map((id) => ({
  id, tag: N[id].tag,
  role: N[id].tag === "header" ? "navigation bar" : "footer",
  size: size(desc(id).find((d) => N[d].tag === "nav") ?? id),
  links: desc(id).filter((d) => N[d].tag === "a").length,
  linkGroups: molecules.filter((m) => shellOf(m.instanceIds[0]) === id).map((m) => ({ id: m.id, count: m.instanceIds.length, tag: N[m.instanceIds[0]].tag, first: short(text(m.instanceIds[0]), 30) })),
}))

// ---------- templates: the page sections a page is assembled from (the section elements of main) ----------
const main = Object.keys(N).find((id) => N[id].tag === "main")
const sectionSig = new Map(molecules.flatMap((m) => m.instanceIds.map((i) => [i, m.id])))
const sectionIds = desc(main).filter((id) => N[id].tag === "section")
const templates = sectionIds.map((id, i) => {
  const heading = desc(id).find((d) => /^h[1-6]$/.test(N[d].tag))
  return {
    id, order: i + 1, size: size(id), theme: (N[id].classes ?? []).find((c) => c.includes("theme"))?.replace("ccm-container--theme-", "") ?? null,
    heading: heading ? short(text(heading)) : null,
    sameStructureAs: sectionSig.get(id) ?? null,
  }
})

// ---------- cards: repeated groups that hold text plus an image, heading, button or a "card" class ----------
// Groups as wide as the page (decoration wrappers) belong to sections; groups with only text are text blocks.
const cards = molecules.filter((m) => {
  const id = m.instanceIds[0], n = N[id]
  if (shellOf(id) || n.tag === "li" || n.tag === "section" || n.tag === "a") return false
  if (sectionIds.some((s) => s === id)) return false
  const d = desc(id)
  const media = d.some((x) => ["img", "picture", "svg"].includes(N[x].tag))
  const heading = d.some((x) => /^h[1-6]$/.test(N[x].tag))
  const button = d.some((x) => buttonNodes.has(x))
  const cardClass = [id, ...d].some((x) => (N[x].classes ?? []).includes("card"))
  const box = n.box
  return (media || heading || button || cardClass) && text(id).length > 0 && box.width < 0.95 * S.viewport.width && box.height >= 100
}).map((m) => {
  const id = m.instanceIds[0], d = desc(id)
  return {
    id: m.id, count: m.instanceIds.length, size: size(id), classes: short(cls(id), 50),
    has: { image: d.some((x) => ["img", "picture"].includes(N[x].tag)), heading: d.some((x) => /^h[1-6]$/.test(N[x].tag)), button: d.some((x) => buttonNodes.has(x)), link: d.some((x) => N[x].tag === "a") },
    first: short(text(id), 40), nodeIds: m.instanceIds,
  }
})

// ---------- search bars: a search field or a form with role or class "search"; they go to navigation ----------
const isSearch = (id) => N[id].field?.type === "search" || N[id].role === "search" || (N[id].classes ?? []).some((c) => /search/i.test(c))
const searchIds = Object.keys(N).filter((id) => visible(id) && ["form", "input"].includes(N[id].tag) && (isSearch(id) || desc(id).some(isSearch)))
const searchForms = new Set(searchIds.map((id) => (N[id].tag === "form" ? id : ancestors(id).find((p) => N[p].tag === "form") ?? id)))
navigation.push(...[...searchForms].map((id) => ({ id, tag: N[id].tag, role: "search bar", size: size(id), links: 0, linkGroups: [] })))

// ---------- forms ----------
const forms = Object.keys(N).filter((id) => N[id].tag === "form" && visible(id) && !searchForms.has(id)).map((id) => {
  const d = desc(id)
  const fields = d.filter((x) => ["input", "textarea", "select"].includes(N[x].tag))
  return {
    id, size: size(id), inShell: shellOf(id) ? N[shellOf(id)].tag : null,
    fields: fields.map((x) => ({ tag: N[x].tag, type: N[x].field?.type ?? null, placeholder: N[x].field?.placeholder ?? "" })),
    labels: d.filter((x) => N[x].tag === "label").map((x) => text(x)),
    submit: d.filter((x) => N[x].tag === "button" || N[x].field?.type === "submit").map((x) => text(x) || "(no text)"),
    hiddenFields: (N[id].children ?? []).flatMap((c) => [c, ...(N[c].children ?? [])]).filter((x) => ["input", "textarea"].includes(N[x]?.tag) && !visible(x)).length,
  }
})

// ---------- link styles: text links that are not buttons, one style per colour ----------
// A link of 2 px or less is a visually hidden skip link and is left out.
const textLinks = Object.keys(N).filter((id) => visible(id) && N[id].box.width > 2 && N[id].tag === "a" && !isInButton(id) && text(id))
const linkGroups = new Map()
for (const id of textLinks) {
  const k = rgba(C[id]?.color)
  linkGroups.set(k, [...(linkGroups.get(k) ?? []), id])
}
const linkStyles = [...linkGroups.entries()].sort((a, b) => b[1].length - a[1].length).map(([value, ids]) => ({
  name: `link/${colourOf(value)?.replace("color/", "") ?? value}`,
  color: colourOf(value), value, count: ids.length,
  where: Object.entries(ids.reduce((t, i) => { const s = shellOf(i); const k = s ? N[s].tag : "main"; t[k] = (t[k] ?? 0) + 1; return t }, {})).map(([k, v]) => `${k} ${v}`).join(", "),
  examples: [...new Set(ids.map(text))].slice(0, 3).map((s) => short(s, 30)),
  hoverColor: "not captured", underline: "not captured",
}))

// ---------- vectors: inline SVGs (deduplicated by markup) and icon-font icons ----------
const svgGroups = new Map()
for (const id of Object.keys(N).filter((i) => N[i].tag === "svg" && visible(i))) {
  const k = (N[id].markup ?? "").replace(/\s+/g, " ")
  svgGroups.set(k, [...(svgGroups.get(k) ?? []), id])
}
const iconGroups = new Map()
for (const id of Object.keys(N).filter((i) => N[i].tag === "i" && visible(i) && (N[i].classes ?? []).some((c) => c.startsWith("fa")))) {
  const k = N[id].classes.filter((c) => /^fa-(?!sharp|solid|brands|regular|spin)/.test(c)).join(" ")
  iconGroups.set(k, [...(iconGroups.get(k) ?? []), id])
}
const vectors = [
  ...[...svgGroups.entries()].map(([markup, ids], i) => ({
    name: `vector/svg-${i + 1}`, source: "inline svg", count: ids.length, size: size(ids[0]),
    context: N[N[ids[0]].parentId]?.tag ?? null, markup, nodeIds: ids,
  })),
  ...[...iconGroups.entries()].map(([icon, ids]) => ({
    name: `vector/${icon.replace(/^fa-/, "")}`, source: "icon font (Font Awesome), no SVG markup in the capture", count: ids.length, size: size(ids[0]),
    context: N[N[ids[0]].parentId]?.tag ?? null, markup: null, nodeIds: ids,
  })),
]

// ---------- specials: repeated groups that fit no other folder ----------
// Left out: groups in the header or footer (navigation), cards, sections and page-wide wrappers (templates),
// buttons, and groups inside a form.
const cardIds = new Set(cards.map((c) => c.id))
const specials = molecules.filter((m) => {
  const id = m.instanceIds[0]
  if (cardIds.has(m.id) || shellOf(id) || sectionIds.includes(id)) return false
  if (N[id].box.width >= 0.95 * S.viewport.width) return false
  if (buttonNodes.has(id) || N[id].tag === "a" && desc(id).some((d) => N[d].tag === "svg")) return false
  if (ancestors(id).some((p) => N[p].tag === "form")) return false
  return true
}).map((m) => ({ id: m.id, count: m.instanceIds.length, size: size(m.instanceIds[0]), classes: short(cls(m.instanceIds[0]), 50), first: short(text(m.instanceIds[0]), 40), nodeIds: m.instanceIds }))

// ---------- write ----------
const doc = {
  source: { url: S.url, viewport: S.viewport, capture: cap, tokens: tokensPath },
  components: { buttons, navigation, cards, templates, forms, specials },
  textStyles, linkStyles, colors, colorRoles, vectors,
}
writeFileSync(outPath, JSON.stringify(doc, null, 2) + "\n")

const line = (k, v) => console.log(`${k.padEnd(22)} ${v}`)
line("buttons", `${buttons.length} styles, ${buttonRecords.length} buttons`)
line("navigation", navigation.map((n) => `${n.role} (${n.links} links, ${n.linkGroups.length} link groups)`).join("; "))
line("cards", `${cards.length} card types, ${cards.reduce((t, c) => t + c.count, 0)} cards`)
line("templates", `${templates.length} page sections, ${new Set(templates.map((s) => s.sameStructureAs ?? s.id)).size} repeated structures`)
line("forms", forms.map((f) => `${f.fields.filter((x) => x.type !== "hidden").length} visible fields in ${f.inShell ?? "main"}`).join("; ") || "none")
line("specials", specials.map((x) => `${x.id} x${x.count} ${x.size} "${x.first}"`).join("; ") || "none")
line("text styles", textStyles.length)
line("link styles", `${linkStyles.length} (${textLinks.length} text links)`)
line("colors", colors.length)
line("colour roles", ["background", "primary", "secondary", "tertiary"].map((r) => `${r} ${colorRoles[r]?.color} ${colorRoles[r]?.share}%`).join(", "))
if (colorRoles.needsCheck.length) line("  needs check", colorRoles.needsCheck.join("; "))
line("vectors", `${vectors.length} (${svgGroups.size} svg, ${iconGroups.size} icon-font)`)
console.log("\nbuttons"); for (const b of buttons) console.log(" ", b.id, b.count, b.kind, b.size, JSON.stringify(b.labels), JSON.stringify(b.style))
console.log("cards"); for (const c of cards) console.log(" ", c.id, c.count, c.size, c.classes, JSON.stringify(c.has), "|", c.first)
console.log("templates"); for (const s of templates) console.log(" ", s.order, s.id, s.size, s.theme, s.sameStructureAs, "|", s.heading)
console.log("navigation"); for (const n of navigation) console.log(" ", n.role, n.size, JSON.stringify(n.linkGroups.map((g) => `${g.id}x${g.count}`)))
console.log("forms"); for (const f of forms) console.log(" ", JSON.stringify(f))
console.log("link styles"); for (const l of linkStyles) console.log(" ", l.name, l.count, l.where, JSON.stringify(l.examples))
console.log("vectors"); for (const v of vectors) console.log(" ", v.name, v.count, v.size, v.context, v.source.slice(0, 12))
console.log("colors"); for (const c of colors) console.log(" ", c.name, JSON.stringify(c.usedAs))
