#!/usr/bin/env node
// Makes the page that shows one change to the person: PRESENT.md with its numbers and pictures, in a run folder.
// Only a KEEP that the person approves moves the record: record.mjs --approved <run>/PRESENT.md.
//   node scripts/review/present.mjs --test <problem>/<test>   (a test of a problem, after compare.mjs)
//   node scripts/review/present.mjs --target speed --old <dir>,<dir> --new <dir>,<dir> [--start <dir>,<dir>] [--in <ids>] --run <run folder>   (a change for speed)
//   node scripts/review/present.mjs --self-test
// Exit 0 = written (or self-test passed); 1 = self-test failed; 2 = bad input, refused or not comparable: nothing is written.

import { readFileSync, writeFileSync, existsSync, mkdirSync, mkdtempSync, rmSync, lstatSync } from "node:fs";
import { join, dirname, resolve, relative, isAbsolute, basename } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";
import { execFileSync, spawnSync } from "node:child_process";
import { loadItem, prepare, judge, judgeTest, speedGuard, mainRef, caught, loadCatalogue, whereText, inScope, tally, placeKeyOf } from "./compare.mjs";
import { MEASURES } from "./lib/measures.mjs";
import { answerIn, statesText, isFixed, readRegister, reviewsOf, PLACES, WRITE, notOnListLine, stillWrongLine, changedLines, shown as shownIn, saveResult } from "./lib/problem.mjs";
import { brokenPlaces, brokenText, brokenFileText, thingName, evidenceLinesOf, sectionNameText, thingsOfSite, brokenEntries, thingOf } from "./lib/broken.mjs";
import { inventedPlaces, inventBuild, inventRegister } from "./selftest-builds.mjs";
import { allChecksOf, loadSource, makeList } from "./lib/problem.mjs";
import { evidenceOf, evidenceText } from "./lib/evidence.mjs";
import { nameOf } from "./lib/report.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(HERE, "../..");
const USAGE = [
  "Usage:",
  "  node scripts/review/present.mjs --test <problem>/<test>   (a test of a problem, after compare.mjs)",
  "  node scripts/review/present.mjs --target speed --old <dir>,<dir> --new <dir>,<dir> [--start <dir>,<dir>] [--in <ids>] --run <run folder>   (a change for speed)",
  "  node scripts/review/present.mjs --self-test",
].join("\n");
const FLAGS = ["--old", "--start", "--new", "--target", "--in", "--run"];
// Folders of data, not of the tool: their files are left out of the changed-files table.
const SKIP = ["review-runs", "improvement-jobs", "section-improvements", "Database"];
const TODO = {
  problem: "[WRITE: at most two sentences. What was wrong on the page, as a visitor or a designer sees it.]",
  change: "[WRITE: at most two sentences. The new rule in plain words, and the cause that it takes away.]",
  cause: "[WRITE: what the picture shows, and whether this change can have caused it.]",
  other: "[WRITE: at most two sentences. Why the rule is also right on a website that you have never seen, and where it can fail.]",
  advice: "[WRITE: at most two sentences. Keep it or not, and the point that you are least sure of.]",
  more: "[WRITE: this is more than luck explains. What is the cause?]",
};
const NOTHING = "Nothing to approve: the change is undone, and the benchmark stays as it is.";
const NOT_DRAWN = "This change is in the layers and settings, so a picture cannot show it.";
const ANSWER = "[ANSWER: Yes or No, the date, and the person's own words in quotes]";
const ROW_H = 340;
const PAGE_W = 1500;
const PAGE_BUDGET = 1540; // a picture is at most 1600 px tall; this leaves room for the header
const OVER_W = 440;
// The sizes of a picture of places, in px, as sheetHtml lays it out: padding, header, label, gap.
const SHEET = { pad: 8, gap: 8, head: 20, label: 26 };
const MAX_ROWS = 4;
const MAX_FILES = 12;
const MAX_TOP = 3;
const MAX_SPOTS = 12; // part 3 of a test page: at most this many spots of one site are drawn
const TARGET_RULE = "A change is judged by the list of its problem: use --test <problem>/<test>. --target takes only speed.";
const WORSE_MIN = [220, 120]; // the smallest cell of a worse picture, in pixels: a small box is drawn with its surroundings
const MAX_THINGS = 8; // part 4 pictures: at most this many must-have things of one site
const GROUP_MORE = 4; // more things of one section in the same builds than this stand in one entry
const CAUSE_WRITE = '[WRITE: one sentence with its evidence, or "Not known" and where you looked]';
const CAUSED_WRITE = "[WRITE: Yes, No or Not known, and why]";
const SECTION_WRITE = '[WRITE: the suspected cause and its evidence, or "Not known"]';
const LEAD = {
  lost: "These were right before, and are wrong in every new build:",
  broken: "These were right before, and are wrong in some of the new builds:",
};

const NAME = new Map(MEASURES.map((m) => [m.id, m.name]));
const MEASURE = new Map(MEASURES.map((m) => [m.id, m]));
const ORDER = new Map(MEASURES.map((m, i) => [m.id, i]));
// Measure ids in a verdict text, when they are followed by " on ", " did " or " got ": the words that name a place.
const IDS_RE = new RegExp(`(?<![\\w-])(${MEASURES.map((m) => m.id).join("|")})(?= on | did | got )`, "g");

// The must-have measures: the missing group and "native", the same set that compare.mjs and record.mjs use.
const mustOf = () => new Set(MEASURES.filter((m) => m.group === "missing" || m.id === "native").map((m) => m.id));

const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

// The comma list of one flag, without empty names.
const list = (s) => (s ?? "").split(",").map((x) => x.trim()).filter(Boolean);

// The folder as record.mjs writes it: relative to the repository when it is inside, else absolute.
const shown = (dir) => {
  const r = relative(REPO, resolve(dir));
  return r && !r.startsWith("..") && !isAbsolute(r) ? r : resolve(dir);
};

const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
const copyWord = (n) => (n === 1 ? "1 copy" : `${n} copies`);
// The header of the percent table of a test page: the same order as the speed page's stats table.
const PERCENT_HEAD = ["Website", "Complete", "Looks the same", "Easy to edit", "Minutes"];
// The cell of a section that only the new builds hold: nothing to compare with (part 4 and the spots of part 4).
const NEW_ONLY = "not in the benchmark, so nothing to compare with";
const pct = (x) => (x == null ? "not measured" : `${Number(x).toFixed(1)} %`);

// A table cell: no line break, and no | that would break the table.
const esc = (s) => String(s ?? "").replace(/\s*\n\s*/g, " ").replace(/\|/g, "\\|");
const html = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// A markdown table; the columns listed in `right` are aligned to the right.
const table = (head, right, rows) =>
  [
    `| ${head.join(" | ")} |`,
    `| ${head.map((_, i) => (right.includes(i) ? "---:" : "---")).join(" | ")} |`,
    ...rows.map((r) => `| ${r.map(esc).join(" | ")} |`),
  ].join("\n");

// The empty places of a page: each [WRITE. The first line is the script's note, which also says [WRITE, so it is not counted.
const writesIn = (text) => text.split("\n").slice(1).join("\n").split("[WRITE").length - 1;

// A picture cannot show a measure of the edit group, nor the link measure.
const drawable = (m) => MEASURE.get(m)?.group !== "edit" && m !== "link";

// Two lists hold the same folders, in any order.
const sameSet = (a, b) => [...new Set(a)].sort().join("\n") === [...new Set(b)].sort().join("\n");

// Prints the problems on stderr and gives exit code 2, so nothing is written.
const fail = (lines) => {
  console.error(lines.join("\n"));
  return 2;
};

// The options, or null when a flag is unknown or has no value, or when a needed one is missing.
export function parseArgs(argv) {
  const value = (name) => {
    const at = argv.indexOf(name);
    const next = at < 0 ? undefined : argv[at + 1];
    return next && !next.startsWith("--") ? next : null;
  };
  if (argv.some((a) => a.startsWith("--") && !FLAGS.includes(a))) return null;
  if (FLAGS.some((name) => argv.includes(name) && value(name) === null)) return null;
  const o = {
    old: list(value("--old")),
    start: list(value("--start")),
    neu: list(value("--new")),
    target: value("--target"),
    inIds: list(value("--in")),
    run: value("--run"),
  };
  return o.old.length && o.neu.length && o.target && o.run ? o : null;
}

// The share of right checks over the three groups together: the number that a builder sees on the page.
export function shareOf(data) {
  const groups = Object.values(data?.summary?.groups ?? {});
  const of = groups.reduce((n, x) => n + (x.of ?? 0), 0);
  return of ? groups.reduce((n, x) => n + (x.right ?? 0), 0) / of : 0;
}

// The index of the best build (the first one on a tie), and of the weakest one, so a tie does not pick by luck.
export const bestOf = (xs) => xs.reduce((b, x, i) => (x > xs[b] ? i : b), 0);
export const weakestOf = (xs) => xs.reduce((w, x, i) => (x < xs[w] ? i : w), 0);

// The changed-files rows: the largest 12 first, then one row for the rest, so the table stays short.
export function fileRows(files) {
  const sorted = [...files].sort((a, b) => b.add + b.del - (a.add + a.del) || cmp(a.path, b.path));
  const rows = sorted.slice(0, MAX_FILES).map((f) => [`\`${f.path}\``, f.add, f.del]);
  return sorted.length > MAX_FILES ? [...rows, [`and ${sorted.length - MAX_FILES} more files`, "", ""]] : rows;
}

// The component of a check, whatever form the review stored it in.
const compOf = (c) => (Array.isArray(c.component) ? c.component[0] ?? null : c.component ?? null);

// The distance between two box centres, to find the nearest check.
const centreGap = (a, b) =>
  Math.hypot(a[0] + a[2] / 2 - b[0] - b[2] / 2, a[1] + a[3] / 2 - b[1] - b[3] / 2);

// The moving amount of a check: its build item minus its website item; null when one of them is missing.
export function shiftOf(c, src, items) {
  const s = src.items[c.s]?.box, b = items[c.b]?.box;
  return s && b ? { dx: b[0] - s[0], dy: b[1] - s[1] } : null;
}

// The shift of a check with no item in a build: the nearest check with a partner, in its component first, else its section.
export function missingShift(check, checks, src, items) {
  const here = src.items[check.s]?.box;
  if (!here) return null;
  const ok = checks.filter((c) => c.id !== check.id && c.s != null && c.b != null && shiftOf(c, src, items));
  const nearest = (xs) =>
    xs.reduce((best, c) => (!best || centreGap(src.items[c.s].box, here) < centreGap(src.items[best.s].box, here) ? c : best), null);
  const comp = compOf(check);
  const pick = (comp != null && nearest(ok.filter((c) => compOf(c) === comp))) || nearest(ok.filter((c) => c.section === check.section));
  return pick ? shiftOf(pick, src, items) : null;
}

// The website part of one place: its component when at most 800 x 800, else its item with 24 px around, at least 320 x 200.
export function partRect(check, src) {
  const sb = src.items[check.s].box;
  const frame = (src.frames ?? []).find((f) => f.type === "component" && f.id === compOf(check));
  if (frame && frame.box[2] <= 800 && frame.box[3] <= 800) return [...frame.box];
  const w = Math.max(sb[2] + 48, 320), h = Math.max(sb[3] + 48, 200);
  return [sb[0] + sb[2] / 2 - w / 2, sb[1] + sb[3] / 2 - h / 2, w, h];
}

// A frame inside a picture cell that starts at `origin`: the box minus the origin, so the frame sits on the item.
const frameIn = (box, origin) => [box[0] - origin[0], box[1] - origin[1], box[2], box[3]];

// A part smaller than minSize [w, h] is grown around its middle, so that its surroundings show in a picture.
const grown = ([x, y, w, h], [mw, mh]) => {
  const nw = Math.max(w, mw), nh = Math.max(h, mh);
  return [Math.max(0, Math.round(x + w / 2 - nw / 2)), Math.max(0, Math.round(y + h / 2 - nh / 2)), nw, nh];
};

// The cells of one place: the website part, then each build. A build's own item gets a solid frame of its own size.
// A build without its own item gets a dashed frame of the website size, at the nearest shift. Grey when there is no shift.
export function placeCells(check, src, builds, minSize = null) {
  if (!src.items[check.s]) return null;
  const rect = minSize ? grown(partRect(check, src), minSize) : partRect(check, src), sb = src.items[check.s].box;
  const cells = [{ img: 0, rect, mark: { box: frameIn(sb, rect), dashed: false } }];
  for (const b of builds) {
    const c = b.rev.byId.get(check.id);
    const own = c && c.b != null && b.items[c.b] ? shiftOf(c, src, b.items) : null;
    if (own) {
      const origin = [rect[0] + own.dx, rect[1] + own.dy];
      const mark = { box: frameIn(b.items[c.b].box, origin), dashed: false };
      cells.push({ img: b.img, rect: [...origin, rect[2], rect[3]], mark });
      continue;
    }
    const sh = missingShift(check, [...b.rev.byId.values()], src, b.items);
    if (!sh) {
      cells.push({ grey: true, rect });
      continue;
    }
    const origin = [rect[0] + sh.dx, rect[1] + sh.dy];
    // The dashed frame sits where the website's frame sits in its own cell: the shift of the build does not move it.
    cells.push({ img: b.img, rect: [...origin, rect[2], rect[3]], mark: { box: frameIn(sb, rect), dashed: true } });
  }
  return cells;
}

// The part of the page that holds some boxes: the whole width, 16 px above and below.
const band = (boxes, width) => {
  const top = Math.max(0, Math.min(...boxes.map((b) => b[1])) - 16);
  return [0, top, width, Math.max(...boxes.map((b) => b[1] + b[3])) + 16 - top];
};

// One row per section: the website part, then the best and the weakest build, each with the boxes of that section.
export function overviewRows(src, width, ids, best, weak) {
  const part = (rec, id) => {
    const boxes = [...rec.rev.byId.values()]
      .filter((c) => c.section === id && c.b != null && rec.items[c.b])
      .map((c) => rec.items[c.b].box);
    return boxes.length ? band(boxes, width) : null;
  };
  return ids.flatMap((id) => {
    const boxes = src.items.filter((i) => i.section === id).map((i) => i.box);
    if (!boxes.length) return [];
    const site = band(boxes, width);
    const name = (src.frames ?? []).find((f) => f.type === "section" && f.id === id)?.name ?? "";
    const cells = [{ img: 0, rect: site }, ...[best, weak].map((rec) => {
      const rect = part(rec, id);
      return rect ? { img: rec.img, rect } : { grey: true, rect: site };
    })];
    return [{ label: `${id} ${name}`.trim(), cells }];
  });
}

// One scale for a picture of places: at most 1:1, at most 340 px tall, and at most 1500 px wide.
export function sheetScale(rects, cols) {
  const tallest = Math.max(...rects.map((r) => r[3]));
  const widest = Math.max(...rects.map((r) => r[2]));
  return Math.min(1, ROW_H / tallest, (PAGE_W - 16 - 8 * (cols - 1)) / (cols * widest));
}

// Each row has its own scale, from its own part: a small part is not drawn small because a large one is in the picture.
export function rowsWithScale(rows, cols) {
  return rows.map((r) => ({ ...r, k: sheetScale([r.cells[0].rect], cols) }));
}

// The height of a picture of places: two paddings, the header, and per row a label, the row and two gaps.
export function sheetHeight(rowHeights) {
  return 2 * SHEET.pad + SHEET.head + rowHeights.reduce((n, h) => n + SHEET.label + h + 2 * SHEET.gap, 0);
}

// Splits rows into pictures of at most 1600 px: a row that does not fit starts the next picture.
export function paginate(rows, heightOf) {
  const pages = [];
  let cur = [], used = 0;
  for (const r of rows) {
    if (cur.length && used + heightOf(r) > PAGE_BUDGET) {
      pages.push(cur);
      cur = [];
      used = 0;
    }
    cur.push(r);
    used += heightOf(r);
  }
  return cur.length ? [...pages, cur] : pages;
}

// The frame of one item in a cell, as HTML. A dashed frame means the item is not in that build.
const frameHtml = (mark, k) => {
  const b = mark.box.map((v) => v * k);
  const style = `left:${b[0]}px;top:${b[1]}px;width:${b[2]}px;height:${b[3]}px`;
  return `<i class="m${mark.dashed ? " d" : ""}" style="${style}"></i>`;
};

// The picture as HTML: a grid with a label above each row. Each image is embedded once, in one CSS class.
export function sheetHtml(head, rows, pics) {
  const used = [...new Set(rows.flatMap((r) => r.cells).filter((c) => !c.grey).map((c) => c.img))];
  const css = used.map((i) => `.i${i}{background-image:url(${pics[i].url})}`).join("");
  const style = [
    "body{margin:0;background:#fff;font:14px sans-serif;color:#111}",
    `#p{display:inline-grid;grid-template-columns:repeat(${head.length},max-content);gap:8px;padding:8px;align-items:start}`,
    ".l{grid-column:1/-1;font-weight:600;margin-top:6px}.h{font-weight:600}",
    ".c{position:relative;overflow:hidden;outline:1px solid #888;background-repeat:no-repeat;background-color:#fff}",
    ".g{background:#e6e6e6;color:#444;display:flex;align-items:center;justify-content:center;text-align:center}",
    ".m{position:absolute;border:2px solid #e00;box-sizing:border-box}.m.d{border-style:dashed}",
    css,
  ].join("");
  const cell = (c, k) => {
    const size = `width:${c.rect[2] * k}px;height:${c.rect[3] * k}px`;
    if (c.grey) return `<div class="c g" style="${size}">not in this build</div>`;
    const bg = `background-size:${pics[c.img].w * k}px ${pics[c.img].h * k}px;`
      + `background-position:${-c.rect[0] * k}px ${-c.rect[1] * k}px`;
    const frame = c.mark ? frameHtml(c.mark, k) : "";
    return `<div class="c i${c.img}" style="${size};${bg}">${frame}</div>`;
  };
  const body = rows
    .map((r) => `<div class="l">${html(r.label)}</div>${r.cells.map((c) => cell(c, r.k)).join("")}`)
    .join("");
  const heads = head.map((h) => `<b class="h">${html(h)}</b>`).join("");
  return `<!doctype html><meta charset="utf-8"><style>${style}</style><div id="p">${heads}${body}</div>`;
}

// Counts the changes of one site for part 4, from its rows of compare.mjs (kind "place"): repaired (W), broken in every new
// build (L) and broken in some new builds (S), each split into must-have things and smaller things. Luck is the places that
// the builds from before already disagree on. before and now are the numbers of builds of the site before and now.
// top and rest are the smaller measures, that is the measures that are not must-haves.
export function changeCounts(siteRows, oldBuilds, mustHave, newCount = 0) {
  const sum = (k, keep = () => true) => siteRows.filter(keep).reduce((n, r) => n + r[k], 0);
  const smaller = siteRows
    .filter((r) => !r.must && r.L + r.S > 0)
    .map((r) => ({ name: NAME.get(r.m) ?? r.m, count: r.L + r.S, order: ORDER.get(r.m) ?? 1e9 }))
    .sort((a, b) => b.count - a.count || a.order - b.order);
  const luck = [...tally(oldBuilds, mustHave).values()].reduce((n, r) => n + r.differ, 0);
  return {
    repaired: sum("W"),
    brokenAll: sum("L"),
    brokenSome: sum("S"),
    mustAll: sum("L", (r) => r.must),
    mustSome: sum("S", (r) => r.must),
    smallAll: sum("L", (r) => !r.must),
    smallSome: sum("S", (r) => !r.must),
    luck,
    before: oldBuilds.length,
    now: newCount,
    top: smaller.slice(0, MAX_TOP).map((x) => [x.name, x.count]),
    rest: smaller.slice(MAX_TOP).reduce((n, x) => n + x.count, 0),
  };
}

// The sections of one group of reviews: the section of each check, null for a check without one (last).
export function sectionsOf(revs) {
  const ids = new Set(revs.flatMap((r) => [...r.byId.values()].map((c) => c.section ?? null)));
  return [...ids].sort((a, b) => (a === null ? 1 : b === null ? -1 : cmp(a, b)));
}

// The same review with only the checks of one section (null: the checks without a section).
export function cutToSection(rev, sec) {
  const byId = new Map([...rev.byId].filter(([, c]) => (c.section ?? null) === sec));
  return { ...rev, byId, ids: [...byId.keys()].sort(cmp) };
}

// judge() on the checks of one section only, so that the counts of each section add up to the counts of the site.
// Gives the rows of this site and the problems that judge() names (none for a section that both groups hold).
export function judgeSection(site, oldRevs, newRevs, sec, { inIds, catalogue }) {
  const item = (rev) => ({
    path: rev.path,
    data: { meta: { ...rev.meta, scope: sec === null ? null : [sec] }, checks: [...cutToSection(rev, sec).byId.values()], extra: [] },
  });
  const report = judge({ oldItems: oldRevs.map(item), newItems: newRevs.map(item), target: "speed", inIds, catalogue });
  if (report.exit === 2) return { rows: [], problems: report.blocks[0]?.items ?? [report.verdict] };
  return { rows: report.rows.filter((r) => r.label === site), problems: [] };
}

// The part-4 counts of every section of one site: the sections both groups hold, and those only the new builds hold.
export function sectionCountsOf(site, oldRevs, newRevs, { inIds, catalogue, mustHave }) {
  const oldIds = sectionsOf(oldRevs);
  const newIds = sectionsOf(newRevs);
  const common = oldIds.filter((s) => newIds.includes(s));
  const firstBuilt = newIds.filter((s) => !oldIds.includes(s));
  const problems = [];
  const sections = common.map((section) => {
    const judged = judgeSection(site, oldRevs, newRevs, section, { inIds, catalogue });
    problems.push(...judged.problems);
    const oldCut = oldRevs.map((r) => cutToSection(r, section));
    return { section, counts: changeCounts(judged.rows, oldCut, mustHave, newRevs.length) };
  });
  return { sections, firstBuilt, problems };
}

// The most that luck alone can break, from the places that the builds from before differ on (luck): the highest chance,
// over every chance p, of a place broken in every new build (every) and in some new builds (some), times luck, rounded.
// before and now are the numbers of builds of the site before and now.
export function luckBounds(luck, before, now) {
  let every = 0;
  let some = 0;
  for (let i = 1; i <= 199; i++) {
    const p = i * 0.005;
    const differ = 1 - p ** before - (1 - p) ** before;
    if (differ <= 0) continue;
    every = Math.max(every, (p ** before * (1 - p) ** now) / differ);
    some = Math.max(some, (p ** before * (1 - p ** now - (1 - p) ** now)) / differ);
  }
  return { every: Math.round(luck * every), some: Math.round(luck * some) };
}

// The suspected-cause cell of a section. Must-have things stand by name in the list below the table, so luck is never named
// for them. Smaller things: luck can explain them when each count is at most what luck alone breaks, else the write-in.
export function causeCell(c, k = c.before) {
  const must = c.mustAll + c.mustSome;
  const small = c.smallAll + c.smallSome;
  if (!must && !small) return "-";
  const see = must ? "See the list below." : "";
  if (!small) return see;
  const b = luckBounds(c.luck, k, c.now);
  const explained = c.smallAll <= b.every && c.smallSome <= b.some;
  const sentence = explained
    ? `Luck can explain it: ${k} builds from before also differ in ${plural(c.luck, "place")}.`
    : SECTION_WRITE;
  if (!must) return sentence;
  return `${see} The smaller things: ${explained ? sentence.replace(/^Luck/, "luck") : SECTION_WRITE}`;
}

// The "Mostly" cell: the three smaller measures with the most broken places, and the rest in one number.
export function mostlyCell(c) {
  const parts = c.top.map(([name, n]) => `${name} ${n}`);
  if (c.rest) parts.push(`and ${c.rest} more`);
  return parts.length ? parts.join(", ") : "-";
}

// The name of a section, from the frozen copy of its site: "04 Alle TowMotive producten".
export function sectionLabel(site, section, sources) {
  if (section === null) return `${site}, checks with no section`;
  const frame = sources?.get(site)?.frames?.find((f) => f.type === "section" && f.id === section);
  return `${site}, ${section}${frame?.name ? ` ${frame.name}` : ""}`;
}

// A count of broken places with the luck alone behind it: "0", or "4 (luck alone: up to 1)".
export const countCell = (n, luck) => (n === 0 ? "0" : `${n} (luck alone: up to ${luck})`);

// One row of part 4's table: the section, the two broken counts, the mostly cell and the suspected cause.
export function sectionRow(site, section, c, sources) {
  const b = luckBounds(c.luck, c.before, c.now);
  return [
    sectionLabel(site, section, sources),
    countCell(c.brokenAll, b.every),
    countCell(c.brokenSome, b.some),
    mostlyCell(c),
    causeCell(c),
  ];
}

// Part 4's table: one row per section of each site, and one row for each section that only the new builds hold. Aligned left.
export function sectionTable(rows) {
  const head = ["Section", "Broken in every new build", "Broken in some new builds", "Mostly", "Suspected cause"];
  return table(head, [], rows);
}

// The page asks the designer about the website, not the source it was made from.
const pageQuestion = (q) => q.replaceAll("the source", "the website");

// A place that already ends in a stop, a question mark or an exclamation mark gets no second full stop.
const stop = (s) => (/[.?!]$/.test(s) ? s : `${s}.`);

// The question of one measure, as the page asks it: "Is the text on the page?", for the website, not the source.
const questionOf = (m) => pageQuestion(MEASURE.get(m)?.question ?? m);

// One line for a must-have thing that was right before and is wrong in some or all new builds, with the three lines under it.
export function thingLines(t, ctx) {
  const at = whereText(t.site, t.e, ctx.sources);
  const total = t.copiesTotal > 1 ? `, ${t.copies} of ${t.copiesTotal} copies` : "";
  const how = t.lost
    ? (t.copiesTotal > 1 ? `No, ${t.copies} of ${t.copiesTotal} copies.` : "No.")
    : `No, in ${t.builds.length} of ${t.newN} new builds${total}.`;
  const head = `- **${stop(at)}** ${questionOf(t.m)} ${how} Website: ${stop(t.e.expected)} Now: ${stop(t.e.actual)}`;
  return [
    head,
    `  - Suspected cause: ${CAUSE_WRITE}`,
    `  - What the builder's files say: ${evidenceLinesOf(t, ctx).join(" ")}`,
    `  - Caused by this change: ${CAUSED_WRITE}`,
  ].join("\n");
}

// One entry for more than GROUP_MORE must-have things of one section that are wrong in the same builds: the first three are named,
// each with its evidence, and the rest is in BROKEN.md.
export function groupEntry(group, ctx) {
  const first = group[0];
  const name = `${group.length} things in "${sectionNameText(ctx.sources?.get(first.site), first.section)}" on ${first.site}`;
  const names = group.slice(0, 3).map((t) => thingName(t, ctx.sources));
  const evidence = group.slice(0, 3).map((t) =>
    `  - What the builder's files say about ${thingName(t, ctx.sources)}: ${evidenceLinesOf(t, ctx).join(" ")}`);
  return [
    `- **${name}**, such as ${names.join(", ")}.`,
    `  - Suspected cause: ${CAUSE_WRITE}`,
    ...evidence,
    `  - Caused by this change: ${CAUSED_WRITE}`,
    "  - All of them are in BROKEN.md, next to this page.",
  ].join("\n");
}

// The lines of one kind (lost or broken) of must-have things: each thing on its own, or grouped by section and builds.
function kindBlock(things, ctx) {
  const groups = new Map();
  for (const t of things) {
    const key = `${t.site}|${t.section}|${t.builds.join(",")}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(t);
  }
  return [...groups.values()].map((group) => (
    group.length > GROUP_MORE ? groupEntry(group, ctx) : group.map((t) => thingLines(t, ctx)).join("\n")
  ));
}

// Part 4's must-have things by name: one lead and its lines per kind, or the one sentence when there are none.
export function mustBlocks(things, ctx) {
  const must = things.filter((t) => t.must);
  if (!must.length) return ["Every place that must be there and was right before is still right."];
  const out = [];
  for (const kind of ["lost", "broken"]) {
    const list = must.filter((t) => (kind === "lost") === t.lost);
    if (list.length) out.push([LEAD[kind], ...kindBlock(list, ctx)].join("\n"));
  }
  return out;
}

// The sites that got better, without the aggregate row: "all sites together" only when no single site got better.
export function betterSites(betterOn) {
  const sites = [...new Set(betterOn)].filter((x) => x !== "all sites together");
  return sites.length ? sites : ["all sites together"];
}

// The first line of a KEEP page: what got better, and how many must-have places are wrong in some new builds.
export function keepLine(name, sites, nShaky) {
  const tail = nShaky
    ? ` Nothing that must be there is gone in every new build, but ${nShaky} ${nShaky === 1 ? "thing is" : "things are"} `
      + "wrong in some of them. See part 4."
    : " Nothing that must be there got worse.";
  return `**KEEP.** "${name}" got better on ${sites.join(" and ")}.${tail}`;
}

// compare.mjs ends a NO PROOF verdict with orders to the agent. The page is read by the designer, so they stay off it.
const AGENT_ORDER_RE = /\s*Look at (?:it|them) first\. If your change caused (?:it|them), undo the change\./g;

// The first line of a NO PROOF or REVERT page: the verdict after its colon, with each measure id named in quotes.
export function verdictLine(verdict) {
  const at = verdict.indexOf(":");
  return `**${verdict.slice(0, at)}.** ${reasonOf(verdict)}`;
}

// The reason of a verdict, after its word: the measure ids named, and the agent's "Look at it first" line left out.
export function reasonOf(verdict) {
  const at = verdict.indexOf(":");
  return verdict.slice(at + 2).replace(AGENT_ORDER_RE, "").replace(IDS_RE, (id) => `"${NAME.get(id)}"`);
}

// The reason in plain words for the person: a must-have place is a thing that must be there.
export const plainWords = (s) => s
  .replace(/\b1 must-have place lost on all sites together\b/g, "1 thing that must be there is lost, on all websites together")
  .replace(/\b(\d+) must-have places lost on all sites together\b/g, "$1 things that must be there are lost, on all websites together")
  .replace(/\b1 place lost on all sites together\b/g, "1 place is lost, on all websites together")
  .replace(/\b(\d+) places lost on all sites together\b/g, "$1 places are lost, on all websites together")
  .replace(/on all sites together/g, "on all websites together")
  .replace(/must-have places/g, "things that must be there")
  .replace(/must-have place/g, "thing that must be there");

// The numbers and texts of the page, from the judged report and its builds. The pictures are added later.
export function factsOf({ name, report, target, inIds, recsOld, recsNew, files, mustHave }) {
  const sites = [...new Set(recsNew.map((r) => r.rev.site))].sort(cmp);
  const set = inIds ? new Set(inIds) : null;
  const rowsOf = (site) => report.rows.filter((r) => r.label === site);
  const oldOf = (site) => recsOld.filter((r) => r.rev.site === site).map((r) => r.rev);
  const won = new Map(sites.map((site) => {
    const ref = recsOld.find((r) => r.rev.site === site);
    const row = report.rows.find((r) => r.label === site && r.m === target);
    const keep = (e) => !set || (ref.rev.byId.get(e.id) && inScope(ref.rev.byId.get(e.id), set));
    return [site, (row?.won ?? []).filter(keep)];
  }));
  const measure = MEASURE.get(target);
  const targetName = measure ? measure.name : target === "speed" ? "Speed" : "Extra things";
  const repairedPhrase = (site, xs, first) => {
    const copies = xs.reduce((n, e) => n + e.copies, 0);
    const count = first ? `${plural(xs.length, "place")} repaired on ${site}` : `${xs.length} on ${site}`;
    return copies > xs.length ? `${count} (${copyWord(copies)})` : count;
  };
  const sentence = sites.map((s, i) => repairedPhrase(s, won.get(s), i === 0)).join(", ");
  const counts = (recs) => recs.map((r) => r.rev.extraCount).join(" and ");
  let question = `Minutes: see the table.`;
  if (measure) question = `${pageQuestion(measure.question)} ${sentence}.`;
  else if (target !== "speed") question = `Extra things on the page: before ${counts(recsOld)}, after ${counts(recsNew)}.`;
  const repairedRows = (site) => {
    const xs = won.get(site);
    const rows = xs.slice(0, MAX_ROWS).map((e) => [whereText(site, e, report.sources), e.expected, e.oldActual, e.actual]);
    return xs.length > MAX_ROWS ? [...rows, [`and ${xs.length - MAX_ROWS} more on ${site}`, "", "", ""]] : rows;
  };
  const statRow = (site, when, recs) => {
    const rs = recs.filter((r) => r.rev.site === site);
    const g = (k) => rs.map((r) => pct(r.data.summary?.groups?.[k]?.percent)).join(" and ");
    return [`${site}, ${when}`, g("missing"), g("look"), g("edit"), rs.map((r) => r.rev.minutes ?? "not measured").join(" and ")];
  };
  const catalogue = { ids: [...MEASURE.keys()], mustHave };
  const ctx = { sources: report.sources, mustHave, inSet: set, inIds, catalogue };
  const part4 = sites.map((site) => partFourOf(site, oldOf(site), recsNew.filter((r) => r.rev.site === site).map((r) => r.rev), ctx));
  const things = part4.flatMap((p) => p.things);
  const oldCounts = [...new Set(sites.map((s) => oldOf(s).length))];
  const before = oldCounts.length === 1 ? `${oldCounts[0]} builds` : "builds";
  const caption = `All ${MEASURES.length} measures together, so one thing can count more than once. "Luck" is the number `
    + `of places in which the ${before} from before differ from each other.`;
  const shakyCount = things.filter((t) => t.must && !t.lost).length;
  const first = report.verdict.startsWith("KEEP")
    ? keepLine(targetName, betterSites(report.betterOn), shakyCount)
    : verdictLine(report.verdict);
  return {
    name,
    verdict: report.verdict.split(":")[0],
    first,
    question,
    repaired: measure ? { none: [...won.values()].every((x) => x.length === 0), rows: sites.flatMap(repairedRows) } : null,
    builds: recsNew.map((r) => shown(r.dir)).sort().join(", "),
    files: { none: files.length === 0, rows: fileRows(files) },
    stats: sites.flatMap((s) => [statRow(s, "before", recsOld), statRow(s, "after", recsNew)]),
    part4Rows: part4.flatMap((p) => p.rows),
    part4Problems: part4.flatMap((p) => p.problems),
    caption,
    mustBlocks: mustBlocks(things, ctx),
    things,
    ctx,
    won,
    sites,
    sources: report.sources,
    imgs: { overview: [], repaired: [], worse: [] },
  };
}

// Part 4 of one site: its table rows, the problems that a section could not be judged with, and its broken places as things.
export function partFourOf(site, oldRevs, newRevs, ctx) {
  const { sections, firstBuilt, problems } = sectionCountsOf(site, oldRevs, newRevs, ctx);
  const rows = sections.map(({ section, counts }) => sectionRow(site, section, counts, ctx.sources));
  const newOnly = firstBuilt.map((section) => [sectionLabel(site, section, ctx.sources), "-", "-", "-", NEW_ONLY]);
  return { rows: [...rows, ...newOnly], problems, things: thingsOfSite(site, oldRevs, newRevs, ctx) };
}

// Part 3's table of repaired places, or one sentence when no place was repaired in every new build.
const repairedTable = (r) =>
  (r.none ? "No place was repaired in every new build." : table(["Repaired place", "Website", "Before", "After"], [], r.rows));

// The page as text. Pure: the picture lines come from facts.imgs, which the caller filled in.
export function pageText(f) {
  const blocks = [
    `<!-- Made by scripts/review/present.mjs. Replace each [WRITE: ...] and leave the rest as it is. `
      + `verdict: ${f.verdict}. builds: ${f.builds} -->\n# ${f.name}: ${f.verdict}`,
    f.first,
    "## 1. The problem", TODO.problem,
    "## 2. The change", TODO.change,
    f.files.none ? "No file of the tool is changed on this branch." : table(["File", "Lines added", "Lines removed"], [1, 2], f.files.rows),
    "## 3. Before and after", f.question,
    ...(f.repaired ? [repairedTable(f.repaired)] : []),
    ...f.imgs.repaired,
    table(["Site", "Complete", "Looks the same", "Easy to edit", "Minutes"], [], f.stats),
    "Two builds of the same tool also differ by some percent. So the verdict counts repaired and lost places, not these totals.",
    "The next pictures show the best build from before and the weakest build from after. "
      + "So luck cannot make the change look better than it is.",
    "If a part looks worse here but is not in part 4 by name, it was also wrong in one of the builds from before, "
      + "or it is one of the smaller things that part 4 counts.",
    ...f.imgs.overview,
    "## 4. What got worse",
    sectionTable(f.part4Rows),
    f.caption,
    ...(f.part4Problems.length ? [`Not counted, the judge gave these problems: ${f.part4Problems.join(" ")}`] : []),
    ...f.mustBlocks,
    ...f.imgs.worse,
    "## 5. Other websites", TODO.other,
    "## 6. Advice", TODO.advice,
    ...(f.verdict === "KEEP"
      ? [
        "**Do you approve this change?**",
        "- Yes: the change goes into `main` on GitHub, and these builds become the new benchmark.\n"
          + "- No: the change is undone, the reason goes into the register, and the benchmark stays as it is.",
        "## Answer",
        ANSWER,
      ]
      : [NOTHING]),
  ];
  return blocks.join("\n\n") + "\n";
}

// Whether a page holds a person's answer: a filled page whose first line shows `verdict` (KEEP for the record,
// STOPPED for a problem that is stopped). With `dirs`, the builds on the page must be these folders; with null they are not compared.
// Returns { answer, name } or { problem }. `name` is the text after "problem: " in the first line, or null.
export function readApproval(file, dirs, verdict = "KEEP") {
  let lines;
  try {
    lines = readFileSync(file, "utf8").split("\n");
  } catch {
    return { problem: `Cannot read ${file}. First present the change to the person: "Present" in .cursor/SKILLS/REVIEW-CHANGE.md.` };
  }
  if (!lines[0].includes(`verdict: ${verdict}`)) return { problem: `${file} does not show a ${verdict}.` };
  const name = lines[0].match(/problem: ([^.]*)\./)?.[1] ?? null;
  if (dirs) {
    const got = (lines[0].match(/builds: (.*?) -->/)?.[1] ?? "").split(", ").filter(Boolean);
    if (!sameSet(got, dirs.map((d) => shown(d)))) return { problem: `${file} shows other builds. Present these builds first.` };
  }
  const n = writesIn(lines.join("\n"));
  if (n) return { problem: `${file} still has ${n} empty places. Fill them in, then present the change.` };
  const answer = answerIn(lines.join("\n"));
  if (!answer) {
    return { problem: `${file} has no answer from the person. The record moves only after their yes.` };
  }
  if (!/^Yes\b/.test(answer)) {
    return { problem: `The person did not say yes, so the record stays. Their answer: ${answer}` };
  }
  return { answer, name };
}

// The items of build.json, or none when the file is missing or cannot be read.
const readItems = (file) => {
  try {
    return JSON.parse(readFileSync(file, "utf8")).items ?? [];
  } catch {
    return [];
  }
};

// One build as the page needs it: its review, its data and the items of build.json.
export function recOf(dir) {
  const item = loadItem(dir);
  return { dir, rev: prepare(item, "new").rev, data: item.data, items: readItems(join(dir, "build.json")) };
}

// The lines of an untracked path. A link or a folder is never read: git counts a link as one line. A gone path has none.
function untrackedLines(full) {
  let st;
  try {
    st = lstatSync(full);
  } catch {
    return 0;
  }
  if (!st.isFile()) return 1;
  const text = readFileSync(full, "utf8");
  return text ? text.split("\n").length - (text.endsWith("\n") ? 1 : 0) : 0;
}

// The files of the tool that this branch changes (working tree against the merge-base with main, the same main as the guard), and the new files.
function changedFiles() {
  const git = (args) => {
    try {
      return execFileSync("git", args, { cwd: REPO, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
    } catch {
      return "";
    }
  };
  const base = git(["merge-base", mainRef(REPO), "HEAD"]).trim();
  const files = new Map();
  for (const line of base ? git(["diff", "--no-renames", "--numstat", base]).split("\n") : []) {
    const [add, del, path] = line.split("\t");
    if (path) files.set(path, { path, add: Number(add) || 0, del: Number(del) || 0 });
  }
  for (const path of git(["ls-files", "--others", "--exclude-standard"]).split("\n").filter(Boolean)) {
    if (!files.has(path)) files.set(path, { path, add: untrackedLines(join(REPO, path)), del: 0 });
  }
  return [...files.values()].filter((f) => !f.path.split("/").some((seg) => SKIP.includes(seg)));
}

// A picture file as a data address, with its size from the PNG header.
const pngOf = (file) => {
  const buf = readFileSync(file);
  return { url: `data:image/png;base64,${buf.toString("base64")}`, w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
};

// Writes one picture as the element screenshot of its sheet. A picture that cannot be drawn is reported and left out.
async function put(browser, run, name, head, rows, pics) {
  const page = await browser.newPage({ viewport: { width: PAGE_W, height: 900 }, deviceScaleFactor: 1 });
  try {
    await page.setContent(sheetHtml(head, rows, pics));
    await page.waitForTimeout(400);
    await page.locator("#p").screenshot({ path: join(run, name) });
    return true;
  } catch (e) {
    console.log(`No picture ${name}: ${e.message}`);
    return false;
  } finally {
    await page.close();
  }
}

// Draws one site's overview pages, repaired places and places that got worse into out.
async function drawSite(browser, run, site, src, f, o, out) {
  const old = o.recsOld.filter((r) => r.rev.site === site).map((r, j) => ({ ...r, img: 1 + j }));
  const neu = o.recsNew.filter((r) => r.rev.site === site).map((r, j) => ({ ...r, img: 1 + old.length + j }));
  const pics = [pngOf(join(old[0].dir, "source.png")), ...[...old, ...neu].map((r) => pngOf(join(r.dir, "build.png")))];
  const width = old[0].rev.meta.width ?? 1440;
  const ids = old[0].rev.meta.scope ?? (src.frames ?? []).filter((x) => x.type === "section").map((x) => x.id);
  const best = old[bestOf(old.map((r) => shareOf(r.data)))];
  const weak = neu[weakestOf(neu.map((r) => shareOf(r.data)))];
  const over = overviewRows(src, width, ids, best, weak).map((r) => {
    const tallest = Math.max(...r.cells.map((c) => c.rect[3]));
    return { ...r, k: Math.min(OVER_W / width, 1500 / tallest) };
  });
  const overHead = ["Website", `Before (best of ${old.length})`, `After (weakest of ${neu.length})`];
  const heightOf = (r) => Math.max(...r.cells.map((c) => c.rect[3])) * r.k + 26;
  for (const [i, rows] of paginate(over, heightOf).entries()) {
    const name = `present-${site}${i ? `-${i + 1}` : ""}.png`;
    if (await put(browser, run, name, overHead, rows, pics)) {
      out.overview.push(`![${site}, website, before and after](${name})`);
      out.drawn.push(name);
    }
  }
  const head = ["Website", ...old.map((_, j) => `Before ${j + 1}`), ...neu.map((_, j) => `After ${j + 1}`)];
  // One picture of places: a row per place, every cell at one scale. Null when no row can be drawn.
  const picture = async (kind, groups, minSize = null) => {
    const rows = groups.slice(0, MAX_ROWS).flatMap((g) => {
      const ref = old[0].rev.byId.get(g.e.id);
      const cells = ref ? placeCells(ref, src, [...old, ...neu], minSize) : null;
      return cells ? [{ label: whereText(site, g.e, o.sources), cells }] : [];
    });
    if (!rows.length) return null;
    const name = `present-${site}-${kind}.png`;
    return (await put(browser, run, name, head, rowsWithScale(rows, head.length), pics)) ? name : null;
  };
  const won = drawable(o.target) ? (f.won.get(site) ?? []).map((e) => ({ e })) : [];
  const better = won.length ? await picture("better", won) : null;
  if (better) {
    out.repaired.push(`![${site}, repaired](${better})`);
    out.drawn.push(better);
  }
  // Part 4: at most MAX_THINGS must-have things of the site, MAX_ROWS to a picture.
  const worse = f.things.filter((t) => t.site === site && t.must && drawable(t.m)).slice(0, MAX_THINGS);
  for (const [i, chunk] of chunksOf(worse, MAX_ROWS).entries()) {
    const bad = await picture(`worse${i ? `-${i + 1}` : ""}`, chunk.map((t) => ({ e: t.e })), WORSE_MIN);
    if (bad) {
      out.worse.push(`![${site}, worse](${bad})`);
      out.drawn.push(bad);
    }
  }
}

// The list cut into pieces of at most n, in order.
export function chunksOf(xs, n) {
  const out = [];
  for (let i = 0; i < xs.length; i += n) out.push(xs.slice(i, i + n));
  return out;
}

// ---- the page of a judged test: KEEP, or STOPPED (the newest pass that helped, or a full test that is not KEEP) ----

// The share of right checks per group, counted as summary() of lib/report.mjs counts them: every check of the group,
// and right when ok is true. percent is null when the group has no checks.
export function groupPercents(checks) {
  const out = Object.fromEntries(["missing", "look", "edit"].map((g) => [g, { right: 0, of: 0, percent: null }]));
  for (const c of checks) {
    const g = MEASURE.get(c.measure)?.group;
    if (!out[g]) continue;
    out[g].of++;
    if (c.ok === true) out[g].right++;
  }
  for (const g of Object.values(out)) g.percent = g.of ? Math.floor((g.right * 10000) / g.of) / 100 : null;
  return out;
}

// Part 1: one row per spot: website, section with its name, part, copies, before and now, as statesText writes them.
export function spotTableRows(report) {
  return report.spots.map(({ spot, before, now }) => [
    spot.site,
    `${spot.section} ${spot.sectionName}`,
    spot.what,
    String(spot.items.length),
    statesText(before),
    statesText(now),
  ]);
}

// The spots of a report, and how many of them are right in every new build.
export function spotCounts(report) {
  const right = report.spots.filter((s) => isFixed(s.now)).length;
  return { right, all: report.spots.length };
}

// The words for "the spots of the sites": "on both websites", or the one site's name.
export function siteWords(sites) {
  return sites.length === 2 ? "on both websites" : `on ${sites.join(", ")}`;
}

// The first line under the title. KEEP says what is right; STOPPED says how far the problem got and why it stopped.
export function leadOf({ verdict, report, tests, sites, allSites, shaky }) {
  const { right, all } = spotCounts(report);
  const passes = tests.filter((t) => t.kind === "pass").length;
  const fulls = tests.filter((t) => t.kind === "full").length;
  const noSpot = allSites.filter((s) => !sites.includes(s)).map((s) => ` The problem is not on ${s}.`).join("");
  if (verdict === "KEEP") {
    const tail = shaky
      ? ` Nothing that must be there is gone in every new build, but ${shaky} ${shaky === 1 ? "thing is" : "things are"} wrong in some of them. See part 4.`
      : " Nothing that must be there got worse.";
    const head = all === 1
      ? `The only spot with this problem is right in every new build, ${siteWords(sites)}.`
      : `All ${all} spots with this problem are right in every new build, ${siteWords(sites)}.`;
    return `**KEEP.** ${head}${noSpot}${tail}`;
  }
  const word = report.verdict.split(":")[0];
  const why = idsInWords(plainWords(reasonOf(report.verdict)));
  const said = { REVERT: "The last test made something worse", "NO PROOF": "The last test did not prove that the change helps" }[word];
  const reason = said ? ` ${said}${why ? `: ${why}` : "."}` : "";
  const spotsLine = all === 1
    ? `The only spot is ${right === 1 ? "" : "not "}right in every new build.`
    : `${right} of ${all} spots are right in every new build.`;
  return `**STOPPED.** ${spotsLine} Tests so far: ${passes} ${passes === 1 ? "pass" : "passes"}, ${fulls} ${fulls === 1 ? "full test" : "full tests"}.${reason}`;
}

// The result of a test in words for the person, from the verdict word of its result.
export const RESULT_WORDS = {
  HELPS: "helped",
  KEEP: "everything on the list is right",
  "NOT FIXED": "not everything is right yet",
  REVERT: "made something worse",
  "NO PROOF": "no proof that it helped",
};

// Part 2: one row per test: its suspected cause and evidence from the causes table, and its result in words.
export function testRows(problem) {
  return problem.tests.map((t) => {
    const row = t.kind === "pass" ? problem.causes.rows.find((r) => r.letter === t.cause) : null;
    const cause = t.kind === "pass" ? `${t.cause}: ${row?.cause ?? t.causeText ?? "-"}` : "full test";
    const word = t.result?.verdict ?? null;
    return [t.name, cause, row?.evidence ?? "-", word ? (RESULT_WORDS[word] ?? word.toLowerCase()) : "no result yet"];
  });
}

// The minutes of one build in the percent table: its number; "not compared, other sections" when the cut review left them out
// because the builds hold other sections; "not measured" when the build has no minutes.
export function minutesText(r) {
  if (r.minutes != null) return String(r.minutes);
  const own = r.meta?.minutes;
  return own != null && own !== "" && Number.isFinite(Number(own)) ? "not compared, other sections" : "not measured";
}

// The minutes cell of a row: the words once when every build gives the same words; numbers and mixed ones one per build.
export function minutesCell(revs) {
  const words = revs.map(minutesText);
  return words.every((w) => w === words[0]) && !/^\d/.test(words[0]) ? words[0] : words.join(" and ");
}

// Part 3's percent table: one row per site and build group (before and now), over the cut reviews, as groupPercents counts.
export function percentRows(groups) {
  const rows = [];
  for (const g of groups) {
    const perBuild = (revs) => revs.map((r) => groupPercents(checksOf(r)));
    for (const [when, revs] of [["before", g.before], ["now", g.now]]) {
      const per = perBuild(revs);
      const cell = (k) => per.map((p) => pct(p[k].percent)).join(" and ");
      rows.push([`${g.site}, ${when}`, cell("missing"), cell("look"), cell("edit"), minutesCell(revs)]);
    }
  }
  return rows;
}

// Part 4 of a test page: the section table of each site, from the cut reviews, and the things that broke (must-haves).
export function testPartFour(groups, ctx) {
  const rows = [];
  const problems = [];
  const things = [];
  for (const g of groups) {
    const counted = sectionCountsOf(g.site, g.before, g.now, ctx);
    problems.push(...counted.problems);
    for (const { section, counts } of counted.sections) rows.push(sectionRow(g.site, section, counts, ctx.sources));
    for (const section of g.firstBuilt) rows.push([sectionLabel(g.site, section, ctx.sources), "-", "-", "-", NEW_ONLY]);
    things.push(...thingsOfSite(g.site, g.before, g.now, ctx));
  }
  return { rows, problems, things };
}

// The question at the end of the page, and the answer line. KEEP asks for approval; STOPPED asks whether to go on.
export function questionLines(verdict) {
  if (verdict === "KEEP") {
    return ["**Do you approve this change?**",
      "- Yes: the change goes into `main` on GitHub, and these builds become the new benchmark.\n"
      + "- No: the change is undone, the reason goes into the register, and the benchmark stays as it is.",
      "## Answer", ANSWER];
  }
  return ["**Do you want to go on with this problem?**",
    "- Yes: up to three more passes per cause. The benchmark stays as it is.\n"
    + "- No: the changes are undone, the reason goes into the register, and the benchmark stays as it is.",
    "## Answer", ANSWER];
}

const checksOf = (rev) => [...rev.byId.values()];

// The part of the page that is in words: the facts of a judged test, with no pictures (the caller adds them).
// A spot id in a line of text, written as the person knows the part: the website, the section and the part.
export function spotWordsIn(line, spots) {
  return spots.reduce((text, spot) => text.replace(new RegExp(`(?<![\\w-])${spot.id}(?![\\w-])`, "g"), () => `${spot.site}, section ${spot.section}, ${spot.what}`), line);
}

// Spot ids in a sentence of the page, as the person knows them: "zeppelin-cat-02-1" is "zeppelin-cat section 02"; two spots of
// one section name the section once.
export function idsInWords(text) {
  const phrase = (id) => {
    const m = id.match(/^(.*)-(\d{2})-\d+$/);
    return m ? `${m[1]} section ${m[2]}` : id;
  };
  return text.replace(/\b[a-z0-9-]+-\d{2}-\d+\b(?:(?:, | and )[a-z0-9-]+-\d{2}-\d+\b)*/g, (run) => {
    const uniq = [...new Set(run.split(/, | and /).map(phrase))];
    if (uniq.length === 1) return uniq[0];
    return `${uniq.slice(0, -1).join(", ")} and ${uniq.at(-1)}`;
  });
}

// The word the person knows: the benchmark, not the record (PROBLEM.md keeps "the record").
export const toBenchmark = (line) => line.replace(/\bthe record\b/g, "the benchmark");

// The lines under the table of part 1: the list changes, the parts left out, and the other things still wrong at the spots.
export function extraLinesOf({ problem, record, judged, places }) {
  const lines = [...changedLines(problem.list), notOnListLine(problem, record, places), stillWrongLine(problem, judged)];
  return lines.filter(Boolean).map((line) => idsInWords(toBenchmark(spotWordsIn(line, problem.list.spots))));
}

export function testFactsOf({ verdictReport, recordReport, files, allSites, mustHave, places }) {
  const { problem, test } = recordReport;
  const verdict = verdictReport.exit === 0 && test.kind === "full" ? "KEEP" : "STOPPED";
  const catalogue = { ids: [...MEASURE.keys()], mustHave };
  const ctx = { sources: recordReport.sources, mustHave, inSet: null, inIds: null, catalogue };
  const part4 = testPartFour(recordReport.groups, ctx);
  const sites = [...new Set(problem.list.spots.map((s) => s.site))].sort(cmp);
  const shaky = part4.things.filter((t) => t.must && !t.lost).length;
  const builds = recordReport.groups.flatMap((g) => g.now.map((r) => shown(dirname(r.path)))).sort().join(", ");
  return {
    name: problem.name,
    verdict,
    builds,
    first: leadOf({ verdict, report: verdictReport, tests: problem.tests, sites, allSites, shaky }),
    intro: problem.intro.includes(WRITE) ? TODO.problem : problem.intro,
    find: problem.list.find.join("; "),
    spotCount: problem.list.spots.length,
    spotRows: spotTableRows(recordReport),
    extraLines: extraLinesOf({
      problem,
      record: reviewsOf(readRegister(places).old, places),
      judged: reviewsOf(recordReport.groups.flatMap((g) => g.now.map((r) => dirname(r.path))), places),
      places,
    }),
    testRows: testRows(problem),
    files: { none: files.length === 0, rows: fileRows(files) },
    percentRows: percentRows(recordReport.groups),
    part4Rows: part4.rows,
    part4Problems: part4.problems,
    mustBlocks: mustBlocks(part4.things, ctx),
    things: part4.things,
    ctx,
    left: recordReport.left,
    question: questionLines(verdict),
    imgs: { spots: [], overview: [], worse: [] },
  };
}

// The page of a judged test as text. Pictures are the lines in f.imgs (filled by the caller).
export function testPageText(f) {
  const head = `<!-- Made by scripts/review/present.mjs. Replace each [WRITE: ...] and leave the rest as it is. `
    + `verdict: ${f.verdict}. problem: ${f.name}. builds: ${f.builds} -->\n# ${f.name}: ${f.verdict}`;
  const blocks = [
    head,
    f.first,
    "## 1. The problem", f.intro,
    `A script searched both websites for: ${f.find}. It found ${f.spotCount} spots. A spot is one part in one section, with all its copies.`,
    table(["Website", "Section", "Part", "Copies", "Before", "Now"], [3], f.spotRows),
    ...f.extraLines,
    "## 2. The change", TODO.change,
    table(["Test", "Suspected cause", "Evidence", "Result"], [], f.testRows),
    f.files.none ? "No file of the tool is changed on this branch." : table(["File", "Lines added", "Lines removed"], [1, 2], f.files.rows),
    "## 3. Before and after",
    ...f.imgs.spots,
    table(PERCENT_HEAD, [], f.percentRows),
    "Two builds of the same tool also differ by some percent. So the verdict counts repaired and lost places, not these totals.",
    ...f.imgs.overview,
    "## 4. What got worse",
    sectionTable(f.part4Rows),
    ...(f.part4Problems.length ? [`Not counted, the judge gave these problems: ${f.part4Problems.join(" ")}`] : []),
    ...f.mustBlocks,
    ...f.imgs.worse,
    ...f.left.map((x) => `- \`${x}\` was not judged: only folders with a name like \`towmotive-1\` count.`),
    "## 5. Other websites", TODO.other,
    "## 6. Advice", TODO.advice,
    ...f.question,
  ];
  return blocks.join("\n\n") + "\n";
}

// The state of one spot in one build, found by the folder of the build (the states of spotStates name the folders).
const stateIn = (states, rev) => states.find((s) => s.dir === dirname(rev.path)) ?? { state: "not built", why: "" };

// The build of a spot that is best before (the highest share among the builds that hold its section), or null.
// The weakest now: a build in which the spot is not right, else the build with the lowest share.
export function pickBuilds(beforeStates, nowStates, beforeRevs, nowRevs) {
  const shareOfRev = (rev) => shareOf(recOf(dirname(rev.path)).data);
  const held = beforeRevs.filter((r) => stateIn(beforeStates, r).state !== "not built");
  const best = held.length ? held.reduce((b, r) => (shareOfRev(r) > shareOfRev(b) ? r : b)) : null;
  const wrong = nowRevs.filter((r) => stateIn(nowStates, r).state === "wrong");
  const pool = wrong.length ? wrong : nowRevs;
  const weak = pool.reduce((w, r) => (shareOfRev(r) < shareOfRev(w) ? r : w));
  return { best, weak };
}

// The check that the red frame lies on: a copy of the spot that is not right in the weak build, else its first copy.
export function frameCheckOf(spot, weak) {
  for (const item of spot.items) {
    const id = spot.checks.find((x) => x.startsWith(`${item}|`) && weak.byId.get(x)?.ok !== true);
    if (id && weak.byId.has(id)) return weak.byId.get(id);
  }
  const first = spot.checks.find((x) => weak.byId.has(x));
  return first ? weak.byId.get(first) : null;
}

// The rows of the spot picture of one site: label, best and weakest builds, and the frame check. At most MAX_SPOTS spots.
export function spotPictureRows(report, groups, site) {
  const g = groups.find((x) => x.site === site);
  const all = report.spots.filter((s) => s.spot.site === site);
  const rows = all.slice(0, MAX_SPOTS).map(({ spot, before, now }) => {
    const { best, weak } = pickBuilds(before, now, g.before, g.now);
    return { label: `${spot.section} ${spot.sectionName}: ${spot.what}`, best, weak, check: frameCheckOf(spot, weak) };
  });
  return { rows, more: all.length - rows.length };
}

// The pictures of one site's test page: the website picture first, then each build once, with its items.
function pictureSet(sourcePic) {
  const pics = [sourcePic];
  const seen = new Map();
  const entry = (rev) => {
    const dir = dirname(rev.path);
    if (!seen.has(dir)) {
      const data = recOf(dir);
      pics.push(pngOf(join(dir, "build.png")));
      seen.set(dir, { rev, items: data.items, data: data.data, img: pics.length - 1 });
    }
    return seen.get(dir);
  };
  return { pics, entry };
}

// The cells of one spot row: the website, the best build before (grey when none holds the section), the weakest now.
function spotCells(row, src, set) {
  const weak = set.entry(row.weak);
  const cells = placeCells(row.check, src, row.best ? [set.entry(row.best), weak] : [weak]);
  if (cells && !row.best) cells.splice(1, 0, { grey: true, rect: cells[0].rect });
  return cells;
}

// The label of one thing in a worse picture: its section with the name, its part, and the builds in which it is wrong.
export function worseLabel(t, sources) {
  const when = t.builds.length === t.newN
    ? "wrong in every new build"
    : t.builds.length === 1 ? `wrong in build ${t.builds[0] + 1}` : `wrong in builds ${t.builds.map((b) => b + 1).join(" and ")}`;
  return `${sectionNameText(sources.get(t.site), t.section)}: ${thingName(t, sources)} (${when})`;
}

// Draws the spot pictures, the overview and the worse pictures of one site of a test page into out. A missing picture is named and skipped.
// Worse: the must-have things of part 4, in page order, at most MAX_THINGS; the Before column is the first build before, the
// After column the first new build in which the thing is wrong (the frame lies on the broken copy).
async function drawTestSite(browser, run, site, report, groups, out, things) {
  const g = groups.find((x) => x.site === site);
  const src = report.sources.get(site);
  if (!g || !src) {
    console.log(`No pictures of ${site}: its frozen copy is missing or has another copy id.`);
    return;
  }
  const { rows, more } = spotPictureRows(report, groups, site);
  const set = pictureSet(pngOf(join(dirname(g.before[0].path), "source.png")));
  const body = rows.filter((r) => r.check).map((r) => ({ label: r.label, cells: spotCells(r, src, set) })).filter((r) => r.cells);
  for (const [i, chunk] of chunksOf(body, MAX_ROWS).entries()) {
    const name = `present-${site}-spots${i ? `-${i + 1}` : ""}.png`;
    if (await put(browser, run, name, ["Website", "Before, best build", "After, weakest build"], rowsWithScale(chunk, 3), set.pics)) {
      out.spots.push(`![${site}, spots, picture ${i + 1}](${name})`);
    }
  }
  if (more > 0) out.spots.push(`${more} more spots on ${site} are not drawn. They are in the table of part 1 and in part 4.`);
  const bestRev = g.before.reduce((b, r) => (shareOf(recOf(dirname(r.path)).data) > shareOf(recOf(dirname(b.path)).data) ? r : b));
  const weakRev = g.now.reduce((w, r) => (shareOf(recOf(dirname(r.path)).data) < shareOf(recOf(dirname(w.path)).data) ? r : w));
  const width = g.before[0].meta.width ?? 1440;
  const ids = g.common ?? sectionsOf(g.before);
  const over = overviewRows(src, width, ids, set.entry(bestRev), set.entry(weakRev));
  const overHead = ["Website", `Before (best of ${g.before.length})`, `After (weakest of ${g.now.length})`];
  const scaled = over.map((r) => ({ ...r, k: Math.min(OVER_W / width, 1500 / Math.max(...r.cells.map((c) => c.rect[3]))) }));
  const heightOf = (r) => Math.max(...r.cells.map((c) => c.rect[3])) * r.k + 26;
  for (const [i, chunk] of paginate(scaled, heightOf).entries()) {
    const part = `present-${site}-overview${i ? `-${i + 1}` : ""}.png`;
    if (await put(browser, run, part, overHead, chunk, set.pics)) out.overview.push(`![${site}, website, before and after](${part})`);
  }
  const worse = (things ?? []).filter((t) => t.site === site && t.must && drawable(t.m));
  for (const [i, chunk] of chunksOf(worse.slice(0, MAX_THINGS), MAX_ROWS).entries()) {
    const rows = chunk.flatMap((t) => {
      const cells = placeCells(t.check, src, [set.entry(t.beforeRev), set.entry(t.afterRev)], WORSE_MIN);
      return cells ? [{ label: worseLabel(t, report.sources), cells }] : [];
    });
    if (!rows.length) continue;
    const name = `present-${site}-worse${i ? `-${i + 1}` : ""}.png`;
    if (await put(browser, run, name, ["Website", "Before, first build", "After, first build where wrong"], rowsWithScale(rows, 3), set.pics)) {
      out.worse.push(`![${site}, worse, picture ${i + 1}](${name})`);
    }
  }
  if (worse.length > MAX_THINGS) out.worse.push(`${worse.length - MAX_THINGS} more things on ${site} are not drawn. They are in BROKEN.md.`);
}

// The saved result of a test (test.json) must name the builds judged now. Null when it does; else the words for the person.
export function savedResultProblem(report, places) {
  const again = `Run the comparison first: node scripts/review/compare.mjs --test ${report.problem.name}/${report.test.name}`;
  const saved = report.problem.tests.find((t) => t.name === report.test.name)?.result ?? null;
  if (!saved || !Array.isArray(saved.builds)) return again;
  const judged = report.groups.flatMap((g) => g.now.map((r) => shownIn(dirname(r.path), places)));
  return sameSet(saved.builds, judged) ? null : again;
}

// The command --test: judges a test twice (its verdict, and against the record for the page), then writes PRESENT.md and
// BROKEN.md in the test folder. NOT COMPARABLE writes nothing and returns 2. options: places, guard, pictures (false: no browser).
export async function testMain(folder, options = {}) {
  const places = options.places ?? PLACES;
  const catalogue = await loadCatalogue();
  const mustHave = catalogue.mustHave;
  const verdictReport = await judgeTest(folder, { places, guard: options.guard, catalogue });
  if (verdictReport.exit === 2) return fail([verdictReport.verdict, ...(verdictReport.blocks[0]?.items ?? []).map((x) => `- ${x}`)]);
  const recordReport = verdictReport.test.kind === "pass"
    ? await judgeTest(folder, { places, guard: options.guard, catalogue, against: "record" })
    : verdictReport;
  if (recordReport.exit === 2) return fail([recordReport.verdict, ...(recordReport.blocks[0]?.items ?? []).map((x) => `- ${x}`)]);
  const stale = savedResultProblem(verdictReport, places);
  if (stale) return fail([stale]);
  const run = verdictReport.test.dir;
  const page = join(run, "PRESENT.md");
  if (existsSync(page) && writesIn(readFileSync(page, "utf8")) === 0) {
    return fail([`${page} is already filled in. Rename it first, then run again.`]);
  }
  const allSites = [...new Set(reviewsOf(readRegister(places).old, places).map((r) => r.site).filter(Boolean))].sort(cmp);
  const f = testFactsOf({ verdictReport, recordReport, files: changedFiles(), allSites, mustHave, places });
  if (options.pictures !== false) await drawPages(run, recordReport, f);
  writeFileSync(page, testPageText(f));
  writeFileSync(join(run, "BROKEN.md"), brokenFileText(recordReport.groups, recordReport.sources, mustHave));
  if (!options.quiet) console.log(`Page: ${page}\nBroken places: ${join(run, "BROKEN.md")}`);
  return 0;
}

// Starts the browser and draws the pictures of every site; without a browser the page is written with no pictures.
async function drawPages(run, report, f) {
  let browser = null;
  try {
    const { launch } = await import("./lib/browser.mjs");
    browser = await launch();
  } catch (e) {
    console.log(`No pictures: the browser did not start (${e.message}).`);
    return;
  }
  try {
    for (const g of report.groups) {
      try {
        await drawTestSite(browser, run, g.site, report, report.groups, f.imgs, f.things);
      } catch (e) {
        console.log(`No pictures of ${g.site}: ${e.message}`);
      }
    }
  } finally {
    await browser.close();
  }
}

// The --test flag: the folder of one test, and no other flag.
async function testRun(argv, options) {
  const folder = argv[argv.indexOf("--test") + 1];
  const other = argv.some((a) => a.startsWith("--") && a !== "--test");
  if (!folder || folder.startsWith("--") || other) {
    return fail(["Usage: node scripts/review/present.mjs --test <problem>/<test>. --test takes no other flag."]);
  }
  return testMain(folder, { ...options, pictures: true });
}

// The run: check the input, judge, draw the pictures, write the page.
export async function main(argv, options = {}) {
  if (argv.includes("--self-test")) return selfTest();
  if (argv.includes("--test")) return testRun(argv, options);
  const o = parseArgs(argv);
  if (!o) {
    console.error(USAGE);
    return 2;
  }
  if (o.target !== "speed") return fail([TARGET_RULE]);
  const guard = speedGuard(o.old, o.start, { guard: options.guard, places: options.places });
  if (guard.status === "skipped") console.log(`${guard.note}\n`);
  if (guard.status === "refused") {
    const head = guard.verdict ?? "This branch changes the review files or the record, so no page is made:";
    return fail([head, ...guard.files.map((x) => `- ${x}`), ...(guard.next ? [guard.next] : [])]);
  }
  const inIds = o.inIds.length ? o.inIds : null;
  const report = judge({
    oldItems: o.old.map(loadItem),
    newItems: o.neu.map(loadItem),
    startItems: o.start.length ? o.start.map(loadItem) : null,
    target: o.target,
    inIds,
    catalogue: await loadCatalogue(),
  });
  if (report.exit === 2) return fail([report.verdict, ...(report.blocks[0]?.items ?? []).map((x) => `- ${x}`)]);
  const run = resolve(o.run), page = join(run, "PRESENT.md");
  if (existsSync(page) && writesIn(readFileSync(page, "utf8")) === 0) {
    return fail([`${page} is already filled in. Rename it first, then run again.`]);
  }
  mkdirSync(run, { recursive: true });
  const recsOld = o.old.map((d) => recOf(d));
  const recsNew = o.neu.map((d) => recOf(d));
  const f = factsOf({
    name: basename(run), report, target: o.target, inIds, recsOld, recsNew, files: changedFiles(), mustHave: mustOf(),
  });
  // One browser for all pictures. A site that cannot be drawn is named, and the page is written without its pictures.
  const out = { overview: [], repaired: [], worse: [], drawn: [] };
  if (f.repaired && !f.repaired.none && !drawable(o.target)) out.repaired.push(NOT_DRAWN);
  let browser = null;
  try {
    const { launch } = await import("./lib/browser.mjs");
    browser = await launch();
  } catch (e) {
    console.log(`No pictures: the browser did not start (${e.message}).`);
  }
  if (browser) {
    try {
      for (const site of f.sites) {
        const src = report.sources.get(site);
        if (!src) {
          console.log(`No pictures of ${site}: its frozen copy is missing or has another copy id.`);
          continue;
        }
        try {
          await drawSite(browser, run, site, src, f, { recsOld, recsNew, sources: report.sources, target: o.target }, out);
        } catch (e) {
          console.log(`No pictures of ${site}: ${e.message}`);
        }
      }
    } finally {
      await browser.close();
    }
  }
  f.imgs = out;
  const text = pageText(f);
  writeFileSync(page, text);
  writeFileSync(join(run, "BROKEN.md"), brokenText(brokenEntries(f.things, f.ctx)));
  console.log(`Page: ${page}`);
  console.log(`Broken places: ${join(run, "BROKEN.md")}`);
  for (const name of out.drawn) console.log(`Picture: ${join(run, name)}`);
  console.log(`Empty places to fill in ([WRITE): ${writesIn(text)}`);
  return 0;
}

// ---- self-test: made-up builds in a temp folder, judged by the real code. No browser. ----

// One made-up check: its measure, id and state. `follows` marks a check that fails only because another one failed.
const chk = (measure, id, ok, o = {}) => ({
  id, measure, part: "p", family: o.fam ?? null, slot: o.fam ? 0 : null, section: "01", component: null,
  s: null, b: null, expected: o.exp ?? `${measure} ${id}`, actual: ok ? `${measure} ${id}` : "missing",
  ok, follows: o.follows ?? null,
});

// One family of copies: one check per copy. "follow" marks a copy that only follows another check.
const fam = (measure, name, states) =>
  states.map((s, i) => chk(measure, `${name}-${i}`, s === true, { fam: name, follows: s === "follow" ? "x" : null }));

// The checks of one build: two copies of one box place, and two text places.
const build = (box, t) => [
  chk("box-there", "b1a", box, { fam: "f1", exp: "Kaart | prijs" }),
  chk("box-there", "b1b", box, { fam: "f1" }),
  chk("text-there", "t1", t[0]),
  chk("text-there", "t2", t[1]),
  chk("gap", "g1", true),
];

// A made-up review folder, with the meta that the judge checks.
function reviewDir(dir, name, checks, n) {
  const d = join(dir, name);
  const of = (g) => checks.filter((c) => MEASURE.get(c.measure)?.group === g);
  const right = (g) => of(g).filter((c) => c.ok).length;
  const pctOf = (g) => (of(g).length ? (100 * right(g)) / of(g).length : 0);
  const groups = Object.fromEntries(
    ["missing", "look", "edit"].map((g) => [g, { right: right(g), of: of(g).length, percent: pctOf(g) }]),
  );
  mkdirSync(d, { recursive: true });
  const meta = {
    site: "alpha", width: 1440, scope: null, copyId: "c1", ruler: "r1", url: `https://ex.test/${name}`,
    publishedAt: `2026-12-26T1${n}:00`, valid: true, reason: null, minutes: 12 + n,
  };
  writeFileSync(join(d, "review.json"), JSON.stringify({ meta, checks, summary: { groups }, extra: [] }));
  return d;
}

// Two old builds, all right except the box place, and two new builds with the given text results.
function scenario(dir, tag, newTexts) {
  const oldD = [1, 2].map((n) => reviewDir(dir, `${tag}-old-${n}`, build(false, [true, true]), n));
  const newD = [1, 2].map((n) => reviewDir(dir, `${tag}-new-${n}`, build(true, newTexts[n - 1]), n));
  const report = judge({ oldItems: oldD.map(loadItem), newItems: newD.map(loadItem), target: "box-there", catalogue: null });
  const text = (name, inIds = null) => pageText(factsOf({
    name, report, target: "box-there", inIds, recsOld: oldD.map((d) => recOf(d)), recsNew: newD.map((d) => recOf(d)),
    files: [], mustHave: mustOf(),
  }));
  return { oldD, newD, report, text };
}

// Two builds from before and two after, with families of each kind. Each family is a list of copy states.
function familyScenario(dir) {
  const make = (s) => [
    ...fam("text-there", "T1", s.T1),
    ...fam("text-there", "T2", s.T2),
    ...fam("font-size", "F1", s.F1),
    ...fam("font-weight", "F2", s.F2),
    ...fam("gap", "G1", s.G1),
    ...fam("line-height", "D1", s.D1),
    ...fam("box-there", "B1", s.B1),
  ];
  const states = [
    { T1: [true], T2: [true, true], F1: [true, true], F2: [false, false], G1: [true], D1: [true], B1: [false] },
    { T1: [true], T2: [true, true], F1: [true, true], F2: [false, false], G1: [true], D1: [false], B1: [false] },
    { T1: [false], T2: [true, false], F1: [true, false], F2: [true, true], G1: ["follow"], D1: [true], B1: [true] },
    { T1: [false], T2: [true, true], F1: [true, true], F2: [true, true], G1: ["follow"], D1: [true], B1: [true] },
  ];
  const folders = states.map((s, i) => reviewDir(dir, `fam-${i + 1}`, make(s), i + 1));
  const oldD = folders.slice(0, 2), newD = folders.slice(2);
  const report = judge({ oldItems: oldD.map(loadItem), newItems: newD.map(loadItem), target: "box-there", catalogue: null });
  return { report, oldD, newD };
}

// Words on the page: spot ids as sections, the split counts, the message that names the test, and the usage of the three commands.
function wordsCases(check) {
  // The first line of the page: the number of spots, in words when there is one spot.
  const fakeReport = (states) => ({ spots: states.map((st) => ({ now: [{ state: st }] })), verdict: "" });
  const lead = (verdict, states, sites = ["zeppelin-cat"], tests = []) => leadOf({
    verdict, report: { ...fakeReport(states), verdict: `${verdict}: x` }, tests, sites, allSites: sites, shaky: 0,
  });
  check("lead KEEP with 1 spot: the only spot with this problem is right in every new build, on zeppelin-cat",
    lead("KEEP", ["right"]).startsWith("**KEEP.** The only spot with this problem is right in every new build, on zeppelin-cat."));
  check("lead KEEP with 2 spots: all 2 spots, as before",
    lead("KEEP", ["right", "right"]).startsWith("**KEEP.** All 2 spots with this problem are right in every new build, on zeppelin-cat."));
  check("lead STOPPED with 1 spot right: the only spot is right in every new build",
    lead("STOPPED", ["right"]).startsWith("**STOPPED.** The only spot is right in every new build. Tests so far:"));
  check("lead STOPPED with 1 spot not right: the only spot is not right in every new build",
    lead("STOPPED", ["wrong"]).startsWith("**STOPPED.** The only spot is not right in every new build. Tests so far:"));
  check("lead STOPPED with 2 spots, one right: 1 of 2 spots, as before",
    lead("STOPPED", ["right", "wrong"]).startsWith("**STOPPED.** 1 of 2 spots are right in every new build. Tests so far:"));
  // The sentences of the reasons, in plain words.
  check("plain: 4 must-have places lost on all sites together: 4 things that must be there are lost, on all websites together",
    plainWords("4 must-have places lost on all sites together (box; luck explains about 1.0)")
      === "4 things that must be there are lost, on all websites together (box; luck explains about 1.0)");
  check("plain: 1 must-have place lost on all sites together: 1 thing that must be there is lost, on all websites together",
    plainWords("1 must-have place lost on all sites together (box)") === "1 thing that must be there is lost, on all websites together (box)");
  check("plain: 1 must-have place was lost: 1 thing that must be there was lost",
    plainWords("1 must-have place was lost: \"Box\"") === "1 thing that must be there was lost: \"Box\"");
  check("plain: 2 must-have places were lost: 2 things that must be there were lost",
    plainWords("2 must-have places were lost: a, b") === "2 things that must be there were lost: a, b");
  check("plain: 9 places lost on all sites together: 9 places are lost, on all websites together",
    plainWords("9 places lost on all sites together (x)") === "9 places are lost, on all websites together (x)");
  check("plain: 1 place lost on all sites together: 1 place is lost, on all websites together",
    plainWords("1 place lost on all sites together") === "1 place is lost, on all websites together");
  check("plain: a measure got worse on all sites together: on all websites together",
    plainWords("box got worse on all sites together (2 places lost, 1 won)") === "box got worse on all websites together (2 places lost, 1 won)");
  check("words: a spot id is its site and section; two spots of one section name it once",
    idsInWords("held its section: zeppelin-cat-02-1, zeppelin-cat-02-3.") === "held its section: zeppelin-cat section 02."
    && idsInWords("zeppelin-cat-02-1 and towmotive-04-2") === "zeppelin-cat section 02 and towmotive section 04"
    && idsInWords("no id here") === "no id here");
  const fake = { problem: { name: "dark-layers", tests: [{ name: "full-test-1" }] }, test: { name: "full-test-1" }, groups: [] };
  check("saved result: no saved result names the real test to run",
    savedResultProblem(fake, {}) === "Run the comparison first: node scripts/review/compare.mjs --test dark-layers/full-test-1");
  for (const [file, first] of [["compare.mjs", "--test <problem>/<test>"], ["record.mjs", "--test <problem>/<full-test>"], ["present.mjs", "--test <problem>/<test>"]]) {
    const r = spawnSync(process.execPath, [join(HERE, file)], { encoding: "utf8" });
    const lines = (r.stderr || r.stdout).split("\n");
    check(`usage: ${file} with no input names --test first, then the speed form, then --self-test`,
      lines[0] === "Usage:" && lines[1].includes(first) && lines.some((l) => l.includes("--target speed")) && lines.some((l) => l.includes("--self-test")));
  }
}

// The five fixed values of luckBounds (luck, builds before, builds now) and the lines of the suspected-cause cell.
function causeCases(check) {
  const bounds = (l, b, n) => luckBounds(l, b, n);
  check("luckBounds: (9, 2, 2) gives 1 and 9",
    JSON.stringify(bounds(9, 2, 2)) === JSON.stringify({ every: 1, some: 9 }));
  check("luckBounds: (2, 2, 2) gives 0 and 2", JSON.stringify(bounds(2, 2, 2)) === JSON.stringify({ every: 0, some: 2 }));
  check("luckBounds: (40, 2, 2) gives 5 and 40", JSON.stringify(bounds(40, 2, 2)) === JSON.stringify({ every: 5, some: 40 }));
  check("luckBounds: (9, 2, 4) gives 0 and 18", JSON.stringify(bounds(9, 2, 4)) === JSON.stringify({ every: 0, some: 18 }));
  check("luckBounds: (0, 2, 2) gives 0 and 0", JSON.stringify(bounds(0, 2, 2)) === JSON.stringify({ every: 0, some: 0 }));
  const row = (c) => ({ mustAll: 0, mustSome: 0, smallAll: 0, smallSome: 0, luck: 9, before: 2, now: 2, top: [], rest: 0, ...c });
  check("cause: nothing broke: a dash", causeCell(row({ luck: 0 })) === "-");
  check("cause: must-have things broke: only the lead to the list, and luck is never named",
    causeCell(row({ mustAll: 1 })) === "See the list below." && causeCell(row({ mustSome: 2, luck: 40 })) === "See the list below.");
  check("cause: smaller things that luck can explain: the luck sentence",
    causeCell(row({ smallSome: 9 })) === "Luck can explain it: 2 builds from before also differ in 9 places.");
  check("cause: smaller things more than luck can explain: the write-in",
    causeCell(row({ smallAll: 2, luck: 1 })) === SECTION_WRITE);
  check("cause: must-have and smaller explained: the lead, then the luck sentence in small letters",
    causeCell(row({ mustAll: 1, smallSome: 9 })) === "See the list below. The smaller things: luck can explain it: 2 builds from before also differ in 9 places.");
  check("cause: must-have and smaller too many: the lead, then the write-in",
    causeCell(row({ mustAll: 1, smallAll: 2, luck: 1 })) === `See the list below. The smaller things: ${SECTION_WRITE}`);
  // The cells of a section: each count with the luck alone behind it, or 0.
  const cells = sectionRow("alpha", "01", row({ brokenAll: 1, brokenSome: 1, mustAll: 1, mustSome: 1 }), new Map());
  check("cells: a count has its own luck number: 1 (luck alone: up to 1), 1 (luck alone: up to 9)",
    cells[1] === "1 (luck alone: up to 1)" && cells[2] === "1 (luck alone: up to 9)");
  check("cells: a count of 0 is 0; the sections columns are section, every, some, mostly, cause",
    sectionRow("alpha", "01", row({ brokenAll: 0, brokenSome: 0 }), new Map())[1] === "0"
      && sectionRow("alpha", "01", row({ brokenAll: 0, brokenSome: 0 }), new Map()).length === 5);
  check("cells: the luck alone of 4 places is up to 1 when luck is 1",
    sectionRow("alpha", "01", row({ brokenAll: 0, brokenSome: 4, luck: 1 }), new Map())[2] === "4 (luck alone: up to 1)");
}

// The page of a test, with a real judgeTest on an invented problem: a spot wrong in both builds before and right in the
// two new builds. A pass gives a STOPPED page (HELPS), and a full test gives a KEEP page. No browser: the pictures are left out.
// As compare.mjs --test does: judges the test and saves its result into test.json, so that the page can name it.
async function saveJudged(rel, places, guard) {
  const r = await judgeTest(rel, { places, guard });
  saveResult(r.test, { ...r.result, at: new Date().toISOString() }, places);
}

async function testPageCases(dir, check) {
  const places = inventedPlaces(join(dir, "places"));
  const inv = (pl, folder, change = () => null) => inventBuild(pl, { folder, site: "towmotive", change, minutes: 12 });
  const guard = () => ({ status: "ok" });
  const sec04 = allChecksOf(loadSource("towmotive", 1440, places)).filter((c) => c.section === "04");
  const spotChecks = sec04.filter((c) => c.measure === "text-there").slice(0, 1).map((c) => c.id);
  const broke = (c) => (spotChecks.includes(c.id) ? { ok: false, actual: "missing" } : null);
  inventRegister(places, { old: [inv(places, "rec-old-1", broke), inv(places, "rec-old-2", broke)] });
  const made = makeList({ name: "p4", find: ["text"], measures: ["text-there"], previous: null, places });
  if (made.problems) return check(`page: the list is made (${made.problems[0]})`, false);
  const problemDir = join(places.problems, "p4");
  mkdirSync(problemDir, { recursive: true });
  writeFileSync(join(problemDir, "spots.json"), JSON.stringify(made.list, null, 2));
  const spot = made.list.spots.find((x) => x.checks.some((id) => spotChecks.includes(id)));
  writeFileSync(join(problemDir, "PROBLEM.md"), [
    "# p4", "", "Text is missing in one place of section 04.", "", "<!-- list:start -->", "_Written by the review scripts._",
    "<!-- list:end -->", "", "## Causes", "", "| Cause | Spots | Suspected cause | Evidence |", "| --- | --- | --- | --- |",
    `| A | ${spot.id} | The layout plan drops the text. | the notes say "text is dropped"; the layout plan names it. |`, "",
  ].join("\n"));
  const passDir = join(problemDir, "pass-1");
  mkdirSync(passDir, { recursive: true });
  writeFileSync(join(passDir, "bet.md"), "# pass-1 of p4: cause A\n\n- Cause: the layout plan drops the text.\n");
  writeFileSync(join(passDir, "test.json"), JSON.stringify({ kind: "pass", n: 1, step: 1, cause: "A", causeText: "The layout plan drops the text.", repairs: [spot.id], sections: { towmotive: ["04"] }, startedAt: "2026-12-28T12:00:00.000Z", approved: null, result: null }));
  inv(places, "review-runs/problems/p4/pass-1/towmotive-1");
  inv(places, "review-runs/problems/p4/pass-1/towmotive-2");
  const noResult = await testMain("p4/pass-1", { places, guard, pictures: false, quiet: true });
  check("page: no saved result: the page is refused (2) and nothing is written",
    noResult === 2 && !existsSync(join(passDir, "PRESENT.md")));
  await saveJudged("p4/pass-1", places, guard);
  const passPage = await testMain("p4/pass-1", { places, guard, pictures: false, quiet: true });
  check("page: the pass gives 0 (it helps) and a page", passPage === 0 && existsSync(join(passDir, "PRESENT.md")));
  const text = readFileSync(join(passDir, "PRESENT.md"), "utf8");
  check("page: the first line names STOPPED, the problem and the builds", text.split("\n")[0].includes("verdict: STOPPED. problem: p4."));
  check("page: the bold line is STOPPED with the count of spots right in every new build", /\*\*STOPPED\.\*\* \d+ of \d+ spots are right in every new build\. Tests so far: 1 pass, 0 full tests\./.test(text));
  check("page: part 1 gives the record as before (both builds: missing) and the new state (both builds: right)",
    text.includes("both builds: ") && text.includes("missing") && text.includes("both builds: right"));
  check("page: the question of a STOPPED page", text.includes("**Do you want to go on with this problem?**") && text.includes("## Answer"));
  check("page: BROKEN.md is written next to the page", existsSync(join(passDir, "BROKEN.md")));
  const unanswered = readApproval(join(passDir, "PRESENT.md"), null, "STOPPED");
  check("page: readApproval refuses it before it is filled in", Boolean(unanswered.problem));
  const yes = readFileSync(join(passDir, "PRESENT.md"), "utf8").replace(/\[WRITE:[^\]]*\]/g, "Filled in.").replace(/\[ANSWER:[^\]]*\]/, 'Yes, 28 Dec 2026: "go on"');
  writeFileSync(join(passDir, "PRESENT.md"), yes);
  check("page: readApproval accepts the STOPPED page after a yes", readApproval(join(passDir, "PRESENT.md"), null, "STOPPED").problem === undefined);
  // A full test with the same change in every build: the page says KEEP and the approval is taken with a yes.
  const fullDir = join(problemDir, "full-test-1");
  mkdirSync(fullDir, { recursive: true });
  writeFileSync(join(fullDir, "bet.md"), "# full test of p4\n\n- Changes since pass-1: none\n");
  writeFileSync(join(fullDir, "test.json"), JSON.stringify({ kind: "full", n: 1, step: 2, cause: null, causeText: null, repairs: [], sections: { towmotive: null }, startedAt: "2026-12-28T13:00:00.000Z", approved: null, result: null }));
  inv(places, "review-runs/problems/p4/full-test-1/towmotive-1");
  inv(places, "review-runs/problems/p4/full-test-1/towmotive-2");
  // A saved result that names other builds: the page is refused until the comparison is run again.
  const fullJson = join(fullDir, "test.json");
  writeFileSync(fullJson, JSON.stringify({ ...JSON.parse(readFileSync(fullJson, "utf8")), result: { verdict: "KEEP", exit: 0, builds: ["review-runs/problems/p4/full-test-1/towmotive-9"], right: [], at: "2026-12-28T13:05:00.000Z" } }));
  const stale = await testMain("p4/full-test-1", { places, guard, pictures: false, quiet: true });
  check("page: a saved result about other builds is refused (2), nothing written", stale === 2 && !existsSync(join(fullDir, "PRESENT.md")));
  await saveJudged("p4/full-test-1", places, guard);
  const fullPage = await testMain("p4/full-test-1", { places, guard, pictures: false, quiet: true });
  check("page: the full test gives 0 (KEEP) and its page", fullPage === 0);
  const keep = readFileSync(join(fullDir, "PRESENT.md"), "utf8");
  check("page: the full test is KEEP: first line, bold line and the question", keep.split("\n")[0].includes("verdict: KEEP. problem: p4.")
    && keep.includes("**KEEP.** All ") && keep.includes("**Do you approve this change?**"));
  const keepYes = keep.replace(/\[WRITE:[^\]]*\]/g, "Filled in.").replace(/\[ANSWER:[^\]]*\]/, 'Yes, 28 Dec 2026: "keep"');
  writeFileSync(join(fullDir, "PRESENT.md"), keepYes);
  check("page: readApproval accepts the KEEP page after a yes, and refuses it before", readApproval(join(fullDir, "PRESENT.md"), null, "KEEP").problem === undefined && Boolean(readApproval(join(fullDir, "PRESENT.md"), null, "STOPPED").problem));
  // A page that is filled in is kept; a test that is not comparable writes nothing.
  writeFileSync(join(passDir, "PRESENT.md"), text.replace(/\[WRITE:[^\]]*\]/g, "Filled in."));
  const kept = await testMain("p4/pass-1", { places, guard, pictures: false, quiet: true });
  check("page: a page that is filled in is kept", kept === 2 && readFileSync(join(passDir, "PRESENT.md"), "utf8").includes("Filled in."));
  const bet = readFileSync(join(passDir, "bet.md"), "utf8");
  rmSync(join(passDir, "bet.md"));
  const refused = await testMain("p4/pass-1", { places, guard, pictures: false, quiet: true });
  writeFileSync(join(passDir, "bet.md"), bet);
  check("page: a test that is not comparable gives 2 and writes no page", refused === 2 && existsSync(join(passDir, "PRESENT.md")) && readFileSync(join(passDir, "PRESENT.md"), "utf8").includes("Filled in."));
}

// The shares per group are counted as summary() counts them, on a real record review (all of its sections).
function percentCases(check) {
  const rev = JSON.parse(readFileSync(join(REPO, "review-runs", "record-2026-12-27", "towmotive-1", "review", "review.json"), "utf8"));
  // The minutes cell: a number; "other sections, not compared" when a cut review left out minutes its build has; "not measured" else.
  check("percent: minutes cell is the number of the build", minutesText({ minutes: 14 }) === "14");
  check("page lines say the benchmark, not the record", toBenchmark("It stays in the record, the record moves.") === "It stays in the benchmark, the benchmark moves.");
  check("percent: a cut review (other sections) reads not compared, other sections",
    minutesText({ minutes: null, meta: { minutes: 12 } }) === "not compared, other sections");
  check("percent: the minutes cell says the words once when every build gives them",
    minutesCell([{ minutes: null, meta: { minutes: 12 } }, { minutes: null, meta: { minutes: 13 } }]) === "not compared, other sections"
    && minutesCell([{ minutes: null, meta: {} }, { minutes: null, meta: {} }]) === "not measured");
  check("percent: numbers stay one per build: 12 and 13; mixed: 12 and not measured",
    minutesCell([{ minutes: 12 }, { minutes: 13 }]) === "12 and 13"
    && minutesCell([{ minutes: 12 }, { minutes: null, meta: {} }]) === "12 and not measured");
  // The three percentages of one row, each from its own group: Complete, Looks the same, Easy to edit (the order of the table).
  const oneOf = (g) => [...MEASURE.entries()].find(([, d]) => d.group === g)[0];
  const fakeRev = (checks, minutes) => ({ byId: new Map(checks.map((c, i) => [`f${i}`, { id: `f${i}`, ...c }])), minutes, meta: {} });
  const rev3 = fakeRev([
    { measure: oneOf("missing"), ok: true }, { measure: oneOf("missing"), ok: true },
    { measure: oneOf("look"), ok: false },
    { measure: oneOf("edit"), ok: true }, { measure: oneOf("edit"), ok: false },
  ], 12);
  const row3 = percentRows([{ site: "alpha", before: [rev3], now: [rev3] }])[0];
  const per3 = groupPercents([...rev3.byId.values()]);
  check("percent: the three numbers sit under their columns: Complete 100, Looks the same 0, Easy to edit 50",
    row3[1] === pct(per3.missing.percent) && row3[2] === pct(per3.look.percent) && row3[3] === pct(per3.edit.percent)
    && row3[1] !== row3[2] && row3[2] !== row3[3] && row3[1] === pct(100) && row3[2] === pct(0) && row3[3] === pct(50));
  check("percent: the table header is Complete, Looks the same, Easy to edit, Minutes, as on the speed page",
    PERCENT_HEAD.join("|") === "Website|Complete|Looks the same|Easy to edit|Minutes");
  check("part 4 table: no column of repaired places; the broken columns follow the section",
    !sectionTable([]).includes("Repaired") && sectionTable([]).split("\n")[0].includes("| Section | Broken in every new build | Broken in some new builds |"));
  check("percent: a build without minutes reads not measured", minutesText({ minutes: null, meta: {} }) === "not measured");
  const lab = worseLabel({ site: "towmotive", section: "06", m: "box-there", must: true, builds: [1], newN: 2, check: null, e: { id: 1, s: 0, expected: "box", actual: "missing" } },
    new Map([["towmotive", { frames: [{ type: "section", id: "06", name: "Deze" }], items: [{ box: [0, 0, 10, 10], text: "Volkswagen ID.Buzz" }] }]]));
  check("worse label: section with name, part, and build 2 when only build 2 is wrong", lab.endsWith("(wrong in build 2)") && lab.startsWith("06 Deze"));
  check("worse label: every new build when all are wrong", worseLabel({ site: "towmotive", section: "06", m: "box-there", builds: [0, 1], newN: 2, e: { id: 1, s: null, expected: "box" } }, new Map()).endsWith("(wrong in every new build)"));
  const mine = groupPercents(rev.checks);
  const same = ["missing", "look", "edit"].every((g) => {
    const theirs = rev.summary.groups[g];
    return mine[g].right === theirs.right && mine[g].of === theirs.of && mine[g].percent === theirs.percent;
  });
  check("percent: the counts and the rounded percents equal summary.groups of a real record review", same);
}

// Part 4 with invented builds of the real frozen copy of towmotive: two builds before and two new ones, and the same
// measures as the page. Each case gives its own check results to the reporter through `check`.
// Copies of one place: the copy that broke is named, with the count of copies; a copy that was wrong before is not counted.
// The family is the first place of four or more copies among the checks (the frozen copy holds such families).
function copyCases(dir, check, { build, places, text04, mustHave, ctx, oldRevs, recOf }) {
  const byKey = new Map();
  for (const c of text04) byKey.set(placeKeyOf(c), [...(byKey.get(placeKeyOf(c)) ?? []), c.id]);
  const fam = [...byKey.values()].find((ids) => ids.length >= 4);
  if (!fam) return check("copies: the frozen copy holds a place of four copies", false);
  const at = (i) => (c) => (c.id === fam[i] ? { ok: false, actual: "missing" } : null);
  const revs = (dirs) => dirs.map((d) => recOf(d).rev);
  const withSection = (rs, sectionOf) => rs.map((r) => ({
    ...r,
    byId: new Map([...r.byId].map(([id, c]) => [id, sectionOf(id) ? { ...c, section: sectionOf(id) } : c])),
  }));
  const keyOf = placeKeyOf(oldRevs[0].byId.get(fam[0]));
  // (a) four copies, only the third breaks, in build 2 of two new builds.
  const a = { oldRevs, newRevs: revs([build("p4/copy-a-1"), build("p4/copy-a-2", at(2))]) };
  const pa = brokenPlaces(a.oldRevs, a.newRevs, mustHave).find((p) => p.key === keyOf);
  check(`copies: only the third of ${fam.length} copies breaks: the place names that copy, with 1 of ${fam.length} copies and build 2`,
    pa && pa.copies.length === 1 && pa.copies[0] === fam[2] && pa.copiesTotal === fam.length && pa.builds.join() === "1");
  const thingA = pa ? thingOf("towmotive", pa, a.oldRevs, a.newRevs) : null;
  check("copies: the example of the thing is the copy that broke, and its value now is missing",
    thingA && thingA.e.id === fam[2] && thingA.e.actual === "missing");
  check(`copies: the page line says 1 of 2 new builds and 1 of ${fam.length} copies`,
    thingA && thingLines(thingA, ctx).includes(`No, in 1 of 2 new builds, 1 of ${fam.length} copies.`));
  check(`copies: the BROKEN.md heading counts the copies: 1 of ${fam.length} copies`,
    thingA && brokenText(brokenEntries([thingA], ctx)).includes(`, broken in some new builds, 1 of ${fam.length} copies`));
  // (b) the first copy was wrong before, in both builds from before: it does not count as broken; the third breaks in build 2.
  const wrongBefore = at(0);
  const oldB = revs([build("p4/copy-b-old-1", wrongBefore), build("p4/copy-b-old-2", wrongBefore)]);
  const pairB = (c) => (c.id === fam[0] || c.id === fam[2] ? { ok: false, actual: "missing" } : null);
  const newB = revs([build("p4/copy-b-1", wrongBefore), build("p4/copy-b-2", pairB)]);
  const pb = brokenPlaces(oldB, newB, mustHave).find((p) => p.key === keyOf);
  check("copies: a copy wrong before does not count: only the third is named, and build 1 does not count",
    pb && pb.copies.join() === fam[2] && pb.builds.join() === "1");
  // (c) copies in two sections: the third and fourth are in section 05; only the fourth (the second section) breaks.
  const sectionOf = (id) => (id === fam[2] || id === fam[3] ? "05" : null);
  const oldC = withSection(oldRevs, sectionOf);
  const newC = withSection(revs([build("p4/copy-c-1"), build("p4/copy-c-2", at(3))]), sectionOf);
  const pc = brokenPlaces(oldC, newC, mustHave).find((p) => p.key === keyOf);
  check("copies: two sections, only the copy of the second section breaks: the place is in section 05",
    pc && pc.copies.join() === fam[3] && pc.section === "05" && pc.copiesTotal === fam.length);
}

function partFourCases(dir, check) {
  const places = inventedPlaces(join(dir, "places"));
  const mustHave = mustOf();
  const catalogue = { ids: [...MEASURE.keys()], mustHave };
  const ctx = { sources: new Map(), mustHave, inSet: null, inIds: null, catalogue };
  const src = loadSource("towmotive", 1440, places);
  const text04 = allChecksOf(src).filter((c) => c.section === "04" && c.measure === "text-there");
  const broke = (c) => (c.id === text04[0].id ? { ok: false, actual: "missing" } : null);
  const build = (folder, change = () => null, scope = null) => inventBuild(places, { folder, site: "towmotive", scope, change, minutes: 12 });
  const revsOf = (dirs) => dirs.map((d) => recOf(d).rev);
  const oldDirs = [build("p4/old-1"), build("p4/old-2")];
  const newDirs = [build("p4/new-1", broke), build("p4/new-2")];
  const oldRevs = revsOf(oldDirs);
  const newRevs = revsOf(newDirs);
  const report = judge({ oldItems: oldDirs.map(loadItem), newItems: newDirs.map(loadItem), target: "speed", catalogue });
  const siteRows = report.rows.filter((r) => r.label === "towmotive");
  const whole = changeCounts(siteRows, oldRevs, mustHave);
  const { sections, firstBuilt, problems } = sectionCountsOf("towmotive", oldRevs, newRevs, ctx);
  const sum = (k) => sections.reduce((n, s) => n + s.counts[k], 0);
  check("part 4: the counts of the sections add up to the counts of the site (broken in every, in some)",
    problems.length === 0 && sum("brokenAll") === whole.brokenAll && sum("brokenSome") === whole.brokenSome);
  const placesBroken = brokenPlaces(oldRevs, newRevs, mustHave);
  check("part 4: the broken places of the list are the lost and the broken places of the counts",
    placesBroken.filter((p) => p.lost).length === whole.brokenAll
      && placesBroken.filter((p) => !p.lost).length === whole.brokenSome);
  const things = thingsOfSite("towmotive", oldRevs, newRevs, ctx);
  check("part 4: the broken must-have place is named, as shaky, in one of two new builds",
    things.some((t) => t.must && !t.lost && t.builds.length === 1 && t.section === "04"));
  const mustText = mustBlocks(things, ctx).join("\n");
  check("part 4: the thing has its three lines: the cause, the builder's files and the question of the change",
    mustText.includes("No, in 1 of 2 new builds.") && mustText.includes("  - Suspected cause: ")
      && mustText.includes("  - What the builder's files say: build 1: ") && mustText.includes("  - Caused by this change: "));
  const book = brokenText(brokenEntries(things, ctx));
  check("BROKEN.md: every broken place is in it once", book.split("\n").filter((l) => l.startsWith("### ")).length === things.length);
  // Nothing broke: the changes are not there, so no cause, no thing, and the one sentence.
  const cleanNew = [build("p4/clean-1"), build("p4/clean-2")].map((d) => recOf(d).rev);
  const clean = sectionCountsOf("towmotive", oldRevs, cleanNew, ctx);
  check("part 4: nothing broke: a dash in every cause cell, and the sentence with no lead",
    clean.sections.every((s) => causeCell(s.counts, 2) === "-")
      && mustBlocks(thingsOfSite("towmotive", oldRevs, cleanNew, ctx), ctx).join("") === "Every place that must be there and was right before is still right.");
  // A section that only the new builds hold: the old builds are cut to section 06, the new ones hold the whole page.
  const narrowOld = [build("p4/narrow-1", () => null, ["06"]), build("p4/narrow-2", () => null, ["06"])].map((d) => recOf(d).rev);
  const first = sectionCountsOf("towmotive", narrowOld, newRevs, ctx);
  check("part 4: a section that only the new builds hold is named, and it is not counted",
    first.firstBuilt.includes("04") && first.sections.map((s) => s.section).join() === "06" && first.problems.length === 0);
  const rowsOfNew = partFourOf("towmotive", narrowOld, newRevs, ctx).rows;
  check("part 4: a section only the new builds hold has the sentence in the last column, and no repair sentence",
    rowsOfNew.some((r) => r[4] === NEW_ONLY) && !rowsOfNew.some((r) => JSON.stringify(r).includes("cannot count as repaired")));
  copyCases(dir, check, { build, places, text04, mustHave, ctx, oldRevs, recOf });
  // A section with more broken places than luck explains: the write-in; with fewer: the sentence.
  const cause = causeCell({ mustAll: 0, mustSome: 0, smallAll: 2, smallSome: 0, luck: 1, now: 2 }, 2);
  check("part 4: more smaller places than luck explains gives the write-in for the cause", cause === SECTION_WRITE);
  check("part 4: the sections and the things of one site are named by section number", sectionLabel("towmotive", "04", null) === "towmotive, 04");
}

async function selfTest() {
  const dir = mkdtempSync(join(tmpdir(), "present-test-"));
  const lines = [];
  const check = (name, cond) => lines.push(`${cond ? "ok  " : "FAIL"}  ${name}`);
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  try {
    const keep = scenario(dir, "keep", [[true, true], [true, false]]);
    const no = scenario(dir, "no", [[false, true], [false, true]]);
    const rev = scenario(dir, "rev", [[false, false], [false, false]]);
    const textK = keep.text("run-keep"), textN = no.text("run-no"), textR = rev.text("run-rev");
    const filled = (t) => t.replace(/\[WRITE:[^\]]*\]/g, "Filled in.");
    const file = (name, txt) => {
      const p = join(dir, name);
      writeFileSync(p, txt);
      return p;
    };
    const problem = (f, dirs) => readApproval(f, dirs).problem ?? "";
    const heads = [
      "## 1. The problem", "## 2. The change", "## 3. Before and after",
      "## 4. What got worse", "## 5. Other websites", "## 6. Advice",
    ];
    check(
      "judge: the KEEP scenario exits 0, the NO PROOF one 3, the REVERT one 1",
      keep.report.exit === 0
        && no.report.exit === 3
        && rev.report.exit === 1
    )
    check(
      "KEEP: the six headings, the question and the answer place",
      heads.every((h) => textK.includes(h))
        && textK.includes("**Do you approve this change?**")
        && textK.includes("## Answer")
    )
    check(
      "KEEP: the first line names the measure by its name, and the sites",
      textK.includes(`**KEEP.** "Box is there" got better on alpha.`)
    )
    check(
      "KEEP: one shaky place is counted in the first line and in part 4",
      textK.includes("but 1 thing is wrong in some of them. See part 4.")
    )
    check(
      "KEEP: the question names the repaired place and the copies, without the id",
      textK.includes("Is the visible box, line or background on the page? 1 place repaired on alpha (2 copies).")
    )
    check("a | in a place does not break the table", textK.includes("Kaart \\| prijs"));
    check(
      "KEEP: the shaky place is named under part 4, after the table",
      textK.indexOf("## 4.") < textK.indexOf("No, in 1 of 2 new builds.")
        && textK.indexOf("No, in 1 of 2 new builds.") < textK.indexOf("## 5.")
    )
    check(
      "KEEP: the lead for the shaky places is there",
      textK.includes("These were right before, and are wrong in some of the new builds:")
    )
    check("KEEP: 6 empty places: problem, change, the thing cause and its check, other and advice (the section cell says see the list)", writesIn(textK) === 6);
    check(
      "KEEP: the Yes line names GitHub",
      textK.includes("- Yes: the change goes into `main` on GitHub, and these builds become the new benchmark.")
    )
    check(
      "NO PROOF: the title and the first line, and neither the question nor the answer place",
      textN.includes("verdict: NO PROOF. builds:")
        && textN.includes("# run-no: NO PROOF")
        && !textN.includes("Do you approve this change?")
        && !textN.includes("## Answer")
        && textN.endsWith(`${NOTHING}\n`)
    )
    check(
      "NO PROOF: the first line names the measure in quotes, not its id",
      textN.includes(`**NO PROOF.** `)
        && textN.includes(`"Text is there" on alpha`)
    )
    check(
      "NO PROOF: the lost place is under part 4 with the lead for every new build",
      textN.includes("These were right before, and are wrong in every new build:")
        && textN.indexOf("## 4.") < textN.indexOf("These were right before")
    )
    check(
      "REVERT: the word in the title and the first line",
      textR.includes("verdict: REVERT. builds:")
        && textR.includes("# run-rev: REVERT")
        && !textR.includes("## Answer")
        && textR.endsWith(`${NOTHING}\n`)
    )
    check(
      "--in filters the repaired places: none outside the ids, the place in its family",
      keep.text("r", ["zzz"]).includes("No place was repaired in every new build.")
        && !keep.text("r", ["f1"]).includes("No place was repaired")
        && keep.text("r", ["f1"]).includes("| Kaart \\| prijs |")
    )
    check("readApproval: a file that cannot be read", problem(join(dir, "none.md"), keep.newD).startsWith("Cannot read "));
    check("readApproval: a page that is not KEEP", problem(file("no.md", textN), no.newD).includes("does not show a KEEP."));
    check(
      "readApproval: other builds",
      problem(file("other.md", textK), keep.oldD).includes("shows other builds. Present these builds first.")
    )
    check("readApproval: empty places left", problem(file("open.md", textK), keep.newD).includes("still has 6 empty places."));
    check(
      "readApproval: no answer under ## Answer",
      problem(file("blank.md", filled(textK)), keep.newD).includes("has no answer from the person.")
    )
    check(
      "readApproval: an answer that is not yes",
      problem(file("nope.md", filled(textK).replace(ANSWER, "No, not yet.")), keep.newD)
        .startsWith("The person did not say yes, so the record stays. Their answer: No")
    )
    check(
      "readApproval: a filled KEEP page with a yes gives the answer",
      same(readApproval(file("yes.md", filled(textK).replace(ANSWER, 'Yes, 28 Dec 2026: "it looks right"')), keep.newD),
        { answer: 'Yes, 28 Dec 2026: "it looks right"', name: null })
    )
    check("bestOf and weakestOf: the first build on a tie", bestOf([0.5, 0.9, 0.9, 0.2]) === 1 && weakestOf([0.5, 0.2, 0.2]) === 1);

    const src = { items: [{ box: [0, 0, 10, 10] }, { box: [100, 0, 10, 10] }, { box: [0, 12, 10, 10] }], frames: [] };
    const ck = (id, s, b, comp, section = "01") => ({ id, s, b, component: comp, section });
    const items = [{ box: [130, 0, 10, 10] }, { box: [0, 30, 10, 10] }];
    const near = [ck("a", 1, 0, "c1"), ck("b", 2, 1, "c2")];
    check(
      "missing item: the shift of the nearest check in the same component, not a nearer one elsewhere",
      same(missingShift(ck("x", 0, null, "c1"), near, src, items), { dx: 30, dy: 0 })
    )
    check(
      "missing item: no check in the component, so the nearest in the section",
      same(missingShift(ck("x", 0, null, "c9"), near, src, items), { dx: 0, dy: 18 })
    )
    check("missing item: nothing to take a shift from gives none", missingShift(ck("x", 0, null, null, "09"), near, src, items) === null);
    const srcP = {
      items: [{ box: [50, 50, 100, 40] }],
      frames: [{ id: "cmp-1", type: "component", box: [0, 0, 300, 200] }, { id: "cmp-2", type: "component", box: [0, 0, 900, 900] }],
    };
    check(
      "part: the component when at most 800 x 800, else the item with 24 px around, at least 320 x 200",
      same(partRect(ck("x", 0, null, "cmp-1"), srcP), [0, 0, 300, 200])
        && same(partRect(ck("x", 0, null, "cmp-2"), srcP), [-60, -30, 320, 200])
    )

    const srcF = { items: [{ box: [0, 0, 100, 50] }], frames: [] };
    const own = ck("x", 0, 0, null);
    const built = { rev: { byId: new Map([["x", own]]) }, items: [{ box: [10, 5, 200, 80] }], img: 1 };
    const cells = placeCells(own, srcF, [built]);
    check(
      "a build's own item gets a solid frame of its own size",
      cells[1].mark.box[2] === 200
        && cells[1].mark.box[3] === 80
        && cells[1].mark.dashed === false
    )
    const none = { rev: { byId: new Map() }, items: [], img: 1 };
    check("a build with no item for the place and no nearby check is grey", placeCells(own, srcF, [none])[1].grey === true);

    const many = fileRows(Array.from({ length: 13 }, (_, i) => ({ path: `f${i}`, add: i, del: 0 })));
    check(
      "changed files: 12 rows, then one row for the rest",
      many.length === 13
        && many[12][0] === "and 1 more files"
        && many[0][0] === "`f12`"
    )

    // A build with no item for the place gets a dashed frame of the website size, at the nearest shift (the partner y).
    const pairX = ck("x", 0, null, "c1");
    const pairY = { id: "y", s: 1, b: 1, component: "c1", section: "01" };
    const srcD = { items: [{ box: [0, 0, 100, 50] }, { box: [200, 0, 10, 10] }], frames: [] };
    const pairBuild = {
      rev: { byId: new Map([["x", pairX], ["y", pairY]]) },
      items: [{ box: [0, 0, 100, 50] }, { box: [210, 0, 10, 10] }],
      img: 1,
    };
    const dashed = placeCells(pairX, srcD, [pairBuild]);
    check(
      "a build with no item for the place gets a dashed frame of the website size, moved by the nearest shift",
      dashed[1].mark.dashed === true && dashed[1].mark.box[2] === 100 && dashed[1].rect[0] === dashed[0].rect[0] + 10,
    );
    // Shift in x and y: the dashed frame has the same complete box in its cell as the website frame in its cell.
    const diagBuild = {
      rev: { byId: new Map([["x", pairX], ["y", pairY]]) },
      items: [{ box: [0, 0, 100, 50] }, { box: [210, 30, 10, 10] }],
      img: 1,
    };
    const diag = placeCells(pairX, srcD, [diagBuild]);
    check(
      "a dashed frame has the complete box of the website frame in its cell, with a shift in x and y",
      diag[1].mark.dashed === true
        && same(diag[1].mark.box, diag[0].mark.box)
        && diag[1].rect[0] - diag[0].rect[0] === 10
        && diag[1].rect[1] - diag[0].rect[1] === 30,
    );
    const orderLine = verdictLine("NO PROOF: 1 must-have place was lost: \"x\" on a, section 01: y. " +
      "Look at them first. If your change caused them, undo the change.");
    check(
      "NO PROOF first line leaves out the orders to the agent, for one place and for more",
      !orderLine.includes("Look at") && !orderLine.includes("undo") && orderLine.endsWith("section 01: y."),
    );
    check(
      "the Mostly cell: the three biggest, then the rest in one number",
      mostlyCell({ top: [["Font size", 4], ["Gap", 3], ["Padding", 2]], rest: 5 }) === "Font size 4, Gap 3, Padding 2, and 5 more",
    );
    check("the Mostly cell is a dash when nothing else broke", mostlyCell({ top: [], rest: 0 }) === "-");
    check(
      "the questions say the website, not the source",
      pageQuestion("Is it the same picture as on the source?") === "Is it the same picture as on the website?",
    );
    // Each row has its own scale: a small part is drawn at 1:1 even when a very large part is in the same picture.
    const scaled = rowsWithScale([{ cells: [{ rect: [0, 0, 60, 30] }] }, { cells: [{ rect: [0, 0, 1400, 900] }] }], 3);
    check(
      "a small part gets scale 1 and a very large part its own smaller scale, which still fits the row",
      scaled[0].k === 1 && scaled[1].k < 1 && scaled[1].k * 900 <= ROW_H && scaled[1].k * 1400 * 3 + 2 * 8 + 16 <= PAGE_W,
    );
    check(
      "the highest possible picture (4 rows of 340 px) stays at or under 1600 px",
      sheetHeight(Array(MAX_ROWS).fill(ROW_H)) <= 1600,
    );
    // A place that ends in ? or ... gets no extra full stop; a normal place still gets one.
    const stopT = (expected) => ({
      site: "alpha", m: "text-there", must: true, lost: true, section: "01", builds: [0], newN: 1, newPaths: [],
      sourceItems: [], e: { s: null, section: "01", where: "section 01", expected, actual: "missing" },
    });
    const questionEnd = thingLines(stopT("Kaart?"), { sources: null });
    const dotsEnd = thingLines(stopT("Kaart..."), { sources: null });
    const plainEnd = thingLines(stopT("Kaart"), { sources: null });
    check(
      "a place that ends in ? or ... gets no extra full stop, and a normal place gets one",
      questionEnd.includes("Kaart?**") && !questionEnd.includes("?.")
        && dotsEnd.includes("Kaart...**") && !dotsEnd.includes("....")
        && plainEnd.includes("Kaart.**"),
    );
    const okArgs = parseArgs(["--old", "a,b", "--new", "c", "--target", "box-there", "--run", "r"]);
    check("parseArgs: a valid set gives its lists", okArgs !== null && okArgs.old.length === 2 && okArgs.neu[0] === "c");
    check(
      "parseArgs: an unknown flag is refused",
      parseArgs(["--old", "a", "--new", "b", "--bogus", "x", "--target", "t", "--run", "r"]) === null,
    );
    check("parseArgs: a flag with no value is refused", parseArgs(["--old", "a", "--new", "b", "--target", "--run", "r"]) === null);

    // Four smaller measures that broke: the three biggest are named, the fourth goes into the rest count.
    const smallRow = (m, L, S) => ({ label: "alpha", m, must: false, kind: "place", W: 0, L, S });
    const fourSmall = [smallRow("font-size", 2, 0), smallRow("gap", 1, 1), smallRow("padding", 1, 0), smallRow("size", 0, 1)];
    const cutCounts = changeCounts(fourSmall, [{ ids: [], byId: new Map() }], mustOf());
    check(
      "changeCounts: four smaller measures: the top three are named, the fourth is in the rest count",
      same(cutCounts.top, [["Font size", 2], ["Gap", 2], ["Size", 1]]) && cutCounts.rest === 1,
    );

    // Part 4 counts, from the rows of compare.mjs (kind "place"), over a family scenario.
    const fs = familyScenario(dir);
    const siteRows = fs.report.rows.filter((r) => r.label === "alpha");
    const rowOf = (m) => siteRows.find((r) => r.m === m) ?? {};
    const counts = changeCounts(siteRows, fs.oldD.map((d) => recOf(d).rev), mustOf());
    check(
      "changeCounts: F2 and the box are repaired, T1 broken in every new build, T2 and F1 broken in some",
      counts.repaired === 2
        && counts.brokenAll === 1
        && counts.brokenSome === 2
    )
    check("changeCounts: luck is the one place that the builds from before disagree on (D1)", counts.luck === 1);
    check("changeCounts: the must-have and smaller parts add up to each count",
      counts.mustAll + counts.smallAll === counts.brokenAll && counts.mustSome + counts.smallSome === counts.brokenSome);
    check(
      "changeCounts: the smaller things are the normal measures that broke, with the places counted",
      same(counts.top, [["Font size", 1]])
        && counts.rest === 0
    )
    check(
      "a must-have family with one wrong copy is broken in some (T2), and T1 is lost",
      rowOf("text-there").S === 1
        && rowOf("text-there").L === 1
    )
    check(
      "a normal family with exactly half of its copies wrong is broken in some (F1)",
      rowOf("font-size").S === 1
        && rowOf("font-size").L === 0
    )
    check("a check that only follows another counts nowhere (G1)", rowOf("gap").L === 0 && rowOf("gap").W === 0 && rowOf("gap").S === 0);
    check("repaired: F2 was wrong in both builds from before and is right in both after", rowOf("font-weight").W === 1);

    // The suspected-cause cell of a section: the write-in, the luck sentence, or a dash.
    causeCases(check);

    // The first lines and the leads of part 4.
    check(
      "KEEP first line with nothing that must be there got worse",
      keepLine("Box is there", ["towmotive"], 0)
        === '**KEEP.** "Box is there" got better on towmotive. Nothing that must be there got worse.'
    )
    check(
      "KEEP first line with one shaky place",
      keepLine("Box is there", ["towmotive"], 1)
        === '**KEEP.** "Box is there" got better on towmotive. '
        + "Nothing that must be there is gone in every new build, but 1 thing is wrong in some of them. See part 4."
    )
    check(
      "NO PROOF first line names the measure in quotes",
      verdictLine("NO PROOF: box-there did not get clearly better on any site.")
        === '**NO PROOF.** "Box is there" did not get clearly better on any site.'
    )
    check(
      "no must-have place: the one sentence and no lead",
      same(mustBlocks([], { sources: null }), ["Every place that must be there and was right before is still right."])
    )
    const thingOfKind = (lost, builds) => ({
      site: "alpha", m: "text-there", must: true, lost, section: "01", builds, newN: 2,
      newPaths: ["x/review.json", "y/review.json"], sourceItems: [],
      e: { s: null, section: "01", where: "section 01", expected: "Kaart", actual: "missing" },
    });
    const both = mustBlocks([thingOfKind(true, [0, 1]), thingOfKind(false, [0])], { sources: null });
    check(
      "two leads: lost and shaky",
      both.length === 2
        && both[0].startsWith("These were right before, and are wrong in every new build:")
        && both[1].startsWith("These were right before, and are wrong in some of the new builds:")
    )
    check(
      "the lost line names the question, the website and what is there now",
      both[0].includes("Is the text on the page? No. Website: Kaart. Now: missing.")
    )
    check("the shaky line names how many new builds", both[1].includes("No, in 1 of 2 new builds."));
    partFourCases(dir, check);
    await testPageCases(dir, check);
    check("--target gap is refused by the page", (await main(["--old", "a", "--new", "b", "--target", "gap", "--run", "r"])) === 2);
    // The speed page: builds other than the record are refused before any page is made (no browser needed for that).
    const speedPlaces = inventedPlaces(join(dir, "speed-repo"));
    inventRegister(speedPlaces, { old: [join(dir, "record-1"), join(dir, "record-2")] });
    const speedRun = join(dir, "speed-run");
    const speed = await caught(() => main([
      "--target", "speed", "--old", [join(dir, "other-1"), join(dir, "other-2")].join(","),
      "--new", join(dir, "record-1"), "--run", speedRun,
    ], { guard: () => ({ status: "ok" }), places: speedPlaces }));
    check(
      "speed page: other builds than the record are refused, with the --old line, and no page is made",
      speed.code === 2 && speed.err.includes("do not name the builds of the record") && !existsSync(join(speedRun, "PRESENT.md")),
    );
    percentCases(check);
    wordsCases(check);
    const spotA = { id: "towmotive-04-1", site: "towmotive", section: "04", what: 'background behind "Trekhaken"' };
    check("page: a spot id in a line is written as the website, the section and the part",
      spotWordsIn("Also still wrong at these spots, in other measures: towmotive-04-1: Size.", [spotA])
        === 'Also still wrong at these spots, in other measures: towmotive, section 04, background behind "Trekhaken": Size.');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
  const failed = lines.filter((l) => l.startsWith("FAIL")).length;
  console.log(lines.join("\n"));
  if (failed) console.error(`${failed} self-test case(s) failed`);
  else console.log("self-test passed");
  return failed ? 1 : 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).then((code) => {
    process.exitCode = code;
  }, (e) => {
    console.error(`CRASH: ${e.stack ?? e.message}`);
    process.exitCode = 4;
  });
}
