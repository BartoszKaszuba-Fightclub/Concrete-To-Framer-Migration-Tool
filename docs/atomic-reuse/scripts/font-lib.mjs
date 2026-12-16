// Font helpers for the font gate (research/custom-fonts.md section 3, steps F0 and F3).
// - fontInfo(buf): name IDs, OS/2 weight class and fsType, fvar axes from a WOFF2, WOFF or TTF/OTF file, with
//   Node's own brotli and zlib (fontTools and fontkit are not installed; the name, OS/2 and fvar tables are never
//   transformed in WOFF2, so no glyph decoding is needed).
// - matchFace(faces, weight, style): the @font-face the browser picks for a computed weight (CSS Fonts 4, font
//   matching step 4) and whether the browser draws synthetic bold on top of it.
// - pattern(family): a case-insensitive name pattern that also finds the family with a space or hyphen
//   ("ZType-Cn" -> ^ZType[- ]?Cn), as Framer may list an uploaded file under its internal family name.
import zlib from "node:zlib"
import path from "node:path"

// WOFF2 known-table index (WOFF2 spec, table 3); 63 means an explicit 4-byte tag follows.
const KNOWN = "cmap,head,hhea,hmtx,maxp,name,OS/2,post,cvt ,fpgm,glyf,loca,prep,CFF ,VORG,EBDT,EBLC,gasp,hdmx,kern,LTSH,PCLT,VDMX,vhea,vmtx,BASE,GDEF,GPOS,GSUB,EBSC,JSTF,MATH,CBDT,CBLC,COLR,CPAL,SVG ,sbix,acnt,avar,bdat,bloc,bsln,cvar,fdsc,feat,fmtx,fvar,gvar,hsty,just,lcar,mort,morx,opbd,prop,trak,Zapf,Silf,Glat,Gloc,Feat,Sill".split(",")

function tablesOf(buf) {
  const sig = buf.toString("latin1", 0, 4)
  const out = {}
  if (sig === "wOF2") {
    const n = buf.readUInt16BE(12)
    let o = 48
    const base128 = () => { let v = 0; for (let i = 0; i < 5; i++) { const b = buf[o++]; v = v * 128 + (b & 0x7f); if (!(b & 0x80)) return v } return v }
    const dir = []
    for (let i = 0; i < n; i++) {
      const flags = buf[o++]
      let tag = KNOWN[flags & 0x3f]
      if ((flags & 0x3f) === 63) { tag = buf.toString("latin1", o, o + 4); o += 4 }
      const orig = base128(), tv = (flags >> 6) & 3
      const transformed = tag === "glyf" || tag === "loca" ? tv === 0 : tv !== 0
      dir.push({ tag, len: transformed ? base128() : orig })
    }
    const data = zlib.brotliDecompressSync(buf.subarray(o, o + buf.readUInt32BE(20)))
    let p = 0
    for (const t of dir) { out[t.tag] = data.subarray(p, p + t.len); p += t.len }
  } else if (sig === "wOFF") {
    const n = buf.readUInt16BE(12)
    for (let i = 0; i < n; i++) {
      const e = 44 + i * 20, tag = buf.toString("latin1", e, e + 4), off = buf.readUInt32BE(e + 4), comp = buf.readUInt32BE(e + 8), orig = buf.readUInt32BE(e + 12)
      const raw = buf.subarray(off, off + comp)
      out[tag] = comp < orig ? zlib.inflateSync(raw) : raw
    }
  } else {
    const n = buf.readUInt16BE(4)
    for (let i = 0; i < n; i++) {
      const e = 12 + i * 16, tag = buf.toString("latin1", e, e + 4)
      out[tag] = buf.subarray(buf.readUInt32BE(e + 8), buf.readUInt32BE(e + 8) + buf.readUInt32BE(e + 12))
    }
  }
  return out
}

// name table: Windows Unicode English (3/1/0x409) first, then any Windows record, then Mac Roman.
function names(t) {
  if (!t) return {}
  const count = t.readUInt16BE(2), strings = t.readUInt16BE(4), got = {}
  for (let i = 0; i < count; i++) {
    const r = 6 + i * 12, pid = t.readUInt16BE(r), lang = t.readUInt16BE(r + 4), id = t.readUInt16BE(r + 6), len = t.readUInt16BE(r + 8), off = strings + t.readUInt16BE(r + 10)
    const rank = pid === 3 ? (lang === 0x409 ? 0 : 1) : pid === 1 ? 2 : 3
    if (rank > 2 || (got[id] && got[id].rank <= rank)) continue
    const raw = t.subarray(off, off + len)
    const text = pid === 3 ? Buffer.from(raw).swap16().toString("utf16le") : raw.toString("latin1")
    got[id] = { rank, text }
  }
  return Object.fromEntries(Object.entries(got).map(([k, v]) => [k, v.text]))
}

export function fontInfo(buf) {
  const t = tablesOf(buf), n = names(t.name)
  const os2 = t["OS/2"], fvar = t.fvar
  const axes = []
  if (fvar) {
    const off = fvar.readUInt16BE(4), count = fvar.readUInt16BE(8), size = fvar.readUInt16BE(10)
    for (let i = 0; i < count; i++) { const a = off + i * size; axes.push({ tag: fvar.toString("latin1", a, a + 4), min: fvar.readInt32BE(a + 4) / 65536, default: fvar.readInt32BE(a + 8) / 65536, max: fvar.readInt32BE(a + 12) / 65536 }) }
  }
  return {
    family: n[16] || n[1] || null, nameId1: n[1] || null, subfamily: n[17] || n[2] || null, fullName: n[4] || null, postScript: n[6] || null,
    weightClass: os2 ? os2.readUInt16BE(4) : null, fsType: os2 ? os2.readUInt16BE(8) : null, axes,
    licence: { copyright: n[0] || null, trademark: n[7] || null, licence: n[13] || null, licenceUrl: n[14] || null }
  }
}

// CSS Fonts 4, 5.2 step 4 (font-weight): desired w; between 400 and 500 try up to 500 first; below 400 look
// lighter first; above 500 look heavier first. Each face covers [lo, hi] (a variable face a range).
export function matchFace(faces, weight, style = "normal") {
  const own = faces.filter(f => f.style === style)
  const pool = own.length ? own : faces
  if (!pool.length) return null
  const dist = f => weight < f.lo ? f.lo - weight : weight > f.hi ? weight - f.hi : 0
  const inRange = pool.find(f => dist(f) === 0)
  let face = inRange
  if (!face) {
    const up = pool.filter(f => f.lo > weight).sort((a, b) => a.lo - b.lo), down = pool.filter(f => f.hi < weight).sort((a, b) => b.hi - a.hi)
    const mid = weight >= 400 && weight <= 500 ? pool.filter(f => f.lo > weight && f.lo <= 500).sort((a, b) => a.lo - b.lo) : []
    face = mid[0] || (weight > 500 ? up[0] || down[0] : down[0] || up[0])
  }
  // Chromium draws synthetic bold when the desired weight is 600 or more and the chosen face is 500 or less
  // (font-synthesis: weight is on by default); the probe's canvas test confirmed it for ZTypeVar 600 to 900.
  const synthetic = weight >= 600 && face.hi <= 500
  return { face, synthetic }
}

export const pattern = family => "^" + String(family).replace(/[-_ ]+/g, " ").trim().split(" ").map(p => p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("[- _]?")
  .replace(/([a-z])([A-Z])/g, "$1[- _]?$2")
export const norm = s => String(s || "").toLowerCase().replace(/[^a-z0-9]/g, "")

// Third-party font hosts: Framer offers these families itself (Google Fonts, Fontshare), so no upload.
const THIRD_PARTY = /fonts\.(gstatic|googleapis)\.com|api\.fontshare\.com|use\.typekit\.net/

// F0 summary, shared by font-capture.mjs and offline tests. faces: [{family, lo, hi, style, url}]; used:
// {"family|weight|style": {width: count}}; load(face) -> {file, family, nameId1, fullName, weightClass, axes, ...}.
export async function summariseFonts(F, used, load) {
  const describe = async face => {
    const i = await load(face)
    const thirdParty = THIRD_PARTY.test(face.url)
    return { family: face.family, cssWeight: face.lo === face.hi ? face.lo : `${face.lo} ${face.hi}`, style: face.style, url: face.url, selfHosted: !thirdParty, file: i.file || null, internalFamily: i.family || null, nameId1: i.nameId1 || null, fullName: i.fullName || null, postScript: i.postScript || null, weightClass: i.weightClass || null, axes: i.axes || [], ...(i.error ? { error: i.error } : {}) }
  }

  const out = []
  for (const [k, perWidth] of Object.entries(used)) {
    const [family, weight, style] = k.split("|"), w = Number(weight)
    const own = F.filter(f => f.family === family)
    const m = own.length ? matchFace(own, w, style) : null
    if (!m) { out.push({ family, weight: w, style, count: perWidth, status: "system", note: "no @font-face: a system or generic font" }); continue }
    const face = await describe(m.face)
    // static bold of the sibling family (ZTypeVar -> ZType): only used when syntheticBold is "static-bold"
    let staticBold = null
    if (m.synthetic) {
      const sib = family.replace(/[- ]?(Var|Variable|VF)$/i, "")
      const sibFaces = F.filter(f => f.family === sib && f.family !== family)
      const s = sibFaces.length ? matchFace(sibFaces, w, style) : null
      if (s && !s.synthetic) staticBold = await describe(s.face)
    }
    out.push({
      family, weight: w, style, count: perWidth, rendering: m.synthetic ? "synthetic" : "real",
      face, pattern: pattern(face.internalFamily || family), needsUpload: face.selfHosted, ...(staticBold ? { staticBold: { ...staticBold, pattern: pattern(staticBold.internalFamily || staticBold.family) } } : {})
    })
  }
  const files = new Map()
  for (const u of out.filter(x => x.face && x.needsUpload)) {
    files.set(u.face.url, { file: path.basename(u.face.file || u.face.url), url: u.face.url, internalFamily: u.face.internalFamily, weightClass: u.face.weightClass, forSyntheticBold: false })
    if (u.staticBold && !files.has(u.staticBold.url)) files.set(u.staticBold.url, { file: path.basename(u.staticBold.file || u.staticBold.url), url: u.staticBold.url, internalFamily: u.staticBold.internalFamily, weightClass: u.staticBold.weightClass, forSyntheticBold: true })
  }
  return { used: out.sort((a, b) => a.family.localeCompare(b.family) || a.weight - b.weight), upload: [...files.values()] }
}

// ---------- F3 resolver (token-map.mjs) ----------
// The client's real font wins (author directive 2026-12-10): a text style uses the Framer family that 00-fonts
// found with the weight of the face the site draws; otherwise the FONT_MAP fallback, with the reason.
// syntheticBold decides a weight the site fakes (ZTypeVar 600 to 900 drawn from the 400 file):
//   "regular"     the real family at the file's own weight (Framer draws no faux bold; its agent rules say so)
//   "static-bold" the sibling static bold file (ZType Bold), when uploaded; else as "regular"
//   "fallback"    the FONT_MAP family at the source weight (Barlow 700 etc.)
export const SYNTHETIC_BOLD = ["regular", "static-bold", "fallback"]
const listed = ff => { const m = new Map(); for (const list of Object.values(ff?.hits || {})) for (const f of list) m.set(f.name, f); return [...m.values()] }
function framerHit(face, cssFamily, ff) {
  if (!face) return null
  const names = [face.internalFamily, face.nameId1, face.fullName, face.postScript].filter(Boolean).map(norm)
  const want = [face.weightClass, typeof face.cssWeight === "number" ? face.cssWeight : null].filter(Boolean)
  const weightIn = f => {
    const ws = (f.weights || []).map(Number)
    const w = want.find(x => ws.includes(x))
    if (w) return w
    const ax = (f.axes || []).find(a => a.tag === "wght")
    if (ax && want[0] >= ax.min && want[0] <= ax.max) return want[0]
    return ws.length === 1 ? ws[0] : null
  }
  const L = listed(ff)
  // 1. the file's own family name (one Framer family per file); 2. a family grouping the files under the CSS name
  for (const f of L) if (names.includes(norm(f.name))) { const w = weightIn(f); if (w) return { name: f.name, weight: w, how: "file family" } }
  const re = new RegExp(pattern(cssFamily) + "$", "i")
  for (const f of L) if (re.test(f.name)) { const ws = (f.weights || []).map(Number), w = want.find(x => ws.includes(x)); if (w) return { name: f.name, weight: w, how: "grouped family" } }
  return null
}
export function resolveFont({ family, weight, style = "normal" }, fonts, ff, syntheticBold, fallback) {
  const fb = (status, reason) => ({ ...fallback, status, reason })
  if (!fonts) return fb("fallback", "fonts.json missing: run font-capture.mjs")
  const u = fonts.used.find(x => x.family === family && x.weight === weight && x.style === style) || fonts.used.find(x => x.family === family && x.weight === weight)
  if (!u) return fb("fallback", `${family} ${weight} not in fonts.json: run font-capture.mjs again`)
  if (u.status === "system") return fb("system", "system or generic font on the site")
  if (!ff) return fb("fallback", "framer-fonts.json missing: run 00-fonts and save its result")
  const file = f => f?.file ? f.file.split("/").pop() : f?.url?.split("/").pop()
  if (u.rendering === "synthetic") {
    const note = `site fakes ${weight} from the ${u.face.weightClass || u.face.cssWeight} file`
    if (syntheticBold === "fallback") return fb("fallback", `${note}; syntheticBold "fallback"`)
    if (syntheticBold === "static-bold" && u.staticBold) {
      const h = framerHit(u.staticBold, u.staticBold.family, ff)
      if (h) return { font: h.name, weight: h.weight, status: "real", reason: `${note}; static bold ${file(u.staticBold)} (${h.how})` }
    }
    const h = framerHit(u.face, family, ff)
    if (h) return { font: h.name, weight: h.weight, status: "real", reason: `${note}; drawn at the file's own weight${syntheticBold === "static-bold" ? " (static bold not in Framer)" : ""} (${h.how})` }
    return fb("fallback", `${u.face.internalFamily || family} not listed in Framer: upload ${file(u.face)}`)
  }
  const h = framerHit(u.face, family, ff)
  if (h) return { font: h.name, weight: h.weight, status: "real", reason: `face ${file(u.face)} (${h.how})` }
  return fb("fallback", u.needsUpload ? `${u.face.internalFamily || family} ${u.face.weightClass || ""} not listed in Framer: upload ${file(u.face)}` : `${family} not listed in Framer`)
}
