// Pulls the JSON result of the last Framer exec call whose output starts with a given @step title
// from a Claude Code session transcript, and writes it to a file.
// Usage: node extract-exec-result.mjs <transcript.jsonl> "<step title>" <out.json>
import fs from "node:fs"
const [, , file, step, out] = process.argv
let found = null
for (const line of fs.readFileSync(file, "utf8").split("\n")) {
  if (!line.includes(step)) continue
  let j; try { j = JSON.parse(line) } catch { continue }
  const parts = j?.message?.content
  if (!Array.isArray(parts)) continue
  for (const p of parts) {
    if (p.type !== "tool_result") continue
    const txt = Array.isArray(p.content) ? p.content.map(c => c.text || "").join("") : String(p.content)
    try { const o = JSON.parse(txt); if (String(o.output?.output || "").includes(step)) found = o.output.result } catch {}
  }
}
if (!found) { console.error("not found"); process.exit(1) }
fs.writeFileSync(out, JSON.stringify(JSON.parse(found), null, 1))
console.log("wrote", out, found.length, "chars")
