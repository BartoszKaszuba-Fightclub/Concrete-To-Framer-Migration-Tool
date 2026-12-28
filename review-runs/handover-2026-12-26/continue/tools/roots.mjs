// node roots.mjs   in the six reviews: problems that look like a second name for one cause
import { readFileSync } from "node:fs";
const S = "/tmp/claude-1000/s/201658195381/scratchpad/" + (process.argv[2] ?? "before") + "/";
for (const n of ["A", "B", "tow-1", "tow-2", "zep-1", "zep-2"]) {
  const r = JSON.parse(readFileSync(S + n + "/review.json")), by = new Map(r.checks.map((c) => [c.id, c]));
  const bad = (s, m) => by.get(`${s}|${m}|`)?.ok === false;
  const tw = r.checks.filter((c) => c.measure === "text-width" && c.ok === false && !c.follows && ["font-size", "letter-spacing", "font", "font-weight", "words"].some((m) => bad(c.s, m)));
  const lh = r.checks.filter((c) => c.measure === "line-height" && c.ok === false && !c.follows && bad(c.s, "font-size"));
  const op = r.checks.filter((c) => c.measure === "one-part" && c.ok === false);
  const opMissing = op.filter((c) => r.checks.some((x) => x.component === c.component && x.measure.endsWith("-there") && x.ok === false) && !r.checks.some((x) => x.component === c.component && x.measure.endsWith("-there") && x.measure !== "box-there" && x.ok === true));
  const ov = r.checks.filter((c) => c.measure === "overlap" && c.ok === false && c.with == null);
  console.log(n.padEnd(6), "problems", r.findings.length, "| own text-width next to a failed font check", tw.length, "| own line-height next to a failed size", lh.length, "| one-part failed", op.length, "of which nothing of the copy is there", opMissing.length, "| overlap with an item that has no partner", ov.length, "| box-there failed", r.checks.filter((c) => c.measure === "box-there" && c.ok === false).length, "extra boxes", r.extra.filter((e) => e.kind === "box").length);
  for (const c of tw.slice(0, 4)) console.log("     ", c.id, c.expected, "->", c.actual, "size", by.get(c.s + "|font-size|").expected, "->", by.get(c.s + "|font-size|").actual, "spacing", by.get(c.s + "|letter-spacing|").expected, "->", by.get(c.s + "|letter-spacing|").actual);
}
