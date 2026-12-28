// node dump-pairs.mjs <root> <kept> <name>  -> JSON for unreported.py: the pairs, the failed measures of each item and section
import { readFileSync } from "node:fs"; import { resolve } from "node:path";
const [root, kept, n] = process.argv.slice(2); const J = (p) => JSON.parse(readFileSync(p));
const { match } = await import(resolve(root, "scripts/review/lib/match.mjs"));
const r = J(`${kept}/${n}/review.json`), b = J(`${kept}/${n}/build.json`), s = J(resolve(root, `Database/review/${r.meta.site}/1440/source.json`));
const m = match(s, b, r.meta.scope?.length ? r.meta.scope : null);
const EDIT = new Set(["layer-name", "text-style", "colour-style", "one-part", "heading", "link", "native", "speed", "alt"]);
const failed = {}, sections = {};
for (const c of r.checks) { if (c.ok !== false || EDIT.has(c.measure)) continue; if (c.s != null) (failed[c.s] ??= []).push(c.measure); else if (c.section) (sections[c.section] ??= []).push(c.measure); }
const low = (x) => ({ i: x.i, kind: x.kind, sub: x.sub, box: x.box, shown: x.shown, outside: !!x.outside, section: x.section, name: (x.text ?? x.name ?? "").slice(0, 40), fixed: !!x.fixed });
process.stdout.write(JSON.stringify({ pairs: m.pairs.map((p) => [p.s, p.b]), frames: m.frames, extra: (r.extra ?? []).map((e) => e.b), s: s.items.map(low), b: b.items.map(low), failed, failedSections: sections, scope: r.meta.scope ?? null, sections: s.frames.filter((f) => f.type === "section").map((f) => ({ id: f.id, box: f.box })) }));
