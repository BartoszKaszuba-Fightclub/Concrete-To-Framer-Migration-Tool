# Broken places

Written by the review scripts on every run. A place is broken when it was right in every build before and is wrong
in some new build. Each one is listed once, with its evidence for each new build in which it is wrong.

## towmotive, section 04 Alle TowMotive producten

### icon 40 x 40 next to "Trekhaken": Link (must-have), broken in some new builds, 6 of 9 copies
- Website: https://towmotive.com/producten/trekhaken
- Before: build 1: https://towmotive.com/producten/trekhaken; build 2: https://towmotive.com/producten/trekhaken
- Now: build 1: https://var(--variable-dnqdv_uzt)/; build 2: right
- Evidence, build 1: the notes do not name this layer; the layout plan names this layer.

### background behind "Trekhaken": Corner radius, broken in some new builds, 6 of 6 copies
- Website: 16 16 16 16px
- Before: build 1: 16 16 16 16px; build 2: 16 16 16 16px
- Now: build 1: 0 0 0 0px; build 2: right
- Evidence, build 1: the notes say "Product Card outer box (374.66 x 320, fill none) added around painted card n-000137 (358.66 x 320, offset left 8px), because the instance in the grid is 374.66 wide."; the layout plan names the element, but not its ::before or ::after layer.

### Trekhaak Visual.png: Corner radius, broken in some new builds, 6 of 6 copies
- Website: 16 16 16 16px
- Before: build 1: 16 16 16 16px; build 2: 16 16 16 16px
- Now: build 1: 0 0 0 0px; build 2: right
- Evidence, build 1: the notes do not name this layer; the layout plan names this layer.

### Trekhaken: Font weight, lost: wrong in every new build, 6 of 6 copies
- Website: 700
- Before: build 1: 700; build 2: 700
- Now: build 1: 900; build 2: 900
- Evidence, build 1: the notes say "Plan: n-000143 width 155px -> 1fr (in a fill row with the arrow button) because Framer broke "Trekhaken" and "Dakdragers" mid-word at 155px. Line counts now match live: Elektrisch 3, the other five 1." and "Typography: n-000143 title weight 900 in the run, compare suggests lighter live glyphs (see Missing), or none otherwise"; the layout plan names this layer.
- Evidence, build 2: the notes say "Text wrapping, Product Card title (n-000143): Fietsendragers wraps to 2 lines against 1 in the source. Bagageboxen wraps to 2 lines against 1. Elektrisch wegdraaibare trekhaken breaks mid-word ("wegdraaibar" / "e trekha…" and "Typography: none differ in preset. Title n-000129 h2 uses NEumDy3qg. Text n-000130 p uses hieRnb98_ with opacity 0.6. Card title n-000143 uses JEuhb1xZK, tag h5."; the layout plan names this layer.

### Trekhaken: Heading level, broken in some new builds, 6 of 6 copies
- Website: h5
- Before: build 1: h5; build 2: h5
- Now: build 1: no heading; build 2: right
- Evidence, build 1: the notes say "Plan: n-000143 width 155px -> 1fr (in a fill row with the arrow button) because Framer broke "Trekhaken" and "Dakdragers" mid-word at 155px. Line counts now match live: Elektrisch 3, the other five 1." and "Typography: n-000143 title weight 900 in the run, compare suggests lighter live glyphs (see Missing), or none otherwise"; the layout plan names this layer.

## towmotive, section 06 Deze nieuwe modellen hebben nu een...

### box of the card "Volkswagen T-Roc II": Corner radius, broken in some new builds, 4 of 4 copies
- Website: 16 16 16 16px
- Before: build 1: 16 16 16 16px; build 2: 16 16 16 16px
- Now: build 1: 0 0 0 0px; build 2: right
- Evidence, build 1: the notes do not name this layer; the layout plan names the element, but not its ::before or ::after layer.

### Volkswagen T-Roc II.png: Corner radius, broken in some new builds, 4 of 4 copies
- Website: 16 16 16 16px
- Before: build 1: 16 16 16 16px; build 2: 16 16 16 16px
- Now: build 1: 0 0 0 0px; build 2: right
- Evidence, build 1: the notes do not name this layer; the layout plan names this layer.

### Volkswagen T-Roc II: Line breaks, broken in some new builds, 3 of 4 copies
- Website: 2 lines: Volkswagen T- / Roc II
- Before: build 1: 2 lines: Volkswagen T- / Roc II; build 2: 2 lines: Volkswagen T- / Roc II
- Now: build 1: 1 line: Volkswagen T-Roc II; build 2: right
- Evidence, build 1: the notes do not name this layer; the layout plan names this layer.

## towmotive, section 09 Uw partner in Trekhaken

### Uw partner in Trekhaken: Padding, lost: wrong in every new build
- Website: 367.19px
- Before: build 1: 367.19px; build 2: 367.19px
- Now: build 1: 260.33px; build 2: 260.33px
- Evidence, build 1: the notes do not name this layer; the layout plan names this layer.
- Evidence, build 2: the notes do not name this layer; the layout plan names this layer.

### TowMotive is uw partner voor alles ro...: Close-up, broken in some new builds
- Website: at least 0.9
- Before: build 1: 0.96; build 2: 0.96
- Now: build 1: right; build 2: 0.85
- Evidence, build 2: the notes do not name this layer; the layout plan names this layer.

### Alle benodigheden: Layer name, lost: wrong in every new build, 4 of 4 copies
- Website: a readable name
- Before: build 1: Title n-000557; build 2: Card title
- Now: build 1: Text n-000557; build 2: Text n-000557
- Evidence, build 1: the notes do not name this layer; they name its component: "Overflow: Cards n-000550 is 1108px with its 1132px row centred and overflow visible, as the plan says. Nothing else."; the layout plan names this layer.
- Evidence, build 2: the notes do not name this layer; they name its component: "Spacing: the four cards match the source x positions and widths (283px each); Card n-000566 (30.000 artikelen) text sits about 13px higher in the live page than in Framer, because the source top-aligns that card's conte…"; the layout plan names this layer.

## zeppelin-cat, section 02 Voorraadactie

### box of the group "VOORRAADACTIE": Box is there (must-have), broken in some new builds
- Website: box
- Before: build 1: box; build 2: box
- Now: build 1: missing; build 2: right
- Evidence, build 1: the notes do not name this layer; no layout plan names it.

### VOORRAADACTIE: Words (must-have), broken in some new builds, 2 of 2 copies
- Website: VOORRAADACTIE
- Before: build 1: VOORRAADACTIE; build 2: VOORRAADACTIE
- Now: build 1: Voorraadactie; build 2: right
- Evidence, build 1: the notes do not name this layer; the layout plan names this layer.

### box of the button "Bekijk het aanbod": Box is there (must-have), broken in some new builds, 1 of 5 copies
- Website: box
- Before: build 1: box; build 2: box
- Now: build 1: missing; build 2: right
- Evidence, build 1: the notes do not name this layer; no layout plan names it.

## zeppelin-cat, section 03 Machines die het verschil maken

### MACHINES DIE HET VERSCHIL MAKEN: Text is there (must-have), broken in some new builds
- Website: "MACHINES DIE HET VERSCHIL MAKEN"
- Before: build 1: MACHINES DIE HET VERSCHIL MAKEN; build 2: MACHINES DIE HET VERSCHIL MAKEN
- Now: build 1: one colour; build 2: right
- Evidence, build 1: the notes do not name this layer; the layout plan names this layer.

### Deze CAT machines worden veel ingezet...: Close-up, broken in some new builds
- Website: at least 0.9
- Before: build 1: 1; build 2: 1
- Now: build 1: right; build 2: 0
- Evidence, build 2: the notes do not name this layer; the layout plan names this layer.

### Deze CAT machines worden veel ingezet...: Overflow, broken in some new builds
- Website: 0px
- Before: build 1: 0px; build 2: 0px
- Now: build 1: right; build 2: 109.09px
- Evidence, build 2: the notes do not name this layer; the layout plan names this layer.

### Deze CAT machines worden veel ingezet...: Text is there (must-have), lost: wrong in every new build
- Website: "Deze CAT machines worden veel ingezet binnen bouw, infra en…"
- Before: build 1: Deze CAT machines worden veel ingezet binnen bouw, infra en…; build 2: Deze CAT machines worden veel ingezet binnen bouw, infra en…
- Now: build 1: one colour; build 2: one colour
- Evidence, build 1: the notes do not name this layer; the layout plan names this layer.
- Evidence, build 2: the notes do not name this layer; the layout plan names this layer.

### CAT graafmachine middelgroot: Overflow, broken in some new builds, 3 of 3 copies
- Website: 0px
- Before: build 1: 0px; build 2: 0px
- Now: build 1: right; build 2: 658px
- Evidence, build 2: the notes do not name this layer; the layout plan names this layer.

### CAT graafmachine middelgroot: Corner radius, broken in some new builds, 2 of 3 copies
- Website: 12 12 12 12px
- Before: build 1: 12 12 12 12px; build 2: 12 12 12 12px
- Now: build 1: right; build 2: 0 0 0 0px
- Evidence, build 2: the notes do not name this layer; the layout plan names this layer.

### gradient background behind "Graafmachines": Overflow, broken in some new builds, 3 of 3 copies
- Website: 0px
- Before: build 1: 0px; build 2: 0px
- Now: build 1: right; build 2: 658px
- Evidence, build 2: the notes do not name this layer; the layout plan names this layer.

### gradient background behind "Graafmachines": Corner radius, broken in some new builds, 3 of 3 copies
- Website: 12 12 12 12px
- Before: build 1: 12 12 12 12px; build 2: 12 12 12 12px
- Now: build 1: right; build 2: 0 0 0 0px
- Evidence, build 2: the notes do not name this layer; the layout plan names this layer.

### Graafmachines: Heading level, broken in some new builds, 3 of 3 copies
- Website: no heading
- Before: build 1: no heading; build 2: no heading
- Now: build 1: right; build 2: h3
- Evidence, build 2: the notes say "Card title n-000409 (text/h3/ztypevar-32px-700-32px-0em-none, t0IUYzwUJ): weight 700 reads back at 400, as in run.md."; the layout plan names this layer.
