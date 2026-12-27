// node alone-close.mjs <keep folder> <names>   For every picture: the normal close-up, and the close-up of the pictures alone, with the reason
import { readFileSync } from "node:fs";
const S = "/tmp/claude-1000/s/201658195381/scratchpad", L = S + "/proto2/scripts/review/lib";
const { launch } = await import(L + "/browser.mjs"); const { passesOf } = await import(L + "/graphics.mjs"); const { closeUps } = await import(L + "/pixels.mjs");
const [dir, names] = process.argv.slice(2); const b = await launch(); const lines = [];
await Promise.all(names.split(",").map(async (n) => {
  const d = `${dir}/${n}`, r = JSON.parse(readFileSync(d + "/review.json")), build = JSON.parse(readFileSync(d + "/build.json")), src = JSON.parse(readFileSync(`${S}/proto2/Database/review/${r.meta.site}/1440/source.json`));
  const ps = passesOf(src.items), pb = passesOf(build.items), groups = new Map(); const by = new Map(r.checks.map((c) => [c.id, c]));
  for (const c of r.checks.filter((c) => c.measure === "graphic-right" && c.b != null)) {
    const p = ps.pass.get(c.s), q = pb.pass.get(c.b); if (p === undefined || q === undefined) continue;
    const k = p + "|" + q; if (!groups.has(k)) groups.set(k, []); groups.get(k).push({ s: c.s, b: c.b, kind: "graphic", sBox: src.items[c.s].box, bBox: build.items[c.b].box, sCover: [], bCover: [] });
  }
  for (const [k, pairs] of groups) {
    const [p, q] = k.split("|"), got = await closeUps(b, `${d}/graphics/source-${+p + 1}.png`, `${d}/graphics/build-${+q + 1}.png`, pairs);
    for (const x of pairs) { const g = got[String(x.s)], c = by.get(`${x.s}|close-up|`), it = src.items[x.s];
      const flag = (c?.ok === false) !== (g.closeUp !== null && g.closeUp < 0.9) ? " <>" : "";
      if (c?.ok === false || (g.closeUp !== null && g.closeUp < 0.9)) lines.push(`${n} ${x.s} ${(it.name ?? it.sub ?? "").slice(0, 26)} ${it.box.slice(2).map(Math.round).join("x")} normal ${c?.actual} ${c?.follows ? "<- " + c.follows : c?.ok === false ? "ROOT" : ""} | alone ${g.closeUp?.toFixed(2)} ${g.why ?? ""}${flag}`); }
  }
}));
await b.close(); console.log(lines.sort().join("\n"));
