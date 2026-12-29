HELPS: pass-3 repaired 2 spots (towmotive-06-1, zeppelin-cat-03-1). Of the 5 spots on the list, 4 are right in every new build. Not yet: zeppelin-cat-02-1.

Next step: commit this change on your branch. Start a pass: node scripts/review/problem.mjs --name dark-layers --pass --cause D

## Spots

| Spot | Section | Part | Copies | Before | Now |
|---|---|---|---|---|---|
| towmotive-04-1 | 04 "Alle TowMotive producten" | background behind "Trekhaken" | 6 | all 3 builds: right | both builds: right |
| towmotive-06-1 | 06 "Deze nieuwe modellen hebben nu een trekhaak beschikbaar" | box of the card "Volkswagen T-Roc II" | 4 | all 3 builds: Fill #000000 (website linear 0°: #000000 10 % to #000000 (0 % opacity) 100 %) | both builds: right |
| towmotive-09-1 | 09 "Uw partner in Trekhaken" | box of the group "Uw partner in Trekhaken" | 1 | all 3 builds: right | both builds: right |
| zeppelin-cat-02-1 | 02 "Voorraadactie" | box of the card "VOORRAADACTIE" | 2 | build 1: in 1 of 2 copies: Opacity and brightness 100 %, brightness 100 % (website 100 %, brightness 40 %); build 2: in 1 of 2 copies: Opacity and brightness 100 %, brightness 100 % (website 100 %, brightness 40 %); build 3: in 1 of 2 copies: Fill #ffffff (website linear 0°: #000000 0 % to #000000 (12 % opacity) 50 % to #000000 (6 % opacity) 100 %), Opacity and brightness 100 %, brightness 100 % (website 100 %, brightness 40 %) | both builds: in 1 of 2 copies: Opacity and brightness 100 %, brightness 100 % (website 100 %, brightness 40 %) |
| zeppelin-cat-03-1 | 03 "Machines die het verschil maken" | gradient background behind "Graafmachines" | 3 | build 1: Fill linear 0°: #000000 0 % to #000000 (12 % opacity) 50 % to #000000 (6 % opacity) 100 % (website linear 180°: #000000 (0 % opacity) 0 % to #000000 (53 % opacity) 50 % to #000000 (70 % opacity) 100 %); build 2: right; build 3: Fill #ffffff (website linear 180°: #000000 (0 % opacity) 0 % to #000000 (53 % opacity) 50 % to #000000 (70 % opacity) 100 %) | both builds: right |


## Lost places

- colour-style on towmotive, section 06 "Deze nieuwe modellen hebben nu een...": box of the card "Volkswagen T-Roc II". Right in /home/bartosz/Concrete-To-Framer-Migration-Tool/review-runs/problems/dark-layers/pass-2/towmotive-1/review/review.json, wrong in /home/bartosz/Concrete-To-Framer-Migration-Tool/review-runs/problems/dark-layers/pass-3/towmotive-1/review/review.json.
- opacity on towmotive, section 06 "Deze nieuwe modellen hebben nu een...": Deze nieuwe modellen hebben nu een tr.... Right in /home/bartosz/Concrete-To-Framer-Migration-Tool/review-runs/problems/dark-layers/pass-2/towmotive-1/review/review.json, wrong in /home/bartosz/Concrete-To-Framer-Migration-Tool/review-runs/problems/dark-layers/pass-3/towmotive-1/review/review.json.
- opacity on towmotive, section 06 "Deze nieuwe modellen hebben nu een...": background 8 x 8 near "Volkswagen ID.Buzz". Right in /home/bartosz/Concrete-To-Framer-Migration-Tool/review-runs/problems/dark-layers/pass-2/towmotive-1/review/review.json, wrong in /home/bartosz/Concrete-To-Framer-Migration-Tool/review-runs/problems/dark-layers/pass-3/towmotive-1/review/review.json.
- layer-name on zeppelin-cat, section 03 "Machines die het verschil maken": Graafmachines. Right in /home/bartosz/Concrete-To-Framer-Migration-Tool/review-runs/problems/dark-layers/pass-2/zeppelin-cat-1/review/review.json, wrong in /home/bartosz/Concrete-To-Framer-Migration-Tool/review-runs/problems/dark-layers/pass-3/zeppelin-cat-1/review/review.json.

## Right before, now wrong in some builds: 3 must-have places

Right in every old build, wrong in a part of the new builds. Luck can do this, and your change can do this. 10 places went the other way.

- graphic-there on towmotive, section 06 "Deze nieuwe modellen hebben nu een...": icon 12 x 12 next to "Volkswagen ID.Buzz": wrong in 1 of 2 new builds (/home/bartosz/Concrete-To-Framer-Migration-Tool/review-runs/problems/dark-layers/pass-3/towmotive-1/review/review.json), 2 of 2 copies.
- box-there on zeppelin-cat, section 02 "Voorraadactie": background 956 x 7 near "Bekijk de prijslijst": wrong in 1 of 2 new builds (/home/bartosz/Concrete-To-Framer-Migration-Tool/review-runs/problems/dark-layers/pass-3/zeppelin-cat-2/review/review.json), 1 of 1 copy.
- graphic-right on zeppelin-cat, section 02 "Voorraadactie": Designer (2).png: wrong in 1 of 2 new builds (/home/bartosz/Concrete-To-Framer-Migration-Tool/review-runs/problems/dark-layers/pass-3/zeppelin-cat-2/review/review.json), 1 of 2 copies.

## Measures: towmotive

Only places that changed in all builds count. Totals also move by luck.

| Measure | Of | Old right | New right | Lost | Won | Luck | Result |
|---|---|---|---|---|---|---|---|
| colour-style | 43 | 42, 42 and 42 | 38 and 38 | 1 | 0 | 0.2 | same |
| fill | 17 | 13, 13 and 13 | 17 and 17 | 0 | 1 | 0.1 | same |
| opacity | 68 | 68, 68 and 68 | 62 and 63 | 2 | 0 | 0.3 | same |
| padding | 87 | 77, 83 and 83 | 82 and 83 | 0 | 0 | 0.5 | same |

- The other 29 measures: no place lost or won.

## Measures: zeppelin-cat

| Measure | Of | Old right | New right | Lost | Won | Luck | Result |
|---|---|---|---|---|---|---|---|
| layer-name | 39 | 21, 19 and 23 | 17 and 22 | 1 | 0 | 0.4 | same |
| overflow | 39 | 21, 23 and 27 | 31 and 34 | 0 | 0 | 0.5 | same |
| padding | 82 | 47, 56 and 41 | 69 and 65 | 0 | 0 | 1.3 | same |

- The other 30 measures: no place lost or won.

## Measures: all sites together

| Measure | Of | Old right | New right | Lost | Won | Luck | Result |
|---|---|---|---|---|---|---|---|
| box-there (must-have) | 32 | - | - | 0 | 0 | 1.6 | same |
| clipping | 107 | - | - | 0 | 0 | 0.6 | same |
| colour-style | 75 | - | - | 1 | 0 | 0.5 | same |
| fill | 32 | - | - | 0 | 1 | 0.3 | same |
| gap | 104 | - | - | 0 | 0 | 0.7 | same |
| graphic-right (must-have) | 32 | - | - | 0 | 0 | 1.6 | same |
| graphic-there (must-have) | 32 | - | - | 0 | 0 | 1.6 | same |
| layer-name | 107 | - | - | 1 | 0 | 0.7 | same |
| link (must-have) | 16 | - | - | 0 | 0 | 1.6 | same |
| opacity | 107 | - | - | 2 | 0 | 0.5 | same |
| order | 104 | - | - | 0 | 0 | 0.6 | same |
| overflow | 107 | - | - | 0 | 0 | 0.8 | same |
| padding | 169 | - | - | 0 | 0 | 1.8 | same |
| radius | 47 | - | - | 0 | 0 | 0.5 | same |
| size | 128 | - | - | 0 | 0 | 0.7 | same |
| text-there (must-have) | 56 | - | - | 0 | 0 | 1.6 | same |
| words (must-have) | 43 | - | - | 0 | 0 | 1.6 | same |

- The other 16 measures: no place lost or won.
