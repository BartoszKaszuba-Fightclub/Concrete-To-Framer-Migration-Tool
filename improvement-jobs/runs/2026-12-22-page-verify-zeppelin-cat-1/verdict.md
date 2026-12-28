# Verdict: REVERT

Site: zeppelin-cat. Phase: breakpoints.

## score.mjs

```
zeppelin-cat breakpoints: baseline 1069410 ms, candidate 1229914 ms, saved -160504 ms (need 60000 ms)
execs 114 -> 64, publishes 50 -> 63, fixCycles 86 -> 61
quality: section 09 height 815.63 vs live 658 (baseline held)
REVERT
```

Pair run:

```
# towmotive
towmotive breakpoints: baseline 1030489 ms, candidate 1324999 ms, saved -294510 ms (need 60000 ms)
execs 54 -> 47, publishes 50 -> 45, fixCycles 37 -> 42
quality: holds
speed: not faster beyond noise
REVERT
# zeppelin-cat
zeppelin-cat breakpoints: baseline 1069410 ms, candidate 1229914 ms, saved -160504 ms (need 60000 ms)
execs 114 -> 64, publishes 50 -> 63, fixCycles 86 -> 61
quality: section 09 height 815.63 vs live 658 (baseline held)
REVERT
ALL REVERT
```

KEEP needs score.mjs KEEP. This site is REVERT on two counts: the candidate is slower than the baseline (saved -160504 ms; need 60000 ms), and section 09 at 1440 left the 4 px band the baseline held (clock: Framer 815.63 vs live 658; page-check dH 158.18). All 10 baseline sections are still placed, text stays `same`, and heading fontPx in clock.json does not drop. Baseline 1440 misses on 06, 08, and 10 did not grow past the floor; 08 and 10 now sit inside 4 px.

## Picture notes

Opened candidate compares under `Database/breakpoints/zeppelin-cat-page-verify/` and baseline compares under `Database/breakpoints/zeppelin-cat/`. Floor fail: section 09. Sample: first (01), middle (05), last (10).

- **09 floor fail** (`page-1440-09-compare.png`): Live heading “UW BOUWPLAATS, ONZE OPLOSSING” is two lines; Framer is three lines (“UW” / “BOUWPLAATS,” / “ONZE OPLOSSING”). Live button “Advies nodig?” is one line; Framer wraps to “Advies” / “nodig?”. Body text stays. Yellow field, black type, and diagonal bars stay. The Framer block is much taller, which matches the clock miss. Baseline 1440 page parts show 09 with a two-line heading and a one-line button, so this wrap and height miss are new versus baseline. Clock fontPx stays 64; the extra height is wrap and button wrap, not a smaller heading used to pass height.
- **01 / desktop menu** (`page-1440-01-compare.png`): Live shows the full desktop menu (Modellen, Zeppelin CAT, Gebruikt, Services, Onderhoud, Duurzame oplossingen, Recycling, Werken bij, Contact). Framer shows Over ons, Locaties, Nieuws, and Contact only. The same missing menu is on the baseline 01 compare, so it is a baseline miss, not a new candidate miss. Header type and yellow Contact button colour match.
- **05 middle** (`page-1440-05-compare.png`): Live heading “MEER INZICHT, MEER CONTROLE” is two lines; Framer is three lines. Same wrap on the baseline 05 compare. White heading, body copy, yellow “Onze services” button, and photo stay. Font size looks the same as baseline.
- **10 last** (`page-1440-compare-part6.png`): Footer columns, newsletter field, yellow buttons, and social icons are present and match live. Baseline 10 compare had wrapped button labels (“Neem contact / op”, “Nu / inschrijven”) and missing social icons; the candidate footer does not show those wraps, and the icons are present.
- **Line breaks written here:** 09 heading and “Advies nodig?” wrap versus live and versus baseline. 05 heading wrap matches the baseline miss.
- **Font / icons / colour:** Sampled headings do not look smaller than baseline. Text colour holds. Icons on 10 hold on the candidate. Desktop menu is still missing, as on the baseline.

Verdict stays REVERT on speed and on the section 09 floor fail.
