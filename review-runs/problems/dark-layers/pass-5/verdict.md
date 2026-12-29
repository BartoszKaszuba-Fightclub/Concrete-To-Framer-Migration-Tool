REVERT: speed got worse on zeppelin-cat (16 and 16 minutes, was 15 and 14).

Next step: spots were repaired, and luck can lose a place. If your change caused a loss, undo or repair it. If not, or if you are not sure, make one more new build per site with the same change, and compare again with all new builds.

## Spots

| Spot | Section | Part | Copies | Before | Now |
|---|---|---|---|---|---|
| towmotive-04-1 | 04 "Alle TowMotive producten" | background behind "Trekhaken" | 6 | both builds: right | both builds: right |
| towmotive-06-1 | 06 "Deze nieuwe modellen hebben nu een trekhaak beschikbaar" | box of the card "Volkswagen T-Roc II" | 4 | both builds: right | both builds: right |
| towmotive-09-1 | 09 "Uw partner in Trekhaken" | box of the group "Uw partner in Trekhaken" | 1 | both builds: right | both builds: right |
| zeppelin-cat-02-1 | 02 "Voorraadactie" | box of the card "VOORRAADACTIE" | 2 | both builds: in 1 of 2 copies: Opacity and brightness 100 %, brightness 100 % (website 100 %, brightness 40 %) | both builds: right |
| zeppelin-cat-03-1 | 03 "Machines die het verschil maken" | gradient background behind "Graafmachines" | 3 | both builds: right | both builds: right |


## Lost must-have places

Look at these first: did your change cause this?

- text-there on zeppelin-cat, section 03 "Machines die het verschil maken": Deze CAT machines worden veel ingezet.... Right in /home/bartosz/Concrete-To-Framer-Migration-Tool/review-runs/problems/dark-layers/pass-3/zeppelin-cat-1/review/review.json, wrong in /home/bartosz/Concrete-To-Framer-Migration-Tool/review-runs/problems/dark-layers/pass-5/zeppelin-cat-1/review/review.json.

## Lost places

- font-weight on towmotive, section 04 "Alle TowMotive producten": Trekhaken. Right in /home/bartosz/Concrete-To-Framer-Migration-Tool/review-runs/problems/dark-layers/pass-3/towmotive-1/review/review.json, wrong in /home/bartosz/Concrete-To-Framer-Migration-Tool/review-runs/problems/dark-layers/pass-5/towmotive-1/review/review.json.
- layer-name on towmotive, section 09 "Uw partner in Trekhaken": Alle benodigheden. Right in /home/bartosz/Concrete-To-Framer-Migration-Tool/review-runs/problems/dark-layers/pass-3/towmotive-1/review/review.json, wrong in /home/bartosz/Concrete-To-Framer-Migration-Tool/review-runs/problems/dark-layers/pass-5/towmotive-1/review/review.json.
- padding on towmotive, section 09 "Uw partner in Trekhaken": Uw partner in Trekhaken. Right in /home/bartosz/Concrete-To-Framer-Migration-Tool/review-runs/problems/dark-layers/pass-3/towmotive-1/review/review.json, wrong in /home/bartosz/Concrete-To-Framer-Migration-Tool/review-runs/problems/dark-layers/pass-5/towmotive-1/review/review.json.

## Right before, now wrong in some builds: 5 must-have places

Right in every old build, wrong in a part of the new builds. Luck can do this, and your change can do this. 6 places went the other way.

- link on towmotive, section 06 "Deze nieuwe modellen hebben nu een...": icon 40 x 40 next to "Volkswagen T-Roc II": wrong in 1 of 2 new builds (/home/bartosz/Concrete-To-Framer-Migration-Tool/review-runs/problems/dark-layers/pass-5/towmotive-1/review/review.json), 6 of 9 copies.
- words on zeppelin-cat, section 02 "Voorraadactie": VOORRAADACTIE: wrong in 1 of 2 new builds (/home/bartosz/Concrete-To-Framer-Migration-Tool/review-runs/problems/dark-layers/pass-5/zeppelin-cat-1/review/review.json), 2 of 2 copies.
- box-there on zeppelin-cat, section 02 "Voorraadactie": box of the button "Bekijk de prijslijst": wrong in 1 of 2 new builds (/home/bartosz/Concrete-To-Framer-Migration-Tool/review-runs/problems/dark-layers/pass-5/zeppelin-cat-1/review/review.json), 1 of 5 copies.
- box-there on zeppelin-cat, section 02 "Voorraadactie": box of the group "VOORRAADACTIE": wrong in 1 of 2 new builds (/home/bartosz/Concrete-To-Framer-Migration-Tool/review-runs/problems/dark-layers/pass-5/zeppelin-cat-1/review/review.json), 1 of 1 copy.
- text-there on zeppelin-cat, section 03 "Machines die het verschil maken": MACHINES DIE HET VERSCHIL MAKEN: wrong in 1 of 2 new builds (/home/bartosz/Concrete-To-Framer-Migration-Tool/review-runs/problems/dark-layers/pass-5/zeppelin-cat-1/review/review.json), 1 of 1 copy.

## What got worse

- zeppelin-cat, speed: old 15 and 14 minutes, new 16 and 16 minutes: worse.

## What got better

- e.g. opacity on towmotive, section 06 "Deze nieuwe modellen hebben nu een...": Deze nieuwe modellen hebben nu een tr...: was 100 %, now 60 %.
- e.g. opacity on towmotive, section 06 "Deze nieuwe modellen hebben nu een...": background 8 x 8 near "Volkswagen ID.Buzz": was 100 %, now 20 %.

## Measures: towmotive

Only places that changed in all builds count. Totals also move by luck.

| Measure | Of | Old right | New right | Lost | Won | Luck | Result |
|---|---|---|---|---|---|---|---|
| font-weight | 26 | 22 and 26 | 20 and 16 | 1 | 0 | 0.1 | same |
| layer-name | 68 | 58 and 64 | 56 and 56 | 1 | 0 | 0.2 | same |
| opacity | 68 | 62 and 63 | 68 and 68 | 0 | 2 | 0.2 | same |
| padding | 87 | 82 and 83 | 83 and 82 | 1 | 1 | 0.4 | same |

- The other 29 measures: no place lost or won.

## Measures: zeppelin-cat

| Measure | Of | Old right | New right | Lost | Won | Luck | Result |
|---|---|---|---|---|---|---|---|
| speed (minutes) | - | 15 and 14 | 16 and 16 | - | - | - | worse |
| layer-name | 39 | 17 and 22 | 16 and 32 | 0 | 0 | 0.6 | same |
| opacity | 39 | 33 and 30 | 37 and 39 | 0 | 2 | 0.1 | same |
| padding | 82 | 69 and 65 | 58 and 77 | 0 | 0 | 1.0 | same |
| text-there (must-have) | 26 | 25 and 26 | 24 and 25 | 1 | 0 | 0.1 | same |

- The other 29 measures: no place lost or won.

## Measures: all sites together

| Measure | Of | Old right | New right | Lost | Won | Luck | Result |
|---|---|---|---|---|---|---|---|
| opacity | 107 | - | - | 0 | 4 | 0.3 | better |
| box-there (must-have) | 32 | - | - | 0 | 0 | 1.0 | same |
| font-weight | 43 | - | - | 1 | 0 | 0.2 | same |
| gap | 104 | - | - | 0 | 0 | 0.5 | same |
| graphic-right (must-have) | 32 | - | - | 0 | 0 | 1.0 | same |
| graphic-there (must-have) | 32 | - | - | 0 | 0 | 1.0 | same |
| layer-name | 107 | - | - | 1 | 0 | 0.8 | same |
| link (must-have) | 16 | - | - | 0 | 0 | 1.0 | same |
| order | 104 | - | - | 0 | 0 | 0.5 | same |
| overflow | 107 | - | - | 0 | 0 | 0.5 | same |
| padding | 169 | - | - | 1 | 1 | 1.4 | same |
| radius | 47 | - | - | 0 | 0 | 0.6 | same |
| text-there (must-have) | 56 | - | - | 1 | 0 | 1.0 | same |
| words (must-have) | 43 | - | - | 0 | 0 | 1.0 | same |

- The other 19 measures: no place lost or won.
