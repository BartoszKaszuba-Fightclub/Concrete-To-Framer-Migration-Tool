// Card looks: says which cards of a capture share one component.
// Not components.json: its signature holds only the outer box of a card, which is
// empty on most websites, so cards that look different were made one component.
// Here the look is what is painted inside each card, read from its digest.
// Usage: node scripts/digest/card-looks.mjs <capture folder>
//   e.g. Database/digest/nesting/towmotive/1440/default
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

const val = (field) => (field && typeof field === "object" && "value" in field ? field.value : field);
const num = (field) => parseFloat(val(field));
const isGradient = (css) => /gradient\(/.test(String(css ?? ""));

function fail(message) {
  console.error(message);
  process.exit(2);
}

function readText(path) {
  try {
    return readFileSync(path, "utf8");
  } catch (error) {
    return fail(`Cannot read ${path}: ${error.code ?? error.message}`);
  }
}

function readJson(path) {
  try {
    return JSON.parse(readText(path));
  } catch (error) {
    return fail(`Cannot parse ${path}: ${error.message}`);
  }
}

function alphaOf(colour) {
  if (typeof colour !== "string" || colour.trim() === "") return 0;
  const css = colour.trim();
  if (css === "transparent") return 0;
  const match = /^(?:rgba?|hsla?)\((.*)\)$/i.exec(css);
  if (!match) return 1;
  const parts = match[1].split(/[\s,\/]+/).filter(Boolean);
  if (parts.length < 4) return 1;
  return parts[3].endsWith("%") ? parseFloat(parts[3]) / 100 : parseFloat(parts[3]);
}

function filterOf(field) {
  const text = String(val(field) ?? "");
  const match = /^\s*filter:\s*(.*?)\s*(?:;|$)/.exec(text);
  const css = (match ? match[1] : text).trim();
  return css === "none" ? "" : css;
}

function box(node) {
  const g = node.geometry ?? {};
  return { x: num(g.x), y: num(g.y), w: num(g.width), h: num(g.height) };
}

function isShown(node) {
  const { w, h } = box(node);
  return node.geometry?.status === "value" && w > 0 && h > 0 && val(node.layout?.visibility) !== "hidden";
}

// b is beside a (a comes before it): its left edge is at or after the right edge of a
// (1 px tolerance), and the two overlap in height.
function isBeside(a, b) {
  const first = box(a);
  const second = box(b);
  return second.x >= first.x + first.w - 1 && second.y < first.y + first.h && first.y < second.y + second.h;
}

function borderFacts(border) {
  const facts = [];
  for (const side of ["Top", "Right", "Bottom", "Left"]) {
    const width = val(border[`border${side}Width`]);
    const style = val(border[`border${side}Style`]);
    const colour = val(border[`border${side}Color`]);
    if (parseFloat(width) > 0 && style && style !== "none" && alphaOf(colour) > 0) {
      facts.push(`border ${side.toLowerCase()} ${width} ${style} ${colour}`);
    }
  }
  return facts;
}

function nodeFacts(id, node, isRoot, nodes, runIds) {
  const facts = [];
  const fill = val(node.styles?.fill?.backgroundColor);
  if (alphaOf(fill) > 0) facts.push(`fill ${fill}`);
  const image = String(val(node.styles?.fill?.backgroundImage) ?? "");
  if (isGradient(image)) facts.push(`gradient ${image}`);
  if (image.includes("url(")) facts.push("picture");
  const border = node.styles?.border?.value ?? {};
  facts.push(...borderFacts(border));
  const corners = ["TopLeft", "TopRight", "BottomRight", "BottomLeft"].map((c) => String(val(border[`border${c}Radius`]) ?? "0px"));
  if (corners.some((c) => parseFloat(c) > 0)) facts.push(`radius ${corners.join(" ")}`);
  const shadow = val(node.styles?.shadow);
  if (shadow && shadow !== "none") facts.push(`shadow ${shadow}`);
  if (!isRoot) {
    const opacity = num(node.layout?.opacity);
    if (opacity < 1) facts.push(`opacity ${opacity}`);
    const filter = filterOf(node.effects?.filter);
    if (filter) facts.push(`filter ${filter}`);
  }
  for (const name of ["::before", "::after"]) {
    const pseudo = node.pseudos?.elements?.[name];
    if (!pseudo) continue;
    const colour = val(pseudo.backgroundColor);
    const pseudoImage = String(val(pseudo.backgroundImage) ?? "");
    const opacity = num(pseudo.opacity);
    const paints = alphaOf(colour) > 0 || isGradient(pseudoImage);
    if (num(pseudo.width) > 0 && num(pseudo.height) > 0 && opacity > 0 && paints) {
      if (alphaOf(colour) > 0) facts.push(`${name} colour ${colour}`);
      if (isGradient(pseudoImage)) facts.push(`${name} gradient ${pseudoImage}`);
      facts.push(`${name} opacity ${opacity}`);
    }
  }
  const tag = String(node.tag ?? "").toLowerCase();
  if (tag === "img" || tag === "video") facts.push("picture");
  if (tag === "svg") facts.push("icon");
  if (runIds.has(id)) {
    const type = node.styles?.typography?.value ?? {};
    facts.push(`text ${val(type.fontFamily)} ${val(type.fontSize)} ${val(type.fontWeight)} ${val(type.color)} ${val(type.textTransform)}`);
  }
  const flow = (node.children ?? [])
    .map((kid) => nodes[kid])
    .filter((kid) => kid && isShown(kid) && val(kid.layout?.display) !== "inline" && !["absolute", "fixed"].includes(val(kid.layout?.position)));
  if (flow.length >= 2) facts.push(flow.some((kid, i) => i > 0 && isBeside(flow[i - 1], kid)) ? "row" : "column");
  return facts;
}

function cardLook(digest) {
  const nodes = digest.nodes ?? {};
  const runIds = new Set();
  for (const node of Object.values(nodes)) for (const run of node.text?.runs ?? []) runIds.add(run.nodeId);
  const facts = [];
  const visit = (id, isRoot) => {
    const node = nodes[id];
    if (!node || !isShown(node)) return;
    facts.push(...nodeFacts(id, node, isRoot, nodes, runIds));
    for (const kid of node.children ?? []) visit(kid, false);
  };
  for (const id of digest.component?.rootIds ?? []) visit(id, true);
  return facts;
}

function cardIds(line) {
  const ids = [];
  let kind = "";
  for (const item of line.slice("Components:".length).split(",")) {
    const match = /^\s*(\w+)\s+(\S+)\s*$/.exec(item);
    if (match) kind = match[1];
    const id = match ? match[2] : item.trim();
    if (kind === "cards" && /^cmp-\d+$/.test(id)) ids.push(id);
  }
  return ids;
}

const cap = process.argv[2];
if (!cap) fail("Usage: node scripts/digest/card-looks.mjs <capture folder>");
const root = resolve(cap);
const at = (...parts) => join(root, ...parts);

const blocks = [];
for (const line of readText(at("sections-prompt.md")).split("\n")) {
  if (line.startsWith("### ")) blocks.push({ number: blocks.length + 1, cards: [] });
  else if (line.startsWith("Components:") && blocks.length) blocks.at(-1).cards = cardIds(line);
}
const records = new Map((readJson(at("components.json")).records ?? []).map((r) => [r.id, r]));
const digestFiles = new Map((readJson(at("digests", "index.json")).digests ?? []).map((d) => [d.id, d.file]));

function lookFor(id) {
  const name = digestFiles.get(id);
  const path = name ? at("digests", name) : null;
  if (!path || !existsSync(path)) return null;
  return cardLook(readJson(path));
}

// A row is one component candidate: the cards of one block with one signatureId.
const rows = [];
for (const block of blocks) {
  const byKey = new Map();
  for (const id of block.cards) {
    const look = lookFor(id);
    if (!look) {
      rows.push({ block: block.number, ids: [id], looks: [], digest: false });
      continue;
    }
    const signature = records.get(id)?.signatureId;
    let row = signature && byKey.get(signature);
    if (!row) {
      row = { block: block.number, ids: [], looks: [], digest: true };
      rows.push(row);
      if (signature) byKey.set(signature, row);
    }
    row.ids.push(id);
    row.looks.push(look);
  }
}

if (rows.length === 0) {
  console.log("No cards.");
  process.exit(0);
}

// Rows with a common look join one group; the joining is transitive.
const parent = rows.map((_, i) => i);
const find = (i) => (parent[i] === i ? i : (parent[i] = find(parent[i])));
const firstRow = new Map();
rows.forEach((row, i) => {
  if (!row.digest) return;
  for (const look of row.looks) {
    const key = JSON.stringify(look);
    if (firstRow.has(key)) parent[find(i)] = find(firstRow.get(key));
    else firstRow.set(key, i);
  }
});

const label = (row) => `block ${String(row.block).padStart(2, "0")}: ${row.ids.join(", ")}`;
const groups = new Map();
rows.forEach((row, i) => {
  if (row.digest) groups.set(find(i), [...(groups.get(find(i)) ?? []), i]);
});
const lines = [];
const printed = new Set();
rows.forEach((row, i) => {
  if (!row.digest) {
    lines.push(`- ${label(row)} (no digest, not compared)`);
  } else if (!printed.has(find(i))) {
    printed.add(find(i));
    lines.push(`- ${groups.get(find(i)).map((j) => label(rows[j])).join("; ")}`);
  }
});
console.log(["Card looks. The cards of two lines are painted differently: each line gets a component of its own, with its own name.", ...lines].join("\n"));
