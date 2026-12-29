# Broken places

Written by the review scripts on every run. A place is broken when it was right in every build before and is wrong
in some new build. Each one is listed once, with its evidence for each new build in which it is wrong.

## towmotive, section 06 Deze nieuwe modellen hebben nu een...

### Deze nieuwe modellen hebben nu een tr...: Heading level, broken in some new builds, 1 of 2 copies
- Website: h3
- Before: build 1: h3; build 2: h3; build 3: h3
- Now: build 1: right; build 2: h2
- Evidence, build 2: the notes do not name this layer; the layout plan names this layer.

### TowMotive werkt nauw samen met fabrik...: Opacity and brightness, lost: wrong in every new build, 1 of 2 copies
- Website: 60 %
- Before: build 1: 60 %; build 2: 60 %; build 3: 60 %
- Now: build 1: 100 %; build 2: 100 %
- Evidence, build 1: the notes do not name this layer; the layout plan names this layer.
- Evidence, build 2: the notes do not name this layer; the layout plan names this layer.

### box of the card "Volkswagen T-Roc II": Colour style, lost: wrong in every new build, 4 of 4 copies
- Website: a Framer colour style
- Before: build 1: uses one; build 2: uses one; build 3: uses one
- Now: build 1: no style; build 2: no style
- Evidence, build 1: the notes do not name this layer; the layout plan names the element, but not its ::before or ::after layer.
- Evidence, build 2: the notes do not name this layer; the layout plan names the element, but not its ::before or ::after layer.

### icon 12 x 12 next to "Volkswagen ID.Buzz": Picture is there (must-have), broken in some new builds, 2 of 2 copies
- Website: svg
- Before: build 1: svg; build 2: svg; build 3: svg
- Now: build 1: missing; build 2: right
- Evidence, build 1: the notes do not name this layer; they name its component: "Arrow Button (fdfViPiMa), owner brief 04, placed as the instances of n-000415 and n-000424 (no separate build)"; no layout plan names it.

### icon 12 x 12 next to "Volkswagen ID.Buzz": Opacity and brightness, broken in some new builds, 1 of 2 copies
- Website: 35 %
- Before: build 1: 35 %; build 2: 35 %; build 3: 35 %
- Now: build 1: right; build 2: 100 %
- Evidence, build 2: the notes do not name this layer; the layout plan names this layer.

### background 8 x 8 near "Volkswagen ID.Buzz": Opacity and brightness, lost: wrong in every new build, 3 of 3 copies
- Website: 20 %
- Before: build 1: 20 %; build 2: 20 %; build 3: 20 %
- Now: build 1: 100 %; build 2: 100 %
- Evidence, build 1: the notes do not name this layer; the layout plan names this layer.
- Evidence, build 2: the notes do not name this layer; the layout plan names this layer.

## zeppelin-cat, section 02 Voorraadactie

### rental_cat_zeppelin_rental_caterpilla...: Clipping, broken in some new builds, 1 of 2 copies
- Website: 25%
- Before: build 1: 25%; build 2: 25%; build 3: 25%
- Now: build 1: right; build 2: 8%
- Evidence, build 2: the notes do not name this layer; no layout plan names it.

### rental_cat_zeppelin_rental_caterpilla...: Right picture (must-have), broken in some new builds, 1 of 2 copies
- Website: at least 0.66
- Before: build 1: 1; build 2: 1; build 3: 1
- Now: build 1: right; build 2: 0.19
- Evidence, build 2: the notes do not name this layer; no layout plan names it.

### box of the card "ZEPPELIN RENTAL": Clipping, broken in some new builds, 1 of 2 copies
- Website: 25%
- Before: build 1: 25%; build 2: 25%; build 3: 25%
- Now: build 1: right; build 2: 8%
- Evidence, build 2: the notes do not name this layer; no layout plan names it.

### ZEPPELIN RENTAL: Clipping, broken in some new builds, 1 of 2 copies
- Website: 46%
- Before: build 1: 48%; build 2: 48%; build 3: 48%
- Now: build 1: right; build 2: 8%
- Evidence, build 2: the notes do not name this layer; no layout plan names it.

### background 956 x 7 near "Bekijk de prijslijst": Box is there (must-have), broken in some new builds
- Website: box
- Before: build 1: box; build 2: box; build 3: box
- Now: build 1: right; build 2: missing
- Evidence, build 2: the notes do not name this layer; the layout plan names this layer.

## zeppelin-cat, section 03 Machines die het verschil maken

### Deze CAT machines worden veel ingezet...: Order, broken in some new builds
- Website: neighbour above
- Before: build 1: neighbour above; build 2: neighbour above; build 3: neighbour above
- Now: build 1: right; build 2: somewhere else on the page
- Evidence, build 2: the notes do not name this layer; the layout plan names this layer.

### Graafmachines: Layer name, lost: wrong in every new build, 3 of 3 copies
- Website: a readable name
- Before: build 1: Title n-000314; build 2: Title n-000409; build 3: Title n-000314
- Now: build 1: Text n-000409; build 2: Text n-000409
- Evidence, build 1: the notes say "Typography: n-000398 (title weight 400 vs 700), n-000409 and n-000410 on the cards (heading weight 400 vs 700), n-000318 (button label 400 vs 758, from brief 02)"; the layout plan names this layer.
- Evidence, build 2: the notes say "Title and h2 weight: source 700, built 400 (Framer weight limit, same as brief 02). Affected: Title n-000398 (h2), Text n-000409 x3." and "Typography: n-000398 weight 700 vs 400; n-000409 weight 700 vs 400 (all three cards); button label weight 758 vs 400 (inherited)"; the layout plan names this layer.
