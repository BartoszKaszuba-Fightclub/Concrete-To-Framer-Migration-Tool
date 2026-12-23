# Verdict: REVERT

Site: towmotive. Phase: breakpoints.

## score.mjs

```
towmotive breakpoints: baseline 1030489 ms, candidate 1324999 ms, saved -294510 ms (need 60000 ms)
execs 54 -> 47, publishes 50 -> 45, fixCycles 37 -> 42
quality: holds
speed: not faster beyond noise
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

KEEP needs score.mjs KEEP. This site is REVERT because the candidate is slower than the baseline (saved -294510 ms; need 60000 ms). Clock quality holds: all 11 baseline sections are still placed, heading font sizes match, text stays `same`, and 1440 heights that the baseline held stay within 4 px. Baseline 1440 misses on 02 and 03 closed on the candidate; 04 and 05 stay the same clock holds versus brief Bounds.

## Picture notes

Opened candidate compares under `Database/breakpoints/towmotive-page-verify/` and baseline compares under `Database/breakpoints/towmotive/`. No section failed the clock floor, so the sample is first (01), middle (06), last (11) at 1440, plus the desktop menu on part 1.

- **01 / desktop menu** (`page-1440-compare-part1.png`): Desktop menu is present on live and Framer: Producten, Automerken, Contact, Adviesgesprek, Account aanmaken. Logo, search icon, and red CTA match. Heading and body text stay. Font size and colour match the baseline sample. Hero heading wrap is the same as live.
- **06 middle** (`page-1440-compare-part3.png` and `part4.png`): Heading “Deze nieuwe modellen hebben nu een trekhaak beschikbaar” wraps on three lines on both sides. Body text and the grey CTA stay. Live carousel photos are a capture gap (grey cards); Framer shows the vehicle photos. Baseline part 4 had section 07 painting over 06; the candidate page no longer shows that overlap.
- **11 last** (`page-1440-compare-part6.png`): Footer columns, address, hours, legal links, and the red “Neem contact op” button match live. Icons in section 09 stay. Text colour on the dark footer matches.
- **Line breaks:** Section 05 heading “Altijd een trekhaak beschikbaar” is two lines on live and one line on Framer. The same wrap is on the baseline compare, so it is not a new miss. Written here; a moved line break does not fail the floor by itself.
- **Font / icons / colour:** No drop in heading size versus baseline on the sampled pictures. Icons and text colour hold.

Picture check does not add a new font, icon, colour, or desktop-menu miss versus baseline. Verdict stays REVERT on speed.
