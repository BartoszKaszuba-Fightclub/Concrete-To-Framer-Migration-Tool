HELPS: pass-1 repaired 1 spot (towmotive-04-1). Of the 5 spots on the list, 1 is right in every new build. Not yet: towmotive-06-1, towmotive-09-1, zeppelin-cat-02-1, zeppelin-cat-03-1.

Next step: commit this change on your branch. Start a pass: node scripts/review/problem.mjs --name dark-layers --pass --cause A

## Spots

| Spot | Section | Part | Copies | Before | Now |
|---|---|---|---|---|---|
| towmotive-04-1 | 04 "Alle TowMotive producten" | background behind "Trekhaken" | 6 | both builds: missing | both builds: right |
| towmotive-06-1 | 06 "Deze nieuwe modellen hebben nu een trekhaak beschikbaar" | box of the card "Volkswagen T-Roc II" | 4 | build 1: Opacity and brightness 100 % (website 40 %); build 2: missing | both builds: Fill #000000 (website linear 0°: #000000 10 % to #000000 (0 % opacity) 100 %) |
| towmotive-09-1 | 09 "Uw partner in Trekhaken" | box of the group "Uw partner in Trekhaken" | 1 | both builds: Fill #000000 (website radial, circle farthest-side at 0% 0%: #212935 20 % to #000000 (0 % opacity) 100 %, on #000000) | both builds: Fill #000000 (website radial, circle farthest-side at 0% 0%: #212935 20 % to #000000 (0 % opacity) 100 %, on #000000) |
| zeppelin-cat-02-1 | 02 "Voorraadactie" | box of the card "VOORRAADACTIE" | 2 | not built | both builds: in 1 of 2 copies: Opacity and brightness 100 %, brightness 100 % (website 100 %, brightness 40 %) |
| zeppelin-cat-03-1 | 03 "Machines die het verschil maken" | gradient background behind "Graafmachines" | 3 | build 1: Fill #ffffff (website linear 180°: #000000 (0 % opacity) 0 % to #000000 (53 % opacity) 50 % to #000000 (70 % opacity) 100 %); build 2: missing | both builds: Fill linear 0°: #000000 (0 % opacity) 0 % to #000000 (53 % opacity) 50 % to #000000 (70 % opacity) 100 % (website linear 180°: #000000 (0 % opacity) 0 % to #000000 (53 % opacity) 50 % to #000000 (70 % opacity) 100 %) |


## Measures: towmotive

Only places that changed in all builds count. Totals also move by luck.

| Measure | Of | Old right | New right | Lost | Won | Luck | Result |
|---|---|---|---|---|---|---|---|
| box-there (must-have) | 17 | 11 and 7 | 17 and 17 | 0 | 1 | 0.1 | same |
| gap | 78 | 58 and 36 | 76 and 67 | 0 | 0 | 0.6 | same |
| opacity | 68 | 55 and 57 | 68 and 68 | 0 | 1 | 0.2 | same |
| padding | 87 | 51 and 32 | 85 and 85 | 0 | 0 | 0.6 | same |

- The other 29 measures: no place lost or won.

## Measures: zeppelin-cat

- The other 33 measures: no place lost or won.

## Measures: all sites together

| Measure | Of | Old right | New right | Lost | Won | Luck | Result |
|---|---|---|---|---|---|---|---|
| box-there (must-have) | 23 | - | - | 0 | 1 | 0.4 | same |
| gap | 95 | - | - | 0 | 0 | 0.7 | same |
| layer-name | 88 | - | - | 0 | 0 | 0.5 | same |
| opacity | 88 | - | - | 0 | 1 | 0.3 | same |
| order | 95 | - | - | 0 | 0 | 0.6 | same |
| padding | 121 | - | - | 0 | 0 | 0.7 | same |
| text-style | 37 | - | - | 0 | 0 | 0.5 | same |

- The other 26 measures: no place lost or won.

## Built for the first time

- zeppelin-cat section 02: no build before holds it, so its spots cannot count as repaired.
