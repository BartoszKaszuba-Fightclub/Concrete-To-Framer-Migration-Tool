#!/usr/bin/env node
// Reviews one published build against the frozen copy of the source, and writes the result as
// review.json, REVIEW.md (for the agent who fixes the build), DETAILS.md (everything), build.json,
// build.png and pictures/.
//
//   node scripts/review/review.mjs --site <slug> --url <address of the published branch preview>
//        [--only 04,cmp-043,sig-012] [--width 1440] [--run <run.md>] [--out <folder>] [--allow-older-build]
//
// Default out folder: review-runs/<site>-<date>-<time>.
// Exit codes: 0 = a valid review (whatever the score), 2 = not a valid review or bad input, 1 = crash.
//
// Importing this file starts nothing. whyNotValid() and reviewPage() can be called from a self-test.

import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { launch, openLive } from "./lib/browser.mjs";
import { openFrozen, readNodes } from "./lib/frozen.mjs";
import { collect } from "./lib/collect.mjs";
import { match } from "./lib/match.mjs";
import { check } from "./lib/checks.mjs";
import { closeUps, pictureSheets, closeUpPairs, SAME_PICTURE } from "./lib/pixels.mjs";
import { alonePictures, aloneSamePictures } from "./lib/graphics.mjs";
import { tmpdir } from "node:os";
import { mkdtempSync, rmSync, copyFileSync } from "node:fs";
import { findings, summary, toMarkdown, extraThings, short } from "./lib/report.mjs";
import { LABEL, GROUP_ORDER } from "./lib/report.mjs";
import { measureOf } from "./lib/measures.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(HERE, "../..");
const LIB = join(HERE, "lib");

const MIN_TEXT_SHARE = 0.1;
const MAX_LOAD_DRIFT_PX = 0.5;
const LATE_MINUTES = 60;
const PICTURE_PROBLEMS = 12;

// ---------- times ----------

// Reads "2026-12-22 15:08 CET", "2026-12-22 15:21:59 CEST", "2026-12-23T13:40:00+01:00" and similar.
// Returns a Date, or null for "missing", an empty value or anything else.
export function parseTime(text) {
  if (!text) return null;
  const t = String(text).trim();
  if (!t || /^missing$/i.test(t)) return null;
  const local = t.match(/^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2}(?::\d{2})?)\s*(CET|CEST)$/i);
  if (local) {
    const offset = local[3].toUpperCase() === "CEST" ? "+02:00" : "+01:00";
    const secs = local[2].length === 5 ? `${local[2]}:00` : local[2];
    const d = new Date(`${local[1]}T${secs}${offset}`);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  const d = new Date(t);
  return Number.isNaN(d.getTime()) ? null : d;
}

// The prompt (or start) and the finish of a run, from its run.md. Lines look like "Prompt: 2026-12-22 15:08 CET".
export function readRunTimes(file) {
  const text = readFileSync(file, "utf8");
  const field = (name) => {
    const m = text.match(new RegExp(`^\\s*[-*]?\\s*${name}\\s*:\\s*(.*)$`, "im"));
    return m ? m[1].trim() : null;
  };
  return { start: parseTime(field("Prompt") || field("Started")), finish: parseTime(field("Finished")) };
}

// Minutes between start and finish, and a note when the build's publish time does not fit that run.
export function runMinutes(run, publishedAt) {
  if (!run || !run.start || !run.finish) return { minutes: null, note: "the run file has no start or finish time" };
  const minutes = Math.round(((run.finish - run.start) / 60000) * 10) / 10;
  const published = parseTime(publishedAt);
  if (!published) return { minutes: null, note: "the publish time of the page is not known" };
  const latest = new Date(run.finish.getTime() + LATE_MINUTES * 60000);
  if (published < run.start || published > latest) {
    return { minutes: null, note: "the times do not fit the page: it was published outside the run" };
  }
  return { minutes, note: null };
}

// ---------- scope and pairs ----------

// Resolves --only: section ids, component ids and family ids. An unknown id is an error that lists what exists.
export function resolveScope(only, source) {
  if (!only) return null;
  const ids = new Set();
  for (const f of source.frames) {
    ids.add(f.id);
    if (f.family) ids.add(f.family);
  }
  const wanted = only.split(",").map((x) => x.trim()).filter(Boolean);
  const unknown = wanted.filter((id) => !ids.has(id));
  if (unknown.length) {
    const sections = source.frames.filter((f) => f.type === "section").map((f) => `${f.id} (${f.name})`);
    const families = [...new Set(source.frames.filter((f) => f.family).map((f) => f.family))];
    throw new UsageError(`Unknown id in --only: ${unknown.join(", ")}.\nSections: ${sections.join(", ")}.\nFamilies: ${families.join(", ") || "none"}.`);
  }
  return wanted;
}

class UsageError extends Error {}

// The node ids and selectors that collect needs to list the frozen copy the same way as the source.
// freeze.mjs takes them from the capture's structure.json, so this reads the same file (frozen.json names it).
// The list is kept in the frozen copy itself (nodes.json), so the review never reads a capture, which can be deleted.
export function sourceIds(frozenDir) {
  if (!existsSync(join(frozenDir, "nodes.json"))) {
    throw new UsageError(`The frozen copy has no nodes.json: ${frozenDir}. Make it again with: node scripts/review/freeze.mjs --site <slug> --width <px> --again`);
  }
  return readNodes(frozenDir);
}

// Source items the capture has in no section (the cookie tool's button, for example). match and checks skip them;
// the review only names them in a notice. Their indexes stay as they are in source.json.
export function outsideItems(source) {
  return source.items.filter((item) => item.outside);
}

// Things the reader must know before the scores: outside items left out, and pictures that did not load.
export function notices({ loaded, left, buildPage }) {
  const out = [];
  if (left.length) {
    const label = (item) => (item.text && item.text.trim()
      ? `"${short(item.text)}"`
      : `${item.kind} ${Math.round(item.box[2])} x ${Math.round(item.box[3])} px`);
    const names = left.slice(0, 3).map(label).join(", ");
    out.push(`${left.length} ${left.length === 1 ? "item" : "items"} of the source outside the sections ${left.length === 1 ? "is" : "are"} left out: not reviewed and not counted (${names}).`);
  }
  const broken = loaded.items.filter((item) => !item.outside && item.kind === "graphic" && item.broken);
  if (broken.length) {
    out.push(`The frozen copy has ${broken.length} ${broken.length === 1 ? "picture" : "pictures"} that could not be drawn. Their picture checks may be wrong until the frozen copy is made again.`);
  }
  const buildBroken = buildPage?.brokenPictures ?? [];
  if (buildBroken.length) {
    const files = buildBroken.slice(0, 3).map((url) => url.split("/").pop().split("?")[0]).join(", ");
    out.push(`The build has ${buildBroken.length} ${buildBroken.length === 1 ? "picture" : "pictures"} that did not load (${files}). Fix ${buildBroken.length === 1 ? "it" : "them"} first: the picture checks for ${buildBroken.length === 1 ? "it" : "them"} are not reliable.`);
  }
  return out;
}

const overlaps = (a, b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];
const holds = (outer, inner) => outer[0] <= inner[0] && outer[1] <= inner[1] && outer[0] + outer[2] >= inner[0] + inner[2] && outer[1] + outer[3] >= inner[1] + inner[3];

// ---------- validity ----------

// "2026-12-23 14:09" in Amsterdam time, the way the run files write it.
const localTime = (date) => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Amsterdam", dateStyle: "short", timeStyle: "short" }).format(date);

const inScopeItem = (item, scope, familyOf) =>
  scope == null || scope.includes(item.section) || (item.components ?? []).some((c) => scope.includes(c) || scope.includes(familyOf.get(c)));

// The reasons a review cannot be trusted, as plain sentences. Empty when the review is valid.
export function whyNotValid({ source, scope = null, calibration = [], loads = [], matched = null, allowOlderBuild = false, pictureCalibration = [] }) {
  const reasons = [];
  // The graphics alone of the frozen copy against a second copy of it: a score under the limit means the pictures
  // of this computer are not the same from one copy to the next, so the graphic-right checks cannot be trusted.
  const badPictures = pictureCalibration.filter((c) => c.value !== null && c.value < SAME_PICTURE);
  if (badPictures.length) {
    reasons.push(
      `The pictures are not right on this computer: the frozen copy does not draw ${badPictures.length} ${badPictures.length === 1 ? "graphic" : "graphics"} the same as a second copy of itself (lowest ${Math.min(...badPictures.map((c) => c.value)).toFixed(2)}). ` +
      "Run the review on another computer, or fix the browser setup, then run it again. Nothing was scored.",
    );
  }
  const badCalibration = calibration.filter((c) => c.ok === false);
  if (badCalibration.length) {
    const example = measureOf(badCalibration[0].measure).name ?? badCalibration[0].measure;
    reasons.push(
      `The measuring is not right on this computer: the frozen copy does not measure the same as itself in ${badCalibration.length} ${badCalibration.length === 1 ? "check" : "checks"} (for example ${example.toLowerCase()}). ` +
      "Run the review on another computer, or fix the browser setup, then run it again. Nothing was scored.",
    );
  }

  const [first, second] = loads;
  for (const load of [first, second]) {
    if (load && load.error) {
      reasons.push(`The page cannot be opened: ${load.error} Check the address, publish the branch preview, and run the review again.`);
    }
  }
  if (loads.some((load) => load && !load.error && load.stable === false)) {
    reasons.push(
      "The build page never came to rest (something keeps moving on it), so boxes cannot be measured. " +
      "Check for an animation, a timer or a slider that keeps running on the page, then run the review again. " +
      "A page that is meant to keep moving cannot be reviewed as it is.",
    );
  }
  if (first && second && !first.error && !second.error) {
    if (first.items.length !== second.items.length) {
      reasons.push(`The build is not the same on two loads: ${first.items.length} items on the first load and ${second.items.length} on the second. The page is still changing, so wait for it to settle and run the review again.`);
    }
    const words = (load) => load.items.filter((i) => i.kind === "text").map((i) => i.text).sort();
    if (JSON.stringify(words(first)) !== JSON.stringify(words(second))) {
      reasons.push("The build is not the same on two loads: the words on the page change between loads. Wait for the page to settle, then run the review again.");
    }
    let drift = 0;
    first.items.forEach((item, i) => {
      const other = second.items[i];
      if (!other) return;
      for (let k = 0; k < 4; k++) drift = Math.max(drift, Math.abs(item.box[k] - other.box[k]));
    });
    if (drift > MAX_LOAD_DRIFT_PX) {
      reasons.push(`The build is not the same on two loads: a box moves by ${Math.round(drift * 10) / 10} px between loads (more than ${MAX_LOAD_DRIFT_PX} px). Wait for the page to settle, then run the review again.`);
    }
  }

  if (first && !first.error && !allowOlderBuild) {
    const published = parseTime(first.page?.publishedAt);
    const captured = parseTime(source.meta?.capturedAt);
    if (!published) {
      reasons.push("The publish time of the build is not known, so it cannot be checked that the build is newer than the frozen copy. Publish the branch preview again, or run with --allow-older-build.");
    } else if (captured && published < captured) {
      reasons.push(
        `The build was published on ${localTime(published)}, before the source page was captured on ${localTime(captured)}, so it may have been made from older content. ` +
        "Publish the branch preview again, or run with --allow-older-build.",
      );
    }
  }

  if (first && !first.error && matched) {
    const familyOf = new Map(source.frames.filter((f) => f.family).map((f) => [f.id, f.family]));
    const visible = source.items.map((item, i) => ({ item, i })).filter(({ item }) => !item.outside && item.kind === "text" && item.shown > 0 && inScopeItem(item, scope, familyOf));
    const found = new Set(matched.pairs.map((p) => p.s));
    const hit = visible.filter(({ i }) => found.has(i)).length;
    if (visible.length === 0) {
      reasons.push("The source has no visible text in this scope, so there is nothing to compare. Check the --only ids.");
    } else if (hit / visible.length < MIN_TEXT_SHARE) {
      reasons.push(`This page does not hold these parts: only ${hit} of ${visible.length} visible texts in scope were found on the build (less than ${MIN_TEXT_SHARE * 100} %). Check that --url is the preview of this page, or limit the review with --only to the parts the build has.`);
    }
  }
  return reasons;
}

// ---------- the review object ----------

// Match, check, totals and findings for one build. Does not touch files.
// `matched` is optional: pass the match result when the caller already has it.
export function reviewPage({ source, build, scope = null, closeUps: pixelResults = {}, meta = {}, matched: given = null }) {
  const matched = given ?? match(source, build, scope);
  const checks = check(source, build, matched, scope, pixelResults);
  // A failed close-up carries its reason from the pictures (see pixels.mjs). A source picture that did not load
  // cannot be compared, and the reason says so.
  for (const c of checks) {
    if (c.measure !== "close-up" || c.s == null || !pixelResults[String(c.s)]) continue;
    const px = pixelResults[String(c.s)];
    c.pixelScore = px.closeUp;
    if (source.items[c.s]?.broken) { c.whyNote = "the frozen copy has no picture here, so it cannot be compared"; continue; }
    c.why = px.why;
    c.whyKind = px.whyKind;
    c.whyValue = px.whyValue;
  }
  const list = findings({ source, build, matched, checks });
  const s = summary({ source, build, matched, checks, scope });
  return {
    meta: { ...meta, scope, valid: meta.valid ?? true, reason: meta.reason ?? null },
    totals: s.totals,
    checks,
    findings: list,
    extra: extraThings(matched, source, build),
    couldNotCheck: s.couldNotCheck,
    summary: s,
  };
}

// ---------- the command ----------

function parseArgs(argv) {
  const opts = { allowOlderBuild: false, keep: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--allow-older-build") { opts.allowOlderBuild = true; continue; }
    if (a === "--keep") { opts.keep = true; continue; }
    if (!a.startsWith("--")) throw new UsageError(`Unexpected argument: ${a}`);
    const value = argv[++i];
    if (value === undefined || value.startsWith("--")) throw new UsageError(`${a} needs a value`);
    opts[a.slice(2)] = value;
  }
  return opts;
}

// Changes when a file that decides a check changes, so two reviews made with different rules cannot be compared.
// The words of the report are not in this list.
const RULING_FILES = ["browser", "collect", "match", "measures", "checks", "pixels", "graphics", "frozen"];
export function rulerOf() {
  const hash = createHash("sha256");
  for (const name of RULING_FILES) hash.update(readFileSync(join(LIB, `${name}.mjs`)));
  return hash.digest("hex").slice(0, 8);
}

function stamp(now) {
  const p = (n) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}-${p(now.getHours())}${p(now.getMinutes())}`;
}

// The frozen copy measured against itself: its source picture, the collect of its items and the graphics alone, all from
// the same opening. A font that is not yet loaded when the picture is taken (an icon font, for example) leaves a letter
// out of the picture, so a picture that is not the stored one is taken again in a new opening. Two openings that agree
// with each other, and not with the stored one, are used (another computer may draw letters a little differently).
// Only when all three differ is the review not valid. The stored picture is only read.
export async function frozenTask(browser, frozenDir, tmp, open = openFrozen) {
  const storedFile = join(frozenDir, "source.png");
  const stored = existsSync(storedFile) ? readFileSync(storedFile) : null;
  const take = async () => {
    const { page } = await open(browser, frozenDir);
    try {
      const png = Buffer.from(await page.screenshot({ fullPage: true, animations: "disabled" }));
      const loaded = await page.evaluate(collect, { ids: sourceIds(frozenDir), mark: true });
      loaded.alone = await alonePictures(page, loaded.items, tmp, "source");
      return { png, loaded };
    } finally {
      await page.context().close();
    }
  };
  const first = await take();
  if (stored && first.png.equals(stored)) return { ...first, ok: true, reason: null, how: "first opening matches the stored picture" };
  const second = await take();
  if (stored && second.png.equals(stored)) return { ...second, ok: true, reason: null, how: "second opening matches the stored picture" };
  if (second.png.equals(first.png)) return { ...second, ok: true, reason: null, how: "the two openings agree, the stored picture differs" };
  return {
    ...second, ok: false, how: "three pictures differ",
    reason: "The pictures are not right on this computer: the source page gave two different pictures in two openings of the frozen copy, and neither is the stored picture. Run the review again. Nothing was scored.",
  };
}

// A load of the build. An error is kept as a value so that whyNotValid can give the reason.
async function loadBuild(browser, url, width) {
  try {
    const { page, stable } = await openLive(browser, url, width);
    const items = await page.evaluate(collect, { ids: null, mark: true });
    return { ...items, stable, page: items.page, _page: page };
  } catch (error) {
    return { error: error.message };
  }
}

function summaryLine(review) {
  const s = review.summary;
  const row = (g) => `${LABEL[g]}: ${s.groups[g].right} of ${s.groups[g].of} (${s.groups[g].percent ?? "-"} %)`;
  return GROUP_ORDER.map(row).join("   ");
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const site = opts.site;
  const url = opts.url;
  const width = Number(opts.width ?? 1440);
  if (!site || !url) throw new UsageError("Usage: node scripts/review/review.mjs --site <slug> --url <address> [--only ...] [--width 1440] [--run <run.md>] [--out <folder>] [--allow-older-build]");

  const frozenDir = join(REPO, "Database", "review", site, String(width));
  if (!existsSync(join(frozenDir, "source.json"))) {
    throw new UsageError(`There is no frozen copy of ${site} at ${width} px yet. Make it with: node scripts/review/freeze.mjs --site ${site} --width ${width}`);
  }
  const loaded = JSON.parse(readFileSync(join(frozenDir, "source.json"), "utf8"));
  const source = loaded;
  const left = outsideItems(loaded);
  const scope = resolveScope(opts.only ?? null, source);
  const now = new Date();
  const out = resolve(opts.out ?? join(REPO, "review-runs", `${site}-${stamp(now)}`));
  mkdirSync(join(out, "pictures"), { recursive: true });

  const browser = await launch();
  try {
    // The frozen copy measured against itself, and two loads of the build, at the same time.
    const sourcePicture = join(out, "source.png");
    const tmp = mkdtempSync(join(tmpdir(), "review-alone-"));
    // A fresh picture of the frozen copy, taken on this computer, is the source for the close-ups (see frozenTask).
    const frozenJob = frozenTask(browser, frozenDir, tmp);
    // A second copy of the frozen page, for the measuring of the pictures alone (it must match the first). It starts
    // when the first copy is done, so it runs next to the two loads of the build.
    const secondCopyTask = frozenJob.then(async () => {
      const { page } = await openFrozen(browser, frozenDir);
      try {
        const loaded = await page.evaluate(collect, { ids: sourceIds(frozenDir), mark: true });
        return await alonePictures(page, loaded.items, tmp, "source-again");
      } finally {
        await page.context().close();
      }
    });
    // The picture of the frozen copy is written when it is known; the items of the same opening are used with it.
    const calibrationJob0 = frozenJob.then((f) => { writeFileSync(sourcePicture, f.png); return f.loaded; });
    const [calibrationLoad, buildOne, buildTwo, calibrationAlone] = await Promise.all([
      calibrationJob0,
      loadBuild(browser, url, width),
      loadBuild(browser, url, width),
      secondCopyTask,
    ]);
    // The letters of the source fonts are measured in each review, in the same browser as the build; the frozen files stay as they are.
    source.page.letters = calibrationLoad.page.letters ?? [];
    const buildPicture = join(out, "build.png");
    let calibration = [];
    if (!buildOne.error) {
      const screenshotPage = buildOne._page;
      await screenshotPage.screenshot({ path: buildPicture, fullPage: true, animations: "disabled" });
      buildOne.alone = await alonePictures(screenshotPage, buildOne.items, tmp, "build");
    }
    for (const b of [buildOne, buildTwo]) if (b._page) await b._page.context().close();
    const cleanLoad = (b) => (b.error ? b : { items: b.items, layers: b.layers, page: b.page, stable: b.stable });

    const matchedCal = match(source, calibrationLoad, scope);
    calibration = check(source, calibrationLoad, matchedCal, scope, {});
    const matched = buildOne.error ? null : match(source, buildOne, scope);

    // The pixels: the graphics of the frozen copy alone against the second copy (the calibration of the pictures), the
    // normal pictures (close-up, fill) and the graphics alone of the build (graphic-right). They run at the same time.
    const sameCopy = [...calibrationLoad.items.entries()].filter(([, it]) => it.kind === "graphic" && calibrationLoad.alone.pass.has(it.i));
    const calibrationJob = aloneSamePictures(browser, sameCopy.map(([, it]) => ({ s: it.i, b: it.i, sBox: it.box, bBox: it.box })), calibrationLoad.alone, calibrationAlone);
    const pixelJob = matched && buildOne.alone ? Promise.all([
      closeUps(browser, sourcePicture, buildPicture, closeUpPairs(matched, source, buildOne)),
      aloneSamePictures(browser, closeUpPairs(matched, source, buildOne).filter((p) => p.kind === "graphic").map((p) => ({ s: p.s, b: p.b, sBox: p.sBox, bBox: p.bBox })), calibrationLoad.alone, buildOne.alone),
    ]) : Promise.resolve(null);
    const [pictureCalibration, pixels] = await Promise.all([calibrationJob, pixelJob]);

    const frozen = await frozenJob;
    const reasons = [...(frozen.ok ? [] : [frozen.reason]), ...whyNotValid({
      source, scope, calibration, loads: [cleanLoad(buildOne), cleanLoad(buildTwo)],
      matched, allowOlderBuild: opts.allowOlderBuild,
      pictureCalibration: [...pictureCalibration].map(([s, r]) => ({ s, value: r.value })),
    })];
    const publishedAt = buildOne.error ? null : buildOne.page?.publishedAt ?? null;
    if (opts.run && !existsSync(opts.run)) throw new UsageError(`The run file does not exist: ${opts.run}`);
    const run = opts.run ? readRunTimes(opts.run) : null;
    const timing = run ? runMinutes(run, publishedAt) : { minutes: null, note: null };
    const meta = {
      site, width, scope, url, copyId: source.meta?.copyId ?? null, frozenAt: source.meta?.frozenAt ?? null, ruler: rulerOf(),
      publishedAt, reviewedAt: now.toISOString(), valid: reasons.length === 0, reason: reasons.length ? reasons.join(" ") : null,
      minutes: timing.minutes, note: timing.note,
      notices: notices({ loaded, left, buildPage: buildOne.error ? null : buildOne.page }),
    };

    if (reasons.length) {
      const review = { meta, totals: null, checks: [], findings: [], extra: [], couldNotCheck: [], summary: null };
      writeFileSync(join(out, "review.json"), JSON.stringify(review, null, 1));
      const text = toMarkdown({ meta, findings: [], summary: { scopeWords: scope ? scope.join(", ") : "the whole page" } }).review;
      writeFileSync(join(out, "REVIEW.md"), text);
      rmSync(tmp, { recursive: true, force: true });
      console.log(`Not a valid review: ${reasons.join(" ")}`);
      console.log(`Written: ${join(out, "REVIEW.md")}`);
      return 2;
    }

    const pixelResults = pixels ? pixels[0] : {};
    if (pixels) {
      // graphic-right: the graphics alone. Close-up and fill keep the normal pictures.
      // The graphics alone replace the normal score, also when they give none (then the note says why).
      // alone: the close-up and the reason measured on the pictures alone; why, whyKind and whyValue come from it, so a
      // graphic that is not measured alone, or whose close-up passes, has none. drawn: both drawings as page boxes.
      for (const entry of Object.values(pixelResults)) { entry.alone = null; entry.drawn = null; entry.why = null; entry.whyKind = null; entry.whyValue = null; }
      for (const [s, r] of pixels[1]) {
        const entry = pixelResults[String(s)];
        if (!entry) continue;
        entry.samePicture = r.value;
        entry.note = r.value === null ? r.note : null;
        entry.alone = r.alone ?? null;
        entry.drawn = r.drawn ?? null;
        entry.why = r.alone?.why ?? null;
        entry.whyKind = r.alone?.whyKind ?? null;
        entry.whyValue = r.alone?.whyValue ?? null;
      }
      if (opts.keep) {
        const dir = join(out, "graphics");
        mkdirSync(dir, { recursive: true });
        for (const f of [...calibrationLoad.alone.files, ...buildOne.alone.files]) copyFileSync(f, join(dir, f.split("/").pop()));
        writeFileSync(join(out, "pixels.json"), JSON.stringify(pixelResults));
      }
    }
    rmSync(tmp, { recursive: true, force: true });
    const review = reviewPage({ source, build: buildOne, scope, closeUps: pixelResults, meta, matched });

    // Pictures for the first problems that have a place.
    // A link has no picture: an address cannot be seen, so its examples are in the text. A problem whose place has no
    // box on either side has nothing to draw, so it gets no picture either.
    const withPlace = review.findings
      .filter((p) => p.places.length && p.measure !== "link" && (p.places[0].sourceBox || p.places[0].buildBox))
      .slice(0, PICTURE_PROBLEMS);
    const jobs = withPlace.map((p) => {
      const first = p.places[0];
      const sBoxes = first.sourceBox ? [first.sourceBox, first.partnerSourceBox] : [];
      const bBoxes = first.buildBox ? [first.buildBox, first.partnerBuildBox] : [];
      return {
        sBoxes: sBoxes.filter(Boolean),
        bBoxes: bBoxes.filter(Boolean),
        bNote: first.unseenWhy ? `in the build, but ${first.unseenWhy}` : null,
      };
    });
    if (jobs.length) {
      const sheets = await pictureSheets(browser, sourcePicture, buildPicture, jobs);
      sheets.forEach((png, i) => {
        const name = `pictures/${String(i + 1).padStart(2, "0")}.png`;
        writeFileSync(join(out, name), png);
        withPlace[i].picture = name;
      });
    }

    writeFileSync(join(out, "review.json"), JSON.stringify(review, null, 1));
    writeFileSync(join(out, "build.json"), JSON.stringify({ page: buildOne.page, layers: buildOne.layers, items: buildOne.items }, null, 1));
    const md = toMarkdown(review);
    writeFileSync(join(out, "REVIEW.md"), md.review);
    writeFileSync(join(out, "DETAILS.md"), md.details);

    console.log(`Valid review of ${site}.`);
    console.log(summaryLine(review));
    review.findings.slice(0, 5).forEach((p) => console.log(`  ${p.rank}. ${p.title}`));
    console.log(`REVIEW.md: ${join(out, "REVIEW.md")}`);
    return 0;
  } finally {
    await browser.close();
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().then(
    (code) => process.exit(code),
    (error) => {
      if (error instanceof UsageError) {
        console.error(error.message);
        process.exit(2);
      }
      console.error(error.stack || error.message);
      process.exit(1);
    },
  );
}
