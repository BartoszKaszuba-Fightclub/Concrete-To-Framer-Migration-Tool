// Section 10 at 390px. Run with the Framer exec tool (parameter "program"). Safe to run again.
// Run 1 creates the 390px replica and returns { created: true }. Run it again: it patches, shows the replica on the page
// at 390px and publishes the branch preview. It takes no screenshot: bp-check.mjs measures the preview with Playwright.
// Save the result text to Database/breakpoints/zeppelin-cat/390/10-390-result.json, then run:
//   node scripts/digest/bp-check.mjs --slug zeppelin-cat --width 390 --section 10 --out Database/breakpoints/zeppelin-cat
// Your own fixes go in FIX, keyed by plan id (the n-000000 at the start of the layer name). Then run again.
//   FIX = { "n-000293": { width: "1fr" }, "n-000301": { height: "320px" }, "n-000400": { visible: false } }
//   Keys "n-000123:text" patch the text label inside a button frame. Keys "name:Background" patch a layer that has no plan id, by its layer name.
//   { $order: ["n-000069", "n-000070"] } puts the children of that layer in this order (a replica may reorder, never move to another parent).
const FIX = {
  "n-000535": { stackAlignment: "center" },
  "n-000537": { stackAlignment: "center" },
  "n-000539": { stackAlignment: "center" },
  "n-000545": { stackAlignment: "center" },
  "n-000547": { stackAlignment: "center" },
  "n-000549": { stackAlignment: "center" },
  "n-000536": { width: "1fr", textAlignment: "center" },
  "n-000538": { width: "1fr", textAlignment: "center" },
  "n-000540": { width: "1fr", textAlignment: "center" },
  "n-000546": { width: "1fr", textAlignment: "center" },
  "n-000548": { width: "1fr", textAlignment: "center" },
  "n-000550": { width: "1fr", textAlignment: "center" },
  "n-000351": { visible: true, stackDistribution: "space-between", stackAlignment: "center" },
  "n-000381": { visible: true, stackDistribution: "space-between", stackAlignment: "center" },
  "n-000399": { visible: true, stackDistribution: "space-between", stackAlignment: "center" },
  "n-000412": { visible: true, stackDistribution: "space-between", stackAlignment: "center" },
  "n-000432": { visible: true, stackDistribution: "space-between", stackAlignment: "center" },
  "n-000454": { visible: true, stackDistribution: "space-between", stackAlignment: "center" },
  "n-000353": { visible: true },
  "n-000383": { visible: true },
  "n-000401": { visible: true },
  "n-000414": { visible: true },
  "n-000434": { visible: true },
  "n-000456": { visible: true }
}
const DATA = {"primary":"vNm98GQ6J","width":"390px","left":"-1400px","roots":[{"capture":"n-000346","plan":{"n-000346":{"k":"frame","o":["n-000347"]},"n-000347":{"k":"frame","o":["n-000348","n-000468","n-000471","n-000527","n-000530"]},"n-000348":{"k":"frame","o":["n-000349","n-000379","n-000397","n-000430","n-000452"]},"n-000349":{"k":"frame","o":["n-000350"]},"n-000350":{"k":"frame","o":["n-000354","n-000356"]},"n-000354":{"k":"text","o":[]},"n-000356":{"k":"frame","o":["n-000357","n-000359","n-000361","n-000363","n-000365","n-000367","n-000369","n-000371","n-000373","n-000375","n-000377"]},"n-000357":{"k":"frame","o":["n-000358"]},"n-000358":{"k":"text","o":[]},"n-000359":{"k":"frame","o":["n-000360"]},"n-000360":{"k":"text","o":[]},"n-000361":{"k":"frame","o":["n-000362"]},"n-000362":{"k":"text","o":[]},"n-000363":{"k":"frame","o":["n-000364"]},"n-000364":{"k":"text","o":[]},"n-000365":{"k":"frame","o":["n-000366"]},"n-000366":{"k":"text","o":[]},"n-000367":{"k":"frame","o":["n-000368"]},"n-000368":{"k":"text","o":[]},"n-000369":{"k":"frame","o":["n-000370"]},"n-000370":{"k":"text","o":[]},"n-000371":{"k":"frame","o":["n-000372"]},"n-000372":{"k":"text","o":[]},"n-000373":{"k":"frame","o":["n-000374"]},"n-000374":{"k":"text","o":[]},"n-000375":{"k":"frame","o":["n-000376"]},"n-000376":{"k":"text","o":[]},"n-000377":{"k":"frame","o":["n-000378"]},"n-000378":{"k":"text","o":[]},"n-000379":{"k":"frame","o":["n-000380"]},"n-000380":{"k":"frame","o":["n-000384","n-000386"]},"n-000384":{"k":"text","o":[]},"n-000386":{"k":"frame","o":["n-000387","n-000389","n-000391","n-000393","n-000395"]},"n-000387":{"k":"frame","o":["n-000388"]},"n-000388":{"k":"text","o":[]},"n-000389":{"k":"frame","o":["n-000390"]},"n-000390":{"k":"text","o":[]},"n-000391":{"k":"frame","o":["n-000392"]},"n-000392":{"k":"text","o":[]},"n-000393":{"k":"frame","o":["n-000394"]},"n-000394":{"k":"text","o":[]},"n-000395":{"k":"frame","o":["n-000396"]},"n-000396":{"k":"text","o":[]},"n-000397":{"k":"frame","o":["n-000398","n-000411"]},"n-000398":{"k":"frame","o":["n-000402","n-000404"]},"n-000402":{"k":"text","o":[]},"n-000404":{"k":"frame","o":["n-000405","n-000407","n-000409"]},"n-000405":{"k":"frame","o":["n-000406"]},"n-000406":{"k":"text","o":[]},"n-000407":{"k":"frame","o":["n-000408"]},"n-000408":{"k":"text","o":[]},"n-000409":{"k":"frame","o":["n-000410"]},"n-000410":{"k":"text","o":[]},"n-000411":{"k":"frame","o":["n-000415","n-000417"]},"n-000415":{"k":"text","o":[]},"n-000417":{"k":"frame","o":["n-000418","n-000420","n-000422","n-000424","n-000426","n-000428"]},"n-000418":{"k":"frame","o":["n-000419"]},"n-000419":{"k":"text","o":[]},"n-000420":{"k":"frame","o":["n-000421"]},"n-000421":{"k":"text","o":[]},"n-000422":{"k":"frame","o":["n-000423"]},"n-000423":{"k":"text","o":[]},"n-000424":{"k":"frame","o":["n-000425"]},"n-000425":{"k":"text","o":[]},"n-000426":{"k":"frame","o":["n-000427"]},"n-000427":{"k":"text","o":[]},"n-000428":{"k":"frame","o":["n-000429"]},"n-000429":{"k":"text","o":[]},"n-000430":{"k":"frame","o":["n-000431"]},"n-000431":{"k":"frame","o":["n-000435","n-000437"]},"n-000435":{"k":"text","o":[]},"n-000437":{"k":"frame","o":["n-000438","n-000440","n-000442","n-000444","n-000446","n-000448","n-000450"]},"n-000438":{"k":"frame","o":["n-000439"]},"n-000439":{"k":"text","o":[]},"n-000440":{"k":"frame","o":["n-000441"]},"n-000441":{"k":"text","o":[]},"n-000442":{"k":"frame","o":["n-000443"]},"n-000443":{"k":"text","o":[]},"n-000444":{"k":"frame","o":["n-000445"]},"n-000445":{"k":"text","o":[]},"n-000446":{"k":"frame","o":["n-000447"]},"n-000447":{"k":"text","o":[]},"n-000448":{"k":"frame","o":["n-000449"]},"n-000449":{"k":"text","o":[]},"n-000450":{"k":"frame","o":["n-000451"]},"n-000451":{"k":"text","o":[]},"n-000452":{"k":"frame","o":["n-000453"]},"n-000453":{"k":"frame","o":["n-000457","n-000459"]},"n-000457":{"k":"text","o":[]},"n-000459":{"k":"frame","o":["n-000460","n-000462","n-000464","n-000466"]},"n-000460":{"k":"frame","o":["n-000461"]},"n-000461":{"k":"text","o":[]},"n-000462":{"k":"frame","o":["n-000463"]},"n-000463":{"k":"text","o":[]},"n-000464":{"k":"frame","o":["n-000465"]},"n-000465":{"k":"text","o":[]},"n-000466":{"k":"frame","o":["n-000467"]},"n-000467":{"k":"text","o":[]},"n-000468":{"k":"frame","o":["n-000469"]},"n-000469":{"k":"frame","o":["n-000470"]},"n-000470":{"k":"leaf","o":[]},"n-000471":{"k":"frame","o":["n-000472","n-000481"]},"n-000472":{"k":"frame","o":["n-000473"]},"n-000473":{"k":"frame","o":["n-000475","n-000476","n-000477"]},"n-000475":{"k":"text","o":[]},"n-000476":{"k":"text","o":[]},"n-000477":{"k":"frame","o":["n-000478"]},"n-000478":{"k":"frame","o":["n-000479"]},"n-000479":{"k":"frame","o":["n-000480"]},"n-000480":{"k":"text","o":[]},"n-000481":{"k":"frame","o":["n-000482"]},"n-000482":{"k":"frame","o":["n-000486"]},"n-000486":{"k":"frame","o":["n-000493"]},"n-000493":{"k":"frame","o":["n-000494"]},"n-000494":{"k":"frame","o":["n-000495","n-000499","n-000502","n-000521"]},"n-000495":{"k":"frame","o":["n-000498"]},"n-000498":{"k":"text","o":[]},"n-000499":{"k":"frame","o":["n-000501"]},"n-000501":{"k":"leaf","o":[]},"n-000502":{"k":"frame","o":["n-000505"]},"n-000505":{"k":"text","o":[]},"n-000521":{"k":"frame","o":["n-000523"]},"n-000523":{"k":"frame","o":["n-000524"]},"n-000524":{"k":"frame","o":["n-000525"]},"n-000525":{"k":"text","o":[]},"n-000527":{"k":"frame","o":["n-000528"]},"n-000528":{"k":"frame","o":["n-000529"]},"n-000529":{"k":"leaf","o":[]},"n-000530":{"k":"frame","o":["n-000530/row1","n-000530/row2"]},"n-000530/row1":{"k":"frame","o":["n-000531","n-000541"]},"n-000530/row2":{"k":"frame","o":["n-000551"]},"n-000531":{"k":"frame","o":["n-000533"]},"n-000533":{"k":"frame","o":["n-000534"]},"n-000534":{"k":"frame","o":["n-000535","n-000537","n-000539"]},"n-000535":{"k":"frame","o":["n-000536"]},"n-000536":{"k":"text","o":[]},"n-000537":{"k":"frame","o":["n-000538"]},"n-000538":{"k":"text","o":[]},"n-000539":{"k":"frame","o":["n-000540"]},"n-000540":{"k":"text","o":[]},"n-000541":{"k":"frame","o":["n-000543"]},"n-000543":{"k":"frame","o":["n-000544"]},"n-000544":{"k":"frame","o":["n-000545","n-000547","n-000549"]},"n-000545":{"k":"frame","o":["n-000546"]},"n-000546":{"k":"text","o":[]},"n-000547":{"k":"frame","o":["n-000548"]},"n-000548":{"k":"text","o":[]},"n-000549":{"k":"frame","o":["n-000550"]},"n-000550":{"k":"text","o":[]},"n-000551":{"k":"frame","o":["n-000552"]},"n-000552":{"k":"frame","o":["n-000554"]},"n-000554":{"k":"frame","o":["n-000555","n-000558","n-000561"]},"n-000555":{"k":"frame","o":["n-000557"]},"n-000557":{"k":"leaf","o":[]},"n-000558":{"k":"frame","o":["n-000560"]},"n-000560":{"k":"leaf","o":[]},"n-000561":{"k":"frame","o":["n-000563"]},"n-000563":{"k":"leaf","o":[]}}}],"patch":{"n-000346":{"width":"390px","padding":"48px 0px 48px 0px"},"n-000347":{"width":"1fr"},"n-000348":{"width":"1fr","gap":"0px","stackDirection":"vertical","stackDistribution":"start"},"n-000349":{"width":"1fr","padding":"0px 12px 0px 12px"},"n-000350":{"width":"1fr","padding":"12px 0px 13px 0px","gap":"0px"},"n-000354":{"visible":false},"n-000356":{"visible":false},"n-000379":{"width":"1fr","padding":"0px 12px 0px 12px"},"n-000380":{"width":"1fr","padding":"12px 0px 13px 0px","gap":"0px"},"n-000384":{"visible":false},"n-000386":{"visible":false},"n-000397":{"width":"1fr","padding":"0px 12px 0px 12px","gap":"0px"},"n-000398":{"width":"1fr","padding":"12px 0px 13px 0px","gap":"0px"},"n-000402":{"visible":false},"n-000404":{"visible":false},"n-000411":{"width":"1fr","padding":"12px 0px 13px 0px","gap":"0px"},"n-000415":{"visible":false},"n-000417":{"visible":false},"n-000430":{"width":"1fr","padding":"0px 12px 0px 12px"},"n-000431":{"width":"1fr","padding":"12px 0px 13px 0px","gap":"0px"},"n-000435":{"visible":false},"n-000437":{"visible":false},"n-000452":{"width":"1fr","padding":"0px 12px 0px 12px"},"n-000453":{"width":"1fr","padding":"12px 0px 13px 0px","gap":"0px"},"n-000457":{"visible":false},"n-000459":{"visible":false},"n-000468":{"width":"1fr"},"n-000469":{"width":"1fr","padding":"0px 12px 40px 12px"},"n-000470":{"width":"1fr"},"n-000471":{"width":"1fr","gap":"0px","stackDirection":"vertical","stackDistribution":"start"},"n-000472":{"width":"1fr"},"spacer:n-000476":{"height":"16px"},"n-000473":{"width":"1fr","padding":"0px 0px 41px 0px"},"n-000475":{"fontSize":"16px","lineHeight":"16px"},"n-000476":{"fontSize":"14px","lineHeight":"22px"},"n-000477":{"width":"1fr","padding":"0px 0px 0px 0px"},"n-000478":{"width":"1fr"},"n-000479":{"width":"1fr","padding":"8px 103.62px 8px 103.61px"},"n-000481":{"width":"1fr","padding":"0px 12px 0px 12px"},"n-000482":{"width":"1fr","padding":"32px 0px 32px 0px"},"n-000486":{"width":"1fr"},"n-000493":{"width":"366px"},"spacer:n-000499":{"visible":false},"spacer:n-000502":{"visible":false},"spacer:n-000521":{"visible":false},"n-000494":{"width":"1fr","gap":"15.99px"},"n-000495":{"width":"1fr"},"n-000498":{"fontSize":"16px","lineHeight":"16px"},"n-000499":{"width":"1fr"},"n-000501":{"width":"1fr","height":"44px"},"n-000502":{"width":"1fr"},"n-000521":{"width":"1fr"},"n-000523":{"width":"1fr"},"n-000524":{"width":"1fr","padding":"8px 113.18px 8px 113.19px"},"n-000527":{"width":"1fr"},"n-000528":{"width":"1fr","padding":"0px 12px 40px 12px"},"n-000529":{"width":"1fr"},"n-000530":{"width":"1fr"},"n-000530/row1":{"stackDirection":"vertical","gap":"0px"},"n-000530/row2":{"stackDirection":"vertical","gap":"0px"},"n-000531":{"width":"1fr"},"n-000533":{"width":"1fr"},"n-000534":{"width":"1fr","gap":"16px","stackDirection":"vertical","stackDistribution":"start"},"n-000535":{"width":"1fr"},"n-000537":{"width":"1fr"},"n-000539":{"width":"1fr"},"n-000541":{"width":"1fr"},"n-000543":{"width":"1fr"},"n-000544":{"width":"1fr","gap":"16px","stackDirection":"vertical","stackDistribution":"start"},"n-000545":{"width":"1fr"},"n-000547":{"width":"1fr"},"n-000549":{"width":"1fr"},"n-000551":{"width":"1fr","padding":"0px 12px 24px 12px"},"n-000552":{"width":"1fr","padding":"0px 117px 0px 117px"},"n-000554":{"width":"1fr"},"n-000557":{"width":"1fr"},"n-000560":{"width":"1fr"},"n-000563":{"width":"1fr"},"n-000351":{"width":"342px","height":"auto","padding":"0px 0px 0px 0px","stackDirection":"horizontal","visible":true,"$left":"0px","$top":"12px"},"n-000352":{"width":"auto","fontSize":"16px","lineHeight":"24px"},"n-000353":{"width":"10px","height":"16px"},"n-000381":{"width":"342px","height":"auto","padding":"0px 0px 0px 0px","stackDirection":"horizontal","visible":true,"$left":"0px","$top":"12px"},"n-000382":{"width":"auto","fontSize":"16px","lineHeight":"24px"},"n-000383":{"width":"10px","height":"16px"},"n-000399":{"width":"342px","height":"auto","padding":"0px 0px 0px 0px","stackDirection":"horizontal","visible":true,"$left":"0px","$top":"12px"},"n-000400":{"width":"auto","fontSize":"16px","lineHeight":"24px"},"n-000401":{"width":"10px","height":"16px"},"n-000412":{"width":"342px","height":"auto","padding":"0px 0px 0px 0px","stackDirection":"horizontal","visible":true,"$left":"0px","$top":"12px"},"n-000413":{"width":"auto","fontSize":"16px","lineHeight":"24px"},"n-000414":{"width":"10px","height":"16px"},"n-000432":{"width":"342px","height":"auto","padding":"0px 0px 0px 0px","stackDirection":"horizontal","visible":true,"$left":"0px","$top":"12px"},"n-000433":{"width":"auto","fontSize":"16px","lineHeight":"24px"},"n-000434":{"width":"10px","height":"16px"},"n-000454":{"width":"342px","height":"auto","padding":"0px 0px 0px 0px","stackDirection":"horizontal","visible":true,"$left":"0px","$top":"12px"},"n-000455":{"width":"auto","fontSize":"16px","lineHeight":"24px"},"n-000456":{"width":"10px","height":"16px"}},"extra":[{"id":"n-000351","anchor":"n-000350","after":null,"build":{"type":"FrameNode","attrs":{"name":"n-000351","radius":"6px 6px 6px 6px","layout":"stack","width":"672px","height":"auto","padding":"0px 0px 0px 0px","stackDirection":"horizontal","stackDistribution":"space-between","stackAlignment":"center"},"children":[{"type":"RichTextNode","attrs":{"name":"n-000352","text":"Modellen","fontSize":"16px","lineHeight":"24px","fontWeight":758,"textColor":"rgb(254, 254, 254)","textTransform":"uppercase","width":"auto"}},{"type":"FrameNode","attrs":{"name":"n-000353","width":"10px","height":"16px"},"image":null}]}},{"id":"n-000381","anchor":"n-000380","after":null,"build":{"type":"FrameNode","attrs":{"name":"n-000381","radius":"6px 6px 6px 6px","layout":"stack","width":"672px","height":"auto","padding":"0px 0px 0px 0px","stackDirection":"horizontal","stackDistribution":"space-between","stackAlignment":"center"},"children":[{"type":"RichTextNode","attrs":{"name":"n-000382","text":"Rental","fontSize":"16px","lineHeight":"24px","fontWeight":758,"textColor":"rgb(254, 254, 254)","textTransform":"uppercase","width":"auto"}},{"type":"FrameNode","attrs":{"name":"n-000383","width":"10px","height":"16px"},"image":null}]}},{"id":"n-000399","anchor":"n-000398","after":null,"build":{"type":"FrameNode","attrs":{"name":"n-000399","radius":"6px 6px 6px 6px","layout":"stack","width":"672px","height":"auto","padding":"0px 0px 0px 0px","stackDirection":"horizontal","stackDistribution":"space-between","stackAlignment":"center"},"children":[{"type":"RichTextNode","attrs":{"name":"n-000400","text":"Duurzame oplossingen","fontSize":"16px","lineHeight":"24px","fontWeight":758,"textColor":"rgb(254, 254, 254)","textTransform":"uppercase","width":"auto"}},{"type":"FrameNode","attrs":{"name":"n-000401","width":"10px","height":"16px"},"image":null}]}},{"id":"n-000412","anchor":"n-000411","after":null,"build":{"type":"FrameNode","attrs":{"name":"n-000412","radius":"6px 6px 6px 6px","layout":"stack","width":"672px","height":"auto","padding":"0px 0px 0px 0px","stackDirection":"horizontal","stackDistribution":"space-between","stackAlignment":"center"},"children":[{"type":"RichTextNode","attrs":{"name":"n-000413","text":"Onderhoud","fontSize":"16px","lineHeight":"24px","fontWeight":758,"textColor":"rgb(254, 254, 254)","textTransform":"uppercase","width":"auto"}},{"type":"FrameNode","attrs":{"name":"n-000414","width":"10px","height":"16px"},"image":null}]}},{"id":"n-000432","anchor":"n-000431","after":null,"build":{"type":"FrameNode","attrs":{"name":"n-000432","radius":"6px 6px 6px 6px","layout":"stack","width":"672px","height":"auto","padding":"0px 0px 0px 0px","stackDirection":"horizontal","stackDistribution":"space-between","stackAlignment":"center"},"children":[{"type":"RichTextNode","attrs":{"name":"n-000433","text":"Services","fontSize":"16px","lineHeight":"24px","fontWeight":758,"textColor":"rgb(254, 254, 254)","textTransform":"uppercase","width":"auto"}},{"type":"FrameNode","attrs":{"name":"n-000434","width":"10px","height":"16px"},"image":null}]}},{"id":"n-000454","anchor":"n-000453","after":null,"build":{"type":"FrameNode","attrs":{"name":"n-000454","radius":"6px 6px 6px 6px","layout":"stack","width":"672px","height":"auto","padding":"0px 0px 0px 0px","stackDirection":"horizontal","stackDistribution":"space-between","stackAlignment":"center"},"children":[{"type":"RichTextNode","attrs":{"name":"n-000455","text":"Over ons","fontSize":"16px","lineHeight":"24px","fontWeight":758,"textColor":"rgb(254, 254, 254)","textTransform":"uppercase","width":"auto"}},{"type":"FrameNode","attrs":{"name":"n-000456","width":"10px","height":"16px"},"image":null}]}}],"height":null,"primaryStack":{"padding":"0px 0px 0px 0px","height":"auto"},"owns":false,"shots":["n-000347","n-000348","n-000470","n-000471","n-000529","n-000530","n-000350","n-000380"]}
const { tree } = api
const id = n => typeof n === "string" ? n : n.id
// The capture id in a layer name: "n-000123 Title", "cmp-030 n-000041", "n-000252/row1", "n-000123-text".
const capOf = name => { const m = /(?:^|\s)(n-\d+(?:\/row\d+)?)(?:([-\s])(.*))?$/.exec(name || ""); return m ? { cap: m[1], sep: m[2], rest: m[3] } : null }
// 0. Extra layers: what this width shows and the 1200 build lacks. Built once into the primary with
// visible: false (Framer: content needed only in a replica goes into the primary, hidden).
const extraBuilt = [], extraMissing = [], extraRefused = []
{
  // A layer "is" a capture id when its name is the id, or the id and a label ("n-000350 Modellen"), not "n-000350-text" or a spacer.
  const isLayer = c => c && (!c.sep || (c.sep === " " && !/^spacer/i.test(c.rest || "")))
  const have = new Set(); for (const n of tree.walk(DATA.primary)) { const c = capOf(n.name); if (isLayer(c)) have.add(c.cap) }
  const byCap = cap => { for (const n of tree.walk(DATA.primary)) { const c = capOf(n.name); if (isLayer(c) && c.cap === cap) return n } return null }
  let k = 0
  const build = async (spec, parent) => {
    const attrs = { ...spec.attrs, parent }
    if (spec.image) { try { attrs.fill = await tree.assetReference(spec.image) } catch (e) { extraRefused.push({ key: spec.attrs.name, error: "image: " + String(e && e.message || e) }) } }
    let node
    try { node = tree.insert(spec.type, "bp-extra-" + spec.attrs.name.replace(/[^a-z0-9]+/gi, "-") + "-" + (k++), attrs) }
    catch (e) { extraRefused.push({ key: spec.attrs.name, error: String(e && e.message || e) }); return null }
    for (const c of spec.children || []) await build(c, node.id)
    return node
  }
  for (const e of DATA.extra) {
    if (have.has(e.id)) continue
    const anchor = e.anchor === "primary" ? tree.get(DATA.primary) : byCap(e.anchor)
    if (!anchor) { extraMissing.push(e.id); continue }
    const kids = (anchor.children || []).map(c => tree.get(id(c))).filter(Boolean)
    // A background layer always sits behind the content, absolute, as the first child.
    const flow = !e.background && (anchor.layout === "stack" || anchor.layout === "grid") && !(kids.length && kids.every(c => c.position === "absolute"))
    const spec = { ...e.build, attrs: { ...e.build.attrs, visible: false, ...(flow ? {} : { position: "absolute", left: "0px", top: "0px", ...(/fr$/.test(e.build.attrs.width || "") ? { width: "auto" } : {}) }) } }
    const node = await build(spec, anchor.id)
    if (!node) continue
    const at = e.after && !e.background ? kids.findIndex(c => (capOf(c.name) || {}).cap === e.after) + 1 : 0
    try { tree.move(node.id, anchor.id, Math.max(0, at)) } catch (err) {}
    extraBuilt.push(e.id)
  }
}
const comp = await tree.getParentNodeFor(DATA.primary)
const variants = (comp.children || []).map(c => tree.get(id(c))).filter(Boolean)
// The replica is named "390". The page step (bp-page.mjs) links the page to its id, so the id must stay: never delete it.
const others = variants.filter(v => v.id !== DATA.primary && !v.gesture)
const rep = others.find(v => v.name === "390") || others.find(v => v.width === DATA.width)
if (!rep) {
  tree.createVariant(DATA.primary, "bp-390-10", { gesture: null, name: "390", left: DATA.left, width: DATA.width })
  return { created: true, next: "Run this same program again." }
}
const REPLICA = rep.id
const kindOf = n => n.type === "RichTextNode" ? "text" : (n.type === "FrameNode" ? "frame" : "leaf")
// 1. plan id -> primary layer id. First by layer name ("n-000123 Title"), then by walking the plan order.
const map = {}, labelOf = {}, spacerOf = {}, parentOf = {}, twins = {}
for (const n of tree.walk(DATA.primary)) {
  for (const c of n.children || []) parentOf[id(c)] = n.id
  const m = capOf(n.name); if (!m) continue
  if (!m.sep) map[m.cap] = n.id
  else if (m.sep === " " && /^spacer$/i.test(m.rest)) spacerOf[m.cap] = n.id
  else if (m.sep === " " && /^spacer (before )?n-\d+$/i.test(m.rest)) spacerOf[m.rest.replace(/^spacer (before )?/i, "")] ||= n.id
  else if (m.sep === " ") { if (map[m.cap]) (twins[m.cap] ||= []).push(n.id); else map[m.cap] = n.id }
  else if (m.rest === "text" || m.rest === "label") labelOf[m.cap] = n.id
}
const byName = Object.keys(map).length
const kidsOf = n => (n.children || []).map(c => tree.get(id(c))).filter(Boolean)
const walk = (fid, pid, PLAN) => {
  const n = tree.get(fid); if (!n || !PLAN[pid]) return
  map[pid] ||= fid
  const all = kidsOf(n), want = PLAN[pid].o
  if (PLAN[pid].k === "text" && kindOf(n) === "frame") { const t = all.filter(c => kindOf(c) === "text"); if (t.length === 1) labelOf[pid] ||= t[0].id }
  let spare = all.length - want.length, pending = null, kept = []
  for (const k of all) { if (spare > 0 && kindOf(k) === "frame" && !(k.children || []).length) { pending = k.id; spare-- } else { kept.push({ k, sp: pending }); pending = null } }
  if (kept.length !== want.length) return
  kept.forEach(({ k, sp }, i) => { if (sp) spacerOf[want[i]] ||= sp; walk(k.id, want[i], PLAN) })
}
if (DATA.roots.length === 1) walk(DATA.primary, DATA.roots[0].capture, DATA.roots[0].plan)
else { const kids = kidsOf(tree.get(DATA.primary)); if (kids.length === DATA.roots.length) kids.forEach((k, i) => walk(k.id, DATA.roots[i].capture, DATA.roots[i].plan)) }
if (DATA.roots.length === 1) map[DATA.roots[0].capture] ||= DATA.primary
const target = pid => { const p = map[pid]; return p == null ? null : (p === DATA.primary ? REPLICA : REPLICA + p) }
// "1fr" fills only inside a stack or grid. Elsewhere fill is "100%".
// A fill width inside a parent that hugs its content collapses the text to one letter per line: skip it.
const fill = (pid, v) => {
  if (v !== "1fr") return v
  const pp = parentOf[map[pid]]; if (!pp) return v
  const par = tree.get(REPLICA + pp) || tree.get(pp)
  if (!par || par.width === "auto") return null
  return par.layout === "stack" || par.layout === "grid" ? v : "100%"
}
// FIX keys can also name a layer that has no plan id: "name:Background"
const byLayerName = name => { for (const n of tree.walk(DATA.primary)) if (n.name === name) return n.id; return null }
// 2. reset every layer inside the replica, so the result is always the patch list plus FIX, nothing older
let reset = 0
for (const n of [...tree.walk(REPLICA)]) if (n.id !== REPLICA) { try { tree.resetOverrides(n.id); reset++ } catch (e) {} }
// 3. patch list, then FIX
const applied = [], refused = [], missing = []
const put = (key, nid, set) => { try { tree.patch(nid, set); applied.push(key) } catch (e) { refused.push({ key, set, error: String(e && e.message || e) }) } }
const apply = (key, set0) => {
  const set = { ...set0 }
  let pid = key, label = false
  if (key.startsWith("spacer:")) { const sp = spacerOf[key.slice(7)]; if (!sp) return missing.push(key); return put(key, REPLICA + sp, set) }
  if (key.startsWith("name:")) { const nid = byLayerName(key.slice(5)); if (!nid) return missing.push(key); return put(key, nid === DATA.primary ? REPLICA : REPLICA + nid, set) }
  if (key.endsWith(":text")) { pid = key.slice(0, -5); label = true }
  // $order: the children of this layer in the new order (plan ids). A replica may reorder, never re-parent.
  // The listed children take the slots they already hold, in the new order; spacers and other layers stay put.
  if (set.$order) {
    const order = set.$order; delete set.$order; const par = target(pid)
    const kids = par ? (tree.get(par).children || []).map(id) : []
    const ts = order.map(target), slots = ts.map(t => kids.indexOf(t)).sort((a, b) => a - b)
    if (!par || ts.some(t => !t) || slots.some(x => x < 0)) missing.push(key + ":$order")
    else ts.forEach((t, i) => { try { tree.move(t, par, slots[i]); applied.push(key + ":$order") } catch (e) { refused.push({ key, set: { $order: order }, error: String(e && e.message || e) }) } })
    if (!Object.keys(set).length) return
  }
  // $left/$top: the place inside the section at this width, for a layer placed absolute in the primary.
  if ("$left" in set || "$top" in set) {
    const L = set.$left, T = set.$top; delete set.$left; delete set.$top
    const pn = map[pid] && tree.get(map[pid])
    if (pn && pn.position === "absolute") { if (L != null) set.left = L; if (T != null) set.top = T; if (/fr$/.test(set.width || "")) set.width = "auto" }
    if (!Object.keys(set).length) return
  }
  if (set.width) { const w = key in FIX ? set.width : fill(pid, set.width); if (w == null) delete set.width; else set.width = w }
  const font = {}; for (const f of ["fontSize", "lineHeight", "letterSpacing"]) if (f in set) { font[f] = set[f]; delete set[f] }
  if (Object.keys(font).length && "fontSize" in font) font.textStylePreset = null
  const tgt = target(pid); if (!tgt) return missing.push(key)
  const textId = labelOf[pid] ? REPLICA + labelOf[pid] : tgt
  if (label) { if (!labelOf[pid]) return missing.push(key); return put(key, textId, { ...set, ...font }) }
  if (Object.keys(font).length) put(key + ":font", textId, font)
  if (Object.keys(set).length) put(key, tgt, set)
  // Two nested layers with one capture id (a wrapper the 1200 worker added, "n-000181" and "n-000181 div"):
  // the stack settings go to both, so the inner row turns as well.
  const stack = {}; for (const f of ["stackDirection", "gap", "stackAlignment", "stackDistribution"]) if (f in set) stack[f] = set[f]
  if (Object.keys(stack).length) for (const t of twins[pid] || []) put(key + ":twin", REPLICA + t, stack)
}
// Several roots placed absolute: the section keeps a fixed height, the live height at this width.
if (DATA.height && /px$/.test(String(tree.get(DATA.primary).height))) put("$height", REPLICA, { height: DATA.height })
if (DATA.primaryStack && tree.get(DATA.primary).layout === "stack") put("$primary", REPLICA, DATA.primaryStack)
else if (DATA.owns && !DATA.height) refused.push({ key: "$primary", error: DATA.primaryStack ? "the primary is not a stack, so the space this section owns above or below (" + DATA.primaryStack.padding + ") is not set" : "the build roots overlap or have no live box, so no stack places them and the space this section owns above or below is not set" })
for (const [k, v] of Object.entries(DATA.patch)) apply(k, v)
for (const [k, v] of Object.entries(FIX)) apply(k, v)
// 4. sweep: a child wider than its parent's inner width gets the fill width
const px = v => /px$/.test(String(v)) ? parseFloat(v) : null
const swept = []
const sweep = (nid, inner, parentLayout) => {
  const n = tree.get(nid); if (!n || n.visible === false) return
  let w = px(n.width)
  if (n.position !== "absolute" && inner != null && w != null && w > inner + 0.5) { const v = parentLayout === "stack" || parentLayout === "grid" ? "1fr" : "100%"; try { tree.patch(nid, { width: v }); swept.push(n.name) } catch (e) { refused.push({ key: n.name, set: { width: v }, error: String(e) }) } w = inner }
  const nin = w != null ? w - (px(n.paddingLeft) || 0) - (px(n.paddingRight) || 0) : (n.width === "auto" ? null : inner)
  for (const c of n.children || []) sweep(id(c), nin, n.layout)
}
const root = tree.get(REPLICA)
for (const c of root.children || []) sweep(id(c), px(root.width) - (px(root.paddingLeft) || 0) - (px(root.paddingRight) || 0), root.layout)
// 5. No screenshot here. Every screenshot a Framer program takes reaches the agent as an image, and an
// image with extreme dimensions ends the chat ("Invalid Image"). Instead this replica is shown on the
// page at its width, and the branch preview is published; bp-check.mjs measures it there with Playwright.
const preview = { width: DATA.width }
{
  const bpW = parseFloat(DATA.width)
  const insts = tree.getNodesOfTypes("ComponentInstanceNode").filter(n => n.component === comp.id)
  for (const inst of insts) {
    const anc = await tree.getAncestorsFor(inst)
    const pi = anc.findIndex(x => x.type === "WebPageNode")
    if (pi < 1) continue
    const bp = (anc[pi].children || []).map(c => tree.get(id(c))).find(k => k && k.id !== anc[pi - 1].id && parseFloat(k.width) === bpW)
    if (!bp) { preview.error = "the page has no " + DATA.width + " breakpoint: run page-run.js once (BREAKPOINTS.md, setup), then this program again"; continue }
    try { tree.patch(bp.id + inst.id, { "$control__variant": REPLICA }); preview.page = anc[pi].path || "/"; preview.instance = bp.id + inst.id } catch (e) { preview.error = "variant on the page: " + String(e && e.message || e) }
  }
  if (!insts.length) preview.error = "the component is not placed on a page"
  // Publish only the branch preview. On main, or with staging or production as the target, publish nothing.
  if (!preview.error) {
    const branch = tree.getActiveBranch(), st = await api.publishing.status()
    if (!branch.baseId) preview.error = "on main: nothing published"
    else if (st.target !== "branch") preview.error = "publish target is " + st.target + ", not the branch preview: nothing published"
    else if (st.status !== "ready") preview.error = "publishing is " + st.status + ": " + (st.errors || []).map(e => e.title).join("; ")
    else { try { const r = await api.publishing.publish(); preview.url = r.urls.branch; preview.version = r.version.id } catch (e) { preview.error = "publish: " + String(e && e.message || e) } }
  }
}
const total = new Set(DATA.roots.flatMap(r => Object.keys(r.plan))).size
return { replica: REPLICA, matched: Object.keys(map).length + "/" + total, byName, reset, applied: applied.length, refused, missing, swept, extra: { built: extraBuilt, missing: extraMissing, refused: extraRefused }, preview, capture: DATA.roots[0].capture, blocks: DATA.shots }
