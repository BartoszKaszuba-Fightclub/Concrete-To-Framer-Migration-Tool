// node part2.mjs <site>   page mistakes with transitions off: every new root problem per mistake
import { readFileSync } from "node:fs";
const R = "/home/bartosz/Concrete-To-Framer-Migration-Tool/";
const L = "/tmp/claude-1000/s/201658195381/scratchpad/proto/scripts/review/lib/";
const { launch } = await import(L + "browser.mjs"); const { openFrozen, readNodes } = await import(L + "frozen.mjs");
const { collect } = await import(L + "collect.mjs"); const { match } = await import(L + "match.mjs"); const { check } = await import(L + "checks.mjs");
const text = readFileSync(R + "scripts/review/selftest.mjs", "utf8");
const cut = (a, b) => text.slice(text.indexOf(a), text.indexOf(b));
const PAGE_MISTAKES = eval(cut("const PAGE_MISTAKES = [", "// Runs in the page: applies one change").replace("const PAGE_MISTAKES =", "(").replace(/;\s*$/, ")"));
const applyPageChange = eval("(" + cut("function applyPageChange(args)", "function restorePageChange") + ")");
const restorePageChange = eval("(" + cut("function restorePageChange(args)", "async function partTwo") + ")");
const site = process.argv[2] ?? "towmotive", dir = `${R}Database/review/${site}/1440`;
const source = JSON.parse(readFileSync(dir + "/source.json")), ids = readNodes(dir);
const browser = await launch();
const { page } = await openFrozen(browser, dir);
await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; }" });
const first = await page.evaluate(collect, { ids, mark: true });
const base = check(source, first, match(source, first, null), null, {});
const before = new Map(base.map((c) => [c.id, c.ok]));
console.log(site, "failed on the unchanged page:", base.filter((c) => c.ok === false).length);
console.log("loaded fonts:", first.page.fonts.filter((f) => f.status === "loaded").map((f) => `${f.family} ${f.weight} ${f.style}`).join("; "));
const say = (s) => { const it = source.items[s]; return it ? `${s} ${it.kind} ${JSON.stringify((it.text ?? it.name ?? "").slice(0, 18))} sec ${it.section}` : "-"; };
for (const m of PAGE_MISTAKES) {
  const cands = first.items.map((it, b) => ({ it, b })).filter(({ it }) => it.kind === m.kind && it.sub !== "pseudo" && it.shown >= 0.02 && !it.outside && (m.needs !== "lower" || /[a-z]/.test(it.text || "")));
  const picks = [...new Set([0.2, 0.5, 0.8].map((p) => cands[Math.floor(p * cands.length)].b))];
  console.log(`\n== ${m.name} (expect ${m.expect})`);
  for (const b of picks) {
    const change = await page.evaluate(applyPageChange, { attr: `data-rv-${m.kind}`, index: b, op: m.op });
    if (change.missing) { console.log("  no element", b); continue; }
    const cur = await page.evaluate(collect, { ids, mark: false });
    await page.evaluate(restorePageChange, { attr: `data-rv-${m.kind}`, index: b, old: change.old });
    const checks = check(source, cur, match(source, cur, null), null, {});
    const bad = checks.filter((c) => c.ok === false && before.get(c.id) !== false), roots = bad.filter((c) => !c.follows);
    console.log(`  [${say(b)}] new failures ${bad.length}, roots ${roots.length}: ` + roots.slice(0, 7).map((c) => `${c.id}${c.with != null ? " with " + c.with : ""} (sec ${c.section}) ${String(c.expected).slice(0, 16)} -> ${String(c.actual).slice(0, 22)}`).join("; "));
  }
}
const last = await page.evaluate(collect, { ids, mark: false });
console.log("\nlast equals first:", JSON.stringify(last.items) === JSON.stringify(first.items));
await browser.close();
