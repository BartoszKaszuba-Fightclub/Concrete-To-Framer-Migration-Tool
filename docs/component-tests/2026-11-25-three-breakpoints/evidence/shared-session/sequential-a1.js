const K = "a1"; const t = api.tree; const PAGE = "RqkPFxBqR", BOX = "jOvc4awJx";
const t0 = Date.now();
const mine = await t.insert("FrameNode", "sst" + K, { parent: PAGE, name: "sst-" + K, width: "100px", height: "50px" });
const id = mine.id ?? mine; let bad = 0;
for (let i = 0; i < 30; i++) {
  await t.patch(id, { name: `sst-${K}-${i}`, width: `${100 + i}px` });
  const n = await t.get(id); const nm = n.attributes?.name ?? n.name;
  if (nm !== `sst-${K}-${i}`) bad++;
}
let lost = 0;
for (let i = 0; i < 10; i++) {
  const b = await t.get(BOX); const c = parseInt(((b.attributes?.name ?? b.name).match(/count:(\d+)/) || [0, 0])[1]);
  await new Promise(r => setTimeout(r, 20));
  await t.patch(BOX, { name: `sst-box count:${c + 1}` });
}
const b = await t.get(BOX);
return { K, t0, t1: Date.now(), ms: Date.now() - t0, readBackMismatches: bad, boxAfter: b.attributes?.name ?? b.name };
