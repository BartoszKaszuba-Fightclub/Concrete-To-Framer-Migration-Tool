# Verdict: towmotive 1440

REVERT

Candidate: `section-improvements/runs/2026-12-23-cards-towmotive-1/`
Baseline: `improvement-jobs/runs/2026-12-23-baseline-sections-towmotive-1/`
Clock: 120 s.

## Floor

- Every baseline template y-range is still present within 1 px: pass. All 11 baseline ranges remain: 0–94, 94–1005, 1005–1795, 1795–2967, 2967–3867, 3867–4790, 4790–5791, 5791–6581, 6581–7198, 7198–7514, 7514–8116.
- An overlay the baseline kept stays an overlay: pass. Header `y 0 to 94` is still `Role: overlay`.
- Every digest id from the index is on one template or under Unlisted: pass. All 124 index ids are listed. Candidate Unlisted is `none`.
- Page name comes from the stored title or the primary heading: pass. Name is `Home | TowMotive`, the stored title.
- Cards, buttons, and forms the builder already treats as components stay named on the Components line: fail. Hero dropped card `cmp-033`. Baseline hero cards were `cmp-033, cmp-034, cmp-035`. Candidate hero cards are `cmp-034, cmp-035`. `cmp-033` remains on the Digests line. Builder brief 02 creates Benefits Card from `cmp-033`, and result 02 records Benefits Card in folder Cards. Waitlist cards `cmp-074`–`cmp-083` are now named; builder brief 07 creates Waitlist Card from those ids. Partner USP cards `cmp-087`–`cmp-090` stay named. Product cards, model cards, and baseline buttons stay named.
- A baseline miss stays a miss: pass. Baseline Altijd `Components` named cards none while builder brief 05 creates Brand Card from `cmp-052`–`cmp-059`. Candidate still writes cards none on that band. Baseline waitlist cards none was a miss; candidate now names those cards.

## Miss

- Hero `Components` omits card `cmp-033`.
