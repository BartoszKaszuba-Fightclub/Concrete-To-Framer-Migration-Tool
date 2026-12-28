// In-page helpers shared by the Playwright scripts layout-capture.mjs and nav-capture.mjs.
// Each function is passed to page.evaluate, so it must not use anything from module scope.
// The cookie banner is dismissed the way scripts/generic-extractor/browser.js dismissConsent does it
// (reject or "necessary only" button inside the consent roots); that file is not imported or changed.

// ---------- runs in the page ----------
// Consent: same selectors, visibility rule, cover ratio and reject wording as browser.js.
export async function dismissConsentInPage() {
  const sel = ["[role='dialog']", "[aria-modal='true']", "[id*='cookie' i]", "[class*='cookie' i]", "[id*='consent' i]", "[class*='consent' i]", "[id*='onetrust' i]", "[id*='cookiebot' i]", "[id*='gdpr' i]"]
  const visible = el => { const s = getComputedStyle(el); if (s.display === "none" || s.visibility === "hidden" || s.visibility === "collapse" || Number(s.opacity) < 0.05) return false; const b = el.getBoundingClientRect(); return b.width > 0 && b.height > 0 }
  const cover = el => { const b = el.getBoundingClientRect(); const w = Math.max(0, Math.min(b.right, innerWidth) - Math.max(b.left, 0)), h = Math.max(0, Math.min(b.bottom, innerHeight) - Math.max(b.top, 0)); return (w * h) / (innerWidth * innerHeight) }
  const roots = () => {
    const out = new Set()
    for (const s of sel) for (const el of document.querySelectorAll(s)) if (visible(el)) out.add(el)
    for (const el of document.body.querySelectorAll("*")) { const st = getComputedStyle(el); if ((st.position === "fixed" || st.position === "sticky") && visible(el) && cover(el) >= 0.4) out.add(el) }
    return [...out]
  }
  const nameOf = el => (el.innerText || el.value || el.getAttribute("aria-label") || el.getAttribute("title") || "").replace(/\s+/g, " ").trim()
  const reject = /reject|decline|deny|dismiss|refuse|disagree|necessary|weiger|afwijzen|alleen noodzak|opt-?out|no thanks|nee bedankt|sluiten/i
  const clickable = "button, [role='button'], input[type='button'], input[type='submit'], a"
  const rs = roots()
  if (!rs.length) return "no-overlay"
  for (const r of rs) for (const el of [r, ...r.querySelectorAll(clickable)]) if (el.matches(clickable) && visible(el) && reject.test(nameOf(el))) {
    el.click()
    const end = Date.now() + 2000
    while (Date.now() < end) { if (!roots().some(x => cover(x) >= 0.4)) return "dismissed: " + nameOf(el); await new Promise(r => setTimeout(r, 50)) }
    return "overlay-remained"
  }
  return "no-dismiss-control"
}

// Scroll once through the page so lazy content and scroll effects reach their final layout (as the extractor's settle).
export async function settleInPage() {
  document.documentElement.style.scrollBehavior = "auto"
  for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight) { scrollTo(0, y); await new Promise(r => setTimeout(r, 120)) }
  scrollTo(0, 0)
  await new Promise(r => setTimeout(r, 300))
}
