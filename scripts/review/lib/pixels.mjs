// Compares the pictures of matched items: does a graphic look the same, and does a cut-out of
// a text or graphic line up with the source? Used by review.mjs. Not run on its own.
//
// How: the two full-page pictures (scale 1) are served from disk to a helper page with page.route,
// and read with a canvas. The helper page is one per call. Nothing is sent as base64.
//
//   closeUpPairs(matched, source, build)           -> pairs, each with the covers of its item
//   closeUps(browser, sourcePng, buildPng, pairs)  -> { "<s>": { samePicture, closeUp, meanDiff, note } }
//   pictureSheets(browser, sourcePng, buildPng, jobs) -> one PNG per job, source and build side by side
//
// A pair is { s, kind, sBox, bBox, sCover: [box], bCover: [box] }. Boxes are [x, y, w, h] in picture pixels.
// sCover: what lies on top of the item on the source. bCover: the build partners of those covers.
// Something that lies on top only in the build is not left out: it stays in the comparison.
//
// The two limits below separate a passing measure from a failing one. They were found with real pairs
// (see the calibration notes in the scratch folder), not guessed.

const ORIGIN = "https://close-up.local";

// Limits, found with real pairs (towmotive and zeppelin-cat, 1440 px, see the calibration in the scratch folder).
// samePicture (graphics, measured on the pictures of the graphics alone, see graphics.mjs). Calibrated on the live
// pages (scratch folder cal3/cal3.mjs, after the <use> fix): 1867 wrong pairs, 480 of them two named graphics with
// different names. The highest different-brand pair scores 0.587 (Nio against Volkswagen). Pairs of one brand logo
// under two names score 0.73 and above; they are not wrong logos. A black and a grey decoration of one shape score
// 1.0 (brightness only, colour is not compared), a known gap. 848 right pairs (one graphic drawn 0 to 70 % larger)
// score at least 0.662. The real pairs of the six builds: the passing ones score at least 0.71, the failing ones
// at most 0.55 (two at 0.17). So the limit sits between 0.587 and 0.662 on the synthetic pairs and between 0.55
// and 0.71 on the real ones.
export const SAME_PICTURE = 0.66;
// A graphic is called "large" when the smaller side of both drawings is at least 100 px. Its reason is said only when
// samePicture is at least SAME_LARGE; a small one needs SAME_PICTURE. Below that the reason is "another picture".
export const SAME_LARGE = 0.92;
export const LARGE_SIDE = 100;
// closeUp (texts and graphics): texts and photos that look the same score 0.90 to 1.0. Wrong logos of the same
// size score up to 0.81. A photo that is framed or zoomed differently scores 0.77 to 0.92, and so does a text on a
// background photo that is shifted. Those are real differences, so they fail. 0.9 is the limit.
export const CLOSE_UP = 0.9;

// The note of a graphic that draws something on the source and nothing in the build.
export const DRAWS_NOTHING = "the graphic draws nothing when it stands alone";
// fill (boxes with a gradient): 1 minus the 90th percentile of the colour differences (in steps of one channel level)
// over a 12 x 12 grid of points that nothing covers on either side, divided by FILL_STEPS. Reference pairs: section 09
// of towmotive (one radial gradient in two notations); a synthetic gradient whose end is 12 steps apart; a flat layer
// against a fade on the section 06 cards. Measured: the same gradients on zeppelin-cat (photos under a fade) give 4 to
// 7 steps, the section 09 pair 4, the 12-step ramp 11, the flat layer against the fade on the towmotive cards 88 to 97.
// SAME_FILL = 0.5 passes up to 8 steps.
export const FILL_STEPS = 16;
export const SAME_FILL = 0.5;

// Fewer counted pixels than this share of the cut-out, and both numbers are null.
const MIN_COUNTED_SHARE = 0.2;
// A build box whose size differs from the source box by at most this many px is drawn at the source size.
const SIMILAR_PX = 3;
// A pixel that differs from the most common colour of its picture by more than this (in any channel) is "the picture".
const DIFF_LEVEL = 24;
// The closeUp compares shifts of up to this many px in each direction.
const MAX_SHIFT = 2;

// Indexes of the items that lie on top of items[index], on the same side: visible leaves and boxes that
// overlap it and come later in the list. A fixed thing lies on top of a thing that scrolls, never the other way round.
// A box that holds the item is not a cover.
export function coverIndexes(items, index) {
  const me = items[index];
  const overlaps = (a, b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];
  const holds = (outer, inner) => outer[0] <= inner[0] && outer[1] <= inner[1] && outer[0] + outer[2] >= inner[0] + inner[2] && outer[1] + outer[3] >= inner[1] + inner[3];
  const out = [];
  items.forEach((other, j) => {
    if (j === index) return;
    if (!["text", "graphic", "field", "box"].includes(other.kind)) return;
    if (!(other.shown > 0) || !overlaps(other.box, me.box)) return;
    if (me.fixed ? !other.fixed || j < index : !other.fixed && j < index) return;
    if (other.kind === "box" && holds(other.box, me.box)) return;
    out.push(j);
  });
  return out;
}

// One pair per matched text or graphic, with the covers of the source item and their build partners.
export function closeUpPairs(matched, source, build) {
  const buildOf = new Map(matched.pairs.map((p) => [p.s, p.b]));
  const pairs = [];
  for (const p of matched.pairs) {
    const s = source.items[p.s];
    const b = build.items[p.b];
    // A box with a gradient on either side is compared by its colours (kind fill), the others are not compared here.
    const fill = s.kind === "box" && Boolean(s.gradient || b.gradient);
    if (!fill && s.kind !== "text" && s.kind !== "graphic") continue;
    // For a gradient box, an item with the same rectangle is the box's own background (a picture under the fade),
    // not something on top of it, so it is not a cover.
    const sameRect = (a, c) => [0, 1, 2, 3].every((k) => Math.abs(a[k] - c[k]) <= 1);
    const covers = coverIndexes(source.items, p.s).filter((j) => !fill || !sameRect(source.items[j].box, s.box));
    const bCovers = covers.filter((j) => buildOf.has(j)).map((j) => build.items[buildOf.get(j)]);
    pairs.push({
      s: p.s,
      b: p.b,
      kind: fill ? "fill" : s.kind,
      sBox: s.box,
      bBox: b.box,
      sCover: covers.map((j) => source.items[j].box),
      bCover: bCovers.filter((c) => !fill || !sameRect(c.box, b.box)).map((c) => c.box),
      // a text with the same number of lines (two or more) on both sides: compared line by line (closeUpOf)
      lines: s.kind === "text" && b.kind === "text" && s.lines && b.lines && s.lines.length >= 2 && s.lines.length === b.lines.length ? s.lines.length : null,
    });
  }
  return pairs;
}

// background: the flat colour [r, g, b] behind the pictures when they are the graphics alone (graphics.mjs); null otherwise.
export async function closeUps(browser, sourcePng, buildPng, pairs, background = null) {
  const page = await browser.newPage();
  try {
    await servePictures(page, sourcePng, buildPng);
    await page.goto(`${ORIGIN}/index.html`);
    return await page.evaluate(analysePairs, {
      sourceUrl: `${ORIGIN}/source.png`,
      buildUrl: `${ORIGIN}/build.png`,
      pairs,
      limits: { minShare: MIN_COUNTED_SHARE, similarPx: SIMILAR_PX, diffLevel: DIFF_LEVEL, maxShift: MAX_SHIFT, fillSteps: FILL_STEPS, closeUpLimit: CLOSE_UP, drawLevel: DIFF_LEVEL, drawsNothing: DRAWS_NOTHING, background, samePicture: SAME_PICTURE, sameLarge: SAME_LARGE, largeSide: LARGE_SIDE },
    });
  } finally {
    await page.close();
  }
}

// Pictures for the reader: the source and the build side by side, each with 24 px around the item and a
// thin red outline on each item. Each side is at most 700 x 700 px. A job has the boxes of its side: sBoxes and
// bBoxes (a list; the first is the item, a second one is its partner, when the check has one). An empty list draws
// "not on the source" or "not on the build". Older jobs with sBox and bBox still work.
// Returns one PNG as a Buffer per job, in the same order.
export async function pictureSheets(browser, sourcePng, buildPng, jobs) {
  const page = await browser.newPage();
  try {
    await servePictures(page, sourcePng, buildPng);
    await page.goto(`${ORIGIN}/index.html`);
    const urls = await page.evaluate(drawSheets, { sourceUrl: `${ORIGIN}/source.png`, buildUrl: `${ORIGIN}/build.png`, jobs });
    return urls.map((url) => Buffer.from(url.replace(/^data:image\/png;base64,/, ""), "base64"));
  } finally {
    await page.close();
  }
}

// The helper page gets the two pictures from disk. Nothing else is served.
async function servePictures(page, sourcePng, buildPng) {
  await page.route(`${ORIGIN}/**`, (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path === "/source.png") return route.fulfill({ path: sourcePng, contentType: "image/png" });
    if (path === "/build.png") return route.fulfill({ path: buildPng, contentType: "image/png" });
    return route.fulfill({ status: 200, contentType: "text/html", body: "<!doctype html><title>pictures</title>" });
  });
}

// Everything below runs inside the helper page. It must not use anything from this file.
function analysePairs({ sourceUrl, buildUrl, pairs, limits }) {
  const { similarPx, diffLevel, maxShift, fillSteps, closeUpLimit: CLOSE_UP_LIMIT, drawLevel: DIFF_LEVEL } = limits;
  // the flat background of the pictures of the graphics alone, or null when it is not known
  const known = limits.background ? [limits.background[0], limits.background[1], limits.background[2]] : null;
  const OTHER_TEXT = "it is another picture, or the same picture cut or zoomed in another way";
  const load = (src) => new Promise((ok, fail) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = () => fail(new Error(`picture did not load: ${src}`));
    img.src = src;
  });
  const canvasOf = (img) => {
    const c = document.createElement("canvas");
    c.width = img.naturalWidth;
    c.height = img.naturalHeight;
    const ctx = c.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(img, 0, 0);
    return ctx;
  };
  const round = (v) => Math.round(v * 10000) / 10000;
  const whole = (box) => [Math.round(box[0]), Math.round(box[1]), Math.max(1, Math.round(box[2])), Math.max(1, Math.round(box[3]))];
  const covered = (covers, x, y) => covers.some(([cx, cy, cw, ch]) => x >= cx && x < cx + cw && y >= cy && y < cy + ch);

  const withInside = (crop) => {
    const inside = new Uint8Array(crop.w * crop.h);
    for (let i = 0; i < crop.w * crop.h; i++) inside[i] = crop.data[i * 4 + 3] > 0 ? 1 : 0;
    return { ...crop, inside };
  };
  // Reads w x h pixels from the top-left corner of box. Pixels outside the picture have alpha 0.
  const grab = (ctx, box, w, h) => withInside({ w, h, data: ctx.getImageData(box[0], box[1], w, h).data });
  // The box of the build picture drawn at w x h, so that a slightly different size compares.
  const resampled = (ctx, box, w, h) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const cx = c.getContext("2d", { willReadFrequently: true });
    cx.imageSmoothingQuality = "high";
    cx.drawImage(ctx.canvas, box[0], box[1], box[2], box[3], 0, 0, w, h);
    return withInside({ w, h, data: cx.getImageData(0, 0, w, h).data });
  };

  // 1 where a pixel may be compared: inside the picture and not under a cover. Without covers it is just the
  // inside mask. toPicture(x, y, out) writes the picture pixel of crop pixel (x, y) into out[0], out[1].
  const countMask = (crop, toPicture, covers) => {
    const mask = Uint8Array.from(crop.inside);
    if (!covers.length) return mask;
    const at = [0, 0];
    for (let y = 0; y < crop.h; y++) {
      for (let x = 0; x < crop.w; x++) {
        const i = y * crop.w + x;
        if (!mask[i]) continue;
        toPicture(x, y, at);
        mask[i] = covered(covers, Math.floor(at[0]), Math.floor(at[1])) ? 0 : 1;
      }
    }
    return mask;
  };

  const brightness = (r, g, b) => 0.299 * r + 0.587 * g + 0.114 * b;

  // The most common exact colour of the counted pixels of a crop. Ties go to the smaller colour.
  const modeColour = (crop, mask) => {
    const counts = new Map();
    for (let i = 0; i < crop.w * crop.h; i++) {
      if (!mask[i]) continue;
      const p = i * 4;
      const key = (crop.data[p] << 16) | (crop.data[p + 1] << 8) | crop.data[p + 2];
      counts.set(key, (counts.get(key) || 0) + 1);
    }
    let best = 0, bestCount = -1;
    for (const [key, count] of counts) {
      if (count > bestCount || (count === bestCount && key < best)) { best = key; bestCount = count; }
    }
    return [(best >> 16) & 255, (best >> 8) & 255, best & 255];
  };

  // The part of a crop that differs from its own most common colour: [x0, y0, x1, y1), or the whole crop when nothing differs.
  const differingRegion = (crop, mask) => {
    const mode = modeColour(crop, mask);
    let x0 = crop.w, y0 = crop.h, x1 = -1, y1 = -1;
    for (let y = 0; y < crop.h; y++) {
      for (let x = 0; x < crop.w; x++) {
        const i = y * crop.w + x;
        if (!mask[i]) continue;
        const p = i * 4;
        const d = Math.max(Math.abs(crop.data[p] - mode[0]), Math.abs(crop.data[p + 1] - mode[1]), Math.abs(crop.data[p + 2] - mode[2]));
        if (d <= diffLevel) continue;
        if (x < x0) x0 = x;
        if (y < y0) y0 = y;
        if (x > x1) x1 = x;
        if (y > y1) y1 = y;
      }
    }
    if (x1 < 0) return [0, 0, crop.w, crop.h];
    return [x0, y0, x1 + 1, y1 + 1];
  };

  // The 24 x 24 grid of one region: the average colour of each block, and whether each cell's centre counts.
  const grid = (crop, mask, region, n = 24) => {
    const [rx0, ry0, rx1, ry1] = region;
    const rw = rx1 - rx0, rh = ry1 - ry0;
    const colour = new Float64Array(n * n * 3);
    const counted = new Uint8Array(n * n);
    for (let j = 0; j < n; j++) {
      for (let i = 0; i < n; i++) {
        const k = j * n + i;
        const x0 = rx0 + Math.floor((i * rw) / n), x1 = Math.max(x0 + 1, rx0 + Math.floor(((i + 1) * rw) / n));
        const y0 = ry0 + Math.floor((j * rh) / n), y1 = Math.max(y0 + 1, ry0 + Math.floor(((j + 1) * rh) / n));
        let r = 0, g = 0, b = 0, count = 0;
        for (let y = y0; y < y1 && y < crop.h; y++) {
          for (let x = x0; x < x1 && x < crop.w; x++) {
            const p = (y * crop.w + x) * 4;
            r += crop.data[p]; g += crop.data[p + 1]; b += crop.data[p + 2]; count++;
          }
        }
        colour[k * 3] = count ? r / count : 0;
        colour[k * 3 + 1] = count ? g / count : 0;
        colour[k * 3 + 2] = count ? b / count : 0;
        const cx = Math.min(crop.w - 1, rx0 + Math.floor(((i + 0.5) * rw) / n));
        const cy = Math.min(crop.h - 1, ry0 + Math.floor(((j + 0.5) * rh) / n));
        counted[k] = mask[cy * crop.w + cx] ? 1 : 0;
      }
    }
    return { colour, counted };
  };

  const meanStd = (values) => {
    const mean = values.reduce((s, v) => s + v, 0) / values.length;
    const variance = values.reduce((s, v) => s + (v - mean) * (v - mean), 0) / values.length;
    return { mean, std: Math.sqrt(variance) };
  };

  // Graphics only. Each side's cut-out is compared as 24 x 24 brightness grids over the cells that count on
  // both sides. A flat cut-out (std under 4) has no shape to correlate, so the colour distance is used instead.
  const samePictureOf = (sCrop, bCrop, sMask, bMask, sRegion, bRegion) => {
    const sg = grid(sCrop, sMask, sRegion), bg = grid(bCrop, bMask, bRegion);
    const sBright = [], bBright = [], cells = [];
    for (let k = 0; k < 24 * 24; k++) {
      if (!sg.counted[k] || !bg.counted[k]) continue;
      const q = k * 3;
      sBright.push(brightness(sg.colour[q], sg.colour[q + 1], sg.colour[q + 2]));
      bBright.push(brightness(bg.colour[q], bg.colour[q + 1], bg.colour[q + 2]));
      cells.push(q);
    }
    if (cells.length < 2) return { value: null, note: "too few cells to compare" };
    const sStat = meanStd(sBright), bStat = meanStd(bBright);
    if (sStat.std < 4 || bStat.std < 4) {
      let dist = 0;
      for (const q of cells) {
        dist += (Math.abs(sg.colour[q] - bg.colour[q]) + Math.abs(sg.colour[q + 1] - bg.colour[q + 1]) + Math.abs(sg.colour[q + 2] - bg.colour[q + 2])) / 3;
      }
      return { value: Math.max(0, 1 - dist / cells.length / 64), note: "one picture is flat; compared colours" };
    }
    let cov = 0;
    for (let i = 0; i < cells.length; i++) cov += (sBright[i] - sStat.mean) * (bBright[i] - bStat.mean);
    const r = cov / (cells.length * sStat.std * bStat.std);
    return { value: Math.max(-1, Math.min(1, r)), note: null };
  };

  // 3 x 3 mean blur of the crop's RGB, with the edge pixels averaged over the pixels that exist.
  const blur = (crop) => {
    const { w, h, data } = crop;
    const out = new Float32Array(w * h * 3);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        let r = 0, g = 0, b = 0, n = 0;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const xx = x + dx, yy = y + dy;
            if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
            const p = (yy * w + xx) * 4;
            r += data[p]; g += data[p + 1]; b += data[p + 2]; n++;
          }
        }
        const k = (y * w + x) * 3;
        out[k] = r / n; out[k + 1] = g / n; out[k + 2] = b / n;
      }
    }
    return out;
  };

  // Texts and graphics. Compares the two blurred cut-outs at every shift up to maxShift px and keeps the best.
  // The distance of each pixel from its picture's most common colour is worked out once, not per shift.
  // A text with N >= 2 lines (the same count on both sides): the source cut-out is split into N equal strips, one per
  // line. Each strip keeps its own best shift, so a line the browser placed one pixel off is not counted as a difference.
  // One line: one strip, the same result as before.
  const closeUpOf = (sCrop, bCrop, sMask, bMask, w, h, lines = null) => {
    const sBlur = blur(sCrop), bBlur = blur(bCrop);
    const sMode = modeColour(sCrop, sMask), bMode = modeColour(bCrop, bMask);
    const sBase = new Float32Array(w * h), bBase = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) {
      for (let c = 0; c < 3; c++) {
        sBase[i] += Math.abs(sBlur[i * 3 + c] - sMode[c]);
        bBase[i] += Math.abs(bBlur[i * 3 + c] - bMode[c]);
      }
    }
    const N = Math.max(1, Math.min(lines || 1, h));
    const stripOf = (y) => Math.min(N - 1, Math.floor((y * N) / h));
    const bestOf = new Array(N).fill(null); // per strip: the best shift so far
    for (let dy = -maxShift; dy <= maxShift; dy++) {
      for (let dx = -maxShift; dx <= maxShift; dx++) {
        const diff = new Float64Array(N), base = new Float64Array(N), n = new Float64Array(N);
        const x0 = Math.max(0, -dx), x1 = Math.min(w, w - dx);
        const y0 = Math.max(0, -dy), y1 = Math.min(h, h - dy);
        for (let y = y0; y < y1; y++) {
          const k = stripOf(y);
          for (let x = x0; x < x1; x++) {
            const i = y * w + x, j = (y + dy) * w + (x + dx);
            if (!sMask[i] || !bMask[j]) continue;
            n[k]++;
            base[k] += sBase[i] + bBase[j];
            const si = i * 3, bj = j * 3;
            diff[k] += Math.abs(sBlur[si] - bBlur[bj]) + Math.abs(sBlur[si + 1] - bBlur[bj + 1]) + Math.abs(sBlur[si + 2] - bBlur[bj + 2]);
          }
        }
        for (let k = 0; k < N; k++) {
          if (n[k] === 0) continue;
          const values = n[k] * 3;
          const score = Math.max(0, Math.min(1, 1 - diff[k] / Math.max(base[k], 6 * values)));
          if (!bestOf[k] || score > bestOf[k].score) bestOf[k] = { score, diff: diff[k], base: base[k], values };
        }
      }
    }
    // the strips' best shifts are added up: one score for the whole text
    let diffAll = 0, baseAll = 0, valuesAll = 0;
    for (const b of bestOf) if (b) { diffAll += b.diff; baseAll += b.base; valuesAll += b.values; }
    if (valuesAll === 0) return null;
    const score = Math.max(0, Math.min(1, 1 - diffAll / Math.max(baseAll, 6 * valuesAll)));
    return { score, meanDiff: diffAll / valuesAll };
  };

  // The drawing in a box: the part that differs from the background. With a known background (the pictures of the
  // graphics alone) that colour is used. Otherwise the background is the colour that at least three of the four
  // corners share. Returns { x, y, w, h } relative to the box, or null.
  const drawingOf = (crop, known = null) => {
    const at = (x, y) => (y * crop.w + x) * 4;
    let ref = known;
    if (!ref) {
      const corners = [[0, 0], [crop.w - 1, 0], [0, crop.h - 1], [crop.w - 1, crop.h - 1]].filter(([x, y]) => crop.inside[y * crop.w + x]);
      let bg = null;
      for (const [x, y] of corners) {
        const same = corners.filter(([u, v]) => [0, 1, 2].every((k) => Math.abs(crop.data[at(u, v) + k] - crop.data[at(x, y) + k]) <= 8));
        if (same.length >= 3) { bg = at(x, y); break; }
      }
      if (bg === null) return null;
      ref = [crop.data[bg], crop.data[bg + 1], crop.data[bg + 2]];
    }
    let x0 = crop.w, y0 = crop.h, x1 = -1, y1 = -1;
    for (let y = 0; y < crop.h; y++) {
      for (let x = 0; x < crop.w; x++) {
        if (!crop.inside[y * crop.w + x]) continue;
        const p = at(x, y);
        const d = Math.max(Math.abs(crop.data[p] - ref[0]), Math.abs(crop.data[p + 1] - ref[1]), Math.abs(crop.data[p + 2] - ref[2]));
        if (d <= DIFF_LEVEL) continue;
        x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
      }
    }
    if (x1 < 0) return null;
    return { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
  };

  // A box with nothing drawn in it: every pixel inside matches the first one. Unlike drawingOf this does not need a
  // background colour at the corners, so a picture whose corners all differ is not taken as empty.
  const blank = (crop) => {
    const first = crop.inside.indexOf(1);
    if (first < 0) return true;
    for (let i = 0; i < crop.w * crop.h; i++) {
      if (!crop.inside[i]) continue;
      const p = i * 4;
      if (Math.max(Math.abs(crop.data[p] - crop.data[first * 4]), Math.abs(crop.data[p + 1] - crop.data[first * 4 + 1]), Math.abs(crop.data[p + 2] - crop.data[first * 4 + 2])) > DIFF_LEVEL) return false;
    }
    return true;
  };

  // The colours of the pixels a crop counts (mask 1): how many, and whether all lie within the level of the first one.
  const flatInfo = (crop, mask) => {
    let first = -1, count = 0, flat = true;
    for (let i = 0; i < crop.w * crop.h; i++) {
      if (!mask[i]) continue;
      count++;
      if (first < 0) { first = i; continue; }
      const p = i * 4, q = first * 4;
      if (Math.max(Math.abs(crop.data[p] - crop.data[q]), Math.abs(crop.data[p + 1] - crop.data[q + 1]), Math.abs(crop.data[p + 2] - crop.data[q + 2])) > DIFF_LEVEL) flat = false;
    }
    return { count, flat };
  };

  // The pixels of a crop that are drawn: inside the picture and different from the background by more than the level.
  const drawnAt = (crop, i, ref) => {
    if (!crop.inside[i]) return false;
    const p = i * 4;
    return Math.max(Math.abs(crop.data[p] - ref[0]), Math.abs(crop.data[p + 1] - ref[1]), Math.abs(crop.data[p + 2] - ref[2])) > DIFF_LEVEL;
  };
  // Same size and place, same picture: why the drawn parts differ. The colours of the pixels drawn on both sides first
  // (brightness by 10 levels or more, then a channel by 12 or more), then the number of drawn pixels (lines thinner or
  // thicker), else small parts. The background is the flat one when it is known, else each picture's own most common colour.
  const sameSizeReason = (sCrop, bCrop, ref) => {
    const sRef = ref || modeColour(sCrop, sCrop.inside), bRef = ref || modeColour(bCrop, bCrop.inside);
    const w = Math.min(sCrop.w, bCrop.w), h = Math.min(sCrop.h, bCrop.h);
    // How far each drawn pixel is from its background. The colour is read from the core pixels only (at least 90 % of
    // the strongest colour on that side): the edge pixels of a thin line are lighter, so they would read as other colours.
    const distOf = (crop, i, r) => { const p = i * 4; return Math.max(Math.abs(crop.data[p] - r[0]), Math.abs(crop.data[p + 1] - r[1]), Math.abs(crop.data[p + 2] - r[2])); };
    let sMax = 0, bMax = 0, sDrawn = 0, bDrawn = 0;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const si = y * sCrop.w + x, bi = y * bCrop.w + x;
        // the ink of the drawing: each drawn pixel counts by how far it is from the background, so the anti-aliased edge of a
        // line counts a little and a sub-pixel shift does not change the count (a count of pixels read a thinner line as thicker)
        if (drawnAt(sCrop, si, sRef)) { const d = distOf(sCrop, si, sRef); sDrawn += d; sMax = Math.max(sMax, d); }
        if (drawnAt(bCrop, bi, bRef)) { const d = distOf(bCrop, bi, bRef); bDrawn += d; bMax = Math.max(bMax, d); }
      }
    }
    let n = 0;
    const sSum = [0, 0, 0], bSum = [0, 0, 0];
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const si = y * sCrop.w + x, bi = y * bCrop.w + x;
        if (!drawnAt(sCrop, si, sRef) || !drawnAt(bCrop, bi, bRef)) continue;
        if (distOf(sCrop, si, sRef) < 0.9 * sMax || distOf(bCrop, bi, bRef) < 0.9 * bMax) continue;
        n++;
        for (let c = 0; c < 3; c++) { sSum[c] += sCrop.data[si * 4 + c]; bSum[c] += bCrop.data[bi * 4 + c]; }
      }
    }
    if (n > 0) {
      const sMean = sSum.map((v) => v / n), bMean = bSum.map((v) => v / n);
      const sBr = brightness(sMean[0], sMean[1], sMean[2]), bBr = brightness(bMean[0], bMean[1], bMean[2]);
      if (Math.abs(bBr - sBr) >= 10) {
        return { kind: "colours", value: Math.round(((bBr - sBr) / Math.max(sBr, 1)) * 100), text: bBr > sBr ? "it is lighter than on the source" : "it is darker than on the source" };
      }
      if (Math.max(...bMean.map((v, c) => Math.abs(v - sMean[c]))) >= 12) return { kind: "colours", value: 0, text: "the colours differ" };
    }
    if (sDrawn > 0) {
      const ratio = bDrawn / sDrawn;
      if (ratio <= 0.85) return { kind: "lines", value: Math.round((ratio - 1) * 100), text: "the lines are thinner" };
      if (ratio >= 1.18) return { kind: "lines", value: Math.round((ratio - 1) * 100), text: "the lines are thicker" };
    }
    return { kind: "details", value: 0, text: "small parts of the drawing differ" };
  };

  // Why a graphic is not drawn the same, in words a builder can act on. same: the samePicture of the pair. Only what is
  // sure is said: when the pictures are not the same picture (same below the limit), the kind is "other".
  const reasonOf = (sCrop, bCrop, same, ref) => {
    const sd = drawingOf(sCrop, ref), bd = drawingOf(bCrop, ref);
    if (!sd || !bd) return null;
    const large = Math.min(sd.w, sd.h, bd.w, bd.h) >= limits.largeSide;
    const sure = same !== null && same !== undefined && same >= (large ? limits.sameLarge : limits.samePicture);
    if (!sure) return { kind: "other", value: 0, text: OTHER_TEXT };
    const wr = bd.w / sd.w, hr = bd.h / sd.h;
    const avg = (wr + hr) / 2;
    // The edge of a small drawing moves by about a pixel or two between the two pictures, so the two ratios may
    // disagree by 5 % plus two pixels of the smaller side (about 12 % for a 32 px logo, 5 % for a 320 px picture).
    const tol = 0.05 + 2 / Math.min(sd.w, sd.h, bd.w, bd.h);
    const uniform = Math.abs(wr - hr) / avg <= tol;
    if (uniform && Math.abs(avg - 1) >= 0.03) {
      const pct = Math.round(Math.abs(avg - 1) * 100) * Math.sign(avg - 1);
      return { kind: "size", value: pct, text: `the drawing is ${Math.abs(pct)} % ${pct > 0 ? "larger" : "smaller"}` };
    }
    if (uniform) {
      const dx = bd.x - sd.x, dy = bd.y - sd.y;
      const parts = [];
      if (Math.abs(dy) >= 2) parts.push(`${Math.abs(dy)} px ${dy > 0 ? "lower" : "higher"}`);
      if (Math.abs(dx) >= 2) parts.push(`${Math.abs(dx)} px ${dx > 0 ? "to the right" : "to the left"}`);
      if (parts.length) return { kind: "moved", value: Math.abs(dy) >= Math.abs(dx) ? dy : dx, text: `the drawing sits ${parts.join(" and ")}` };
      return sameSizeReason(sCrop, bCrop, ref);
    }
    return { kind: "squeezed", value: 0, text: `the drawing is squeezed: ${bd.w} x ${bd.h} px instead of ${sd.w} x ${sd.h} px` };
  };

  // Gradient boxes: the largest colour difference over an 8 x 8 grid of points that nothing covers on either side.
  // The 90th percentile of the differences, so that one edge of a photo that is a pixel off does not decide it.
  const fillOf = (sCrop, bCrop, sMask, bMask, w, h) => {
    const n = 12;
    const diffs = [];
    for (let gy = 0; gy < n; gy++) {
      for (let gx = 0; gx < n; gx++) {
        const x = Math.floor(((gx + 0.5) * w) / n), y = Math.floor(((gy + 0.5) * h) / n);
        const i = y * w + x;
        if (!sMask[i] || !bMask[i]) continue;
        const p = i * 4;
        diffs.push(Math.max(
          Math.abs(sCrop.data[p] - bCrop.data[p]),
          Math.abs(sCrop.data[p + 1] - bCrop.data[p + 1]),
          Math.abs(sCrop.data[p + 2] - bCrop.data[p + 2]),
        ));
      }
    }
    if (!diffs.length) return { steps: 0, mean: 0, points: 0 };
    diffs.sort((a, b) => a - b);
    const mean = diffs.reduce((t, v) => t + v, 0) / diffs.length;
    return { steps: diffs[Math.floor(0.9 * (diffs.length - 1))], mean, points: diffs.length };
  };

  // Graphics: the same picture with its size and place taken out. Both drawings are cut to the box around what
  // differs from the background (only when both sides have one background colour), the build drawing is drawn at the
  // source drawing's size, and the two are compared the same way. Null when the drawings cannot be told apart from
  // their background, or when their shapes differ by 25 % or more.
  const drawnSame = (sCtx, sBox, bCtx, bBox, ref) => {
    const sd = drawingOf(grab(sCtx, sBox, sBox[2], sBox[3]), ref);
    const bd = drawingOf(grab(bCtx, bBox, bBox[2], bBox[3]), ref);
    if (!sd || !bd) return null;
    const sRatio = sd.w / sd.h, bRatio = bd.w / bd.h;
    if (Math.abs(sRatio - bRatio) / sRatio >= 0.25) return null;
    const sC = grab(sCtx, [sBox[0] + sd.x, sBox[1] + sd.y, sd.w, sd.h], sd.w, sd.h);
    const bC = resampled(bCtx, [bBox[0] + bd.x, bBox[1] + bd.y, bd.w, bd.h], sd.w, sd.h);
    const whole = [0, 0, sd.w, sd.h];
    return samePictureOf(sC, bC, Uint8Array.from(sC.inside), Uint8Array.from(bC.inside), whole, whole).value;
  };

  // The source cut-out moved by (dx, dy) pixels, fractions allowed. It is read one pixel larger on every side from the page,
  // so the moved edge takes the real colours of the page; a pixel outside the page (alpha 0) adds no colour.
  // Pixel (x, y) takes the colour at (x - dx, y - dy), mixed linearly from the four pixels around it, weighted by alpha.
  const shiftedGrab = (ctx, box, w, h, dx, dy) => {
    const P = 1, W = w + 2 * P, H = h + 2 * P;
    const big = ctx.getImageData(box[0] - P, box[1] - P, W, H).data;
    const out = new Uint8Array(w * h * 4);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const sx = x + P - dx, sy = y + P - dy;
        const x0 = Math.floor(sx), y0 = Math.floor(sy), ax = sx - x0, ay = sy - y0;
        let r = 0, g = 0, b = 0, asum = 0;
        for (const [px, py, wt] of [[x0, y0, (1 - ax) * (1 - ay)], [x0 + 1, y0, ax * (1 - ay)], [x0, y0 + 1, (1 - ax) * ay], [x0 + 1, y0 + 1, ax * ay]]) {
          if (wt === 0 || px < 0 || py < 0 || px >= W || py >= H) continue;
          const i = (py * W + px) * 4, a = big[i + 3] / 255, k = wt * a;
          r += k * big[i]; g += k * big[i + 1]; b += k * big[i + 2]; asum += k;
        }
        const o = (y * w + x) * 4;
        if (asum > 0) { out[o] = Math.round(r / asum); out[o + 1] = Math.round(g / asum); out[o + 2] = Math.round(b / asum); }
        out[o + 3] = Math.round(asum * 255);
      }
    }
    return withInside({ w, h, data: out });
  };

  const analyse = (pair, sCtx, bCtx) => {
    const sBox = whole(pair.sBox), bBox = whole(pair.bBox);
    const sCovers = (pair.sCover || []).map(whole), bCovers = (pair.bCover || []).map(whole);
    const empty = (note) => ({ samePicture: null, closeUp: null, meanDiff: null, note, fill: null, fillSteps: null, why: null, whyKind: null, whyValue: null, drawn: null });
    if (sBox[2] < 1 || sBox[3] < 1 || bBox[2] < 1 || bBox[3] < 1) return empty("the box is empty");

    // Same size (within a few px): the build box is drawn at the source size. Otherwise both use the common top-left size.
    const similar = Math.abs(sBox[2] - bBox[2]) <= similarPx && Math.abs(sBox[3] - bBox[3]) <= similarPx;
    const w = similar ? sBox[2] : Math.min(sBox[2], bBox[2]);
    const h = similar ? sBox[3] : Math.min(sBox[3], bBox[3]);
    const sCrop = grab(sCtx, sBox, w, h);
    const bCrop = similar ? resampled(bCtx, bBox, w, h) : grab(bCtx, bBox, w, h);
    const sToPicture = (x, y, at) => { at[0] = sBox[0] + x; at[1] = sBox[1] + y; };
    const bToPicture = similar
      ? (x, y, at) => { at[0] = bBox[0] + ((x + 0.5) * bBox[2]) / w; at[1] = bBox[1] + ((y + 0.5) * bBox[3]) / h; }
      : (x, y, at) => { at[0] = bBox[0] + x; at[1] = bBox[1] + y; };
    const sMask = countMask(sCrop, sToPicture, sCovers);
    const bMask = countMask(bCrop, bToPicture, bCovers);

    const sInside = sCrop.inside.reduce((s, v) => s + v, 0), bInside = bCrop.inside.reduce((s, v) => s + v, 0);
    if (sInside === 0 || bInside === 0) return empty("the box is outside the picture");
    // The share counts only the pixels that lie inside both pictures: a box half outside the page is not hidden for that.
    let counted = 0, inBoth = 0;
    for (let i = 0; i < w * h; i++) {
      if (sCrop.inside[i] && bCrop.inside[i]) inBoth++;
      if (sMask[i] && bMask[i]) counted++;
    }
    if (inBoth === 0 || counted / inBoth < limits.minShare) return empty("other things lie on top of it");

    if (pair.kind === "fill") {
      // A different size is a problem of its own; the colours are compared over the part both boxes share.
      const f = fillOf(sCrop, bCrop, sMask, bMask, w, h);
      if (f.points < 4) return { ...empty("nothing is left to compare"), fill: null, fillSteps: null };
      return { samePicture: null, closeUp: null, meanDiff: round(f.mean), fill: round(Math.max(0, 1 - f.steps / fillSteps)), fillSteps: f.steps, note: null };
    }

    // The cut-outs start at the rounded place of each box (whole), so a drawing stands at x - round(x) inside its cut-out.
    // A box at a fraction of a pixel is drawn at another place than one at a whole pixel: the source is moved by the
    // difference of those offsets (dx; dy only for a picture, a text sits on whole pixels in y), at 0.1 px or more.
    // The comparison without a move comes first; a move is tried only when that score is under the close-up limit,
    // and the best score is kept, so no move can make a result worse.
    const offsetOf = (v) => v - Math.round(v);
    const dxO = offsetOf(pair.bBox[0]) - offsetOf(pair.sBox[0]);
    const dyO = pair.kind === "text" ? 0 : offsetOf(pair.bBox[1]) - offsetOf(pair.sBox[1]);
    const mx = Math.abs(dxO) >= 0.1 ? dxO : 0, my = Math.abs(dyO) >= 0.1 ? dyO : 0;
    let close = closeUpOf(sCrop, bCrop, sMask, bMask, w, h, pair.lines);
    if (mx || my) {
      const tried = [];
      if (mx) tried.push([mx, 0]);
      if (my) tried.push([0, my]);
      if (mx && my) tried.push([mx, my]);
      for (const [ax, ay] of tried) {
        if (close && close.score >= CLOSE_UP_LIMIT) break;
        const sC = shiftedGrab(sCtx, sBox, w, h, ax, ay);
        const sM = countMask(sC, sToPicture, sCovers);
        const c = closeUpOf(sC, bCrop, sM, bMask, w, h, pair.lines);
        if (c && (!close || c.score > close.score)) close = c;
      }
    }
    const result = { samePicture: null, closeUp: close ? round(close.score) : null, meanDiff: close ? round(close.meanDiff) : null, note: null, fill: null, fillSteps: null, why: null, whyKind: null, whyValue: null, drawn: null };

    if (pair.kind === "graphic") {
      // Each whole box for the cell comparison: the same crop as above when the sizes are alike.
      const sWhole = similar ? sCrop : grab(sCtx, sBox, sBox[2], sBox[3]);
      const bWhole = similar ? bCrop : grab(bCtx, bBox, bBox[2], bBox[3]);
      const sWholeMask = similar ? sMask : countMask(sWhole, sToPicture, sCovers);
      const bWholeMask = similar ? bMask : countMask(bWhole, bToPicture, bCovers);
      const same = samePictureOf(sWhole, bWhole, sWholeMask, bWholeMask, differingRegion(sWhole, sWholeMask), differingRegion(bWhole, bWholeMask));
      // Right picture, not right size: the drawings alone may score higher (see drawnSame).
      const drawn = drawnSame(sCtx, sBox, bCtx, bBox, known);
      const best = same.value === null ? drawn : drawn === null ? same.value : Math.max(same.value, drawn);
      // A source drawing with nothing drawn in the build's picture is not a low score: it cannot be measured.
      const emptyBuild = !blank(sWhole) && blank(bWhole);
      result.samePicture = emptyBuild || best === null ? null : round(best);
      result.note = emptyBuild ? limits.drawsNothing : same.note;
      // Both drawings as page boxes, when the background is known (the pictures of the graphics alone): the part where
      // something of the graphic is drawn, on each side. Null when a side draws nothing.
      if (known) {
        const sdk = drawingOf(grab(sCtx, sBox, sBox[2], sBox[3]), known), bdk = drawingOf(grab(bCtx, bBox, bBox[2], bBox[3]), known);
        result.drawn = sdk && bdk ? { s: [sBox[0] + sdk.x, sBox[1] + sdk.y, sdk.w, sdk.h], b: [bBox[0] + bdk.x, bBox[1] + bdk.y, bdk.w, bdk.h] } : null;
      }
      // Only a picture that fails the close-up is explained.
      if (result.closeUp !== null && result.closeUp < CLOSE_UP_LIMIT) {
        // The reason needs the build box at its own size, not drawn at the source size.
        const why = reasonOf(grab(sCtx, sBox, sBox[2], sBox[3]), grab(bCtx, bBox, bBox[2], bBox[3]), result.samePicture, known);
        result.why = why ? why.text : null;
        result.whyKind = why ? why.kind : null;
        result.whyValue = why ? why.value : null;
      }
    }
    // flat: a visitor sees nothing where the source has a drawing and the build box is one flat colour (for example white
    // on white). Only on the page pictures, not the graphics alone; the build box must not be hidden by a cover of more than half.
    if (!known) {
      const sInfo = flatInfo(sCrop, sMask), bInfo = flatInfo(bCrop, bMask);
      const hidden = bCovers.some((c) => {
        const ox = Math.max(0, Math.min(c[0] + c[2], bBox[0] + bBox[2]) - Math.max(c[0], bBox[0]));
        const oy = Math.max(0, Math.min(c[1] + c[3], bBox[1] + bBox[3]) - Math.max(c[1], bBox[1]));
        return (ox * oy) / (bBox[2] * bBox[3]) > 0.5;
      });
      if (sInfo.count >= 4 && !sInfo.flat && bInfo.count >= 4 && bInfo.flat && !hidden) result.flat = true;
    }
    return result;
  };

  return (async () => {
    const [sImg, bImg] = await Promise.all([load(sourceUrl), load(buildUrl)]);
    const sCtx = canvasOf(sImg), bCtx = canvasOf(bImg);
    const out = {};
    for (const pair of pairs) out[String(pair.s)] = analyse(pair, sCtx, bCtx);
    return out;
  })();
}

// Runs inside the helper page. Keep it self-contained.
function drawSheets({ sourceUrl, buildUrl, jobs }) {
  const load = (src) => new Promise((ok, fail) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = () => fail(new Error(`picture did not load: ${src}`));
    img.src = src;
  });
  const MAX = 700, PAD = 24, BAND = 28, GAP = 16;
  const whole = (box) => [Math.round(box[0]), Math.round(box[1]), Math.max(1, Math.round(box[2])), Math.max(1, Math.round(box[3]))];
  // One side: a panel with the label above it. Returns a canvas.
  const panel = (img, boxes, label, note) => {
    const c = document.createElement("canvas");
    const ctx = c.getContext("2d");
    const live = boxes.filter(Boolean).map(whole);
    if (!live.length) {
      c.width = 260; c.height = 120 + BAND;
      ctx.fillStyle = "#eee"; ctx.fillRect(0, BAND, c.width, c.height - BAND);
      ctx.fillStyle = "#333"; ctx.font = "14px sans-serif"; ctx.fillText(label, 6, 18);
      ctx.fillText(note ?? `not on the ${label}`, 12, BAND + 60);
      return c;
    }
    // The crop covers every box with the padding; a crop larger than MAX is scaled down, never cut.
    const x = Math.min(...live.map((b) => b[0])), y = Math.min(...live.map((b) => b[1]));
    const right = Math.max(...live.map((b) => b[0] + b[2])), bottom = Math.max(...live.map((b) => b[1] + b[3]));
    const x0 = Math.max(0, x - PAD), y0 = Math.max(0, y - PAD);
    const x1 = Math.min(img.naturalWidth, right + PAD), y1 = Math.min(img.naturalHeight, bottom + PAD);
    const cw = Math.max(1, x1 - x0), ch = Math.max(1, y1 - y0);
    const scale = Math.min(1, MAX / Math.max(cw, ch));
    c.width = Math.max(1, Math.round(cw * scale));
    c.height = Math.max(1, Math.round(ch * scale)) + BAND;
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(img, x0, y0, cw, ch, 0, BAND, c.width, c.height - BAND);
    // A thin red outline around each item.
    ctx.strokeStyle = "#e00000"; ctx.lineWidth = 1;
    for (const [bx, by, bw, bh] of live) ctx.strokeRect((bx - x0) * scale, BAND + (by - y0) * scale, bw * scale, bh * scale);
    ctx.fillStyle = "#222"; ctx.font = "14px sans-serif"; ctx.fillText(label, 4, 18);
    return c;
  };
  return (async () => {
    const [sImg, bImg] = await Promise.all([load(sourceUrl), load(buildUrl)]);
    return jobs.map((job) => {
      const sBoxes = job.sBoxes ?? (job.sBox ? [job.sBox] : []);
      const bBoxes = job.bBoxes ?? (job.bBox ? [job.bBox] : []);
      const left = panel(sImg, sBoxes, "source");
      const right = panel(bImg, bBoxes, "build", job.bNote);
      const out = document.createElement("canvas");
      out.width = left.width + GAP + right.width;
      out.height = Math.max(left.height, right.height);
      const ctx = out.getContext("2d");
      ctx.fillStyle = "#888"; ctx.fillRect(0, 0, out.width, out.height);
      ctx.drawImage(left, 0, 0);
      ctx.drawImage(right, left.width + GAP, 0);
      return out.toDataURL("image/png");
    });
  })();
}
