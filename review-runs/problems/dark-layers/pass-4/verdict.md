REVERT: speed got worse on zeppelin-cat (17 and 131 minutes, was 15 and 14).

Next step: more builds do not help. Undo the change of this pass, and write in PROBLEM.md what you learned.

## Spots

| Spot | Section | Part | Copies | Before | Now |
|---|---|---|---|---|---|
| towmotive-04-1 | 04 "Alle TowMotive producten" | background behind "Trekhaken" | 6 | both builds: right | both builds: right |
| towmotive-06-1 | 06 "Deze nieuwe modellen hebben nu een trekhaak beschikbaar" | box of the card "Volkswagen T-Roc II" | 4 | both builds: right | build 1: in 1 of 4 copies: missing; build 2: right |
| towmotive-09-1 | 09 "Uw partner in Trekhaken" | box of the group "Uw partner in Trekhaken" | 1 | both builds: right | both builds: right |
| zeppelin-cat-02-1 | 02 "Voorraadactie" | box of the card "VOORRAADACTIE" | 2 | both builds: in 1 of 2 copies: Opacity and brightness 100 %, brightness 100 % (website 100 %, brightness 40 %) | both builds: in 1 of 2 copies: Opacity and brightness 100 %, brightness 100 % (website 100 %, brightness 40 %) |
| zeppelin-cat-03-1 | 03 "Machines die het verschil maken" | gradient background behind "Graafmachines" | 3 | both builds: right | both builds: right |


## Lost places

- close-up on towmotive, section 09 "Uw partner in Trekhaken": TowMotive is uw partner voor alles ro.... Right in /home/bartosz/Concrete-To-Framer-Migration-Tool/review-runs/problems/dark-layers/pass-3/towmotive-1/review/review.json, wrong in /home/bartosz/Concrete-To-Framer-Migration-Tool/review-runs/problems/dark-layers/pass-4/towmotive-1/review/review.json.
- font-weight on towmotive, section 04 "Alle TowMotive producten": Trekhaken. Right in /home/bartosz/Concrete-To-Framer-Migration-Tool/review-runs/problems/dark-layers/pass-3/towmotive-1/review/review.json, wrong in /home/bartosz/Concrete-To-Framer-Migration-Tool/review-runs/problems/dark-layers/pass-4/towmotive-1/review/review.json.
- padding on towmotive, section 09 "Uw partner in Trekhaken": Uw partner in Trekhaken. Right in /home/bartosz/Concrete-To-Framer-Migration-Tool/review-runs/problems/dark-layers/pass-3/towmotive-1/review/review.json, wrong in /home/bartosz/Concrete-To-Framer-Migration-Tool/review-runs/problems/dark-layers/pass-4/towmotive-1/review/review.json.

## Right before, now wrong in some builds: 3 must-have places

Right in every old build, wrong in a part of the new builds. Luck can do this, and your change can do this. 6 places went the other way.

- box-there on towmotive, section 06 "Deze nieuwe modellen hebben nu een...": box of the card "Volkswagen T-Roc II": wrong in 1 of 2 new builds (/home/bartosz/Concrete-To-Framer-Migration-Tool/review-runs/problems/dark-layers/pass-4/towmotive-1/review/review.json), 1 of 4 copies.
- graphic-there on towmotive, section 06 "Deze nieuwe modellen hebben nu een...": Volkswagen T-Roc II.png: wrong in 1 of 2 new builds (/home/bartosz/Concrete-To-Framer-Migration-Tool/review-runs/problems/dark-layers/pass-4/towmotive-1/review/review.json), 1 of 4 copies.
- text-there on towmotive, section 06 "Deze nieuwe modellen hebben nu een...": Volkswagen T-Roc II: wrong in 1 of 2 new builds (/home/bartosz/Concrete-To-Framer-Migration-Tool/review-runs/problems/dark-layers/pass-4/towmotive-1/review/review.json), 1 of 8 copies.

## What got worse

- zeppelin-cat, speed: old 15 and 14 minutes, new 17 and 131 minutes: worse.

## Measures: towmotive

Only places that changed in all builds count. Totals also move by luck.

| Measure | Of | Old right | New right | Lost | Won | Luck | Result |
|---|---|---|---|---|---|---|---|
| close-up | 51 | 44 and 43 | 46 and 41 | 1 | 0 | 0.2 | same |
| font-weight | 26 | 22 and 26 | 19 and 20 | 1 | 0 | 0.1 | same |
| padding | 87 | 82 and 83 | 78 and 81 | 1 | 0 | 0.3 | same |

- The other 30 measures: no place lost or won.

## Measures: zeppelin-cat

| Measure | Of | Old right | New right | Lost | Won | Luck | Result |
|---|---|---|---|---|---|---|---|
| speed (minutes) | - | 15 and 14 | 17 and 131 | - | - | - | worse |
| padding | 82 | 69 and 65 | 76 and 79 | 0 | 0 | 0.6 | same |

- The other 32 measures: no place lost or won.

## Measures: all sites together

| Measure | Of | Old right | New right | Lost | Won | Luck | Result |
|---|---|---|---|---|---|---|---|
| box-there (must-have) | 32 | - | - | 0 | 0 | 1.0 | same |
| close-up | 75 | - | - | 1 | 0 | 0.2 | same |
| font-weight | 43 | - | - | 1 | 0 | 0.1 | same |
| graphic-right (must-have) | 32 | - | - | 0 | 0 | 1.0 | same |
| graphic-there (must-have) | 32 | - | - | 0 | 0 | 1.0 | same |
| layer-name | 107 | - | - | 0 | 0 | 0.6 | same |
| link (must-have) | 16 | - | - | 0 | 0 | 1.0 | same |
| padding | 169 | - | - | 1 | 0 | 0.8 | same |
| text-there (must-have) | 56 | - | - | 0 | 0 | 1.0 | same |
| words (must-have) | 43 | - | - | 0 | 0 | 1.0 | same |

- The other 23 measures: no place lost or won.
