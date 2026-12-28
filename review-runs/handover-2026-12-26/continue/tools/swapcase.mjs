const S = "/tmp/claude-1000/s/201658195381/scratchpad";
const T = await import(`${S}/proto/scripts/review/selftest.mjs`);
const { match } = await import(`${S}/proto/scripts/review/lib/match.mjs`);
const { check } = await import(`${S}/proto/scripts/review/lib/checks.mjs`);
const say = (it) => it ? `${it.kind}${it.sub ? ":" + it.sub : ""} ${JSON.stringify(String(it.text ?? it.name ?? "").slice(0, 30))} [${it.box.map((v) => Math.round(v))}] ${it.kind === "box" ? JSON.stringify(it.fill) : ""}` : "-";
for (const [id, s0, from, to] of [["towmotive-2026-12-10/1440", 233, 226, 236], ["towmotive Framer build", 225, 220, 230]]) {
  const st = T.prepare(T.dataSets().find((d) => d.id === id));
  const def = T.TESTS.find((t) => t.name === "changed places with its neighbour");
  const job = def.candidates(st).find((j) => j.s === s0) ?? null;
  console.log(id, JSON.stringify(job));
  const { build } = def.plant(st, job);
  const m = match(st.source, build, st.scope);
  const w = m.whole ?? m;
  const by = new Map(w.pairs.map((p) => [p.s, p]));
  for (let s = from; s <= to; s++) {
    const p = by.get(s), q = st.bOfS.get(s);
    console.log(` s${s} ${say(st.source.items[s])}\n     before b${q} ${say(st.build.items[q])}\n     after  b${p?.b ?? "-"} ${p?.how ?? "MISSING"} ${say(build.items[p?.b])}`);
  }
  console.log(" missing", m.missing, "extra", m.extra.map((b) => `${b} ${say(build.items[b])}`));
}
