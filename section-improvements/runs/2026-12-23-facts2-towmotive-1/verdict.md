# Verdict: towmotive 1440

REVERT

Candidate: `section-improvements/runs/2026-12-23-facts2-towmotive-1/`
Baseline: `section-improvements/runs/2026-12-23-hero-cards-towmotive-2/`
Clock: 79 s.

## Floor

- Every baseline template y-range is still present within 1 px: pass. All 11 baseline ranges remain: 0–94, 94–1005, 1005–1795, 1795–2967, 2967–3867, 3867–4790, 4790–5791, 5791–6581, 6581–7198, 7198–7514, 7514–8116.
- An overlay the baseline kept stays an overlay: pass. Header `y 0 to 94` is still `Role: overlay`.
- Every digest id from the index is on one template or under Unlisted: pass. All 124 index ids are listed. Candidate Unlisted is `clip-03`.
- Page name comes from the stored title or the primary heading: pass. Name is `Home | TowMotive`, the stored title.
- Cards, buttons, and forms the builder already treats as components stay named on the Components line: fail. Footer dropped card `cmp-093`. Baseline footer cards were `cmp-093`. Candidate footer writes `cards none`. `cmp-093` remains on the Digests line. Hero cards `cmp-032`–`cmp-035`, product cards `cmp-043`–`cmp-048`, model cards `cmp-062`–`cmp-069`, waitlist cards `cmp-074`–`cmp-083`, partner cards `cmp-087`–`cmp-090`, and all baseline buttons stay named.
- A baseline miss stays a miss: pass. Baseline had no floor miss on this site. Candidate holds the same bands, overlay, digest coverage, and page name.

## Miss

- Footer `Components` omits card `cmp-093`.
