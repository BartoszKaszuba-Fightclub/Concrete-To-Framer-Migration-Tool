#!/usr/bin/env python3
"""Emit the Framer exec program for organism 07. Reads logo-urls.json."""
import json
from pathlib import Path

root = Path("/Users/bartosz/Documents/Concrete-To-Framer-Migration-Tool")
digest = json.loads((root / "Database/digest/nesting/home/1200/default/digests/cmp-041.json").read_text())
plan = json.loads((root / "Database/digest/nesting/home/1200/default/build/plans/plan-cmp-041.json").read_text())
urls = json.loads((root / ".scratch/home-1200/w07/logo-urls.json").read_text())
nodes = digest["nodes"]
tokens = digest["tokens"]
by_id = {e["id"]: e for e in plan["plans"]}

COLOR = {
    "color/rgba-248-248-248-1": "rJmnq_5pX",
    "color/rgba-255-255-255-1": "NAYJRcsel",
    "color/rgba-227-6-19-1": "kz_GE3xcY",
    "color/rgba-33-37-41-1": "nOBTB6wv6",
}
PRESET = {
    "text/h2/poppins-56px-700-64-4px-0em-none": "iBwXw1zx_",
    "text/body/poppins-17-008px-400-28-0132px-0em-none": "EXB76GIIQ",
    "text/body/poppins-17px-700-28px-0em-none": "KQdxHp1cN",
    "text/link/poppins-18px-600-27px-0em-none-2": "S_kSZMJ7T",
}
# Screenshot crop: heading, paragraph, and the button label are centred.
CENTER_TEXT = {"n-000439", "n-000441", "n-000523"}
HTML_TAGS = {"header", "nav", "main", "footer", "section", "div", "button"}

assets_by_node = {}
for asset in digest["assets"]:
    path = asset["usablePath"]["value"]
    name = path.rsplit("/", 1)[-1]
    assets_by_node[asset["nodeId"]] = {
        "file": name,
        "url": urls[name],
        "alt": asset["alt"],
    }

links_by_node = {link["nodeId"]: link for link in digest["links"]}
hidden_by_parent = {}
for link in digest["links"]:
    node = nodes[link["nodeId"]]
    entry = by_id.get(link["nodeId"])
    if entry and entry["kind"] == "skip":
        hidden_by_parent.setdefault(node["parentId"], []).append(link)

SVG = nodes["n-000453"]["boundary"]["markup"]["value"].replace(
    'fill="currentColor"', 'fill="rgba(227, 6, 19, 1)"'
)


def px(value):
    if value is None:
        return None
    text = str(value).strip()
    if text.startswith("1fr"):
        return "1fr"
    return text


def alpha_above_zero(color):
    if not color or color in ("transparent", "rgba(0, 0, 0, 0)"):
        return False
    if color.startswith("rgba"):
        parts = color[color.find("(") + 1 : color.rfind(")")].split(",")
        try:
            return float(parts[-1].strip()) > 0
        except ValueError:
            return True
    return True


def fill_token(node):
    fill = (node.get("styles") or {}).get("fill") or {}
    color = (fill.get("backgroundColor") or {}).get("value")
    if not alpha_above_zero(color):
        return None
    ref = fill.get("ref")
    name = tokens[ref]["proposal"]["name"]
    token_id = COLOR.get(name)
    if not token_id:
        return {"missing": f"{node['id']} fill {name} {color}"}
    return {"token": token_id}


def border_and_radius(node):
    border = (node.get("styles") or {}).get("border") or {}
    value = border.get("value") or {}
    widths = []
    styles = []
    radii = []
    for key, item in value.items():
        raw = item.get("value") if isinstance(item, dict) else item
        if "Width" in key:
            widths.append(raw)
        elif "Style" in key:
            styles.append(raw)
        elif "Radius" in key:
            radii.append(raw)
    result = {}
    missing = []
    unique_radii = set(radii)
    if len(unique_radii) == 1 and "0px" not in unique_radii:
        result["radius"] = next(iter(unique_radii))
    elif len(unique_radii) > 1:
        missing.append(f"{node['id']} radius sides differ {sorted(unique_radii)}")
    unique_widths = set(widths)
    unique_styles = set(styles)
    if unique_widths and unique_widths != {"0px"}:
        if len(unique_widths) == 1 and len(unique_styles) == 1:
            refs = border.get("colourRefs") or {}
            ref_ids = set(refs.values())
            if len(ref_ids) == 1:
                ref = next(iter(ref_ids))
                name = tokens[ref]["proposal"]["name"]
                token_id = COLOR.get(name)
                if token_id:
                    result["borderWidth"] = next(iter(unique_widths))
                    result["borderStyle"] = next(iter(unique_styles))
                    result["borderColorToken"] = token_id
                else:
                    missing.append(f"{node['id']} borderColor {name} has no colour style")
            else:
                missing.append(f"{node['id']} border colours differ {refs}")
        else:
            missing.append(f"{node['id']} border sides differ widths {widths} styles {styles}")
    return result, missing


def clipping(node):
    effects = node.get("effects") or {}
    if effects.get("status") != "value":
        return None
    raw = (effects.get("clipping") or {}).get("value") or ""
    if "hidden" in raw or "clip" in raw:
        return "clip"
    return None


def frame_attrs(entry, node):
    attrs = {
        "layout": "stack",
        "stackDirection": entry["direction"],
        "stackDistribution": entry["distribution"],
        "stackAlignment": entry["alignment"],
        "gap": entry["gap"],
        "padding": entry["padding"],
        "width": px(entry["width"]),
        "height": px(entry["height"]),
    }
    missing = []
    if node:
        paint = fill_token(node)
        if paint and "missing" in paint:
            missing.append(paint["missing"])
        elif paint:
            attrs["fillToken"] = paint["token"]
        extra, border_missing = border_and_radius(node)
        attrs.update(extra)
        missing.extend(border_missing)
        tag = node.get("tag")
        if tag in HTML_TAGS:
            attrs["htmlTag"] = tag
        clip = clipping(node)
        if clip:
            attrs["overflow"] = clip
        opacity = ((node.get("layout") or {}).get("opacity") or {}).get("value")
        if opacity and str(opacity) not in ("1", "1.0"):
            attrs["opacity"] = float(opacity)
        link = links_by_node.get(node["id"])
        if link and (by_id.get(node["id"]) or {}).get("kind") != "skip":
            dest = link["destination"]
            if dest.get("status") == "value" and dest.get("href"):
                attrs["linkHref"] = dest["href"]
    return attrs, missing


def layer_name(plan_id, label):
    return f"{plan_id} {label}".strip()


spec_children_missing = []


def build_node(plan_id):
    entry = by_id[plan_id]
    kind = entry["kind"]
    if kind == "skip":
        return None
    node = nodes.get(plan_id)
    if kind == "frame":
        attrs, missing = frame_attrs(entry, node)
        spec_children_missing.extend(missing)
        label = (node or {}).get("tag") or "row"
        item = {
            "kind": "frame",
            "fid": "L-" + plan_id.replace("/", "-"),
            "name": layer_name(plan_id, label),
            "attrs": attrs,
            "children": [],
        }
        spacers = {}
        for spacer in entry.get("spacers") or []:
            spacers.setdefault(spacer["before"], []).append(spacer)
        for child_id in entry.get("order") or []:
            for index, spacer in enumerate(spacers.get(child_id, []), start=1):
                item["children"].append({
                    "kind": "spacer",
                    "fid": f"L-{plan_id.replace('/', '-')}-spacer-{index}-{child_id}",
                    "name": f"{plan_id} spacer before {child_id}",
                    "size": spacer["size"],
                    "axis": entry["direction"],
                })
            child = build_node(child_id)
            if child:
                item["children"].append(child)
        for link in hidden_by_parent.get(plan_id, []):
            dest = link["destination"]
            item["children"].append({
                "kind": "hidden-link",
                "fid": "L-" + link["nodeId"],
                "name": f"{link['nodeId']} link",
                "href": dest.get("href") or "",
            })
        return item
    if kind == "text":
        text = node["text"]["exact"]["value"]
        preset_name = tokens[node["styles"]["typography"]["ref"]]["proposal"]["name"]
        preset = PRESET.get(preset_name)
        item = {
            "kind": "text",
            "fid": "L-" + plan_id,
            "name": f"{plan_id}-text" if plan_id == "n-000523" else layer_name(plan_id, text[:48].strip()),
            "text": text,
            "width": px(entry["width"]),
            "preset": preset,
            "presetName": preset_name,
            "bind": ("\n" not in text),
            "patch": {},
        }
        if not preset:
            spec_children_missing.append(f"{plan_id} text style {preset_name} has no matching preset")
        if plan_id == "n-000439":
            item["patch"]["tag"] = "h2"
        if plan_id in CENTER_TEXT:
            item["patch"]["textAlignment"] = "center"
        if clipping(node) == "clip" and entry.get("lines") == 1:
            item["patch"]["textTruncation"] = 1
        opacity = ((node.get("layout") or {}).get("opacity") or {}).get("value")
        if opacity and str(opacity) not in ("1", "1.0"):
            item["patch"]["opacity"] = float(opacity)
        if not item["patch"]:
            item.pop("patch")
        return item
    if kind == "leaf":
        if (node.get("boundary") or {}).get("kind") == "svg":
            return {
                "kind": "svg",
                "fid": "L-" + plan_id,
                "name": layer_name(plan_id, "chevron"),
                "svg": SVG,
                "width": px(entry["width"]),
                "height": px(entry["height"]),
            }
        asset = assets_by_node.get(plan_id)
        if not asset or not asset["url"]:
            spec_children_missing.append(f"{plan_id} image upload missing")
            return None
        extra, border_missing = border_and_radius(node)
        spec_children_missing.extend(border_missing)
        return {
            "kind": "image",
            "fid": "L-" + plan_id,
            "name": layer_name(plan_id, "logo"),
            "url": asset["url"],
            "alt": asset["alt"],
            "width": px(entry["width"]),
            "height": px(entry["height"]),
            "radius": extra.get("radius"),
            "overflow": clipping(node) or "clip",
        }
    return None


spec = build_node("n-000428")
program = r"""const { tree } = api
const NAME = "Deze trekhaken zijn binnenkort beschikbaar"
const existing = tree.getNodesOfTypes("ComponentNode").find((node) => node.name === NAME)
if (existing) {
  return { status: "exists", id: existing.id, branch: tree.getActiveBranch() }
}
const component = tree.insert("ComponentNode", "cmp-07-trekhaken", { parent: tree.root, name: NAME })
const failures = []
const created = []
const SPEC = __SPEC__
const BUILD_MISSING = __MISSING__

function ins(type, id, attrs) {
  try {
    const node = tree.insert(type, id, attrs)
    created.push({ id: node.id, type, name: attrs.name || null })
    return node
  } catch (error) {
    failures.push({ op: "insert", type, id, name: attrs.name || null, error: String(error && error.message || error) })
    return null
  }
}

function applyPaint(attrs) {
  const next = { ...attrs }
  if (next.fillToken) {
    next.fill = tree.token(next.fillToken)
    delete next.fillToken
  }
  if (next.borderColorToken) {
    next.borderColor = tree.token(next.borderColorToken)
    delete next.borderColorToken
  }
  if (next.linkHref) {
    next["link.href"] = next.linkHref
    delete next.linkHref
  }
  return next
}

const assetCache = {}
async function assetFor(url) {
  if (!assetCache[url]) assetCache[url] = await tree.assetReference(url)
  return assetCache[url]
}

async function build(item, parentId) {
  if (!item || !parentId) return
  if (item.kind === "frame") {
    const node = ins("FrameNode", item.fid, { parent: parentId, name: item.name, ...applyPaint(item.attrs) })
    if (!node) return
    for (const child of item.children || []) await build(child, node.id)
    return
  }
  if (item.kind === "spacer") {
    const size = item.axis === "horizontal" ? { width: item.size, height: "1px" } : { height: item.size, width: "1px" }
    ins("FrameNode", item.fid, { parent: parentId, name: item.name, ...size })
    return
  }
  if (item.kind === "text") {
    let text = item.text
    if (item.bind && item.preset) {
      try {
        const variable = tree.var(component, { type: "string", name: item.name, initialValue: item.text })
        text = tree.ref(variable, component)
      } catch (error) {
        failures.push({ op: "text-var", name: item.name, error: String(error && error.message || error) })
      }
    }
    const attrs = { parent: parentId, name: item.name, width: item.width, text }
    if (item.preset) attrs.textStylePreset = item.preset
    const node = ins("RichTextNode", item.fid, attrs)
    if (node && item.patch && Object.keys(item.patch).length) {
      try {
        tree.patch(node.id, item.patch)
      } catch (error) {
        failures.push({ op: "text-patch", name: item.name, error: String(error && error.message || error) })
      }
    }
    return
  }
  if (item.kind === "image") {
    const asset = await assetFor(item.url)
    let image = asset
    try {
      const variable = tree.var(component, { type: "image", name: item.name, initialValue: asset })
      image = tree.ref(variable, component)
    } catch (error) {
      failures.push({ op: "image-var", name: item.name, error: String(error && error.message || error) })
    }
    const attrs = {
      parent: parentId,
      name: item.name,
      width: item.width,
      height: item.height,
      overflow: item.overflow,
      fill: { type: "image", image, fit: "fit" },
    }
    if (item.radius) attrs.radius = item.radius
    const node = ins("FrameNode", item.fid, attrs)
    if (node) {
      try {
        tree.patch(node.id, { altText: item.alt })
      } catch (error) {
        failures.push({ op: "alt", name: item.name, error: String(error && error.message || error) })
      }
    }
    return
  }
  if (item.kind === "svg") {
    const node = ins("SVGNode", item.fid, {
      parent: parentId,
      name: item.name,
      svg: item.svg,
      width: item.width,
      height: item.height,
    })
    if (!node) {
      failures.push({ op: "svg-missing", name: item.name, error: "SVGNode insert failed" })
    }
    return
  }
  if (item.kind === "hidden-link") {
    ins("FrameNode", item.fid, {
      parent: parentId,
      name: item.name,
      visible: false,
      position: "absolute",
      left: "0px",
      top: "0px",
      width: "1px",
      height: "1px",
      "link.href": item.href,
    })
  }
}

await build(SPEC, component.id)
const reference = ins("VirtualReferenceNode", "ref-cmp-07", {
  parent: "n5fcUepmf",
  name: NAME,
  reference: component.id,
})
const counts = {}
for (const node of tree.walk(component.id)) counts[node.type] = (counts[node.type] || 0) + 1
const heading = created.find((item) => item.name && item.name.indexOf("n-000439") === 0)
const logo = created.find((item) => item.name && item.name.indexOf("n-000450") === 0)
const button = created.find((item) => item.name && item.name.indexOf("n-000522") === 0)
const samples = {}
if (heading) samples.heading = await tree.serialize(heading.id, { depth: 0 })
if (logo) samples.logo = await tree.serialize(logo.id, { depth: 0 })
if (button) samples.button = await tree.serialize(button.id, { depth: 0 })
const primary = created.find((item) => item.name && item.name.indexOf("n-000428") === 0)
return {
  status: "created",
  componentId: component.id,
  primaryId: primary ? primary.id : null,
  referenceId: reference ? reference.id : null,
  counts,
  created: created.length,
  failures,
  buildMissing: BUILD_MISSING,
  branch: tree.getActiveBranch(),
  samples,
}
"""
program = program.replace("__SPEC__", json.dumps(spec, ensure_ascii=False))
program = program.replace("__MISSING__", json.dumps(spec_children_missing, ensure_ascii=False))
out = root / ".scratch/home-1200/w07/program.js"
out.write_text(program)
print("program bytes", out.stat().st_size)
print("missing", spec_children_missing)
print("root", spec["name"], "children", len(spec["children"]))
