HELPS: pass-2 repaired 1 spot (towmotive-09-1). Of the 5 spots on the list, 2 are right in every new build. Not yet: towmotive-06-1, zeppelin-cat-02-1, zeppelin-cat-03-1.

Next step: commit this change on your branch. Start a pass: node scripts/review/problem.mjs --name dark-layers --pass --cause B

## Spots

| Spot | Section | Part | Copies | Before | Now |
|---|---|---|---|---|---|
| towmotive-04-1 | 04 "Alle TowMotive producten" | background behind "Trekhaken" | 6 | both builds: right | all 3 builds: right |
| towmotive-06-1 | 06 "Deze nieuwe modellen hebben nu een trekhaak beschikbaar" | box of the card "Volkswagen T-Roc II" | 4 | both builds: Fill #000000 (website linear 0°: #000000 10 % to #000000 (0 % opacity) 100 %) | all 3 builds: Fill #000000 (website linear 0°: #000000 10 % to #000000 (0 % opacity) 100 %) |
| towmotive-09-1 | 09 "Uw partner in Trekhaken" | box of the group "Uw partner in Trekhaken" | 1 | both builds: Fill #000000 (website radial, circle farthest-side at 0% 0%: #212935 20 % to #000000 (0 % opacity) 100 %, on #000000) | all 3 builds: right |
| zeppelin-cat-02-1 | 02 "Voorraadactie" | box of the card "VOORRAADACTIE" | 2 | both builds: in 1 of 2 copies: Opacity and brightness 100 %, brightness 100 % (website 100 %, brightness 40 %) | build 1: in 1 of 2 copies: Opacity and brightness 100 %, brightness 100 % (website 100 %, brightness 40 %); build 2: in 1 of 2 copies: Opacity and brightness 100 %, brightness 100 % (website 100 %, brightness 40 %); build 3: in 1 of 2 copies: Fill #ffffff (website linear 0°: #000000 0 % to #000000 (12 % opacity) 50 % to #000000 (6 % opacity) 100 %), Opacity and brightness 100 %, brightness 100 % (website 100 %, brightness 40 %) |
| zeppelin-cat-03-1 | 03 "Machines die het verschil maken" | gradient background behind "Graafmachines" | 3 | both builds: Fill linear 0°: #000000 (0 % opacity) 0 % to #000000 (53 % opacity) 50 % to #000000 (70 % opacity) 100 % (website linear 180°: #000000 (0 % opacity) 0 % to #000000 (53 % opacity) 50 % to #000000 (70 % opacity) 100 %) | build 1: Fill linear 0°: #000000 0 % to #000000 (12 % opacity) 50 % to #000000 (6 % opacity) 100 % (website linear 180°: #000000 (0 % opacity) 0 % to #000000 (53 % opacity) 50 % to #000000 (70 % opacity) 100 %); build 2: right; build 3: Fill #ffffff (website linear 180°: #000000 (0 % opacity) 0 % to #000000 (53 % opacity) 50 % to #000000 (70 % opacity) 100 %) |


## Lost places

- colour-style on towmotive, section 09 "Uw partner in Trekhaken": box of the group "Uw partner in Trekhaken". Right in /home/bartosz/Concrete-To-Framer-Migration-Tool/review-runs/problems/dark-layers/pass-1/towmotive-1/review/review.json, wrong in /home/bartosz/Concrete-To-Framer-Migration-Tool/review-runs/problems/dark-layers/pass-2/towmotive-1/review/review.json.

## Right before, now wrong in some builds: 13 must-have places

Right in every old build, wrong in a part of the new builds. Luck can do this, and your change can do this. 1 place went the other way.

- box-there on zeppelin-cat, section 02 "Voorraadactie": box of the button "Bekijk de prijslijst": wrong in 2 of 3 new builds (/home/bartosz/Concrete-To-Framer-Migration-Tool/review-runs/problems/dark-layers/pass-2/zeppelin-cat-1/review/review.json, /home/bartosz/Concrete-To-Framer-Migration-Tool/review-runs/problems/dark-layers/pass-2/zeppelin-cat-3/review/review.json), 3 of 5 copies.
- graphic-right on zeppelin-cat, section 03 "Machines die het verschil maken": CAT graafmachine middelgroot: wrong in 2 of 3 new builds (/home/bartosz/Concrete-To-Framer-Migration-Tool/review-runs/problems/dark-layers/pass-2/zeppelin-cat-1/review/review.json, /home/bartosz/Concrete-To-Framer-Migration-Tool/review-runs/problems/dark-layers/pass-2/zeppelin-cat-3/review/review.json), 3 of 3 copies.
- text-there on zeppelin-cat, section 02 "Voorraadactie": Bekijk de prijslijst: wrong in 2 of 3 new builds (/home/bartosz/Concrete-To-Framer-Migration-Tool/review-runs/problems/dark-layers/pass-2/zeppelin-cat-1/review/review.json, /home/bartosz/Concrete-To-Framer-Migration-Tool/review-runs/problems/dark-layers/pass-2/zeppelin-cat-3/review/review.json), 3 of 8 copies.
- text-there on zeppelin-cat, section 03 "Machines die het verschil maken": Kracht, precisie en slimme technologi...: wrong in 2 of 3 new builds (/home/bartosz/Concrete-To-Framer-Migration-Tool/review-runs/problems/dark-layers/pass-2/zeppelin-cat-1/review/review.json, /home/bartosz/Concrete-To-Framer-Migration-Tool/review-runs/problems/dark-layers/pass-2/zeppelin-cat-3/review/review.json), 3 of 3 copies.
- words on zeppelin-cat, section 03 "Machines die het verschil maken": Graafmachines: wrong in 2 of 3 new builds (/home/bartosz/Concrete-To-Framer-Migration-Tool/review-runs/problems/dark-layers/pass-2/zeppelin-cat-1/review/review.json, /home/bartosz/Concrete-To-Framer-Migration-Tool/review-runs/problems/dark-layers/pass-2/zeppelin-cat-3/review/review.json), 3 of 3 copies.
- graphic-right on towmotive, section 09 "Uw partner in Trekhaken": icon 34 x 34 next to "Alle benodigheden": wrong in 2 of 3 new builds (/home/bartosz/Concrete-To-Framer-Migration-Tool/review-runs/problems/dark-layers/pass-2/towmotive-1/review/review.json, /home/bartosz/Concrete-To-Framer-Migration-Tool/review-runs/problems/dark-layers/pass-2/towmotive-3/review/review.json), 2 of 4 copies.
- text-there on zeppelin-cat, section 03 "Machines die het verschil maken": Deze CAT machines worden veel ingezet...: wrong in 2 of 3 new builds (/home/bartosz/Concrete-To-Framer-Migration-Tool/review-runs/problems/dark-layers/pass-2/zeppelin-cat-1/review/review.json, /home/bartosz/Concrete-To-Framer-Migration-Tool/review-runs/problems/dark-layers/pass-2/zeppelin-cat-2/review/review.json), 1 of 1 copy.
- graphic-right on zeppelin-cat, section 02 "Voorraadactie": icon 20 x 20 next to "Bekijk het aanbod": wrong in 1 of 3 new builds (/home/bartosz/Concrete-To-Framer-Migration-Tool/review-runs/problems/dark-layers/pass-2/zeppelin-cat-1/review/review.json), 2 of 2 copies.
- graphic-there on zeppelin-cat, section 02 "Voorraadactie": icon 20 x 20 next to "Bekijk het aanbod": wrong in 1 of 3 new builds (/home/bartosz/Concrete-To-Framer-Migration-Tool/review-runs/problems/dark-layers/pass-2/zeppelin-cat-2/review/review.json), 2 of 2 copies.
- box-there on zeppelin-cat, section 02 "Voorraadactie": box of the group "VOORRAADACTIE": wrong in 1 of 3 new builds (/home/bartosz/Concrete-To-Framer-Migration-Tool/review-runs/problems/dark-layers/pass-2/zeppelin-cat-2/review/review.json), 1 of 1 copy.
- and 3 more

## Measures: towmotive

Only places that changed in all builds count. Totals also move by luck.

| Measure | Of | Old right | New right | Lost | Won | Luck | Result |
|---|---|---|---|---|---|---|---|
| colour-style | 43 | 43 and 43 | 42, 42 and 42 | 1 | 0 | 0.2 | same |
| fill | 17 | 12 and 12 | 13, 13 and 13 | 0 | 1 | 0.1 | same |

- The other 31 measures: no place lost or won.

## Measures: zeppelin-cat

| Measure | Of | Old right | New right | Lost | Won | Luck | Result |
|---|---|---|---|---|---|---|---|
| layer-name | 39 | 17 and 27 | 21, 19 and 23 | 0 | 0 | 0.5 | same |
| padding | 82 | 80 and 69 | 47, 56 and 41 | 0 | 0 | 0.9 | same |

- The other 31 measures: no place lost or won.

## Measures: all sites together

| Measure | Of | Old right | New right | Lost | Won | Luck | Result |
|---|---|---|---|---|---|---|---|
| box-there (must-have) | 32 | - | - | 0 | 0 | 1.4 | same |
| close-up | 75 | - | - | 0 | 0 | 0.5 | same |
| colour-style | 75 | - | - | 1 | 0 | 0.4 | same |
| fill | 32 | - | - | 0 | 1 | 0.2 | same |
| gap | 104 | - | - | 0 | 0 | 0.5 | same |
| graphic-right (must-have) | 32 | - | - | 0 | 0 | 1.4 | same |
| graphic-there (must-have) | 32 | - | - | 0 | 0 | 1.4 | same |
| layer-name | 107 | - | - | 0 | 0 | 0.7 | same |
| link (must-have) | 16 | - | - | 0 | 0 | 1.4 | same |
| overflow | 107 | - | - | 0 | 0 | 0.7 | same |
| padding | 169 | - | - | 0 | 0 | 1.3 | same |
| radius | 47 | - | - | 0 | 0 | 0.7 | same |
| size | 128 | - | - | 0 | 0 | 0.6 | same |
| text-there (must-have) | 56 | - | - | 0 | 0 | 1.4 | same |
| words (must-have) | 43 | - | - | 0 | 0 | 1.4 | same |

- The other 18 measures: no place lost or won.
