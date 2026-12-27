// Records one captured page as a frozen copy and opens the copy again with no network.
// recordFrozen() reads the live site once. openFrozen() replays the folder and aborts every
// request that is not in it. Used by freeze.mjs. Not run on its own.
//
// Why no HAR file: a HAR replay with offline: true hung. Here every request is answered from
// the folder or aborted, and the service workers are blocked.
//
// The folder holds page.html (the saved DOM, copied byte for byte), files.json and files/
// (every style sheet, font and picture the page asked for), and frozen.json (the page URL and
// width, which openFrozen needs). frozen.json is an extra file the contract does not list.

import { readFileSync, writeFileSync, existsSync, mkdirSync, copyFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join, resolve, dirname, basename, extname } from "node:path";
import { fileURLToPath } from "node:url";
import { settle } from "./browser.mjs";

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");

// Requests the frozen copy never needs. They are aborted in both recording and replay.
const ABORT_TYPES = new Set(["script", "media", "fetch", "xhr", "ping", "websocket", "eventsource"]);

const EXT_TYPE = {
  ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp",
  ".gif": "image/gif", ".svg": "image/svg+xml", ".avif": "image/avif",
  ".css": "text/css", ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf", ".otf": "font/otf",
};
const TYPE_EXT = {
  "image/png": ".png", "image/jpeg": ".jpg", "image/webp": ".webp", "image/gif": ".gif",
  "image/avif": ".avif", "image/svg+xml": ".svg", "text/css": ".css", "font/woff2": ".woff2",
  "font/woff": ".woff", "font/ttf": ".ttf", "font/otf": ".otf",
};

// Removes the #fragment so the same file has the same key however it was asked for.
export function normalise(url) {
  try {
    const u = new URL(url);
    u.hash = "";
    return u.href;
  } catch {
    return url;
  }
}

// The image type from the first bytes. Returns null when the bytes are not a known picture.
export function sniffImage(bytes) {
  const b = bytes;
  if (b.length >= 4 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "image/png";
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b.length >= 4 && b.toString("latin1", 0, 4) === "GIF8") return "image/gif";
  if (b.length >= 12 && b.toString("latin1", 0, 4) === "RIFF" && b.toString("latin1", 8, 12) === "WEBP") return "image/webp";
  if (b.length >= 12 && b.toString("latin1", 4, 8) === "ftyp" && /avi[fs]/.test(b.toString("latin1", 8, 12))) return "image/avif";
  const head = b.toString("utf8", 0, Math.min(b.length, 600)).replace(/^\uFEFF/, "").trimStart();
  if (head.startsWith("<") && /<svg[\s>]/i.test(head)) return "image/svg+xml";
  return null;
}

// Picks the content type: a picture's own bytes first, then the server's header, then the extension.
// `name` is a URL or a file path; only its extension is used.
function typeFor(name, headerType, bytes, isImage) {
  if (isImage) {
    const sniffed = sniffImage(bytes);
    if (sniffed) return sniffed;
  }
  const header = (headerType || "").split(";")[0].trim().toLowerCase();
  if (header && header !== "application/octet-stream") return header;
  const ext = extname(String(name).split(/[?#]/)[0]).toLowerCase();
  return EXT_TYPE[ext] || "application/octet-stream";
}

// The last path part of a URL, decoded, without the query. Null when there is none.
function lastPart(url) {
  try {
    const part = new URL(url).pathname.split("/").filter(Boolean).pop();
    return part ? decodeURIComponent(part) : null;
  } catch {
    return null;
  }
}

// Reads assets.json and finds the capture's own file for each picture: the file name of usablePath in
// <capture>/assets/. The path itself is only the second choice. It leads to the newest capture of the site, where the
// same name (asset-2.png) can be another picture.
function assetIndex(capture) {
  const raw = JSON.parse(readFileSync(join(capture, "assets.json"), "utf8"));
  const list = [];
  for (const entry of raw) {
    if (!entry.originalUrl || entry.originalUrl.startsWith("data:")) continue;
    let file = join(capture, "assets", basename(entry.usablePath));
    if (!existsSync(file)) file = resolve(REPO, entry.usablePath);
    if (!existsSync(file)) continue;
    list.push({ originalUrl: entry.originalUrl, file, last: lastPart(entry.originalUrl) });
  }
  list.sort((a, b) => (a.originalUrl < b.originalUrl ? -1 : a.originalUrl > b.originalUrl ? 1 : 0));
  return { list, byUrl: new Map(list.map((a) => [a.originalUrl, a])) };
}

// The capture's file for an asked picture URL, or null. Order: exact URL, then the same last path part,
// then an original URL that the asked URL contains (resize services do that; the longest one wins).
function matchAsset(asked, index) {
  const exact = index.byUrl.get(asked);
  if (exact) return exact;
  const last = lastPart(asked);
  if (last) {
    const same = index.list.find((a) => a.last === last);
    if (same) return same;
  }
  let best = null;
  for (const a of index.list) {
    if (asked.includes(a.originalUrl) && (!best || a.originalUrl.length > best.originalUrl.length)) best = a;
  }
  return best;
}

// Runs in every document of the frozen copy, before the page's own script (which is aborted).
// A picture that the site's script would fill in from data-src, data-srcset or data-sizes gets those
// addresses as src, srcset and sizes. The copy stays the saved DOM; only this init script changes it.
export function lazyPictures() {
  const copy = () => {
    for (const el of document.querySelectorAll("img, source")) {
      for (const [from, to] of [["data-src", "src"], ["data-srcset", "srcset"], ["data-sizes", "sizes"]]) {
        const value = el.getAttribute(from);
        if (value && !el.hasAttribute(to)) el.setAttribute(to, value);
      }
    }
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", copy, { once: true });
  else copy();
}

// Records the page. Writes page.html, files/, files.json, nodes.json and frozen.json into `out`.
// Returns { files, bytes } for the files written.
export async function recordFrozen({ browser, capture, snapshot, out, width }) {
  const structure = JSON.parse(readFileSync(join(capture, "structure.json"), "utf8"));
  const pageUrl = normalise(structure.url);
  const assets = assetIndex(capture);
  mkdirSync(join(out, "files"), { recursive: true });
  copyFileSync(snapshot, join(out, "page.html"));
  const html = readFileSync(snapshot);

  const store = new Map(); // normalised URL -> { bytes, type }
  writeFileSync(join(out, "nodes.json"), JSON.stringify(
    Object.entries(structure.nodes).map(([id, n]) => [id, n.selector]),
  ) + "\n");
  const context = await browser.newContext({ viewport: { width, height: 900 }, deviceScaleFactor: 1, serviceWorkers: "block" });
  await context.addInitScript(lazyPictures);
  try {
    const page = await context.newPage();
    await page.routeWebSocket(/.*/, (ws) => ws.close());
    await page.route("**/*", async (route) => {
      try {
        await answerRecord(route, page, { pageUrl, html, assets, store });
      } catch {
        await route.abort().catch(() => {});
      }
    });
    await page.goto(structure.url, { waitUntil: "load", timeout: 90000 });
    await settle(page);

    const drawn = await measureDrawn(page);
    const maxDrawn = new Map();
    for (const [url, w, h] of drawn) {
      const key = normalise(url);
      const cur = maxDrawn.get(key) || { w: 0, h: 0 };
      maxDrawn.set(key, { w: Math.max(cur.w, w), h: Math.max(cur.h, h) });
    }

    // Replace every raster picture by the small SVG. SVG pictures are kept unchanged.
    const helper = await context.newPage();
    await helper.goto("about:blank");
    for (const [key, entry] of [...store.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1))) {
      if (!entry.type.startsWith("image/") || entry.type === "image/svg+xml") continue;
      const d = maxDrawn.get(key) || { w: 0, h: 0 };
      const made = await helper.evaluate(convertRaster, {
        b64: entry.bytes.toString("base64"), type: entry.type, maxW: d.w, maxH: d.h,
      });
      const useWebp = made.webpBytes < entry.bytes.length;
      const mime = useWebp ? "image/webp" : entry.type;
      const data = useWebp ? made.webp : entry.bytes.toString("base64");
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${made.nw}" height="${made.nh}" viewBox="0 0 ${made.nw} ${made.nh}">` +
        `<image width="${made.nw}" height="${made.nh}" preserveAspectRatio="none" href="data:${mime};base64,${data}"/></svg>`;
      store.set(key, { bytes: Buffer.from(svg, "utf8"), type: "image/svg+xml" });
    }
    await helper.close();
  } finally {
    await context.close();
  }

  const files = {};
  let bytes = 0;
  for (const key of [...store.keys()].sort()) {
    const entry = store.get(key);
    const name = createHash("sha256").update(entry.bytes).digest("hex").slice(0, 24) + (TYPE_EXT[entry.type] || ".bin");
    const path = join(out, "files", name);
    if (!existsSync(path)) writeFileSync(path, entry.bytes);
    files[key] = { file: `files/${name}`, type: entry.type };
    bytes += entry.bytes.length;
  }
  writeFileSync(join(out, "files.json"), JSON.stringify(files, null, 1) + "\n");
  writeFileSync(join(out, "frozen.json"), JSON.stringify({
    url: pageUrl, width, capture: relative(capture), recordedAt: new Date().toISOString(),
  }, null, 1) + "\n");
  return { files: Object.keys(files).length, bytes };
}

function relative(path) {
  return path.startsWith(REPO + "/") ? path.slice(REPO.length + 1) : path;
}

// The route handler while recording. Sub-frames and scripts are aborted; the main page is answered
// with the snapshot; pictures come from the capture when it has them; everything else comes from the
// network and is kept.
async function answerRecord(route, page, { pageUrl, html, assets, store }) {
  const req = route.request();
  const isMain = req.frame() === page.mainFrame();
  if (req.isNavigationRequest() || req.resourceType() === "document") {
    if (isMain && req.isNavigationRequest() && normalise(req.url()) === pageUrl) {
      return route.fulfill({ status: 200, contentType: "text/html; charset=utf-8", body: html });
    }
    return route.abort();
  }
  if (!isMain) return route.abort();
  const type = req.resourceType();
  if (ABORT_TYPES.has(type)) return route.abort();

  const key = normalise(req.url());
  if (store.has(key)) return fulfillFrom(route, store.get(key));

  if (type === "image") {
    const asset = matchAsset(req.url(), assets);
    if (asset) {
      const bytes = readFileSync(asset.file);
      const entry = { bytes, type: typeFor(asset.file, "", bytes, true) };
      store.set(key, entry);
      return fulfillFrom(route, entry);
    }
  }

  const response = await route.fetch({ maxRedirects: 20, timeout: 30000 });
  if (response.status() < 200 || response.status() >= 300) return route.abort();
  const bytes = await response.body();
  const type2 = typeFor(req.url(), response.headers()["content-type"], bytes, type === "image");
  const entry = { bytes, type: type2 };
  store.set(key, entry);
  return fulfillFrom(route, entry);
}

function fulfillFrom(route, entry) {
  return route.fulfill({
    status: 200,
    headers: { "content-type": entry.type, "access-control-allow-origin": "*" },
    body: entry.bytes,
  });
}

// Runs in the helper page. Decodes a raster picture, works out the size it needs and returns a WebP
// of that size (quality 0.92). The picture is never made larger than its natural size.
async function convertRaster({ b64, type, maxW, maxH }) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const bitmap = await createImageBitmap(new Blob([bytes], { type }));
  const nw = bitmap.width, nh = bitmap.height;
  const k = Math.min(1, Math.max(maxW / nw, maxH / nh));
  const tw = Math.max(1, Math.min(nw, Math.ceil(nw * k)));
  const th = Math.max(1, Math.min(nh, Math.ceil(nh * k)));
  const canvas = new OffscreenCanvas(tw, th);
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bitmap, 0, 0, tw, th);
  const blob = await canvas.convertToBlob({ type: "image/webp", quality: 0.92 });
  const out = new Uint8Array(await blob.arrayBuffer());
  let s = "";
  for (let i = 0; i < out.length; i += 0x8000) s += String.fromCharCode.apply(null, out.subarray(i, i + 0x8000));
  return { nw, nh, webp: btoa(s), webpBytes: out.length, origBytes: bytes.length };
}

// Runs in the page. Every picture URL with the largest size it is drawn at, as [url, w, h] in CSS px.
// The size is the box size, or the picture scale for a cover fill, so it can only be too large, never too small.
async function measureDrawn(page) {
  return page.evaluate(() => {
    const out = [];
    const abs = (u) => { try { return new URL(u, document.baseURI).href; } catch { return null; } };
    const urlsIn = (css) => {
      const found = [];
      const re = /url\((['"]?)(.*?)\1\)/g;
      let m;
      while ((m = re.exec(css))) found.push(m[2]);
      return found;
    };
    const add = (url, w, h) => { const u = url && abs(url); if (u && w > 0 && h > 0) out.push([u, w, h]); };
    for (const img of document.querySelectorAll("img")) {
      const b = img.getBoundingClientRect();
      add(img.currentSrc || img.src, b.width, b.height);
    }
    for (const im of document.querySelectorAll("svg image")) {
      const b = im.getBoundingClientRect();
      add(im.getAttribute("href") || im.getAttribute("xlink:href"), b.width, b.height);
    }
    const props = ["background-image", "mask-image", "-webkit-mask-image"];
    for (const el of document.querySelectorAll("*")) {
      const cs = getComputedStyle(el);
      const b = el.getBoundingClientRect();
      for (const p of props) for (const u of urlsIn(cs.getPropertyValue(p))) add(u, b.width, b.height);
      for (const pseudo of ["::before", "::after"]) {
        const ps = getComputedStyle(el, pseudo);
        if (ps.content === "none" || ps.display === "none") continue;
        const w = parseFloat(ps.width) || b.width;
        const h = parseFloat(ps.height) || b.height;
        for (const p of props) for (const u of urlsIn(ps.getPropertyValue(p))) add(u, w, h);
      }
    }
    return out;
  });
}

// The [nodeId, selector] list collect needs, read from the copy itself (no capture needed).
export function readNodes(dir) {
  return JSON.parse(readFileSync(join(dir, "nodes.json"), "utf8"));
}

// Opens a frozen copy at its own URL, with every request answered from the folder or aborted.
// Returns { page, stable }. Close it with page.context().close().
export async function openFrozen(browser, dir) {
  const info = JSON.parse(readFileSync(join(dir, "frozen.json"), "utf8"));
  const files = JSON.parse(readFileSync(join(dir, "files.json"), "utf8"));
  const html = readFileSync(join(dir, "page.html"));
  const pageUrl = normalise(info.url);
  const cache = new Map();
  const context = await browser.newContext({
    viewport: { width: info.width, height: 900 }, deviceScaleFactor: 1, serviceWorkers: "block",
  });
  await context.addInitScript(lazyPictures);
  try {
    const page = await context.newPage();
    await page.routeWebSocket(/.*/, (ws) => ws.close());
    await page.route("**/*", (route) => {
      const req = route.request();
      const key = normalise(req.url());
      if (req.isNavigationRequest() && req.frame() === page.mainFrame() && key === pageUrl) {
        return route.fulfill({ status: 200, contentType: "text/html; charset=utf-8", body: html });
      }
      const hit = Object.prototype.hasOwnProperty.call(files, key) ? files[key] : null;
      if (hit && req.frame() === page.mainFrame()) {
        if (!cache.has(hit.file)) cache.set(hit.file, readFileSync(join(dir, hit.file)));
        return route.fulfill({
          status: 200,
          headers: { "content-type": hit.type, "access-control-allow-origin": "*" },
          body: cache.get(hit.file),
        });
      }
      return route.abort();
    });
    await page.goto(info.url, { waitUntil: "load", timeout: 90000 });
    const { stable } = await settle(page);
    return { page, stable };
  } catch (error) {
    await context.close().catch(() => {});
    throw error;
  }
}
