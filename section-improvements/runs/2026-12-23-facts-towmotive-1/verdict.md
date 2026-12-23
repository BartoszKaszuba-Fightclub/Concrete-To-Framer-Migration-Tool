# Verdict: towmotive 1440

REVERT

Candidate: `section-improvements/runs/2026-12-23-facts-towmotive-1/`
Baseline: `improvement-jobs/runs/2026-12-23-baseline-sections-towmotive-1/`
Clock: 55 s. Digest JSON opened: `digests/index.json` only.

## Floor

- Every baseline template y-range is still present within 1 px: pass. All 11 baseline ranges remain: 0–94, 94–1005, 1005–1795, 1795–2967, 2967–3867, 3867–4790, 4790–5791, 5791–6581, 6581–7198, 7198–7514, 7514–8116.
- An overlay the baseline kept stays an overlay: pass. Header `y 0 to 94` is still `Role: overlay`.
- Every digest id from the index is on one template or under Unlisted: pass. All 124 index ids are listed. Candidate Unlisted is `clip-03`; that id is also on the Altijd band.
- Page name comes from the stored title or the primary heading: pass. Name is `Home | TowMotive`, the stored title.
- Cards, buttons, and forms the builder already treats as components stay named on the Components line: fail. Hero dropped card `cmp-033`. Partner band dropped card `cmp-085`. Baseline hero cards were `cmp-033, cmp-034, cmp-035`. Candidate hero cards are `cmp-034, cmp-035`. Baseline partner cards were `cmp-085, cmp-087, cmp-088, cmp-089, cmp-090`. Candidate partner cards are `cmp-087, cmp-088, cmp-089, cmp-090`. Both ids remain on the Digests line.
- A baseline miss stays a miss: pass. Baseline listed `clip-03` on the Altijd band. Candidate still lists `clip-03` on that band.

## Miss

- Hero `Components` omits card `cmp-033`.
- Partner `Components` omits card `cmp-085`.
