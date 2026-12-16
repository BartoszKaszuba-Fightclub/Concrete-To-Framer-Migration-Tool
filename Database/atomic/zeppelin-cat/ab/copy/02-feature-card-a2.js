// Copy Basis "Feature Card" as "Feature Card A2". Run with the Framer exec tool, unchanged. Save the result as 02-feature-card-a2.tree.json.
const COPY = {"name":"Feature Card A2","basis":"Feature Card","url":"https://framer.com/m/Feature-Card-YsorSV.js@rBdDS7ggM9j4IHb3VgAj"}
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
