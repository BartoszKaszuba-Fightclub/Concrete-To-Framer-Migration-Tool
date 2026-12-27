// Writes SITE.md: what a perfect build of one captured website contains, for a designer.
// Plain words and tables. Every number comes from source.json; nothing is guessed.
// An agent looks up the ids here to review with --only. Used by freeze.mjs. Not run on its own.

const VISIBLE = 0.02;     // a thing counts as visible when a visitor sees at least this share of it
const PICTURE_SIDE = 48;  // a graphic whose longest side is above this is a picture; otherwise an icon
const FAMILY_KINDS = new Set(["button", "card", "field"]);

const round = (v, d = 1) => (v === null || v === undefined || Number.isNaN(v) ? "-" : Number(v.toFixed(d)).toString());
const cell = (v) => String(v ?? "-").replace(/\|/g, "\\|").replace(/\n/g, " ");

function table(headers, rows) {
  if (!rows.length) return "_None._\n";
  const head = `| ${headers.join(" | ")} |`;
  const rule = `| ${headers.map(() => "---").join(" | ")} |`;
  return [head, rule, ...rows.map((r) => `| ${r.map(cell).join(" | ")} |`)].join("\n") + "\n";
}

// [r, g, b, a] or "rgba(...)" to [r, g, b, a] with a from 0 to 1, or null.
function rgba(c) {
  if (Array.isArray(c) && c.length >= 3) return [c[0], c[1], c[2], c.length > 3 ? c[3] : 1];
  if (typeof c === "string") {
    const m = /rgba?\(([^)]+)\)/.exec(c);
    if (!m) return null;
    const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number);
    return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1];
  }
  return null;
}

const hex = ([r, g, b]) => "#" + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
// A solid colour is written as hex only. Anything see-through gets its opacity.
function colourLabel(c) {
  const x = rgba(c);
  if (!x) return null;
  return x[3] >= 0.995 ? hex(x) : `${hex(x)} at ${Math.round(x[3] * 100)} %`;
}

const isVisible = (it) => (it.shown ?? 1) >= VISIBLE;
const longSide = (it) => Math.max(it.box[2], it.box[3]);
const dateOnly = (iso) => (iso ? iso.slice(0, 10) : "-");

function weightText(style) {
  if (!style) return "-";
  const seen = style.weightSeen;
  return seen !== undefined && seen !== style.weight ? `${style.weight} (shows as ${seen})` : `${style.weight}`;
}

// Given one list of values per copy, returns the values most copies share. A value every copy has
// carries no count. Otherwise it shows how many copies have it. Empty values are left out.
function perCopy(valuesPerCopy, show = (v) => v) {
  const copies = valuesPerCopy.length;
  const counts = new Map();
  for (const set of valuesPerCopy) for (const v of new Set(set.filter(Boolean))) counts.set(v, (counts.get(v) || 0) + 1);
  const ranked = [...counts.entries()].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
  if (!ranked.length) return "-";
  return ranked.slice(0, 4).map(([v, n]) => (n === copies ? show(v) : `${show(v)} (${n} of ${copies})`)).join(", ");
}

export function toSite(source, site = null) {
  const { meta, frames } = source;
  // Items outside every section (the cookie tool, for example) are not reviewed, so they are left out here.
  const outsideItems = source.items.filter((it) => it.outside);
  const items = source.items.filter((it) => !it.outside);
  const name = site || meta.site;
  const sections = frames.filter((f) => f.type === "section");
  const components = frames.filter((f) => f.type === "component");
  const sectionName = (id) => sections.find((s) => s.id === id)?.name ?? id;
  const visible = items.filter(isVisible);
  const texts = visible.filter((it) => it.kind === "text");
  const graphics = visible.filter((it) => it.kind === "graphic");
  const pictures = graphics.filter((it) => longSide(it) > PICTURE_SIDE);
  const icons = graphics.filter((it) => longSide(it) <= PICTURE_SIDE);
  const boxes = visible.filter((it) => it.kind === "box");
  const fields = visible.filter((it) => it.kind === "field");
  const links = [...new Set(visible.filter((it) => it.href).map((it) => it.href))];
  const families = new Map();
  for (const c of components) {
    if (!families.has(c.family)) families.set(c.family, []);
    families.get(c.family).push(c);
  }
  const insideOf = (c) => visible.filter((it) => (it.components || []).includes(c.id));
  const sizeOf = (c) => `${round(c.box[2], 0)} x ${round(c.box[3], 0)}`;
  const sizeText = (list) => {
    const sizes = new Set(list.map(sizeOf));
    if (sizes.size === 1) return sizeOf(list[0]);
    const byArea = [...list].sort((a, b) => a.box[2] * a.box[3] - b.box[2] * b.box[3]);
    const small = byArea[0], large = byArea[byArea.length - 1];
    return `sizes differ: smallest ${sizeOf(small)}, largest ${sizeOf(large)}`;
  };
  const sectionsOf = (list) => [...new Set(list.map((c) => c.section))].map(sectionName).join(", ");
  const familyList = [...families.entries()].filter(([, list]) => list.length >= 2);
  const partFamilies = familyList.filter(([, list]) => FAMILY_KINDS.has(list[0].what))
    .sort((a, b) => b[1].length - a[1].length || (a[0] < b[0] ? -1 : 1));
  const blockFamilies = familyList.filter(([, list]) => list[0].what === "group" && list.length >= 3 &&
    new Set(list.map(sizeOf)).size === 1)
    .sort((a, b) => b[1].length - a[1].length || (a[0] < b[0] ? -1 : 1));

  const out = [];
  out.push(`# ${name}, ${meta.width} px wide`, "");
  out.push("This is what a perfect build of this website contains. A build is measured against this list.", "");
  out.push(`- Page: ${meta.url}`);
  out.push(`- Captured: ${dateOnly(meta.capturedAt)}`);
  out.push(`- Copy id: \`${meta.copyId}\` (the frozen copy this list was made from)`, "");
  out.push("## Warnings", "");
  if (meta.warnings && meta.warnings.length) for (const w of meta.warnings) out.push(`- ${w}`);
  else out.push("None.");
  out.push("");
  out.push(`To review one part, run \`node scripts/review/review.mjs --site ${name} --url "<preview address>" --only <id>\`, with an id from this file:`);
  out.push("a section (for example `04`), a component (for example `cmp-045`) or a family (for example `sig-012`).", "");

  out.push("## In numbers", "");
  out.push(table(["What", "Count"], [
    ["Visible texts", texts.length],
    ["Pictures (longest side above 48 px)", pictures.length],
    ["Icons (longest side 48 px or less)", icons.length],
    ["Boxes (visible fills, lines or shadows)", boxes.length],
    ["Form fields", fields.length],
    ["Links (different addresses that a visible thing leads to)", links.length],
    ["Sections", sections.length],
    ["Repeated parts (buttons, cards and fields with 2 or more copies)", partFamilies.length],
  ]));

  out.push("## Sections", "");
  out.push("Top and height are in page pixels from the top of the page.", "");
  out.push(table(["Id", "Name", "Top", "Height", "Texts", "Pictures", "Icons", "Boxes"], sections.map((s) => {
    const inS = visible.filter((it) => it.section === s.id);
    return [
      s.id, s.name, round(s.box[1], 0), round(s.box[3], 0),
      inS.filter((it) => it.kind === "text").length,
      inS.filter((it) => it.kind === "graphic" && longSide(it) > PICTURE_SIDE).length,
      inS.filter((it) => it.kind === "graphic" && longSide(it) <= PICTURE_SIDE).length,
      inS.filter((it) => it.kind === "box").length,
    ];
  })));

  const notReviewed = outsideItems.filter(isVisible).map((it) => {
    const what = it.kind === "text" ? `text "${String(it.text || "").trim().split(/\s+/).slice(0, 5).join(" ")}"`
      : it.kind === "graphic" ? `picture${it.sub ? ` (${it.sub})` : ""}`
        : it.kind === "field" ? `form field "${it.label || ""}"`
          : it.kind === "box" ? "box" : it.kind;
    return `${what} at ${it.box.map((v) => round(v, 0)).join(", ")}`;
  });
  out.push(`Not reviewed, because it is in no section: ${notReviewed.length ? notReviewed.join("; ") : "nothing visible."}`, "");

  out.push("## Text styles", "");
  const styleRows = new Map();
  for (const it of texts) {
    if (!it.style) continue;
    const s = it.style;
    const key = [s.family, s.size, s.weight, s.weightSeen, s.lineHeight, s.letterSpacing].join("|");
    if (!styleRows.has(key)) styleRows.set(key, { s, n: 0 });
    styleRows.get(key).n++;
  }
  if ([...styleRows.values()].some(({ s }) => weightText(s).includes("shows as")))
    out.push("\"700 (shows as 400)\" means: the page asks for 700, but its font has no such weight, so a visitor sees 400. The review compares what a visitor sees.", "");
  out.push(table(["Font", "Size (px)", "Weight", "Line height (px)", "Letter spacing (px)", "Texts"],
    [...styleRows.values()].sort((a, b) => b.n - a.n).map(({ s, n }) => [
      s.loaded === false ? `${s.family} (font file did not load)` : s.family,
      round(s.size), weightText(s), s.lineHeight ? round(s.lineHeight) : "normal",
      s.letterSpacing ? round(s.letterSpacing, 2) : "0", n,
    ])));

  out.push("## Colours", "");
  out.push("Most used first. A colour without an opacity is solid.", "");
  const colourUse = new Map();
  const add = (c, field) => {
    const k = colourLabel(c);
    if (!k) return;
    if (!colourUse.has(k)) colourUse.set(k, { text: 0, fill: 0, border: 0 });
    colourUse.get(k)[field]++;
  };
  for (const it of texts) add(it.style && it.style.colour, "text");
  for (const it of boxes) {
    add(it.fill, "fill");
    if (it.border) for (const side of Object.values(it.border)) if (side && side.w > 0) add(side.colour, "border");
  }
  out.push(table(["Colour", "Texts", "Fills", "Borders"],
    [...colourUse.entries()].sort((a, b) => (b[1].text + b[1].fill + b[1].border) - (a[1].text + a[1].fill + a[1].border))
      .map(([k, u]) => [k, u.text, u.fill, u.border])));

  out.push("## Repeated parts", "");
  out.push("Buttons, cards and fields that look the same. The family id and the copy ids are what `--only` takes.", "");
  const partRows = partFamilies.map(([fam, list]) => {
    const per = (f) => list.map((c) => insideOf(c).map(f).filter(Boolean));
    const copies = list.length;
    const radiusOf = (it) => (it.kind === "box" && it.radius ? (round(it.radius[0], 0) === "0" ? "none" : `${round(it.radius[0], 0)} px`) : null);
    return [
      fam, list[0].what, list[0].name, copies, sizeText(list), sectionsOf(list),
      perCopy(per((it) => (it.kind === "box" ? colourLabel(it.fill) : null))),
      perCopy(per((it) => (it.kind === "text" && it.style ? colourLabel(it.style.colour) : null))),
      perCopy(per(radiusOf)),
      list.map((c) => c.id).join(", "),
    ];
  });
  out.push(table(["Family", "Part", "Name (first copy)", "Copies", "Size (px)", "Sections", "Fills", "Text colours", "Corner radius", "Copy ids"], partRows));

  out.push("## Other repeated blocks", "");
  out.push("Groups of 3 or more copies that are the same size. The family id works with `--only` too.", "");
  out.push(table(["Family", "Name (first copy)", "Copies", "Size (px)"], blockFamilies.map(([fam, list]) => [
    fam, list[0].name, list.length, sizeText(list),
  ])));

  out.push("## Same size", "");
  out.push("Groups of 3 or more visible boxes, pictures or icons with the same width and height.", "");
  const sizeGroups = new Map();
  for (const it of visible) {
    if (it.kind !== "box" && it.kind !== "graphic") continue;
    const key = `${round(it.box[2], 0)} x ${round(it.box[3], 0)}`;
    if (!sizeGroups.has(key)) sizeGroups.set(key, []);
    sizeGroups.get(key).push(it);
  }
  const sameRows = [...sizeGroups.entries()].filter(([, list]) => list.length >= 3)
    .sort((a, b) => b[1].length - a[1].length)
    .map(([key, list]) => {
      const secs = [...new Set(list.map((it) => it.section))].map(sectionName);
      return [key, list.length, secs.join(", ")];
    });
  out.push(table(["Size (px)", "Count", "Sections"], sameRows));

  out.push("## What the review cannot see", "");
  const cov = (meta.coverage * 100).toFixed(2);
  out.push(`- Coverage: ${cov} % of the page picture is explained by the listed things. The rest is not checked by the review.`);
  if (meta.leftover && meta.leftover.length) {
    out.push("- Visible parts the review did not list (x, y, width, height in page pixels; pixels = size of the part in the picture):");
    for (const r of meta.leftover) out.push(`  - ${r.box.map((v) => round(v, 0)).join(", ")}: ${r.pixels} pixels`);
  } else {
    out.push("- No visible parts were missed.");
  }
  const seenLater = items.filter((it) => it.kind === "text" && (it.shown ?? 1) < VISIBLE);
  out.push(`- Texts a visitor does not see at rest (less than ${VISIBLE * 100} % of them is visible; often shown only after a click): ${seenLater.length}`);
  for (const it of seenLater.slice(0, 20)) out.push(`  - "${String(it.text || "").slice(0, 60)}"`);
  out.push("");
  return out.join("\n");
}
