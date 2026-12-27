// The shared parts of the self-test: how one planted mistake is judged, and how its targets are picked.
// Used by selftest.mjs (mistakes in the data) and selftest-pages.mjs (mistakes in real pages and pictures).

// A thing counts as visible when a visitor sees at least this share of it.
export const VISIBLE = 0.02;
export const measureOf = (c) => c.id.split("|")[1];

// The judge of one planted mistake.
// before: Map check id -> the check on the unchanged data. checks: the checks after the change.
// t: s, sSet, prefix   the target: one source item, a set of source items, or the start of a check id
//    sec               the section of the target; a wrong check there counts as noticed
//    named             the measures that name this mistake
//    mayChange         measures that may change too, anywhere
//    near              { sec, measures }: measures that may change too, but only in this section
//    move              true when the mistake moves the target: a -there check then never names it
// Result: named      a check about the target, of a measure in `named`, became wrong or got another wrong value, and it is
//                    a problem of its own, or part of a problem that is about the target or was there before
//         noticed    a check about the target or in its section became wrong
//         roots      how many new problems the mistake gives
//         ids        the check ids of these new problems
//         alarms     new problems that have nothing to do with the mistake
export function judge(before, checks, t) {
  const has = (x) => x != null && ((t.s != null && x === t.s) || (t.sSet != null && t.sSet.has(x)));
  const related = (c) => has(c.s) || has(c.with) || (t.prefix != null && c.id.startsWith(t.prefix));
  const thereOk = (c) => !measureOf(c).endsWith("-there") || (t.named.includes(measureOf(c)) && !t.move);
  const now = new Map(checks.map((c) => [c.id, c]));
  const failedBefore = (id) => before.get(id)?.ok === false;
  const changed = checks.filter((c) => c.ok === false && (!failedBefore(c.id) || JSON.stringify(before.get(c.id).actual) !== JSON.stringify(c.actual)));
  // The check that explains this one, as in the report: the one it follows, or for a missing thing the one in `because`.
  // A cause that did not fail, or that is outside the scope of the review, explains nothing.
  const causeOf = (c) => [c.follows, c.because].find((id) => id != null && now.get(id)?.ok === false) ?? null;
  const roots = changed.filter((c) => !failedBefore(c.id) && causeOf(c) === null);
  const inProblem = (c) => causeOf(c) === null || failedBefore(causeOf(c)) || related(now.get(causeOf(c)));
  const nearby = (c) => t.near != null && c.section === t.near.sec && t.near.measures.includes(measureOf(c));
  return {
    named: changed.some((c) => related(c) && t.named.includes(measureOf(c)) && thereOk(c) && inProblem(c)),
    noticed: changed.some((c) => related(c) || (t.sec != null && c.section === t.sec)),
    roots: roots.length,
    ids: roots.map((c) => c.id),
    alarms: roots.filter((c) => !(t.mayChange ?? []).includes(measureOf(c)) && !nearby(c) && !(related(c) && t.named.includes(measureOf(c)))),
  };
}

// The visible things inside a box of the source, without the box itself.
export function insideOf(source, boxIndex) {
  const [x, y, w, h] = source.items[boxIndex].box;
  return source.items.map((it, s) => ({ it, s })).filter(({ it, s }) => s !== boxIndex && it.shown >= VISIBLE && !it.outside
    && it.box[0] >= x - 1 && it.box[1] >= y - 1 && it.box[0] + it.box[2] <= x + w + 1 && it.box[1] + it.box[3] <= y + h + 1).map(({ s }) => s);
}

// The smallest visible box of the source that holds an item, or null.
export function boxAround(source, s) {
  const [x, y, w, h] = source.items[s].box;
  const holds = source.items.map((it, k) => ({ it, k })).filter(({ it, k }) => k !== s && it.kind === "box" && it.shown >= VISIBLE && !it.outside
    && it.box[0] <= x + 1 && it.box[1] <= y + 1 && it.box[0] + it.box[2] >= x + w - 1 && it.box[1] + it.box[3] >= y + h - 1);
  return holds.sort((a, b) => a.it.box[2] * a.it.box[3] - b.it.box[2] * b.it.box[3])[0]?.k ?? null;
}

// Up to `n` targets, evenly over the list, each from a section that is not used yet when possible.
export function pickSpread(list, n, sectionOf) {
  const out = [];
  const used = new Set();
  for (const p of [0.2, 0.5, 0.8].slice(0, n)) {
    const start = Math.floor(p * list.length);
    const order = [...list.slice(start), ...list.slice(0, start)].filter((c) => !out.includes(c));
    const pick = order.find((c) => !used.has(sectionOf(c))) ?? order[0];
    if (!pick) break;
    used.add(sectionOf(pick));
    out.push(pick);
  }
  return out;
}
