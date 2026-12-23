# Verdict: zeppelin-cat 1440

KEEP

Candidate: `section-improvements/runs/2026-12-23-cards-zeppelin-cat-1/`
Baseline: `improvement-jobs/runs/2026-12-23-baseline-sections-zeppelin-cat-1/`
Clock: 136 s.

## Floor

- Every baseline template y-range is still present within 1 px: pass. All 9 baseline ranges remain: 0–1020, 1020–1838, 1838–3523, 3523–4307, 4307–5449, 5449–6393, 6393–6956, 6956–7614, 7614–8600. Candidate also writes overlay `y 0 to 108`.
- An overlay the baseline kept stays an overlay: pass. Baseline kept no overlay. Candidate writes header `Role: overlay` at `y 0 to 108`.
- Every digest id from the index is on one template or under Unlisted: pass. All 122 index ids are listed. Candidate Unlisted is `clip-01, cmp-024, cmp-026`. Header ids `cmp-001, cmp-021, cmp-022, cmp-023` sit on the overlay.
- Page name comes from the stored title or the primary heading: pass. Name is `Zeppelin Cat | De officiële Caterpillar dealer van Nederland`, the stored title.
- Cards, buttons, and forms the builder already treats as components stay named on the Components line: pass. Hero cards `cmp-030`–`cmp-034` and buttons `cmp-002`–`cmp-008` stay named. Machine cards `cmp-037`–`cmp-039` and buttons `cmp-009`–`cmp-011` stay named. Duurzame cards `cmp-040`–`cmp-042` and buttons `cmp-012`–`cmp-014` stay named. Inzicht card `cmp-044` and button `cmp-015` stay named. Vraagt cards `cmp-050`–`cmp-053` stay named; builder brief 06 names four cards. Samen card `cmp-054` and button `cmp-016` stay named. CTA button `cmp-017` stays named. Footer buttons `cmp-018`, `cmp-020` and form `cmp-019` stay named. Overlay names button `cmp-001`. Baseline also named `cmp-046` and `cmp-049` as cards; those digests wrap several headings, and the builder brief does not create card components from them.
- A baseline miss stays a miss: pass. Baseline missed the Contact overlay, sent header digests to Unlisted, and used page name `Voorraadactie`. Those were baseline misses. Candidate is no worse on those lines.

## Miss

none
