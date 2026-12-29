# Broken places

Written by the review scripts on every run. A place is broken when it was right in every build before and is wrong
in some new build. Each one is listed once, with its evidence for each new build in which it is wrong.

## towmotive, section 04 Alle TowMotive producten

### Trekhaken: Font weight, lost: wrong in every new build, 6 of 6 copies
- Website: 700
- Before: build 1: 700; build 2: 700
- Now: build 1: 900; build 2: 900
- Evidence, build 1: the notes say "Text wrapping: none. Title n-000143 wraps to 3 lines for the Elektrisch card, as in the source (box 255 x 96)." and "n-000143 width 155px -> 255px because the Elektrisch title (same component) wraps to 3 lines in 254.66px, and the text is left aligned at the card's left edge."; the layout plan names this layer.
- Evidence, build 2: the notes do not name this layer; the layout plan names this layer.

## towmotive, section 06 Deze nieuwe modellen hebben nu een...

### box of the card "Nio ES9": Box is there (must-have), broken in some new builds, 1 of 4 copies
- Website: box
- Before: build 1: box; build 2: box
- Now: build 1: missing; build 2: right
- Evidence, build 1: the notes do not name this layer; they name its component: "Clipping: Section n-000284 and Controls n-000417 clip; Carousel n-000298 clip added (see Missing)."; no layout plan names it.

### Nio ES9.png: Picture is there (must-have), broken in some new builds, 1 of 4 copies
- Website: Nio ES9.png
- Before: build 1: Nio ES9.png; build 2: EhwPOCnVSAV6E1HevK7XMFqVBxU.png
- Now: build 1: missing; build 2: right
- Evidence, build 1: the notes do not name this layer; they name its component: "Clipping: Section n-000284 and Controls n-000417 clip; Carousel n-000298 clip added (see Missing)."; no layout plan names it.

### Nio ES9: Text is there (must-have), broken in some new builds, 1 of 8 copies
- Website: "Nio ES9"
- Before: build 1: Nio ES9; build 2: Nio ES9
- Now: build 1: missing; build 2: right
- Evidence, build 1: the notes do not name this layer; they name its component: "Clipping: Section n-000284 and Controls n-000417 clip; Carousel n-000298 clip added (see Missing)."; no layout plan names it.

### Volkswagen T-Roc II: Line breaks, broken in some new builds, 3 of 4 copies
- Website: 2 lines: Volkswagen T- / Roc II
- Before: build 1: 2 lines: Volkswagen T- / Roc II; build 2: 2 lines: Volkswagen T- / Roc II
- Now: build 1: right; build 2: 1 line: Volkswagen T-Roc II
- Evidence, build 2: the notes say "Text wrapping: n-000310 (card 1) 1 line vs plan 2. Other card titles and the Title and Text match the plan."; the layout plan names this layer.

## towmotive, section 09 Uw partner in Trekhaken

### Uw partner in Trekhaken: Padding, lost: wrong in every new build
- Website: 367.19px
- Before: build 1: 367.19px; build 2: 367.19px
- Now: build 1: 260.33px; build 2: 260.33px
- Evidence, build 1: the notes do not name this layer; the layout plan names this layer.
- Evidence, build 2: the notes do not name this layer; the layout plan names this layer.

### TowMotive is uw partner voor alles ro...: Close-up, lost: wrong in every new build
- Website: at least 0.9
- Before: build 1: 0.96; build 2: 0.96
- Now: build 1: 0.85; build 2: 0.85
- Evidence, build 1: the notes do not name this layer; the layout plan names this layer.
- Evidence, build 2: the notes do not name this layer; the layout plan names this layer.

### Alle benodigheden: Layer name, broken in some new builds, 4 of 4 copies
- Website: a readable name
- Before: build 1: Title n-000557; build 2: Card title
- Now: build 1: Text n-000557; build 2: right
- Evidence, build 1: the notes do not name this layer; they name its component: "Overflow: none (Cards n-000550 has no clipping in source; children extend beyond its 1108 px box as in source)"; the layout plan names this layer.

### box of the button "Neem contact op": Border, broken in some new builds
- Website: 2px solid #e30613
- Before: build 1: 2px solid #e30613; build 2: 2px solid #e30613
- Now: build 1: right; build 2: none
- Evidence, build 2: the notes do not name this layer; the layout plan names this layer.

### box of the button "Neem contact op": Corner radius, broken in some new builds
- Website: 26.69 26.69 26.69 26.69px
- Before: build 1: 26.69 26.69 26.69 26.69px; build 2: 26.69 26.69 26.69 26.69px
- Now: build 1: right; build 2: 0 0 0 0px
- Evidence, build 2: the notes do not name this layer; the layout plan names this layer.

## zeppelin-cat, section 02 Voorraadactie

### Direct beschikbare machines, scherpe ...: Layer name, broken in some new builds, 2 of 2 copies
- Website: a readable name
- Before: build 1: Card text n-000315; build 2: Card text n-000315
- Now: build 1: right; build 2: Text
- Evidence, build 2: the notes do not name this layer; they name its component: "Colour: root fill Ek9XaruTG (rgb 11,11,11, matches section n-000294). Progress fill myARPKHdq, track Yn6CMXIS4. Arrow colours 254."; the layout plan names this layer.

### border 40 x 40 near "Bekijk het aanbod": Colour style, broken in some new builds, 2 of 2 copies
- Website: a Framer colour style
- Before: build 1: uses one; build 2: uses one
- Now: build 1: right; build 2: no style
- Evidence, build 2: the notes say "Next arrow (n-000391) is the previous chevron rotated 180 degrees. cmp-008 draws its own path, which can differ by about 2 px."; the layout plan names this layer.
