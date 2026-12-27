// The only list of measures the review checks. Each measure has a group, the question it answers,
// the files to fix in, and the tolerance that check.mjs uses. Imported by check.mjs, review.mjs and report.mjs.
//
//   import { MEASURES, GROUPS, measureOf } from "./lib/measures.mjs";
//   measureOf("font-size").tolerance   // 0.25
//
// Rows follow the table in scripts/review/CONTRACT.md, in the same order. Tolerances are numbers
// in px unless the name says otherwise. `null` means the check has no tolerance (it is decided
// by the self-test or by a yes/no answer).

export const GROUPS = {
  missing: "Is anything missing?",
  look: "Does it look the same?",
  edit: "Is it easy to edit?",
};

const TOKENGEN = ".cursor/SKILLS/BUILDER/TOKENGEN.md";
const CONTENT = ".cursor/SKILLS/BUILDER/CONTENT-STYLES.md";
const GEOMETRY = ".cursor/SKILLS/BUILDER/GEOMETRY.md";
const BUILDER = ".cursor/SKILLS/BUILDER/BUILDER.md";
const SVG = ".cursor/SKILLS/BUILDER/SVG.md";
const SECTIONS = ".cursor/SKILLS/SECTIONS.md";
const LAYOUT = "scripts/digest/layout-plan.mjs";
const TOKENS = "scripts/design-tokens/collect.ts";

// `text-width` passes within 1 px or within 0.5 % of the source width, whichever is larger.
// `text-colour` and `fill`: each channel within `channel`, alpha within `alpha`.
// `border`: width within `width` px, colour channels within `colour`.
// `shadow`: each layer's lengths within `length` px; its colour within `colour` (channels and alpha). Its part `blur`:
// within `blur.px` px or `blur.percent` percent of the larger blur.
export const MEASURES = [
  { id: "text-there", group: "missing", m: null, name: "Text is there", question: "Is the text on the page?", unit: null, tolerance: null, fixIn: [SECTIONS, LAYOUT, BUILDER] },
  { id: "words", group: "missing", m: null, name: "Words", question: "Are the words the same?", unit: null, tolerance: null, fixIn: [TOKENGEN] },
  { id: "graphic-there", group: "missing", m: null, name: "Picture is there", question: "Is the picture or icon on the page?", unit: null, tolerance: null, fixIn: [SECTIONS, LAYOUT, BUILDER] },
  { id: "graphic-right", group: "missing", m: null, name: "Right picture", question: "Is it the same picture as on the source?", unit: null, tolerance: null, fixIn: [CONTENT, SVG] },
  { id: "box-there", group: "missing", m: null, name: "Box is there", question: "Is the visible box, line or background on the page?", unit: null, tolerance: null, fixIn: [SECTIONS, LAYOUT, BUILDER] },
  { id: "field-there", group: "missing", m: null, name: "Field is there", question: "Is the form field on the page?", unit: null, tolerance: null, fixIn: [SECTIONS, LAYOUT, BUILDER] },
  { id: "link", group: "missing", m: null, name: "Link", question: "Does the link go to the same address?", unit: null, tolerance: null, fixIn: [TOKENGEN] },

  { id: "font", group: "look", m: "M3", name: "Font", question: "Is the font the same family, and did its file load?", unit: null, tolerance: null, fixIn: [TOKENGEN, CONTENT, TOKENS] },
  { id: "font-size", group: "look", m: "M4", name: "Font size", question: "Is the text as big as on the source?", unit: "px", tolerance: 0.25, fixIn: [TOKENGEN, CONTENT, TOKENS] },
  { id: "font-weight", group: "look", m: "M5", name: "Font weight", question: "Is the text as bold as on the source?", unit: null, tolerance: null, fixIn: [TOKENGEN, CONTENT, TOKENS] },
  { id: "line-height", group: "look", m: "M6", name: "Line height", question: "Are the lines as far apart as on the source?", unit: "px", tolerance: 0.5, fixIn: [TOKENGEN, CONTENT, TOKENS] },
  { id: "letter-spacing", group: "look", m: "M7", name: "Letter spacing", question: "Is the space between letters the same?", unit: "px", tolerance: 0.1, fixIn: [TOKENGEN, CONTENT, TOKENS] },
  { id: "text-colour", group: "look", m: "M11", name: "Text colour", question: "Is the text the same colour?", unit: null, tolerance: { channel: 2, alpha: 0.02 }, fixIn: [CONTENT] },
  { id: "text-width", group: "look", m: null, name: "Text width", question: "Do the words take the same room?", unit: "px", tolerance: { px: 1, percent: 0.5 }, fixIn: [GEOMETRY] },
  { id: "wrap", group: "look", m: "M17", name: "Line breaks", question: "Do the lines break at the same words?", unit: null, tolerance: null, fixIn: [GEOMETRY] },
  { id: "size", group: "look", m: null, name: "Size", question: "Is the width and height the same?", unit: "px", tolerance: 2, fixIn: [LAYOUT, GEOMETRY] },
  { id: "fill", group: "look", m: "M12", name: "Fill", question: "Is the background the same colour or gradient?", unit: null, tolerance: { channel: 2, alpha: 0.02 }, fixIn: [CONTENT] },
  { id: "border", group: "look", m: "M13", name: "Border", question: "Is every side of the border the same width, style and colour?", unit: "px", tolerance: { width: 0.5, colour: 2 }, fixIn: [CONTENT] },
  { id: "radius", group: "look", m: null, name: "Corner radius", question: "Are the corners as round as on the source?", unit: "px", tolerance: 1, fixIn: [CONTENT, GEOMETRY] },
  { id: "shadow", group: "look", m: null, name: "Shadow and blur", question: "Are the shadow and the blur the same?", unit: "px", tolerance: { length: 1, colour: { channel: 2, alpha: 0.02 }, blur: { px: 2, percent: 20 } }, fixIn: [CONTENT] },
  { id: "opacity", group: "look", m: null, name: "Opacity and brightness", question: "Is it as transparent and as dark as on the source?", unit: null, tolerance: 0.02, brightTolerance: 0.05, fixIn: [CONTENT] },
  { id: "padding", group: "look", m: "M8", name: "Padding", question: "Is the space between a box edge and its content the same?", unit: "px", tolerance: 2, fixIn: [LAYOUT, GEOMETRY] },
  { id: "gap", group: "look", m: "M9, M10", name: "Gap", question: "Is the space to the neighbour above or left the same?", unit: "px", tolerance: 2, fixIn: [LAYOUT, GEOMETRY] },
  { id: "section-height", group: "look", m: null, name: "Section height", question: "Is the section as tall as on the source?", unit: "px", tolerance: 4, fixIn: [LAYOUT, GEOMETRY] },
  { id: "overflow", group: "look", m: "M14", name: "Overflow", question: "Does nothing stick out that did not on the source?", unit: "px", tolerance: 2, fixIn: [GEOMETRY] },
  { id: "clipping", group: "look", m: "M15", name: "Clipping", question: "Is nothing cut off that was not on the source?", unit: null, tolerance: 0.05, fixIn: [GEOMETRY] },
  { id: "overlap", group: "look", m: "M16", name: "Overlap", question: "Does nothing overlap that did not on the source?", unit: "px", tolerance: 2, fixIn: [GEOMETRY] },
  { id: "order", group: "look", m: "M18", name: "Order", question: "Do neighbours keep their order?", unit: null, tolerance: null, fixIn: [LAYOUT, GEOMETRY] },
  { id: "close-up", group: "look", m: null, name: "Close-up", question: "Does the cut-out picture look the same?", unit: null, tolerance: null, fixIn: [CONTENT, SVG] },

  { id: "native", group: "edit", m: "M2", name: "No code parts", question: "Is no part a code component?", unit: null, tolerance: null, fixIn: [BUILDER] },
  { id: "one-part", group: "edit", m: null, name: "One part per family", question: "Are the copies of a button, card or field one component?", unit: null, tolerance: null, fixIn: [BUILDER, SECTIONS] },
  { id: "text-style", group: "edit", m: null, name: "Text style", question: "Does the text use a Framer text style?", unit: null, tolerance: null, fixIn: [TOKENGEN, CONTENT] },
  { id: "colour-style", group: "edit", m: null, name: "Colour style", question: "Does the colour come from a Framer colour style?", unit: null, tolerance: null, fixIn: [TOKENGEN, CONTENT] },
  { id: "heading", group: "edit", m: null, name: "Heading level", question: "Is the heading level the same?", unit: null, tolerance: null, fixIn: [CONTENT] },
  { id: "layer-name", group: "edit", m: null, name: "Layer name", question: "Does the layer have a name a person can read?", unit: null, tolerance: null, fixIn: [LAYOUT] },
];

const BY_ID = new Map(MEASURES.map((measure) => [measure.id, measure]));

// Returns the measure entry for an id, or throws when the id is not in the contract.
export function measureOf(id) {
  const measure = BY_ID.get(id);
  if (!measure) throw new Error(`Unknown measure "${id}"`);
  return measure;
}
