// Opens a live page or a frozen copy in Chromium and waits until its layout stops moving.
// Used by freeze.mjs, lib/frozen.mjs and, later, review.mjs. Not run on its own.
//
//   import { launch, openLive, settle } from "./lib/browser.mjs";
//   const browser = await launch();
//   const { page, stable } = await openLive(browser, "https://example.com/", 1440);
//   await page.context().close();
//
// Why --font-render-hinting=none: without it Linux rounds letter widths, so text wraps in other
// places and the same page measures 926 px instead of 899 px.

import { chromium } from "playwright";

export function launch() {
  return chromium.launch({ args: ["--font-render-hinting=none"] });
}

// Opens a live page at `width` x 900 and settles it. Throws with the HTTP status when it is 400 or higher.
export async function openLive(browser, url, width) {
  const context = await browser.newContext({ viewport: { width, height: 900 }, deviceScaleFactor: 1 });
  try {
    const page = await context.newPage();
    const response = await page.goto(url, { waitUntil: "load", timeout: 60000 });
    const status = response ? response.status() : 0;
    if (status >= 400) throw new Error(httpMessage(url, status));
    const { stable } = await settle(page);
    return { page, stable };
  } catch (error) {
    await context.close().catch(() => {});
    throw error;
  }
}

function httpMessage(url, status) {
  if (status === 404 || status === 401) {
    return `The branch preview is not published at ${url} (HTTP ${status}). ` +
      "Publish the branch preview first (scripts/framer/publish-preview.js), then run this again.";
  }
  return `The page at ${url} answered HTTP ${status}.`;
}

// Scrolls the whole page once so lazy parts load, then waits until the layout is still.
// Returns { stable }. Stable is false when the layout was still moving after 4 s.
export async function settle(page) {
  return page.evaluate(async () => {
    const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
    document.documentElement.style.scrollBehavior = "auto";
    if (document.body) document.body.style.scrollBehavior = "auto";
    for (const img of document.querySelectorAll('img[loading="lazy"]')) img.loading = "eager";

    for (let y = 0; y < document.documentElement.scrollHeight; y += 700) {
      window.scrollTo(0, y);
      await wait(100);
    }
    window.scrollTo(0, 0);
    await document.fonts.ready;

    // A font that a drawn text uses may still be on its way when fonts.ready has resolved (an icon font with
    // font-display: block shows nothing until it is loaded). So every font that a rendered text uses is loaded
    // with the characters it draws, at most 5 s, before the picture is taken.
    const fontsOf = new Map();
    const addChars = (font, text) => {
      if (!text) return;
      if (!fontsOf.has(font)) fontsOf.set(font, new Set());
      for (const ch of text) if (ch.trim()) fontsOf.get(font).add(ch);
    };
    // the text of a generated ::before or ::after: a quoted CSS string with its escapes (\f078 and the like)
    const contentText = (value) => {
      const m = /^"(.*)"$/s.exec(value) || /^'(.*)'$/s.exec(value);
      if (!m) return "";
      return m[1].replace(/\\([0-9a-fA-F]{1,6})\s?|\\(.)/g, (_, hex, ch) => (hex ? String.fromCodePoint(parseInt(hex, 16)) : ch));
    };
    const fontOf = (cs) => `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    for (const el of document.body ? document.body.querySelectorAll("*") : []) {
      if (el.getClientRects().length === 0) continue;
      const cs = getComputedStyle(el);
      let own = "";
      for (const n of el.childNodes) if (n.nodeType === Node.TEXT_NODE) own += n.textContent;
      addChars(fontOf(cs), own);
      for (const pseudo of ["::before", "::after"]) {
        const ps = getComputedStyle(el, pseudo);
        if (ps.content && ps.content !== "none" && ps.content !== "normal") addChars(fontOf(ps), contentText(ps.content));
      }
    }
    await Promise.race([
      Promise.all([...fontsOf].map(([font, chars]) => {
        try { return document.fonts.load(font, [...chars].join("")).catch(() => {}); } catch (error) { return Promise.resolve(); }
      })),
      wait(5000),
    ]);
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));

    const pending = [...document.images].filter((img) => !img.complete);
    await Promise.race([
      Promise.all(pending.map((img) => new Promise((resolve) => {
        img.addEventListener("load", resolve, { once: true });
        img.addEventListener("error", resolve, { once: true });
      }))),
      wait(8000),
    ]);

    // CSS transitions and animations still running (a fade-in, for example) change what a visitor sees.
    // Wait for them to finish, at most 2 s, so the picture and the collected items show the end state.
    await Promise.race([
      Promise.all(document.getAnimations().map((anim) => anim.finished.catch(() => {}))),
      wait(2000),
    ]);

    const reading = () => {
      let sum = 0;
      for (const el of document.querySelectorAll("*")) {
        const box = el.getBoundingClientRect();
        sum += box.x + box.y + box.width + box.height;
      }
      return `${document.documentElement.scrollHeight}:${sum.toFixed(2)}`;
    };
    const until = Date.now() + 4000;
    let previous = reading();
    while (Date.now() < until) {
      await wait(150);
      const current = reading();
      if (current === previous) return { stable: true };
      previous = current;
    }
    return { stable: false };
  });
}
