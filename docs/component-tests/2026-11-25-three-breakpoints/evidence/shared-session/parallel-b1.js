const K = "b1", START = 1796121041699; const t = api.tree; const PAGE = "RqkPFxBqR", BOX = "jOvc4awJx";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const waited = Math.max(0, START - Date.now()); if (waited > 240000) return { K, error: "start time too far", waited };
await sleep(waited);
const t0 = Date.now();
const mine = await t.insert("FrameNode", "sst" + K, { parent: PAGE, name: "sst-" + K, width: "100px", height: "50px" });
const id = mine.id ?? mine; let bad = 0; const seen = [];
for (let i = 0; i < 40; i++) {
  const b = await t.get(BOX); const c = parseInt(((b.attributes?.name ?? b.name).match(/count:(\d+)/) || [0, 0])[1]);
  seen.push(c);
  await sleep(250);
  await t.patch(BOX, { name: "sst-box count:" + (c + 1) });
  await t.patch(id, { name: "sst-" + K + "-" + i });
  const n = await t.get(id); if ((n.attributes?.name ?? n.name) !== "sst-" + K + "-" + i) bad++;
}
const b = await t.get(BOX);
return { K, waited, t0, t1: Date.now(), ms: Date.now() - t0, readBackMismatches: bad, countsSeen: seen.join(","), boxAfter: b.attributes?.name ?? b.name };
