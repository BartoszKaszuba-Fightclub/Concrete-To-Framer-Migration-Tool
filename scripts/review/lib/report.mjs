// Turns failed checks into a short list of problems, and turns the review into the text of
// REVIEW.md and DETAILS.md. Used by review.mjs. Not run on its own.
//
//   findings({ source, build, matched, checks })   -> problems, ranked: Complete, then Looks the same, then Easy to edit
//   summary({ source, matched, checks, scope })    -> the numbers the two files show
//   extraThings(matched, source, build)            -> the visible things the build has and the source does not
//   toMarkdown(review)                             -> { review, details }, the text of REVIEW.md and DETAILS.md
//
// Grouping (a problem is a group of failed checks with the same likely cause):
//   - style words (font, size, weight, colour, ...): same measure, same expected, same actual
//   - place and size: same measure, part, family, slot and a difference within 1 px.
//     Outside a component: same measure, part and section
//   - missing things outside a component: same measure and section. A section where nothing is on the
//     build becomes one problem for all its kinds together
//   - everything else: same measure, family and slot. Outside a component, one problem per item
//   - extra build items: one problem per section and kind
// A failed check that follows another failed check is not a problem of its own. It counts in
// `alsoFixes` of the problem of the check it follows.
//
// Words are plain English. Check ids never appear in the text.

import { MEASURES, GROUPS } from "./measures.mjs";
import { sameFamily } from "./checks.mjs";

// The names the reader sees for the three groups.
export const LABEL = { missing: "Complete", look: "Looks the same", edit: "Easy to edit" };
export const GROUP_ORDER = ["missing", "look", "edit"];
const STYLE = new Set([
  "font", "font-size", "font-weight", "line-height", "letter-spacing", "text-colour", "fill", "border",
  "radius", "shadow", "opacity", "heading",
]);
const PLACE = new Set(["size", "padding", "gap", "wrap", "text-width", "overflow", "clipping", "overlap", "order"]);
const MEASURE_BY_ID = new Map(MEASURES.map((m) => [m.id, m]));
const measureOf = (id) => MEASURE_BY_ID.get(id) ?? { id, group: null, name: id, fixIn: [] };
const groupOf = (id) => measureOf(id).group ?? "edit";

// ---------- values as text ----------

const round = (v) => Math.round(v * 100) / 100;
export function show(v) {
  if (v === null || v === undefined || v === "") return "not set";
  if (Array.isArray(v)) return v.map(show).join(", ");
  if (typeof v === "number") return String(round(v));
  return String(v);
}
// A number from a value that may carry the unit "px", or NaN.
const pxNumber = (v) => (typeof v === "number" ? v : typeof v === "string" && /^-?[\d.]+\s*px$/.test(v.trim()) ? Number(v.trim().replace(/\s*px$/, "")) : NaN);
// A length in px: whole numbers, one decimal only when the two values differ by less than 1 px.
const px = (v, other) => {
  const n = pxNumber(v);
  if (!Number.isFinite(n)) return `${show(v)} px`;
  const o = pxNumber(other);
  const decimals = Number.isFinite(o) && Math.abs(n - o) < 1 ? 1 : 0;
  return `${Number(n.toFixed(decimals))} px`;
};
// The corner radius: one value when all four corners are the same; otherwise each rounded corner named by its place.
const CORNER_NAMES = ["top left", "top right", "bottom right", "bottom left"];
const radiusWords = (v) => {
  const list = String(v ?? "").replace(/px/g, "").trim().split(/[\s,]+/).map(Number).filter((x) => Number.isFinite(x));
  if (list.length !== 4) return show(v);
  const values = list.map((x) => Number(x.toFixed(1)));
  if (values.every((x) => x === values[0])) return `${values[0]} px`;
  const parts = values.map((x, i) => (x ? `${x} px at the ${CORNER_NAMES[i]}` : null)).filter(Boolean);
  return parts.length ? parts.join(", ") : "0 px";
};
// A border as a reader can check it: "1 px solid #cccccc at the bottom", or "none".
const SIDE_ORDER = ["top", "right", "bottom", "left"];
export function borderWords(border) {
  const sides = SIDE_ORDER.map((side) => {
    const v = border?.[side];
    return v && v.w > 0 ? { side, text: `${Number(v.w.toFixed(1))} px ${v.style ?? "solid"} ${colourText(v.colour)}` } : null;
  }).filter(Boolean);
  if (!sides.length) return "none";
  const groups = new Map();
  for (const x of sides) groups.set(x.text, [...(groups.get(x.text) ?? []), x.side]);
  const allSides = sides.length === 4 && groups.size === 1;
  if (allSides) return [...groups.keys()][0];
  return [...groups].map(([text, names]) => `${text} at the ${names.length === 4 ? "all sides" : listed(names)}`).join(", ");
}
// "22 December 2026, 14:44" in Amsterdam time. Anything that is not a time is shown as it is.
export function dateText(value) {
  if (!value) return "an unknown time";
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Amsterdam", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false,
  }).formatToParts(d).map((x) => [x.type, x.value]));
  return `${parts.day} ${parts.month} ${parts.year}, ${parts.hour}:${parts.minute}`;
}
const isGradient = (v) => typeof v === "string" && /^(repeating-)?(linear|radial|conic)\b|gradient/i.test(v);
// Words for the part of a place, so the reader does not meet a code word.
const PART_WORDS = { top: "top side", bottom: "bottom side", left: "left side", right: "right side", width: "width", height: "height", w: "width", h: "height" };
const PART_AFTER = { width: "wide", height: "tall", w: "wide", h: "tall" };
export function short(text, max = 40) {
  const t = String(text ?? "").replace(/\s+/g, " ").trim();
  return t.length <= max ? t : `${t.slice(0, max - 3)}...`;
}
const hex = (n) => Math.round(Math.max(0, Math.min(255, n))).toString(16).padStart(2, "0");
// A colour as the reader knows it: "#e30613", or "#000000 at 50%" when it is see-through. Alpha is 0 to 1 or 0 to 255.
export function colourText(c) {
  if (!Array.isArray(c) || c.length < 3) return show(c);
  const base = `#${hex(c[0])}${hex(c[1])}${hex(c[2])}`;
  const alpha = c.length > 3 ? (c[3] > 1 ? c[3] / 255 : c[3]) : 1;
  if (alpha >= 0.995) return base;
  return `${base} at ${Math.round(alpha * 100)}%`;
}
const plural = (n, one, many) => (n === 1 ? one : many);
// Names a list the way English does: "a", "b" and "c".
const listed = (xs) => (xs.length <= 1 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);
// Percent, rounded down to one decimal, so 99.96 never becomes 100.
const pct = (right, of) => (of ? Math.floor((right * 10000) / of) / 100 : null);

// ---------- one sentence per measure ----------

// f: the first failed check of the problem. n: how many places it has. where: the section name, when all places share one.
const TITLE = {
  // The expected text already has its quotes (see describe in checks.mjs).
  "text-there": (f, n, where) => (n > 1 ? `${n} texts are missing${where}` : `The text "${short(String(f.expected).replace(/^"|"$/g, ""))}" is missing${where}`),
  words: (f, n) => (n > 1 ? `${n} texts have other words` : `The words are not the same: the source says "${short(f.expected)}", the build says "${short(f.actual)}"`),
  // f.names: the one word of the things in the problem (see sortNames), f.sample: the place of a single box.
  "graphic-there": (f, n, where) => (n > 1 ? `${n} ${f.names?.many ?? "pictures or icons"} are missing${where}` : `The ${f.names?.one ?? "picture"} is missing`),
  // A picture that is the same drawing at another size or cut is no other picture (point AA).
  "graphic-right": (f, n, where) => (n > 1 ? `${n} ${f.names?.many ?? "pictures"} are another one, or the same ones at another size or cut${where}` : `The ${f.names?.one ?? "picture"} is another one, or the same one at another size or cut`),
  "box-there": (f, n, where) => (n > 1 ? `${n} ${f.names?.many ?? "boxes, lines or backgrounds"} are missing${where}` : `The ${f.sample} is missing${where}`),
  "field-there": (f, n, where) => (n > 1 ? `${n} form fields are missing${where}` : "The form field is missing"),
  link: (f, n, where) => {
    if (n > 1) return `${n} links go to another address${where}`;
    if (f.actual === "no link") return `${capitalFirst(f.subject ?? "The link")} has no link. On the source it goes to ${show(f.expected)}`;
    return `The link goes to ${show(f.actual)} instead of ${show(f.expected)}`;
  },
  font: (f) => `The text uses the font ${show(f.actual)} instead of ${show(f.expected)}`,
  "font-size": (f) => `The text size is ${px(f.actual, f.expected)} instead of ${px(f.expected, f.actual)}`,
  "font-weight": (f) => {
    if (String(f.actual) === String(f.expected)) return `Text has the weight ${show(f.expected)} on both pages, but other letters`;
    const bolder = Number(f.actual) > Number(f.expected);
    return `Text is ${bolder ? "bolder" : "lighter"} than on the source: ${show(f.actual)} instead of ${show(f.expected)}`;
  },
  "line-height": (f) => `The space between lines is ${px(f.actual, f.expected)} instead of ${px(f.expected, f.actual)}`,
  "letter-spacing": (f) => `The letter spacing is ${px(f.actual, f.expected)} instead of ${px(f.expected, f.actual)}`,
  "text-colour": (f) => `The text colour is ${colourText(f.actual)} instead of ${colourText(f.expected)}`,
  "text-width": (f) => `The words take ${px(f.actual, f.expected)} instead of ${px(f.expected, f.actual)}`,
  wrap: (f, n, where) => (f.fewer ? fewerLinesTitle(f, n, where) : `The text wraps differently: ${show(f.actual)} instead of ${show(f.expected)}`),
  size: (f) => {
    const part = PART_WORDS[f.part] ?? show(f.part);
    // with a subject the measure goes after the number: "The icon 43 x 34 ... is 34 px wide instead of 43 px"
    if (f.subject && PART_AFTER[f.part]) return `${capitalFirst(f.subject)} is ${px(f.actual, f.expected)} ${PART_AFTER[f.part]} instead of ${px(f.expected, f.actual)}`;
    const head = f.subject ? `The ${part} of ${f.subject}` : `The ${part}`;
    return `${head} is ${px(f.actual, f.expected)} instead of ${px(f.expected, f.actual)}`;
  },
  fill: (f) => fillTitle(f),
  border: (f) => `The ${f.part === "line" ? "line" : "border"} is ${show(f.actual)} instead of ${show(f.expected)}`,
  radius: (f) => `The corner radius is ${radiusWords(f.actual)} instead of ${radiusWords(f.expected)}`,
  shadow: (f, n, where) => {
    if (f.part !== "blur") return "The shadow is not the same as on the source";
    if (n > 1) return `${n} boxes have another blur${where}`;
    if (f.expected === "none") return `The box has a blur of ${px(f.actual)}, on the source it has none`;
    if (f.actual === "none") return `The soft edge is missing: no blur instead of a blur of ${px(f.expected)}`;
    return `The blur is ${px(f.actual, f.expected)} instead of ${px(f.expected, f.actual)}`;
  },
  opacity: (f) => brightnessTitle(f) ?? `The opacity is ${show(f.actual)} instead of ${show(f.expected)}`,
  padding: (f, n) => `${paddingSubject(f, n)} is ${px(f.actual, f.expected)} instead of ${px(f.expected, f.actual)}`,
  gap: (f) => {
    const sides = f.partner ? `between ${f.subject} and ${f.partner}` : `${f.part === "left" ? "to the left" : "above"}`;
    return `The space ${sides} is ${px(f.actual, f.expected)} instead of ${px(f.expected, f.actual)}`;
  },
  "section-height": (f) => `The section is ${px(f.actual, f.expected)} tall instead of ${px(f.expected, f.actual)}`,
  overflow: (f, n, where) => cutTitle(f, n, where),
  clipping: (f, n, where) => cutTitle(f, n, where),
  overlap: (f) => `Two items overlap by ${px(f.actual, f.expected)}, which they do not on the source`,
  order: () => "Items are in a different order than on the source",
  "close-up": () => "The picture does not look the same as on the source",
  native: (f, n) => (n > 1 ? `${n} parts are code components` : "A part is a code component, not a Framer layer"),
  // expected: how many copies there are. actual: how many different components they are.
  "one-part": (f) => `${show(f.expected)} copies of one ${f.what ?? "part"} are ${show(f.actual)} different components`,
  "text-style": () => "The text does not use a Framer text style",
  "colour-style": (f) => `The colour ${colourText(f.actual)} does not come from a Framer colour style`,
  heading: (f) => `The heading is level ${show(f.actual)} instead of level ${show(f.expected)}`,
  "layer-name": (f) => `A layer has a name a person cannot read: "${short(f.actual)}"`,
};

// The subject of a space check: the space above or to the left of an item in its container ("The space above "X""),
// or the space at the bottom or right inside a box ("The space at the bottom inside the box of the card "X""). Several
// places say how many things they are. The name of one place comes only in its full title (`spaceOf`), so that the
// short titles of the same kind of place stay equal and their problems merge.
const SPACE_SIDE = {
  top: "above", left: "to the left of", bottom: "at the bottom inside", right: "at the right inside",
};
function paddingSubject(f, n) {
  // The space under a drawn picture is "below the picture" (point U); a box keeps "at the bottom inside".
  if (f.drawnEdge && n === 1) return f.cutName ? `The space below ${f.cutName}` : "The space below the picture";
  const few = SPACE_SIDE[f.part];
  if (!few) return "The space inside the box";
  if (n > 1) return `The space ${few} ${n} ${f.names?.many ?? "things"}`;
  if (f.spaceOf) return `The space ${few} ${f.spaceOf}`;
  return `The space inside the box on the ${f.part}`;
}

// The number of lines in a wrap value: "4 lines: ..." gives 4.
const lineCount = (text) => Number.parseInt(String(text).split(" ")[0], 10);

// Fewer lines than on the source, in a box that is wider (point Y): one text by name, several by count.
function fewerLinesTitle(f, n, where) {
  if (n > 1) return `${n} texts are on fewer lines than on the source${where}`;
  const plural = lineCount(f.actual) === 1 ? "line" : "lines";
  return `${capitalFirst(f.cutName ?? "the text")} is on ${lineCount(f.actual)} ${plural} instead of ${lineCount(f.expected)}`;
}

// A fill: a colour or a gradient on either side. Two gradients are named, their values come on a second line (AB).
function fillTitle(f) {
  const source = isGradient(f.expected), build = isGradient(f.actual);
  if (source && build) return "The background gradient is not the same as on the source";
  if (source) return `The background is one colour (${colourText(f.actual)}) instead of a gradient`;
  if (build) return `The background is a gradient instead of one colour (${colourText(f.expected)})`;
  return `The background colour is ${colourText(f.actual)} instead of ${colourText(f.expected)}`;
}

// Up to three pairs of an overlap problem with several overlaps: `"Locaties" overlaps "|". "Nieuws" overlaps "|".` (point 4).
function overlapLines(members, source) {
  if (members.length < 2 || members[0].measure !== "overlap") return null;
  const quoted = (i) => {
    const it = source.items[i];
    if (it.kind === "text") return `"${short(it.text, 40)}"`;
    return it.name && !it.name.includes(">") ? `"${short(it.name, 40)}"` : describeItem(it);
  };
  return members.slice(0, 3).map((c) => `${quoted(c.s)} overlaps ${c.with == null ? "something the source does not have there" : quoted(c.with)}.`).join(" ");
}

// The line that says what the problem holds back: "Because of it 13 things cannot be seen: 8 outside the page, 5 covered."
function becauseLine(holds) {
  const things = [...new Map(holds.map((c) => [c.s ?? c.id, c])).values()];
  if (!things.length) return null;
  const outside = things.filter((c) => /^outside the page/.test(c.unseen?.why ?? "")).length;
  const covered = things.filter((c) => c.unseen?.why === "covered").length;
  const cut = things.filter((c) => c.unseen?.why === "cut off").length;
  const same = things.filter((c) => c.unseen?.why === "it has the same colour as its background").length;
  if (same === things.length) return `Because of it ${things.length === 1 ? "1 thing cannot" : `${things.length} things cannot`} be seen: they have the same colour as their background.`;
  const parts = [outside && `${outside} outside the page`, covered && `${covered} covered`, cut && `${cut} cut off`, same && `${same} the same colour as their background`].filter(Boolean);
  const head = things.length === 1 ? "Because of it 1 thing cannot be seen" : `Because of it ${things.length} things cannot be seen`;
  return parts.length ? `${head}: ${parts.join(", ")}.` : `${head}.`;
}

function joinDetail(...lines) {
  const kept = lines.filter(Boolean);
  return kept.length ? kept.join(" ") : null;
}

// The second line under a title: the values of two gradients on the source and in the build (AB), or the lines of
// each text with fewer lines (Y).
function detailOf(c, places) {
  if (c.measure === "fill" && isGradient(c.expected) && !isGradient(c.actual)) return `On the source: ${c.expected}.`;
  if (c.measure === "fill" && isGradient(c.actual) && !isGradient(c.expected)) return `In the build: ${c.actual}.`;
  if (c.measure === "wrap" && c.fewer && places.length > 1) {
    return places.map(({ check: p, place: q }) => `${short(String(q.sample), 40)}: ${lineCount(p.actual)} instead of ${lineCount(p.expected)}`).join("; ") + ".";
  }
  if (c.measure !== "fill" || !isGradient(c.expected) || !isGradient(c.actual)) return null;
  return `On the source: ${c.expected}. In the build: ${c.actual}.`;
}

// A border check says "sides differ" when the sides differ. The title needs the sides, so they are read from the items.
function fixedBorder(c, ctx) {
  if (c.measure !== "border" || c.part === "line") return c;
  const sItem = c.s != null ? ctx.source.items[c.s] : null;
  const bIndex = c.s != null ? ctx.buildOf.get(c.s) : undefined;
  const bItem = bIndex !== undefined ? ctx.build.items[bIndex] : null;
  return { ...c, expected: borderWords(sItem?.border), actual: borderWords(bItem?.border) };
}

function titleOf(f, n, where) {
  const write = TITLE[f.measure];
  if (!write) return `${f.measure}: ${show(f.actual)} instead of ${show(f.expected)}`;
  return write(f, n, where ? ` in ${where}` : "");
}

const KIND_WORDS = {
  text: ["text", "texts"], graphic: ["picture or icon", "pictures or icons"],
  box: ["box, line or background", "boxes, lines or backgrounds"], field: ["form field", "form fields"],
};

// One word for a picture: "icon" when its longest side is at most 80 px, else "picture".
function graphicWord(item) {
  return item && Math.max(item.box[2], item.box[3]) <= 80 ? "icon" : "picture";
}
// One word for a box, by what it is: "line" (short side 6 px or less), "gradient background", "background",
// "border", "shadow", else "box".
function boxWord(item) {
  if (!item || item.kind !== "box") return "box";
  if (Math.min(item.box[2], item.box[3]) <= 6) return "line";
  if (item.gradient) return "gradient background";
  if (item.fill) return "background";
  if (Object.values(item.border ?? {}).some((side) => side && side.w > 0)) return "border";
  if (item.shadow) return "shadow";
  return "box";
}
const pluralOf = (word) => (word === "box" ? "boxes" : `${word}s`);
const capitalFirst = (text) => text.charAt(0).toUpperCase() + text.slice(1);
// The reason of an unseen thing, in the plural when there are several things. Other reasons stay as they are.
const PLURAL_WHY = {
  "it draws nothing": "they draw nothing",
  "its picture file does not load": "their picture files do not load",
  "it has the same colour as its background": "they have the same colour as their background",
};
const whyFor = (why, n) => (n > 1 ? PLURAL_WHY[why] ?? why : why);

// ---------- where a problem is ----------

// The text, the picture name, the box size or the field label of an item.
function sampleOf(item) {
  if (!item) return "";
  if (item.kind === "text") return short(item.text, 40);
  if (item.kind === "box") return `box ${Math.round(item.box[2])} x ${Math.round(item.box[3])}`;
  if (item.kind === "field") return short(item.label ?? "form field", 40);
  return short(item.name ?? item.kind ?? "", 40);
}

// The build items that are paired with the source items, by source index.
function buildPairs(matched) {
  return new Map(matched.pairs.map((p) => [p.s, p.b]));
}

// Builds the place of one failed check, with the source and build items it is about.
// A section as the reader names it: its id, then its name in quotes ("06 \"Deze nieuwe...\"").
const sectionLabel = (source, id) => {
  const f = source.frames.find((x) => x.id === id);
  if (!f) return id ?? null;
  return f.name ? `${id} "${f.name}"` : `${id}`;
};

// The name of a source item for the reader. Texts and form fields by their words, pictures by their name. A box
// or an icon without a name by the component it belongs to, else by the nearest text.
export function nameOf(item, source) {
  if (!item) return "";
  if (item.kind === "text") return short(item.text, 40);
  if (item.kind === "field") return short(item.label ?? "form field", 40);
  // A name with ">" is a data address of the picture (for example "svg>path"), not a name a person can use.
  if (item.kind === "graphic" && item.name && !item.name.includes(">")) return short(item.name, 40);
  const size = `${Math.round(item.box[2])} x ${Math.round(item.box[3])}`;
  // A box is named by its component only when it IS that component (the same box on four sides).
  const comp = innermostNamed(item, source);
  if (item.kind === "box" && comp && sameBox(comp.box, item.box)) return `box of the ${comp.what ?? "part"} "${short(comp.name, 40)}"`;
  const held = item.kind === "box" ? heldText(item, source) : null;
  if (held) return `${boxWord(item)} behind "${short(held.text, 40)}"`;
  const near = nearestText(item, source);
  if (item.kind === "graphic") return `${graphicWord(item)} ${size}${near ? ` next to "${short(near.text, 40)}"` : ""}`;
  return `${boxWord(item)} ${size}${near ? ` near "${short(near.text, 40)}"` : ""}`;
}

// The innermost component of an item with a name a person can read (not "cmp-009"), or null.
function innermostNamed(item, source) {
  const frames = (item.components ?? []).map((id) => source.frames.find((f) => f.id === id)).filter((f) => f && f.type !== "section");
  const comp = frames[frames.length - 1];
  return comp && comp.name && !/\bcmp-\d+\b/.test(comp.name) ? comp : null;
}

// Two boxes [x, y, w, h] that are the same within 2 px on four sides.
function sameBox(a, b) {
  return [0, 1, 2, 3].every((i) => Math.abs(a[i] - b[i]) <= 2);
}

// The first visible text whose centre lies inside the box (the box holds it), or null.
function heldText(box, source) {
  const [x, y, w, h] = box.box;
  return source.items.find((o) => {
    if (o.outside || o === box || o.kind !== "text" || !(o.shown > 0)) return false;
    const cx = o.box[0] + o.box[2] / 2, cy = o.box[1] + o.box[3] / 2;
    return cx >= x && cx <= x + w && cy >= y && cy <= y + h;
  }) ?? null;
}

// The nearest visible text of the innermost component that holds one, else of the section (an icon or a box without
// a name is named by it: next to "X").
function nearestText(item, source) {
  for (const id of [...(item.components ?? [])].reverse()) {
    const near = nearestAmong(item, source, (o) => (o.components ?? []).includes(id));
    if (near) return near;
  }
  return nearestAmong(item, source, (o) => o.section === item.section);
}

function nearestAmong(item, source, inside) {
  let best = null, bestGap = Infinity;
  for (const o of source.items) {
    if (o.outside || o.kind !== "text" || !inside(o) || !(o.shown > 0)) continue;
    const dx = Math.max(0, o.box[0] - (item.box[0] + item.box[2]), item.box[0] - (o.box[0] + o.box[2]));
    const dy = Math.max(0, o.box[1] - (item.box[1] + item.box[3]), item.box[1] - (o.box[1] + o.box[3]));
    const gap = Math.hypot(dx, dy);
    if (gap < bestGap) { bestGap = gap; best = o; }
  }
  return best;
}

function placeOf(c, ctx) {
  const sItem = c.s != null ? ctx.source.items[c.s] : null;
  const bIndex = c.s != null ? ctx.buildOf.get(c.s) : undefined;
  const bItem = bIndex !== undefined ? ctx.build.items[bIndex] : null;
  const layer = bItem && bItem.layer >= 0 ? ctx.build.layers[bItem.layer] : null;
  let sample = sItem ? nameOf(sItem, ctx.source) : sampleOf(bItem);
  if (c.measure === "layer-name") sample = short(c.actual, 40);
  // The thing with its colour behind it: box of the card "Bulldozers" (a gradient), "Bekijk bulldozers" (#0b0b0b).
  const colour = c.measure === "colour-style" && sItem ? colourOfItem(sItem) : null;
  if (colour) sample = `${sItem.kind === "text" ? `"${short(sItem.text, 40)}"` : nameOf(sItem, ctx.source)} (${colour})`;
  if (c.s == null) {
    const frameId = String(c.id).match(/^frame:([^|]+)/)?.[1];
    // A section's height gets no sample: the section is already named in "Where".
    sample = c.measure === "section-height" ? "" : ctx.frameName.get(frameId) ?? "the whole page";
  }
  // A check about a whole frame has no item: its place is the frame's own box on each side.
  const frameBoxes = c.s == null ? frameBoxesOf(c, ctx) : null;
  return {
    section: c.section ?? null,
    sectionName: sectionLabel(ctx.source, c.section),
    part: c.part ?? null,
    sample,
    sourceBox: sItem?.box ?? frameBoxes?.source ?? null,
    buildBox: bItem?.box ?? frameBoxes?.build ?? null,
    node: layer?.node ?? null,
    layerName: layer?.name ?? null,
    unseenWhy: c.unseen ? c.unseen.why : null,
    plain: plainName(c, sItem, layer),
    // The partner of the check (a gap, an overlap, an order): its boxes are drawn in the picture too.
    partnerSourceBox: c.with != null ? ctx.source.items[c.with]?.box ?? null : null,
    partnerBuildBox: c.with != null && ctx.buildOf.get(c.with) !== undefined ? ctx.build.items[ctx.buildOf.get(c.with)]?.box ?? null : null,
  };
}

// The box of a whole frame on the source, and where it stands on the build: the box the review found, else the source
// box moved by the offset the review found for it, with the source height.
function frameBoxesOf(c, ctx) {
  const frameId = String(c.id).match(/^frame:([^|]+)/)?.[1];
  const frame = ctx.source.frames.find((f) => f.id === frameId);
  if (!frame?.box) return null;
  const found = ctx.matched.frames?.[frameId];
  const build = found?.box ?? (found?.offset ? [frame.box[0] + found.offset[0], frame.box[1] + found.offset[1], frame.box[2], frame.box[3]] : null);
  return { source: frame.box, build };
}

// A sample that is a name a person knows (a text, a field, a named picture, a layer): it is quoted in "Where".
// Descriptions ("icon 40 x 40 next to ...", "box 349 x 320") are not.
function plainName(c, sItem, layer) {
  // A colour sample has its own quotes and colour already.
  if (c.measure === "colour-style") return false;
  if (c.measure === "layer-name") return true;
  if (!sItem) return false;
  if (sItem.kind === "text" || sItem.kind === "field") return true;
  return sItem.kind === "graphic" && Boolean(sItem.name) && !sItem.name.includes(">");
}

// ---------- grouping ----------

const byText = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
// The four measures that say a part is missing (or on the build outside the page, when checks give `unseen`).
const PRESENCE = new Set(["text-there", "graphic-there", "box-there", "field-there"]);
const PRESENCE_KIND = { "text-there": "text", "graphic-there": "graphic", "box-there": "box", "field-there": "field" };
const MISSING_WORDS = { text: ["text", "texts"], graphic: ["picture or icon", "pictures or icons"], box: ["box", "boxes"], field: ["form field", "form fields"] };
// One problem for all of these on a section (outside a component), or per whole page.
const SINGLE = new Set(["graphic-right", "link"]);
const WHOLE_PAGE = new Set(["layer-name", "colour-style", "text-style"]);
// How the reader names one item in a sentence: texts in quotes, a picture by its name, a box or icon by its size.
function wordsOf(item) {
  if (!item) return "";
  if (item.kind === "text") return `"${short(item.text, 40)}"`;
  if (item.kind === "field") return `"${short(item.label ?? "form field", 40)}"`;
  if (item.kind === "graphic" && item.name && !item.name.includes(">")) return `the ${graphicWord(item)} "${short(item.name, 40)}"`;
  return item.kind === "graphic" ? `the ${graphicWord(item)}` : `the ${boxWord(item)}`;
}

// The name of one item in a sentence. About one place, a box or an unnamed icon gets its full name ("the box of the
// card "Bulldozers""); otherwise the short words of wordsOf.
function thingName(item, source, single) {
  if (!item) return "the item";
  const unnamed = item.kind === "graphic" && (!item.name || item.name.includes(">"));
  return single && (item.kind === "box" || unnamed) ? `the ${nameOf(item, source)}` : wordsOf(item);
}

// The kind of thing a presence check is about, and the one word for it: a picture or icon, a box part, a text, a form field.
const THING_KIND = { "text-there": "text", "graphic-there": "graphic", "graphic-right": "graphic", "box-there": "box", "field-there": "field" };
function thingWord(c, source) {
  const item = c.s != null ? source.items[c.s] : null;
  const kind = THING_KIND[c.measure] ?? item?.kind;
  if (kind === "graphic") return graphicWord(item);
  if (kind === "box") return boxWord(item);
  return kind === "field" ? "form field" : "text";
}
// The one word of all things in a problem with its plural, or null when the things are not all one word.
function sortNames(members, source) {
  const words = new Set(members.map((c) => thingWord(c, source)));
  if (words.size !== 1) return null;
  const one = [...words][0];
  return { one, many: pluralOf(one) };
}
// The reason of an unseen thing in words. A cover is named by its source partner: "covered by the box of the group "X"" (point T).
function reasonOf(unseen, source) {
  if (unseen.why !== "covered") return unseen.why;
  if (unseen.by == null) return "covered by a background that is not on the source";
  return `covered by ${unseenSubject(source.items[unseen.by], source)}`;
}

// The subject of one unseen thing: a text, form field or named picture in quotes, else its name or its size.
function unseenSubject(item, source) {
  if (item.kind === "text") return `the text "${short(item.text, 40)}"`;
  if (item.kind === "field") return `the form field "${short(item.label ?? "form field", 40)}"`;
  if (item.kind === "graphic" && item.name && !item.name.includes(">")) return `the ${graphicWord(item)} "${short(item.name, 40)}"`;
  return `the ${nameOf(item, source)}`;
}
// The axis a reason talks about, for the x or y numbers: "x -607 instead of 242".
const axisOf = (why) => (!/^outside/.test(why) ? null : /left|right/.test(why) ? "x" : /top|bottom|above|below/.test(why) ? "y" : null);
// The direction word of a "moved" reason ("lower", "to the left", ...), or "".
const directionOf = (why) => (why.match(/lower|higher|to the right|to the left/) ?? [""])[0];

// Component copies of one family where every visible item is missing, or every visible item is on the build
// outside the page for the same reason. Such a copy is one problem (the copy), not one per part.
function wholeCopies(source, presenceFail) {
  const copies = new Map();
  for (const f of source.frames) {
    if (!f.family || f.type === "section") continue;
    const items = source.items.map((it, i) => ({ it, i })).filter(({ it }) => !it.outside && it.shown > 0 && (it.components ?? []).includes(f.id));
    // A component with one visible thing is not a copy of a group: that thing is named instead.
    if (items.length < 2) continue;
    const fails = items.map(({ i }) => presenceFail.get(i));
    if (fails.some((c) => !c)) continue;
    const whys = new Set(fails.map((c) => (c.unseen ? reasonOf(c.unseen, source) : "")));
    if (whys.size !== 1) continue;
    const why = [...whys][0];
    const first = items[0].it;
    const unseen = why
      ? { why, sx: Math.round(first.box[0]), sy: Math.round(first.box[1]), bx: Math.round(fails[0].unseen.box[0]), by: Math.round(fails[0].unseen.box[1]) }
      : null;
    // A component that exists once is named by its own name, else by its first text (its size is the last resort).
    const single = source.frames.filter((x) => x.family === f.family && x.type !== "section").length < 2;
    const named = f.name && !/\bcmp-\d+\b/.test(f.name) ? f.name : null;
    const firstText = items.find(({ it }) => it.kind === "text")?.it.text ?? null;
    copies.set(f.id, {
      id: f.id, family: f.family, name: single ? named ?? (firstText ? short(firstText, 40) : null) : f.name ?? null,
      what: f.what ?? "part", unseen, single, size: f.box ? [Math.round(f.box[2]), Math.round(f.box[3])] : null,
    });
  }
  // A component inside a component that is completely gone is not counted again: the outer one is the problem.
  const byId = new Map(source.frames.map((f) => [f.id, f]));
  for (const id of [...copies.keys()]) {
    for (let p = byId.get(id)?.parent; p; p = byId.get(p)?.parent) {
      if (copies.has(p)) { copies.delete(id); break; }
    }
  }
  return copies;
}

// A fill is a colour or a gradient: the two kinds are two problems.
const shapeOf = (text) => (isGradient(text) ? "gradient" : "colour");

// The key of one failed check. Checks of one key are one problem. Place checks are split again by their diff.
function makeKeyer(ctx) {
  const clusters = new Map();
  return (c) => {
    if (PRESENCE.has(c.measure)) return presenceKey(c, ctx);
    if (STYLE.has(c.measure)) return `style|${c.measure}|${c.part ?? ""}|${show(c.expected)}|${show(c.actual)}`;
    if (WHOLE_PAGE.has(c.measure)) return `whole|${c.measure}`;
    if (c.measure === "close-up") return closeKey(c);
    // A link on some of the words of a text is its own problem, never one with the links of the whole text (point 3).
    if (c.measure === "link" && c.part === "words") return `linkwords|${linkKindOf(c)}|${c.section}`;
    if (SINGLE.has(c.measure)) return `single|${c.measure}|${c.section}`;
    if (c.measure === "fill") return `other|fill|${shapeOf(c.expected)}>${shapeOf(c.actual)}|${c.family ?? c.id}|${c.slot ?? ""}`;
    if (c.measure === "border") return `other|${c.measure}|${c.family ?? c.id}|${c.slot ?? ""}`;
    // Texts on fewer lines in a wider box are one problem, whatever their family (point Y).
    if (c.measure === "wrap" && c.fewer) return "fewer|wrap";
    const base = PLACE.has(c.measure)
      ? c.family != null
        ? `place|${c.measure}|${c.part}|${c.family}|${c.slot}`
        : `place|${c.measure}|${c.part}|${c.section}`
      : c.family != null
        ? `other|${c.measure}|${c.family}|${c.slot}`
        : `other|${c.measure}|${c.id}`;
    if (!PLACE.has(c.measure)) return base;
    const list = clusters.get(base) ?? [];
    clusters.set(base, list);
    const diff = c.diff ?? 0;
    let hit = list.find((k) => Math.abs(k.anchor - diff) <= 1);
    if (!hit) {
      hit = { anchor: diff, n: list.length };
      list.push(hit);
    }
    return `${base}|${hit.n}`;
  };
}

// How the links on some words of one text are wrong: none of them is there, some go to another address, or both.
function linkKindOf(c) {
  const bad = (c.links ?? []).filter((r) => !r.ok);
  if (bad.length && bad.every((r) => r.addr === "no link")) return "none";
  return bad.some((r) => r.addr === "no link") ? "mixed" : "address";
}

// A presence check: a whole copy, a section that is missing, a part on the build outside the page, or a missing part.
function presenceKey(c, ctx) {
  const copy = c.s != null ? ctx.copyOf(c.s) : null;
  if (copy && !(ctx.wholeSections.has(c.section))) {
    return `copy|${copy.family}|${copy.unseen ? `in|${copy.unseen.why}` : "missing"}`;
  }
  if (ctx.wholeSections.has(c.section)) return `section|${c.section}`;
  if (c.unseen) {
    const why = reasonOf(c.unseen, ctx.source);
    return c.family != null ? `other|${c.measure}|${c.family}|${c.slot}|in|${why}` : `unseen|${c.section}|${why}`;
  }
  if (c.family == null) return `missing|${c.section}`;
  return `other|${c.measure}|${c.family}|${c.slot}`;
}

// A close-up: one problem per family and slot (or per section outside a component) and kind of reason. Sizes
// within 5 points, and the same direction of a move, are one problem; the title gives the range.
// One key per section and kind of reason, over all families. The sizes are split again by clusterCloseSizes.
function closeKey(c) {
  const where = `${c.section}`;
  if (c.cover) return `close|${where}|covered|${c.cover.by ?? "box"}`;
  // Only a root gets a key (see findings): a picture that is right alone, and no cause of the difference failed.
  if (c.around) return `close|${where}|around`;
  if (!c.whyKind) return `close|${where}|none|${c.whyNote ?? ""}`;
  if (c.whyKind === "size") return `close|${where}|size|${c.whyValue >= 0 ? "+" : "-"}`;
  if (c.whyKind === "moved") return `close|${where}|moved|${directionOf(c.why)}`;
  return `close|${where}|${c.whyKind}`;
}

// Sizes in one section and one direction are one problem when their factors (1 + size / 100) lie within 10 %
// of each other: 69, 72 and 75 % larger are 1.69 to 1.75, one problem. Works on the groups in place.
function clusterCloseSizes(groups) {
  const lists = new Map(); // "close|section|size|sign" -> [{ c, followers }]
  for (const [key, g] of [...groups]) {
    if (!/^close\|[^|]*\|size\|/.test(key)) continue;
    const base = key.split("|").slice(0, 4).join("|");
    if (!lists.has(base)) lists.set(base, []);
    const share = g.followers / g.members.length;
    for (const c of g.members) lists.get(base).push({ c, followers: share });
    groups.delete(key);
  }
  for (const [base, items] of lists) {
    items.sort((a, b) => Math.abs(a.c.whyValue) - Math.abs(b.c.whyValue));
    let cluster = null, start = 0;
    for (const it of items) {
      const factor = 1 + Math.abs(it.c.whyValue) / 100;
      if (!cluster || factor > start * 1.1) {
        cluster = { members: [], followers: 0 };
        start = factor;
        groups.set(`${base}|${groups.size}`, cluster);
      }
      cluster.members.push(it.c);
      cluster.followers += it.followers;
    }
  }
  for (const g of groups.values()) g.followers = Math.round(g.followers);
}

// A link on some words of a text (point 3). One place names its words and addresses; several places say how many.
function linkWordsTitle(g, n, where, linkKind) {
  const inWhere = where ? ` in ${where}` : "";
  if (n === 1) {
    return (g.members[0].links ?? []).filter((r) => !r.ok).map((r) => (r.addr === "no link"
      ? `The words "${r.words}" have no link. On the source they go to ${show(r.want)}`
      : `The words "${r.words}" go to ${show(r.addr)} instead of ${show(r.want)}`)).join(". ");
  }
  if (linkKind === "none") return `${n} texts have no link on some of their words${inWhere}`;
  if (linkKind === "address") return `${n} texts have a link on some of their words that goes to another address${inWhere}`;
  return `${n} texts have a link on some of their words that is missing or goes to another address${inWhere}`;
}

// Up to three examples of a link on some words of a text: the place, the words and the addresses.
function linkWordsExamples(members, ctx) {
  const out = [];
  for (const c of members) {
    const p = placeOf(c, ctx);
    const name = p.plain ? `"${p.sample}"` : p.sample;
    // When the link is the whole text, its words are the name of the place already.
    const whole = (words) => String(ctx.source.items[c.s]?.text ?? "").replace(/\s+/g, " ").trim() === words;
    for (const r of (c.links ?? []).filter((x) => !x.ok)) {
      const on = whole(r.words) ? "" : ` on "${r.words}"`;
      const line = r.addr === "no link"
        ? `${name} has no link${on}. On the source it goes to ${show(r.want)}`
        : `${name}${on ? `: "${r.words}"` : ""} goes to ${show(r.addr)} instead of ${show(r.want)}`;
      if (!out.includes(line)) out.push(line);
      if (out.length === 3) return out;
    }
  }
  return out;
}

// Up to three examples of a link problem: the name of the place and the two addresses.
function linkExamples(members, ctx) {
  const out = [];
  for (const c of members) {
    const p = placeOf(c, ctx);
    const name = p.plain ? `"${p.sample}"` : p.sample;
    const line = c.actual === "no link"
      ? `${name} has no link. On the source it goes to ${show(c.expected)}`
      : `${name} goes to ${show(c.actual)} instead of ${show(c.expected)}`;
    if (!out.includes(line)) out.push(line);
    if (out.length === 3) break;
  }
  return out;
}

// The visible things the build has that the source does not, one entry each.
// Each entry: { b, kind, section, sample, box }. The section is the source section the build item lies in.
export function extraThings(matched, source, build) {
  // The extra parts of a box that is built in several parts (match.mjs, joinBoxes) are one box, not extra things.
  const partOfBox = new Set(Object.values(matched.joined ?? {}).flat());
  const sections = source.frames.filter((f) => f.type === "section");
  const sectionOfBox = (box) => {
    for (const f of sections) {
      const off = matched.frames?.[f.id]?.offset ?? [0, 0];
      const x = f.box[0] + off[0], y = f.box[1] + off[1];
      if (box[0] >= x && box[1] >= y && box[0] < x + f.box[2] && box[1] < y + f.box[3]) return f.id;
    }
    return null;
  };
  return (matched.extra ?? []).filter((b) => !partOfBox.has(b)).map((b) => {
    const item = build.items[b];
    return { b, kind: item.kind, section: sectionOfBox(item.box), sample: sampleOf(item), box: item.box };
  });
}

// ---------- findings ----------

export function findings({ source, build, matched, checks }) {
  const ctx = {
    source,
    build,
    buildOf: buildPairs(matched),
    matched,
    sectionName: new Map(source.frames.filter((f) => f.type === "section").map((f) => [f.id, sectionLabel(source, f.id)])),
    frameName: new Map(source.frames.map((f) => [f.id, f.name])),
  };
  // Sections where nothing of the source is on the build: one problem for all their kinds together.
  const paired = new Set(matched.pairs.map((p) => p.s));
  const wholeSections = new Set();
  for (const f of source.frames.filter((x) => x.type === "section")) {
    const items = source.items.filter((it) => !it.outside && it.section === f.id && it.shown > 0);
    const found = items.some((it) => paired.has(it.i));
    if (items.length && !found) wholeSections.add(f.id);
  }
  ctx.wholeSections = wholeSections;

  // Copies of a component where every visible part is missing (or on the build outside the page for one reason).
  const presenceFail = new Map();
  for (const c of checks) if (PRESENCE.has(c.measure) && c.ok === false && c.s != null) presenceFail.set(c.s, c);
  const copies = wholeCopies(source, presenceFail);
  ctx.copyOf = (s) => {
    const ids = source.items[s].components ?? [];
    const id = ids.find((x) => copies.has(x));
    return id === undefined ? null : copies.get(id);
  };

  const byId = new Map(checks.map((c) => [c.id, c]));
  const failing = checks.filter((c) => c.ok === false).sort((a, b) => byText(a.id, b.id));
  const failingIds = new Set(failing.map((c) => c.id));
  // A missing thing counts with the check that holds it back (`because`, point T); other checks follow `follows`.
  const rootOf = (c) => {
    let cur = c;
    for (let hop = 0; hop < 100; hop++) {
      const next = cur.follows ?? (PRESENCE.has(cur.measure) ? cur.because : null);
      if (!next || !failingIds.has(next)) break;
      cur = byId.get(next);
    }
    return cur;
  };

  const keyer = makeKeyer(ctx);
  const groups = new Map(); // key -> { members: [root checks], followers: n }
  const keyOfRoot = new Map(); // root check id -> key
  for (const c of failing) {
    if (rootOf(c) !== c) continue;
    const key = keyer(c);
    keyOfRoot.set(c.id, key);
    if (!groups.has(key)) groups.set(key, { members: [], followers: 0 });
    groups.get(key).members.push(c);
  }
  const becauseOf = new Map(); // key -> missing things that the problem holds back (point T)
  for (const c of failing) {
    if (rootOf(c) === c) continue;
    const key = keyOfRoot.get(rootOf(c).id);
    groups.get(key).followers++;
    if (PRESENCE.has(c.measure) && c.because) {
      if (!becauseOf.has(key)) becauseOf.set(key, []);
      becauseOf.get(key).push(c);
    }
  }

  clusterCloseSizes(groups);
  const problems = [];
  for (const [key, g] of groups) {
    const first = g.members[0];
    const kindOfKey = key.split("|")[0];
    const seen = new Set();
    const places = [];
    for (const c of g.members) {
      const copy = c.s != null ? ctx.copyOf(c.s) : null;
      const dedupe = kindOfKey === "copy" ? copy.id : (c.s ?? c.id);
      if (seen.has(dedupe)) continue;
      seen.add(dedupe);
      places.push({ check: c, place: kindOfKey === "copy" ? copyPlace(copy, source) : placeOf(c, ctx) });
    }
    places.sort((a, b) => byText(String(a.place.sample), String(b.place.sample)) || byText(String(a.check.s ?? a.check.id), String(b.check.s ?? b.check.id)));
    // Every place with its values, for DETAILS.md. `places` keeps only the first five.
    const allPlaces = places.map(({ check: c, place: q }) => ({
      section: q.section, sectionName: q.sectionName, sample: q.sample, plain: q.plain, s: c.s ?? null, b: c.b ?? null,
      expected: c.expected ?? null, actual: c.actual ?? null,
    }));
    const sections = [...new Set(places.map((p) => p.place.section))];
    const where = sections.length === 1 && sections[0] != null ? ctx.sectionName.get(sections[0]) : null;
    const count = g.members.length;
    // The short title names a thing by its kind, and problems with the same short title are merged. The full title
    // names it in full, and is used only when one place is left.
    const title = titleFor({ key, first, g, places, where, source, copies, ctx, full: false });
    const titleFull = titleFor({ key, first, g, places, where, source, copies, ctx, full: true });
    // Checks that go away with the problem: the followers, and the checks inside the copies beyond one per copy.
    const insideCopies = kindOfKey === "copy" ? count - places.length : 0;
    // A problem that holds missing things counts in the first group, the one of missing things (point T).
    const holds = becauseOf.get(key) ?? [];
    const group = holds.length ? GROUP_ORDER[0] : measureOf(first.measure).group ?? "edit";
    problems.push({
      id: key,
      examples: key.startsWith("linkwords|") ? linkWordsExamples(g.members, ctx) : first.measure === "link" ? linkExamples(g.members, ctx) : [],
      key,
      group,
      measure: kindOfKey === "section" ? "section" : kindOfKey === "copy" || kindOfKey === "missing" || kindOfKey === "unseen" ? "presence" : first.measure,
      title,
      titleFull,
      detail: joinDetail(detailOf(first, places), becauseLine(holds), overlapLines(g.members, ctx.source)),
      expected: first.expected ?? null,
      actual: first.actual ?? null,
      count,
      alsoFixes: g.followers + insideCopies,
      places: places.slice(0, 5).map((p) => p.place),
      morePlaces: Math.max(0, places.length - 5),
      placeCount: places.length,
      allPlaces,
      measures: [...new Set(g.members.map((c) => c.measure))].sort(),
      fixIn: measureOf(kindOfKey === "section" || kindOfKey === "copy" || kindOfKey === "missing" || kindOfKey === "unseen" ? "text-there" : first.measure).fixIn ?? [],
      needsPerson: needsPersonOf(first, build, source),
      needsWhat: first.measure === "font" && needsPersonOf(first, build, source) ? "fonts that are not in Framer" : null,
      picture: null,
    });
  }

  // extra: visible things in the build that the source does not have, one problem per section and kind
  const extras = new Map();
  for (const e of extraThings(matched, source, build)) {
    const k = `${e.section}|${e.kind}`;
    if (!extras.has(k)) extras.set(k, { section: e.section, kind: e.kind, items: [] });
    extras.get(k).items.push(e);
  }
  for (const e of [...extras.values()].sort((a, b) => byText(`${a.section}|${a.kind}`, `${b.section}|${b.kind}`))) {
    const n = e.items.length;
    const words = KIND_WORDS[e.kind]?.[n === 1 ? 0 : 1] ?? "items";
    const sectionName = sectionLabel(source, e.section);
    const where = sectionName ? ` in ${sectionName}` : "";
    const count = n === 1 ? `One ${words}` : `${n} ${words}`;
    problems.push({
      id: `extra|${e.section}|${e.kind}`,
      key: `extra|${e.section}|${e.kind}`,
      group: "look",
      measure: "extra",
      title: `${count} ${plural(n, "is", "are")} on the build${where} but not on the source`,
      titleFull: null,
      expected: null,
      actual: null,
      count: n,
      alsoFixes: 0,
      places: e.items.slice(0, 5).map((x) => {
        const layer = x.box && build.items[x.b].layer >= 0 ? build.layers[build.items[x.b].layer] : null;
        return {
          section: e.section,
          sectionName: sectionName ?? null,
          part: null,
          sample: x.sample,
          plain: x.kind === "text" || x.kind === "field",
          sourceBox: null,
          buildBox: x.box,
          node: layer?.node ?? null,
          layerName: layer?.name ?? null,
        };
      }),
      morePlaces: Math.max(0, n - 5),
      placeCount: n,
      allPlaces: e.items.map((x) => ({
        section: e.section, sectionName: sectionName ?? null, sample: x.sample, plain: x.kind === "text" || x.kind === "field",
        s: null, b: x.b, expected: null, actual: null,
      })),
      measures: ["extra"],
      fixIn: [],
      needsPerson: null,
      picture: null,
    });
  }

  // Problems with the same sentence are one problem: the places and the counts are added up.
  const merged = new Map();
  for (const p of problems) {
    const k = `${p.group}|${p.title}`;
    if (!merged.has(k)) { merged.set(k, p); continue; }
    const m = merged.get(k);
    m.count += p.count;
    m.alsoFixes += p.alsoFixes;
    m.placeCount += p.placeCount;
    m.allPlaces = [...m.allPlaces, ...p.allPlaces];
    m.measures = [...new Set([...m.measures, ...p.measures])].sort();
    const seenPlaces = new Set(m.places.map((x) => `${x.sample}|${x.section}`));
    for (const x of p.places) if (!seenPlaces.has(`${x.sample}|${x.section}`) && m.places.length < 5) m.places.push(x);
    m.morePlaces = Math.max(0, m.placeCount - m.places.length);
    m.fixIn = [...new Set([...m.fixIn, ...p.fixIn])];
    m.needsPerson = m.needsPerson ?? p.needsPerson;
  }
  const all = [...merged.values()];
  for (const p of all) if (p.placeCount === 1 && p.titleFull) p.title = p.titleFull;
  all.sort((a, b) => {
    const g = GROUP_ORDER.indexOf(a.group) - GROUP_ORDER.indexOf(b.group);
    if (g) return g;
    const size = (b.count + b.alsoFixes) - (a.count + a.alsoFixes);
    if (size) return size;
    return byText(a.id, b.id);
  });
  all.forEach((p, i) => { p.rank = i + 1; });
  return all;
}

// The place of a whole copy: its name and its box on the source; the build side says where it is.
function copyPlace(copy, source) {
  const frame = source.frames.find((f) => f.id === copy.id);
  return {
    section: frame?.section ?? null,
    sectionName: sectionLabel(source, frame?.section ?? null),
    part: null,
    sample: namedCopy(copy) ? copy.name : `${copy.what} ${Math.round(frame?.box?.[2] ?? 0)} x ${Math.round(frame?.box?.[3] ?? 0)} px`,
    plain: namedCopy(copy),
    sourceBox: frame?.box ?? null,
    buildBox: null,
    node: null,
    layerName: null,
    unseenWhy: copy.unseen ? copy.unseen.why : null,
  };
}

// A component name the builder gave (not the generated "group cmp-053").
const namedCopy = (copy) => Boolean(copy.name) && !/\bcmp-\d+\b/.test(copy.name);

// The title of one problem. It says what is wrong, where, and how many; the places are in the "Where" line.
// The name for a group of copies: the one name they all share, or nothing (the names of the copies are in "Where").
function sharedName(components, source) {
  const names = [...new Set(components.map((id) => source.frames.find((f) => f.id === id)?.name ?? null))];
  return names.length === 1 && names[0] && !/\bcmp-\d+\b/.test(names[0]) ? names[0] : null;
}

// A box whose short side is 6 px or less is a line: "line 64 x 3 px". Other items give nothing.
function thinPart(item) {
  if (!item || item.kind !== "box" || !item.box) return null;
  const w = Math.round(item.box[2]), h = Math.round(item.box[3]);
  if (Math.min(w, h) > 6) return null;
  return `line ${w} x ${h} px`;
}

// The name of a source item for a sentence: its text or name in quotes, else what it is with its size.
function describeItem(item) {
  if (!item) return "an item";
  if (item.kind === "text" || item.kind === "field") return `"${short(item.text ?? "", 40)}"`;
  if (item.kind === "graphic" && item.name && !item.name.includes(">") && !/\bcmp-\d+\b/.test(item.name)) return `"${short(item.name, 40)}"`;
  const w = Math.round(item.box[2]), h = Math.round(item.box[3]);
  const word = item.kind === "graphic" ? graphicWord(item) : boxWord(item);
  return `${/^[aeiou]/.test(word) ? "an" : "a"} ${word} of ${w} x ${h} px`;
}

function titleFor({ key, first, g, places, where, source, copies, ctx, full }) {
  const kind = key.split("|")[0];
  const n = places.length;
  const inSection = where ? ` in ${where}` : "";
  if (kind === "section") return `The whole section ${sectionLabel(source, first.section)} is missing`;
  if (first.measure === "wrap" && first.s != null && first.b != null) {
    const sI = source.items[first.s], bI = ctx.build.items[first.b];
    if (sI && bI && (sI.cut || bI.cut)) {
      const shown = (it) => (it.lines ? it.lines.join(" ") : it.text ?? "");
      if (n === 1) return `The text is cut off at another place: "${shown(bI)}" instead of "${shown(sI)}"${inSection}`;
      return `${n} texts are cut off at another place${inSection}`;
    }
  }
  if (kind === "copy") {
    const copy = copies.get(ctx.copyOf(first.s).id);
    if (copy.single) {
      // A component that exists once is named: by its name, else by its first text, else by its size.
      const name = copy.name ? `"${short(copy.name, 40)}"` : `${copy.size[0]} x ${copy.size[1]} px`;
      return `The ${copy.what} ${name} ${copy.unseen ? `is in the build, but ${copy.unseen.why}` : "is missing"}${inSection}`;
    }
    const N = source.frames.filter((f) => f.family === copy.family && f.type !== "section").length;
    const name = sharedName(g.members.map((c) => ctx.copyOf(c.s)?.id).filter(Boolean), source);
    const who = `the ${copy.what}${name ? ` "${short(name, 40)}"` : ""}`;
    if (copy.unseen) {
      const axis = axisOf(copy.unseen.why);
      const detail = axis === "x" ? ` (x ${copy.unseen.bx} instead of ${copy.unseen.sx} in the first copy)` : axis === "y" ? ` (y ${copy.unseen.by} instead of ${copy.unseen.sy} in the first copy)` : "";
      return `${n} of ${N} copies of ${who} ${n === 1 ? "is" : "are"} in the build, but ${whyFor(copy.unseen.why, n)}${detail}`;
    }
    // A thin box is a line; the line is named with its size.
    const thin = thinPart(source.items[first.s]);
    if (thin) return `The ${thin} is missing in ${n} of ${N} copies of ${who}`;
    // A copy without a name gets its size, so that it can be found in the design.
    const size = !name && copy.size ? `: ${copy.what} ${copy.size[0]} x ${copy.size[1]} px` : "";
    return `${n} of ${N} copies of ${who} ${n === 1 ? "is" : "are"} missing${size}`;
  }
  if (kind === "unseen") return unseenTitle(g, n, inSection, first, source);
  if (kind === "missing" && new Set(g.members.map((c) => PRESENCE_KIND[c.measure])).size > 1) {
    const kinds = [...new Set(g.members.map((c) => PRESENCE_KIND[c.measure]))];
    const counted = kinds.map((k) => {
      const m = new Set(g.members.filter((c) => PRESENCE_KIND[c.measure] === k).map((c) => c.s ?? c.id)).size;
      return `${m} ${MISSING_WORDS[k][m === 1 ? 0 : 1]}`;
    });
    return `Much is missing${where ? ` in ${where}` : " on the page"}: ${counted.join(", ")}`;
  }
  if (kind === "whole") {
    const m = first.measure;
    if (m === "layer-name") {
      return n === 1 ? `A layer has a name a person cannot read: "${short(first.actual, 40)}"` : `${g.members.length} layers have a name a person cannot read, for example "${short(first.actual, 40)}"`;
    }
    if (m === "colour-style") {
      const colours = [...new Set(g.members.map((c) => colourOfCheck(c, source)).filter(Boolean))];
      const list = colours.slice(0, 3).join(", ");
      if (g.members.length === 1) return list.startsWith("a ") ? `${list[0].toUpperCase()}${list.slice(1)} does not come from a Framer colour style` : `The colour ${list} does not come from a Framer colour style`;
      if (g.members.every((c) => colourOfCheck(c, source) === "a gradient")) return `${g.members.length} gradients do not come from a Framer colour style`;
      return `${g.members.length} colours do not come from a Framer colour style: ${list}`;
    }
    return `${g.members.length} texts do not use a Framer text style`;
  }
  if (kind === "linkwords") return linkWordsTitle(g, n, where, key.split("|")[1]);
  if (kind === "close") return closeTitle(g, where, first, source, full);
  if (first.measure === "overlap" && String(first.actual).startsWith("overlaps ")) {
    const subject = first.s != null ? thingName(source.items[first.s], source, n === 1 && full) : "the item";
    // The other item is named by the source item it is paired with (its partner), never by a file name of the build.
    // Without a partner in the source, the item of the build is named by its size only ("an icon of 56 x 56 px").
    const layerName = String(first.actual).slice("overlaps ".length);
    const other = ctx.build.items.find((it) => (it.name === layerName || (it.layer >= 0 && ctx.build.layers[it.layer]?.name === layerName)) && it.kind !== "box");
    const partner = first.with != null && source.items[first.with]
      ? describeItem(source.items[first.with])
      : other ? describeItem({ ...other, name: null }) : "an item";
    return n === 1 ? `${subject} overlaps ${partner}, but on the source they do not overlap${inPlace(where)}` : `${n} items overlap pictures or texts they do not overlap on the source${inPlace(where)}`;
  }
  const copiesOf = first.family != null ? source.frames.filter((f) => f.family === first.family && f.type !== "section").length : 0;
  if (kind === "other" && PRESENCE.has(first.measure) && first.family != null && copiesOf > 1) {
    const N = copiesOf;
    const frame = source.frames.find((f) => f.id === first.component) ?? source.frames.find((f) => f.family === first.family && f.type !== "section");
    const name = sharedName(g.members.map((c) => c.component).filter(Boolean), source);
    const who = `the ${frame?.what ?? "part"}${name ? ` "${short(name, 40)}"` : ""}`;
    const one = thingWord(first, source);
    if (first.unseen) return `${n} of ${N} copies of ${who} ${n === 1 ? "has" : "have"} the ${n === 1 ? one : pluralOf(one)} in the build, but ${whyFor(reasonOf(first.unseen, source), n)}`;
    return `The ${one} is missing in ${n} of ${N} copies of ${who}`;
  }
  // A thing in the build that a visitor cannot see says so, also when its component exists once.
  if (first.unseen && PRESENCE.has(first.measure)) return unseenTitle(g, n, inSection, first, source);
  return titleOf({
    ...fixedBorder(first, ctx), what: source.frames.find((f) => f.id === first.component)?.what,
    subject: first.s != null ? thingName(source.items[first.s], source, n === 1 && full) : null,
    spaceOf: first.s != null && n === 1 && full ? thingName(source.items[first.s], source, true) : null,
    partner: first.with != null ? thingName(source.items[first.with], source, n === 1 && full) : null,
    names: sortNames(g.members, source), sample: first.s != null ? placeOf(first, ctx).sample : null,
    cutName: first.s != null ? cutName(source.items[first.s], source) : null,
    pageSide: first.measure === "overflow" && first.b != null ? pageEdgeSide(ctx.build.items[first.b], ctx.build.page?.width) : null,
  }, n, where);
}

// The side of the page on which a build box sticks out, or null.
function pageEdgeSide(item, pageWidth) {
  if (!item) return null;
  if (item.box[0] < 0) return "left";
  if (item.box[0] + item.box[2] > (pageWidth ?? Infinity)) return "right";
  return null;
}

// What is cut off or sticks out, by name: a text in quotes, a named picture, else the name a person can use.
function cutName(item, source) {
  if (!item) return "the thing";
  if (item.kind === "text") return `"${short(item.text, 40)}"`;
  if (item.kind === "graphic" && item.name && !item.name.includes(">")) return `the picture "${short(item.name, 40)}"`;
  return `the ${nameOf(item, source)}`;
}

// "Something is cut off" and "sticks out" become a name and the amount: `"X" is cut off: 94 % of it can be seen, on the source 100 %`.
// Several places count the things and name the section.
// A darker part of the source: "The card "X" is not as dark as on the source: brightness 100 % instead of 40 %".
function brightnessTitle(f) {
  const got = /brightness (\d+ %)/.exec(String(f.actual))?.[1];
  const want = /brightness (\d+ %)/.exec(String(f.expected))?.[1];
  if (!got || !want) return null;
  const darker = Number.parseInt(want, 10) < Number.parseInt(got, 10) ? "not as dark as" : "darker than";
  return `${capitalFirst(f.cutName ?? "the item")} is ${darker} on the source: brightness ${got} instead of ${want}`;
}

function cutTitle(f, n, where) {
  const clipping = f.measure === "clipping";
  if (n > 1) return `${n} things ${clipping ? "are cut off" : "stick out"}${where}`;
  const what = capitalFirst(f.cutName ?? "the thing");
  if (!clipping && f.pageSide) return `${what} sticks out of the page on the ${f.pageSide} by ${px(f.actual, f.expected)}, on the source by ${px(f.expected, f.actual)}`;
  if (clipping) return `${what} is cut off: ${String(f.actual).replace(/%$/, " %")} of it can be seen, on the source ${String(f.expected).replace(/%$/, " %")}`;
  return `${what} sticks out ${px(f.actual, f.expected)}, on the source ${px(f.expected, f.actual)}`;
}

// Things that are in the build but that a visitor cannot see. One thing: its subject and reason. Several: counted
// per kind, like "Much is missing": "3 texts and 2 pictures or icons".
function unseenTitle(g, n, inSection, first, source) {
  if (n === 1) return `${capitalFirst(unseenSubject(source.items[first.s], source))} is in the build, but ${reasonOf(first.unseen, source)}`;
  const names = sortNames(g.members, source);
  const kinds = [...new Set(g.members.map((c) => PRESENCE_KIND[c.measure]))];
  const counted = kinds.map((k) => {
    const m = g.members.filter((c) => PRESENCE_KIND[c.measure] === k).length;
    return `${m} ${MISSING_WORDS[k][m === 1 ? 0 : 1]}`;
  });
  const subject = names ? `${n} ${names.many}` : listed(counted);
  return `${subject}${inSection} are in the build, but ${whyFor(reasonOf(first.unseen, source), n)}`;
}

// The colour of a source item, as text, for the colour-style problem.
function colourOfCheck(c, source) {
  const it = c.s != null ? source.items[c.s] : null;
  return it ? colourOfItem(it) : null;
}
// "a gradient", or the colour as text ("#0b0b0b"), or null when the item has no colour of its own.
function colourOfItem(it) {
  if (it.kind === "box" && it.gradient) return "a gradient";
  const colour = it.kind === "text" ? it.style?.colour : it.fill;
  return colour ? colourText(colour) : null;
}
const inPlace = (where) => (where ? ` in ${where}` : "");

// Close-ups that are not drawn the same: the range of the sizes, or the one reason.
// The first words of a close-up problem: "The icon 56 x 56 is not drawn the same", or "2 texts do not look the same".
function closeHead(g, source, full) {
  const n = g.members.length;
  const items = g.members.map((c) => source.items[c.s]);
  const hasText = items.some((it) => it?.kind === "text");
  // One thing is named in full when the title is about one place ("The icon 56 x 56 ..."); several are counted per
  // word ("3 texts and 1 picture").
  let subject;
  if (n === 1) subject = items[0]?.kind === "text" ? `The text ${wordsOf(items[0])}` : full ? capitalFirst(thingName(items[0], source, true)) : `The ${graphicWord(items[0])}`;
  else subject = countedWords(items);
  return `${subject} ${hasText ? `${n === 1 ? "does not" : "do not"} look the same` : `${n === 1 ? "is not" : "are not"} drawn the same`}`;
}

function closeTitle(g, where, first, source, full) {
  if (first.cover) return coverTitle(g, where, first, source, full);
  const inPlace = where ? ` in ${where}` : "";
  if (first.around) return `${closeHead(g, source, full)}${inPlace}: the picture itself is right, but what lies behind it or on top of it is not`;
  const n = g.members.length;
  const items = g.members.map((c) => source.items[c.s]);
  const hasText = items.some((it) => it?.kind === "text");
  const head = closeHead(g, source, full);
  const drawing = hasText ? "the text" : "the drawing";
  if (!first.whyKind && first.whyNote) return `${head}${inPlace}: ${first.whyNote}`;
  if (!first.whyKind) return `${head} as on the source${inPlace}`;
  if (first.whyKind === "size") {
    const values = g.members.map((c) => Math.abs(c.whyValue));
    const lo = Math.min(...values), hi = Math.max(...values);
    const dir = first.whyValue >= 0 ? "larger" : "smaller";
    const range = lo === hi ? `${lo} %` : `${lo} to ${hi} %`;
    return `${head}${inPlace}: ${drawing} is ${range} ${dir}`;
  }
  if (first.whyKind === "moved") {
    const texts = [...new Set(g.members.map((c) => c.why))];
    if (texts.length === 1) return `${head}${inPlace}: ${texts[0]}`;
    const nums = g.members.map((c) => Number((c.why.match(/\d+/) ?? [0])[0]));
    const lo = Math.min(...nums), hi = Math.max(...nums);
    return `${head}${inPlace}: ${drawing} sits ${lo} to ${hi} px ${directionOf(first.why)}`;
  }
  // One reason for all places; when the places give other reasons, the words of their kind.
  const reasons = new Set(g.members.map((c) => c.why));
  return `${head}${inPlace}: ${reasons.size === 1 ? first.why : (KIND_REASON[first.whyKind] ?? first.why)}`;
}

// The reason in words for a kind of close-up difference, when its places do not give the same reason.
const KIND_REASON = {
  lines: "the lines are not the same thickness",
  colours: "the colours are not the same",
  details: "the details are not the same",
  other: "it is another picture, or the same picture cut or zoomed in another way",
};

// "3 texts and 1 picture": the things of a problem counted per word.
function countedWords(items) {
  const counts = new Map();
  for (const it of items) {
    const w = it?.kind === "text" ? "text" : graphicWord(it);
    counts.set(w, (counts.get(w) ?? 0) + 1);
  }
  return listed([...counts].map(([w, m]) => `${m} ${m === 1 ? w : pluralOf(w)}`));
}

// A close-up that a cover explains: how much of the thing is covered, and by which layer (or another box). One place is
// named in full: `50 % of the picture "Ebro S700.png" is covered by the layer "NAME"`.
function coverTitle(g, where, first, source, full) {
  const n = g.members.length;
  const inPlace = where ? ` in ${where}` : "";
  const by = first.cover.name ? `the layer "${short(first.cover.name, 40)}"` : "another box";
  const items = g.members.map((c) => source.items[c.s]);
  if (n === 1) {
    const item = items[0];
    const thing = !full ? (item.kind === "text" ? "text" : graphicWord(item))
      : item.kind === "text" ? `the text ${wordsOf(item)}` : thingName(item, source, true);
    return `${first.cover.pct} % of ${thing} is covered by ${by}${inPlace}`;
  }
  const pcts = g.members.map((c) => c.cover.pct);
  const lo = Math.min(...pcts), hi = Math.max(...pcts);
  return `${countedWords(items)} ${n === 1 ? "is" : "are"} covered by ${by}${inPlace}: ${lo === hi ? lo : `${lo} to ${hi}`} %`;
}

// A font the build never loads needs a person to upload it. A font that the build loads under another name, with the
// letters of the source font, is not missing (see checks.mjs, sameFamily).
function needsPersonOf(first, build, source) {
  if (first.measure !== "font") return null;
  const family = show(first.expected);
  const loaded = (build.page?.fonts ?? []).some((f) => f.family === family && f.status === "loaded");
  if (loaded) return null;
  const sameLetters = (build.page?.letters ?? []).some((r) => sameFamily(source.page, first.expected, build.page, r.family));
  return sameLetters ? null : `Framer does not load "${family}". If Framer does not offer this font, a person has to upload the font file.`;
}

// ---------- totals and the tables ----------

function totalsOf(checks) {
  const totals = {};
  for (const m of MEASURES) totals[m.id] = { passed: 0, failed: 0, notMeasured: 0, of: 0 };
  for (const c of checks) {
    const t = (totals[c.measure] ??= { passed: 0, failed: 0, notMeasured: 0, of: 0 });
    if (c.ok === true) t.passed++;
    else if (c.ok === false) t.failed++;
    else t.notMeasured++;
    t.of++;
  }
  return totals;
}

// Right, wrong, not measured, of and percent for each of the three groups. Not measured counts against the percent.
function groupRows(checks) {
  const rows = {};
  for (const g of GROUP_ORDER) rows[g] = { right: 0, wrong: 0, notMeasured: 0, of: 0, percent: null };
  for (const c of checks) {
    const r = rows[groupOf(c.measure)];
    if (c.ok === true) r.right++;
    else if (c.ok === false) r.wrong++;
    else r.notMeasured++;
    r.of++;
  }
  for (const g of GROUP_ORDER) rows[g].percent = pct(rows[g].right, rows[g].of);
  return rows;
}

function sectionRows({ source, matched, checks, scope }) {
  const familyOf = new Map(source.frames.filter((f) => f.family).map((f) => [f.id, f.family]));
  const inScope = (id) => scope == null || scope.includes(id) || source.items.some((it) =>
    !it.outside && it.section === id && (scope.includes(it.section) || (it.components ?? []).some((c) => scope.includes(c) || scope.includes(familyOf.get(c)))));
  const frames = source.frames.filter((f) => f.type === "section" && inScope(f.id)).sort((a, b) => byText(a.id, b.id));
  return frames.map((f) => {
    const mine = checks.filter((c) => c.section === f.id);
    const row = {};
    for (const g of GROUP_ORDER) row[g] = { right: 0, of: 0 };
    for (const c of mine) {
      const g = groupOf(c.measure);
      row[g].of++;
      if (c.ok === true) row[g].right++;
    }
    const buildBox = matched.frames?.[f.id]?.box ?? null;
    return { id: f.id, name: f.name, ...row, heightSource: Math.round(f.box[3]), heightBuild: buildBox ? Math.round(buildBox[3]) : null };
  });
}

// Sections in scope that hold source text: which were found on the build, and which have no text at all on it.
function textCoverage({ source, matched, scope }) {
  const sectionIds = source.frames.filter((f) => f.type === "section").map((f) => f.id);
  const matchedS = new Set(matched.pairs.map((p) => p.s));
  const rows = sectionIds
    .filter((id) => scope == null || scope.includes(id))
    .map((id) => {
      const texts = source.items.map((it, i) => ({ it, i })).filter(({ it }) => !it.outside && it.kind === "text" && it.section === id);
      return { id, texts: texts.length, matched: texts.filter(({ i }) => matchedS.has(i)).length };
    });
  return {
    empty: rows.filter((r) => r.texts > 0 && r.matched === 0).map((r) => r.id),
    found: rows.filter((r) => r.matched > 0).map((r) => r.id),
  };
}

// "Without a mistake": no failed check, and at least one that passed. "Not fully measured": at least one not measured.
function verdictOf(list) {
  return {
    withoutMistake: list.length > 0 && list.every((c) => c.ok !== false) && list.some((c) => c.ok === true),
    notFullyMeasured: list.some((c) => c.ok === null),
  };
}

// Inside a scope only the copies, texts and colours with at least one check in the list are counted (point of the
// closing list): the others are not part of this review. A whole-page review counts everything, as before.
function familyRows({ source, checks, scope }) {
  const copies = new Map();
  for (const f of source.frames.filter((x) => x.type === "component" && x.family)) {
    if (!copies.has(f.family)) copies.set(f.family, []);
    copies.get(f.family).push(f);
  }
  const byComponent = new Map();
  for (const c of checks) {
    if (c.component == null) continue;
    if (!byComponent.has(c.component)) byComponent.set(c.component, []);
    byComponent.get(c.component).push(c);
  }
  const counted = (f) => scope == null || byComponent.has(f.id);
  return [...copies.entries()].sort((a, b) => byText(a[0], b[0])).map(([family, all]) => {
    const frames = all.filter(counted);
    if (!frames.length) return null;
    const first = frames[0];
    let withoutMistake = 0, notFully = 0;
    for (const f of frames) {
      const v = verdictOf(byComponent.get(f.id) ?? []);
      if (v.withoutMistake) withoutMistake++;
      if (v.notFullyMeasured) notFully++;
    }
    const failing = [...new Set(frames.flatMap((f) => byComponent.get(f.id) ?? []).filter((c) => c.ok === false).map((c) => c.measure))].sort();
    return {
      family, name: first.name ?? family, what: first.what ?? "part", copies: frames.length,
      withoutMistake, notFullyMeasured: notFully, failingMeasures: failing,
    };
  }).filter(Boolean);
}

function textStyleRows({ source, checks, scope }) {
  const byItem = new Map();
  for (const c of checks) {
    if (c.s == null) continue;
    if (!byItem.has(c.s)) byItem.set(c.s, []);
    byItem.get(c.s).push(c);
  }
  const rows = new Map();
  source.items.forEach((it, i) => {
    if (it.outside || it.kind !== "text" || !it.style) return;
    if (scope != null && !byItem.has(i)) return;
    const st = it.style;
    const key = `${st.family}, ${st.size} px, weight ${st.weight}, line height ${px(st.lineHeight)}`;
    if (!rows.has(key)) rows.set(key, { key, texts: 0, withoutMistake: 0, notFullyMeasured: 0 });
    const row = rows.get(key);
    row.texts++;
    const v = verdictOf(byItem.get(i) ?? []);
    if (v.withoutMistake) row.withoutMistake++;
    if (v.notFullyMeasured) row.notFullyMeasured++;
  });
  return [...rows.values()].sort((a, b) => b.texts - a.texts || byText(a.key, b.key));
}

function colourRows({ source, checks, scope }) {
  const verdict = new Map();
  for (const c of checks) {
    if (c.s == null || (c.measure !== "text-colour" && c.measure !== "fill")) continue;
    verdict.set(`${c.s}|${c.measure}`, c.ok);
  }
  const rows = new Map();
  source.items.forEach((it, i) => {
    if (it.outside) return;
    let colour = null, measure = null;
    if (it.kind === "text" && it.style) { colour = it.style.colour; measure = "text-colour"; }
    if (it.kind === "box" && Array.isArray(it.fill)) { colour = it.fill; measure = "fill"; }
    if (!colour) return;
    if (scope != null && !verdict.has(`${i}|${measure}`)) return;
    const key = colourText(colour);
    if (!rows.has(key)) rows.set(key, { key, used: 0, right: 0 });
    const row = rows.get(key);
    row.used++;
    if (verdict.get(`${i}|${measure}`) === true) row.right++;
  });
  return [...rows.values()].sort((a, b) => b.used - a.used || byText(a.key, b.key));
}

function couldNotCheckRows(checks) {
  const reasons = new Map();
  for (const c of checks) {
    if (c.ok !== null) continue;
    const reason = c.note ?? "no reason was given";
    reasons.set(reason, (reasons.get(reason) ?? 0) + 1);
  }
  return [...reasons.entries()].map(([reason, count]) => ({ reason, count })).sort((a, b) => b.count - a.count || byText(a.reason, b.reason));
}

function scopeWords(scope, source) {
  if (scope == null) return "the whole page";
  const named = (id) => {
    const f = source.frames.find((x) => x.id === id);
    return f && f.name ? `${id} (${f.name})` : id;
  };
  const sections = scope.filter((id) => source.frames.some((f) => f.id === id && f.type === "section"));
  const rest = scope.filter((id) => !sections.includes(id));
  const parts = [];
  if (sections.length) parts.push(`${plural(sections.length, "section", "sections")} ${sections.map(named).join(", ")}`);
  if (rest.length) parts.push(`${rest.length} ${plural(rest.length, "part", "parts")} (${rest.join(", ")})`);
  return parts.join(" and ");
}

// Everything the two files show that is not a problem: numbers, tables and lists.
export function summary({ source, matched, checks, scope }) {
  return {
    totals: totalsOf(checks),
    groups: groupRows(checks),
    sections: sectionRows({ source, matched, checks, scope }),
    coverage: textCoverage({ source, matched, scope }),
    families: familyRows({ source, checks, scope }),
    textStyles: textStyleRows({ source, checks, scope }),
    colours: colourRows({ source, checks, scope }),
    couldNotCheck: couldNotCheckRows(checks),
    scopeWords: scopeWords(scope, source),
  };
}

// ---------- the two files ----------

const table = (head, rows) => [`| ${head.join(" | ")} |`, `|${head.map(() => "---").join("|")}|`, ...rows.map((r) => `| ${r.join(" | ")} |`)];
const cellRight = (r) => (r.of ? `${r.right} of ${r.of}` : "none");

// "Where" for the first problem: up to three samples, then how many more, and the section or sections.
// The samples of places as the reader sees them: a name in quotes, and "(2 times)" when one name stands for
// several places. A sample that already has its quotes ("icon 40 x 40 in the card "Trekhaken"") is not quoted again.
function sampleList(places) {
  const count = new Map();
  for (const q of places) if (q.sample) count.set(q.sample, (count.get(q.sample) ?? 0) + 1);
  const seen = new Set();
  const out = [];
  for (const q of places) {
    if (!q.sample || seen.has(q.sample)) continue;
    seen.add(q.sample);
    const text = q.plain ? `"${q.sample}"` : q.sample;
    out.push(count.get(q.sample) > 1 ? `${text} (${count.get(q.sample)} times)` : text);
  }
  return out;
}

function whereLine(p) {
  const total = p.places.length + p.morePlaces;
  // A problem about many missing things names up to five; the others up to three.
  const shown = p.group === "missing" && p.count > 1 ? 5 : 3;
  const visible = p.places.slice(0, shown);
  const samples = listed(sampleList(visible));
  const rest = total - visible.length;
  const sections = [...new Set(p.places.map((q) => q.sectionName).filter(Boolean))];
  const sectionPart = sections.length === 0 ? "" : sections.length === 1 ? sections[0] : `${sections.length} sections (${sections.join(", ")})`;
  const list = samples ? `${sectionPart ? ": " : ""}${samples}` : "";
  const tail = rest > 0 ? ` and ${rest} more` : "";
  return `Where: ${sectionPart}${list}${tail}.`;
}

// One line per section of a problem, for DETAILS.md: - 04 "Name": "a" and icon 40 x 40 next to "b" (2 times)
function allPlacesLines(p) {
  const bySection = new Map();
  for (const q of p.allPlaces) {
    const key = q.section ?? "";
    if (!bySection.has(key)) bySection.set(key, { name: q.sectionName ?? "the whole page", places: [] });
    bySection.get(key).places.push(q);
  }
  return [...bySection].sort((a, b) => byText(a[0], b[0])).map(([, s]) => {
    const list = listed(sampleList(s.places));
    return list ? `- ${s.name}: ${list}` : `- ${s.name}`;
  });
}

// "1 other check goes away with it", "2 other checks go away with it", and nothing when there are none.
const goesAway = (n) => (n === 0 ? "" : n === 1 ? " 1 other check goes away with it." : ` ${n} other checks go away with it.`);

function fixLines(p) {
  const out = [`### ${p.rank}. ${p.title}`, ...(p.detail ? [p.detail] : [])];
  const total = p.places.length + p.morePlaces;
  out.push(`${total} ${plural(total, "place", "places")}.${goesAway(p.alsoFixes)}${p.needsPerson ? ` Needs a person: ${p.needsPerson}` : ""}`);
  for (const e of p.examples ?? []) out.push(`${e}.`);
  if (p.places.length) out.push(whereLine(p));
  const measure = p.measures.length === 1 ? `Measure: \`${p.measures[0]}\`. ` : `Measures: ${p.measures.map((m) => `\`${m}\``).join(", ")}. `;
  const look = p.fixIn.length ? `Look in: ${p.fixIn.join(", ")}.` : "Look in: no file is listed for this kind of problem.";
  out.push(`${measure}${p.picture ? `${look} Picture: ${p.picture}` : look}`);
  out.push("");
  return out;
}

export function toMarkdown(review) {
  const { meta, findings: list, summary: s } = review;
  const title = `# Review of ${meta.site}: ${s.scopeWords}`;
  if (!meta.valid) {
    const md = [title, "", `**This review is not valid.** ${meta.reason}`, ""].join("\n");
    const details = [`# Details of the review of ${meta.site}`, "", `This review is not valid, so there are no details. ${meta.reason}`, ""].join("\n");
    return { review: md, details };
  }

  const checked = GROUP_ORDER.reduce((n, g) => n + s.groups[g].of, 0);
  const scopeLine = meta.scope ? `Scope: ${s.scopeWords}.` : `Scope: the whole page.`;
  const out = [
    title, "",
    `**This review is valid.** It checks ${meta.site} and compares ${checked} checks. ${scopeLine} ` +
    `The build is at ${meta.url ?? "an unknown address"}, published ${dateText(meta.publishedAt)}. ` +
    `The source is the frozen copy of the design made on ${dateText(meta.frozenAt)}.`,
    "",
  ];
  out.push("## Scores", "");
  const rows = GROUP_ORDER.map((g) => {
    const r = s.groups[g];
    const pctText = r.percent === null ? "not measured" : `${r.percent.toFixed(2)}%`;
    const note = g === "edit" && r.of > 0 && r.of === r.notMeasured ? " (not measured: the build is not a Framer page)" : "";
    return [LABEL[g], r.right, r.of, pctText, r.wrong, `${r.notMeasured}${note}`];
  });
  out.push(...table(["", "Right", "Of", "Percent", "Wrong", "Not measured"], rows), "");
  out.push("A check that is not measured counts against the percent.", "");
  const people = list.filter((p) => p.needsPerson);
  if (people.length) {
    const wrong = GROUP_ORDER.reduce((n, g) => n + s.groups[g].wrong, 0);
    const n = people.reduce((sum, p) => sum + p.count + p.alsoFixes, 0);
    const what = [...new Set(people.map((p) => p.needsWhat ?? "other things"))];
    out.push(`${n} of the ${wrong} wrong checks come from ${people.length} ${plural(people.length, "problem", "problems")} that need a person (${listed(what)}).`, "");
  }

  if (s.coverage.empty.length) {
    out.push(`Sections with no matched text at all: ${s.coverage.empty.join(", ")}. If this page is not meant to hold them, run the review again with --only ${s.coverage.found.join(",")}.`, "");
  }

  if (meta.notices?.length) {
    out.push("## Notices", "");
    for (const n of meta.notices) out.push(`- ${n}`);
    out.push("");
  }

  out.push("## Fix first", "");
  const top = list.slice(0, 15);
  if (!top.length) out.push("No problem was found.", "");
  else out.push("Each problem names up to five places. DETAILS.md lists all of them.", "");
  for (const p of top) out.push(...fixLines(p));

  out.push("## By section", "");
  const sectionRowsOut = s.sections.slice(0, 20).map((r) => [
    `${r.id} ${r.name ?? ""}`.trim(), cellRight(r.missing), cellRight(r.look), cellRight(r.edit),
    r.heightSource, r.heightBuild ?? "not found",
  ]);
  out.push(...table(["Section", LABEL.missing, LABEL.look, LABEL.edit, "Height on source (px)", "Height in build (px)"], sectionRowsOut), "");
  if (s.sections.length > 20) out.push(`${s.sections.length - 20} more sections are in DETAILS.md.`, "");
  const others = Math.max(0, list.length - 15);
  out.push(others === 0 ? "All the problems are above." : `The other ${others} ${others === 1 ? "problem" : "problems"} and all the details are in DETAILS.md.`, "");
  const reviewText = out.join("\n");

  const d = [`# Details of the review of ${meta.site}`, "", `Scope: ${s.scopeWords}.`, ""];
  d.push("## Other problems", "");
  const rest = list.slice(15);
  if (!rest.length) d.push("There are no other problems.", "");
  for (const p of rest) {
    const total = p.places.length + p.morePlaces;
    const away = p.alsoFixes === 0 ? "" : p.alsoFixes === 1 ? ", 1 other check goes away with it" : `, ${p.alsoFixes} other checks go away with it`;
    d.push(`- ${p.rank}. ${p.title} (${total} ${plural(total, "place", "places")}${away})${p.needsPerson ? ` Needs a person: ${p.needsPerson}` : ""}`);
  }
  d.push("", "## All places", "");
  for (const p of list) d.push(`### ${p.rank}. ${p.title}`, ...(p.detail ? [p.detail] : []), ...allPlacesLines(p), "");
  d.push("## Each measure", "");
  // One table: the measures that were checked, by group, the ones with mistakes first inside each group.
  const measures = MEASURES.map((m) => ({ m, t: s.totals[m.id] })).filter((x) => x.t && x.t.of > 0);
  measures.sort((a, b) => GROUP_ORDER.indexOf(groupOf(a.m.id)) - GROUP_ORDER.indexOf(groupOf(b.m.id)) || b.t.failed - a.t.failed || byText(a.m.id, b.m.id));
  d.push(...table(
    ["Measure", "Group", "Right", "Of", "Percent", "Wrong", "Not measured"],
    measures.map(({ m, t }) => [m.name ?? m.id, LABEL[groupOf(m.id)] ?? groupOf(m.id), t.passed, t.of, t.of ? `${pct(t.passed, t.of).toFixed(2)}%` : "none", t.failed, t.notMeasured]),
  ), "");
  // One sentence above the three tables, in a review with a scope (closing list, point 1).
  if (meta.scope) d.push("Only what is inside the scope is counted.", "");
  d.push("## Repeated parts", "");
  if (!s.families.length) d.push(meta.scope?.length ? "No repeated part is inside the scope." : "The source has no repeated components.", "");
  else {
    d.push(...table(
      ["Part", "Copies", "Without a mistake", "Not fully measured", "Measures that fail"],
      s.families.map((f) => [`${f.name} (${f.what})`, f.copies, `${f.withoutMistake} of ${f.copies}`, f.notFullyMeasured, f.failingMeasures.join(", ") || "none"]),
    ), "");
  }
  d.push("## Text styles of the source", "");
  d.push(...table(["Style", "Texts", "Without a mistake", "Not fully measured"], s.textStyles.map((r) => [r.key, r.texts, r.withoutMistake, r.notFullyMeasured])), "");
  d.push("## Colours of the source", "");
  d.push(...table(["Colour", "Used", "Right"], s.colours.map((r) => [r.key, r.used, r.right])), "");
  d.push("## Extra things", "");
  const extras = list.filter((p) => p.measure === "extra");
  if (!extras.length) d.push("The build has no extra things.", "");
  for (const p of extras) d.push(`- ${p.title}`);
  d.push("", "## What could not be measured", "");
  if (!s.couldNotCheck.length) d.push("Everything was measured.", "");
  else d.push(...table(["Reason", "Checks"], s.couldNotCheck.map((r) => [r.reason, r.count])), "");
  return { review: reviewText, details: d.join("\n") };
}
