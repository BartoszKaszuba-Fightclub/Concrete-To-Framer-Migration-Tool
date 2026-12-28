#!/usr/bin/env node
// Writes one small Framer program per component that the mapper chose to start from Basis.
// Each program copies the Basis component into the open project (install, make local on a page's primary
// breakpoint, nested Basis parts made local too), renames the copy, and returns its full layer tree, which
// the runner saves as copies/<file>.tree.json for the component worker. The program adjusts nothing:
// the component worker decides every change (hard rule: the agent adjusts, not a script).
//
// Input:  Database/atomic/<site>/components.json   (written by the mapper agent, MAPPER.md)
//         Database/basis/catalog.json               (Basis share urls)
// Output: Database/atomic/<site>/copy/NN-<file>.js  and copy/index.json
// Usage:  SITE=<site> node docs/atomic-reuse/scripts/kit/copy-programs.mjs
import fs from "node:fs"
import path from "node:path"

const SITE = process.env.SITE
if (!SITE) { console.error("Set SITE to the site folder name under Database/atomic/"); process.exit(2) }
const OUT = path.join("Database/atomic", SITE)
// PLAN and OUTDIR override the defaults (used for comparison runs that keep their own plan)
const plan = JSON.parse(fs.readFileSync(process.env.PLAN || path.join(OUT, "components.json"), "utf8"))
const OUTDIR = process.env.OUTDIR || OUT
const catalog = JSON.parse(fs.readFileSync("Database/basis/catalog.json", "utf8"))
const urlOf = Object.fromEntries(catalog.components.map(c => [c.name, c.url]))
const file = s => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40)

const BODY = String.raw`
const { tree } = api
const all = t => tree.getNodesOfTypes(t)
const T0 = Date.now(), LOG = []
const err = e => String(e?.message || e).slice(0, 200)
// Host for the temporary instance: the primary breakpoint of the first page, never a frame inside a component
const page = all("WebPageNode")[0]
const ps = await tree.serialize(page.id, { depth: 1, attributeFilter: ["name", "$isPrimary"] })
const host = (ps.children || []).find(c => c.$isPrimary) || (ps.children || [])[0]
let seq = 0   // every insert needs a new id within one program
async function makeLocal(componentRef) {
  const inst = tree.insert("ComponentInstanceNode", "tmp-copy-" + (++seq), { parent: host.id, component: componentRef })
  try { return await tree.makeExternalComponentLocal(inst.id, { replaceAll: true }) }
  finally { try { tree.remove(inst.id) } catch (e) {} }
}
let comp = all("ComponentNode").find(c => c.name === COPY.name)
const existed = !!comp
if (!comp) {
  const lk = await api.modules.lookup(COPY.url)
  const installed = await tree.installComponent(lk.identifier)
  const id = await makeLocal(installed)
  tree.patch(id, { name: COPY.name })
  comp = tree.get(id)
}
// nested Basis parts that are still external become local (at most 4 passes)
const nested = []
for (let pass = 0; pass < 4; pass++) {
  const locals = new Set(all("ComponentNode").map(c => c.id))
  const ext = new Set()
  for (const n of tree.walk(comp.id)) if (n.type === "ComponentInstanceNode" && n.component && !locals.has(n.component)) ext.add(n.component)
  if (!ext.size) break
  for (const ref of ext) try { const id = await makeLocal(ref); nested.push(tree.get(id)?.name || id) } catch (e) { LOG.push("nested make-local " + ref + ": " + err(e)) }
}
// the layer tree for the worker, without canvas-only keys
const drop = new Set(["$rect", "$scopeId", "$groundNodeId", "$truncated", "$descendantCount", "userSelect", "tapHighlightColor", "draggable", "constraintsLocked"])
const clean = n => { if (Array.isArray(n)) return n.map(clean); if (!n || typeof n !== "object") return n; const o = {}; for (const [k, v] of Object.entries(n)) if (!drop.has(k)) o[k] = clean(v); return o }
const ser = await tree.serialize(comp.id, { depth: 99 })
return JSON.stringify({ ms: Date.now() - T0, name: COPY.name, basis: COPY.basis, componentId: comp.id, existed, nested, log: LOG, tree: clean(ser) })
`

const items = (plan.components || []).filter(c => c.basis)
const missing = items.filter(c => !urlOf[c.basis])
if (missing.length) { console.error("Not in the Basis catalogue: " + missing.map(c => c.name + " <- " + c.basis).join(", ")); process.exit(1) }
const dir = path.join(OUTDIR, "copy")
fs.mkdirSync(dir, { recursive: true })
const index = []
items.forEach((c, i) => {
  const nn = String(i + 1).padStart(2, "0"), f = `${nn}-${file(c.name)}`
  const copy = { name: c.name, basis: c.basis, url: urlOf[c.basis] }
  fs.writeFileSync(path.join(dir, f + ".js"), `// Copy Basis "${c.basis}" as "${c.name}". Run with the Framer exec tool, unchanged. Save the result as ${f}.tree.json.\nconst COPY = ${JSON.stringify(copy)}\n` + BODY.trim() + "\n")
  index.push({ file: f + ".js", tree: f + ".tree.json", name: c.name, basis: c.basis })
})
fs.writeFileSync(path.join(dir, "index.json"), JSON.stringify(index, null, 2) + "\n")
console.log(`${index.length} copy programs in ${dir}`)
