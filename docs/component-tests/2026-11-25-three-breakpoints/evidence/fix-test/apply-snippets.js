// Framer-side snippets used in the fix test (branch fix-test-sweep, dm3en7h96).
// Run through the Framer MCP `exec` tool. Not part of the pipeline yet.
// PLAN = { "<capture id>": { k: "frame" | "text" | "leaf", o: [child capture ids in order] } }
//        taken from `layout-plan.mjs` output (fields kind, order) of the 1200 digest.
// PATCH = { "<capture id>": { width: "...", padding: "...", ... } } from responsive-patch.mjs.

const { tree } = api
const px = v => /px$/.test(String(v)) ? parseFloat(v) : null
const kindOf = n => n.type === "RichTextNode" ? "text" : (n.type === "FrameNode" ? "frame" : "leaf")

// Fix 1. Find the Framer layer for each capture id by position, not by layer name.
// A childless frame the plan does not have (for example "Spacer") is skipped.
async function resolve(primaryRootId, rootCaptureId, PLAN) {
  const map = {}
  const walk = async (fid, pid) => {
    const n = await tree.get(fid); map[pid] = fid
    let kids = []
    for (const c of n.children || []) kids.push(await tree.get(typeof c === "string" ? c : c.id))
    const want = PLAN[pid].o
    if (kids.length > want.length) {
      kids = kids.filter(k => !(kindOf(k) === "frame" && !(k.children || []).length && kids.length > want.length))
    }
    if (kids.length !== want.length) return              // counts differ: leave unresolved, report it
    for (let i = 0; i < kids.length; i++) {
      const pk = PLAN[want[i]].k
      // a link in the plan is a text node, in Framer it is a button frame with a text child
      if (pk === kindOf(kids[i]) || (pk === "text" && kindOf(kids[i]) === "frame")) await walk(kids[i].id, want[i])
    }
  }
  await walk(primaryRootId, rootCaptureId)
  return map
}

// Apply the patch list to a replica through compound ids (replica id + primary id).
function apply(replicaId, rootCaptureId, map, PATCH) {
  const missing = []
  for (const [pid, set] of Object.entries(PATCH)) {
    if (!map[pid]) { missing.push(pid); continue }
    const s = { ...set }
    if (s.fontSize) s.textStylePreset = null            // known gap: the text style is dropped on this layer
    tree.patch(pid === rootCaptureId ? replicaId : replicaId + map[pid], s)
  }
  return missing
}

// Fix 2. Overflow sweep. A layer wider than its parent's inner width gets width 1fr.
// Needs no patch list and no capture ids. Only layout containers and text, not absolute layers.
async function sweep(replicaId) {
  const changes = []
  const walk = async (nid, parentInner) => {
    const n = await tree.get(nid); if (!n) return
    let w = px(n.width)
    if (n.position !== "absolute" && parentInner != null && w != null && w > parentInner + 0.5) {
      changes.push({ layer: n.name, old: n.width, parentInner }); tree.patch(nid, { width: "1fr" }); w = parentInner
    }
    const inner = w != null ? w - (px(n.paddingLeft) || 0) - (px(n.paddingRight) || 0) : parentInner
    for (const c of n.children || []) await walk(typeof c === "string" ? c : c.id, inner)
  }
  const root = await tree.get(replicaId)
  const rootInner = px(root.width) - (px(root.paddingLeft) || 0) - (px(root.paddingRight) || 0)
  for (const c of root.children || []) await walk(typeof c === "string" ? c : c.id, rootInner)
  return changes
}

// Fix 3 is in the patch list itself (responsive-patch.mjs): a layout switch becomes
// { layout: "grid", gridColumnCount: 2, gap: "0px 0px" } or { layout: "stack", stackDirection: "vertical" }.
