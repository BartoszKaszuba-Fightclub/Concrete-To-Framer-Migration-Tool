# Verdict: zeppelin-cat 1440

REVERT

Candidate: `section-improvements/runs/2026-12-23-facts-confirm-zeppelin-cat-1/`
Baseline: `improvement-jobs/runs/2026-12-23-baseline-sections-zeppelin-cat-1/`
Clock: 95 s. Digest JSON opened: `digests/index.json` only.

## Floor

- Every baseline template y-range is still present within 1 px: fail. Baseline ranges `5449–6393` (`Samen vooruit. Kom werken bij Zeppelin Equipment`) and `6393–6956` (`Meer dan machines alleen`) are gone. Candidate writes one band `y 5449 to 6956`. The other baseline ranges remain: 0–1020, 1020–1838, 1838–3523, 3523–4307, 4307–5449, 6956–7614, 7614–8600. Candidate also writes overlay `y 0 to 108`.
- An overlay the baseline kept stays an overlay: pass. Baseline kept no overlay. Candidate writes header `Role: overlay` at `y 0 to 108`.
- Every digest id from the index is on one template or under Unlisted: pass. All 122 index ids are listed. Candidate Unlisted is `clip-01, cmp-024`. Header ids `cmp-001, cmp-021, cmp-022, cmp-023` sit on the overlay.
- Page name comes from the stored title or the primary heading: pass. Name is `Zeppelin Cat | De officiële Caterpillar dealer van Nederland`, the stored title.
- Cards, buttons, and forms the builder already treats as components stay named on the Components line: pass. Every baseline Components id is still named. Overlay names button `cmp-001`. The merged band still names button `cmp-016` and card `cmp-054`.
- A baseline miss stays a miss: pass. Baseline missed the Contact overlay, sent header digests to Unlisted, and used page name `Voorraadactie`. Those were baseline misses. Candidate is no worse on those lines.

## Miss

- Baseline y-range `5449–6393` is missing.
- Baseline y-range `6393–6956` is missing.
