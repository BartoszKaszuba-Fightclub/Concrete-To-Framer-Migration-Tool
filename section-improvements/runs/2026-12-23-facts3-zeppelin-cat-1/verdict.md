# Verdict: zeppelin-cat 1440

REVERT

Candidate: `section-improvements/runs/2026-12-23-facts3-zeppelin-cat-1/`
Baseline: `section-improvements/runs/2026-12-23-hero-cards-zeppelin-cat-2/`
Clock: 93 s.

## Floor

- Every baseline template y-range is still present within 1 px: fail. Overlay `0–108` remains. Flow bands remain: 0–1020, 1020–1838, 1838–3523, 3523–4307, 4307–5449, 7614–8600. Baseline `Uw Bouwplaats` `6956–7614` is present as `6957–7614`, which is within 1 px. Baseline bands `5449–6393` and `6393–6956` are gone. Candidate writes one band `5449–6957` named `Samen vooruit. Kom werken bij Zeppelin Equipment`.
- An overlay the baseline kept stays an overlay: pass. Header `y 0 to 108` is still `Role: overlay`.
- Every digest id from the index is on one template or under Unlisted: pass. All 131 index ids are listed. Candidate Unlisted is `clip-02, cmp-032`. `cmp-034` is on the merged `5449–6957` template.
- Page name comes from the stored title or the primary heading: pass. Name is `Zeppelin Cat | De officiële Caterpillar dealer van Nederland`, the stored title.
- Cards, buttons, and forms the builder already treats as components stay named on the Components line: pass. Hero cards `cmp-038`–`cmp-042` and buttons `cmp-002`–`cmp-008` stay named. Machine cards `cmp-045`–`cmp-047` and buttons `cmp-009`–`cmp-011` stay named. Duurzame cards `cmp-048`–`cmp-050` and buttons `cmp-012`–`cmp-014` stay named. Inzicht card `cmp-052` and button `cmp-015` stay named. Vraagt cards `cmp-058`–`cmp-061` stay named. Samen card `cmp-062` and button `cmp-016` stay named. CTA button `cmp-017` stays named. Footer buttons `cmp-018`, `cmp-020` and form `cmp-019` stay named. Overlay names button `cmp-001`.
- A baseline miss stays a miss: pass. Baseline Unlisted `clip-02, cmp-032` stays Unlisted. Baseline Unlisted `cmp-034` is now on a template, which is no worse.

## Miss

- Baseline bands y 5449–6393 and y 6393–6956 are merged into one template y 5449–6957.
