# Broken places

Written by the review scripts on every run. A place is broken when it was right in every build before and is wrong
in some new build. Each one is listed once, with its evidence for each new build in which it is wrong.

## towmotive, section 04 Alle TowMotive producten

### Trekhaken: Font weight, broken in some new builds, 6 of 6 copies
- Website: 700
- Before: build 1: 700; build 2: 700
- Now: build 1: right; build 2: right; build 3: 900
- Evidence, build 3: the notes say "n-000143 width 155px -> 1fr, with a bottom-8px wrapper and a 16px gap to the button, because cmp-044's title wraps at 254.66px to 3 lines and the card is bottom-aligned (title and button end at y 296)."; the layout plan names this layer.

## towmotive, section 06 Deze nieuwe modellen hebben nu een...

### Volkswagen T-Roc II: Font weight, broken in some new builds, 4 of 4 copies
- Website: 700
- Before: build 1: 700; build 2: 700
- Now: build 1: right; build 2: right; build 3: 900
- Evidence, build 3: the notes do not name this layer; they name its component: "n-000284 spacers: 72px before n-000298 and 16px before n-000427 differ, so each is leading padding of its child. The 72px is the Carousel's top padding (Carousel box 436 px instead of 364 px; cards at y 409.63, source 4…"; no layout plan names it.

### Volkswagen T-Roc II: Overflow, broken in some new builds, 3 of 4 copies
- Website: 0px
- Before: build 1: 0px; build 2: 0px
- Now: build 1: 3px; build 2: right; build 3: right
- Evidence, build 1: the notes do not name this layer; no layout plan names it.

### Volkswagen T-Roc II: Padding, broken in some new builds, 3 of 4 copies
- Website: 220px
- Before: build 1: 220px; build 2: 220px
- Now: build 1: 252px; build 2: right; build 3: right
- Evidence, build 1: the notes do not name this layer; no layout plan names it.

### icon 12 x 12 next to "Volkswagen ID.Buzz": Right picture (must-have), broken in some new builds, 1 of 2 copies
- Website: at least 0.66
- Before: build 1: 0.74; build 2: 1
- Now: build 1: 0.1; build 2: right; build 3: right
- Evidence, build 1: the notes do not name this layer; no layout plan names it.

## towmotive, section 09 Uw partner in Trekhaken

### box of the group "Uw partner in Trekhaken": Colour style, lost: wrong in every new build
- Website: a Framer colour style
- Before: build 1: uses one; build 2: uses one
- Now: build 1: no style; build 2: no style; build 3: no style
- Evidence, build 1: the notes say "Height: 617 vs 617 (Section n-000542 measured 617)"; the layout plan names this layer.
- Evidence, build 2: the notes do not name this layer; the layout plan names this layer.
- Evidence, build 3: the notes do not name this layer; the layout plan names this layer.

### icon 34 x 34 next to "30.000 artikelen": Right picture (must-have), broken in some new builds, 2 of 4 copies
- Website: at least 0.66
- Before: build 1: 1; build 2: 1
- Now: build 1: 0.1; build 2: right; build 3: 0.1
- Evidence, build 1: the notes say "Icon (inline svg) property: SVGNode.svg takes a literal string only, so no property binds it. Feature Card holds the wrench of cmp-087 as its literal icon, and all four card instances show the wrench. Still needed on ca…"; no layout plan names it.
- Evidence, build 3: the notes do not name this layer; no layout plan names it.

### Neem contact op: Link (must-have), broken in some new builds
- Website: https://towmotive.com/contact
- Before: build 1: https://towmotive.com/contact; build 2: https://towmotive.com/contact
- Now: build 1: right; build 2: right; build 3: no link
- Evidence, build 3: the notes say "cmp-086 was not built as plain layers, as the brief asks: its button n-000583 is the cmp-027 component (radius 48px, not 0). The brief says radius 0, which fits only the wrappers n-000580 to n-000582. The plan places th…"; the layout plan names this layer.

## zeppelin-cat, section 02 Voorraadactie

### box of the group "VOORRAADACTIE": Box is there (must-have), broken in some new builds
- Website: box
- Before: build 1: box; build 2: box
- Now: build 1: right; build 2: missing; build 3: right
- Evidence, build 2: the notes do not name this layer; the layout plan names this layer.

### box of the group "VOORRAADACTIE": Size, broken in some new builds
- Website: 1838px
- Before: build 1: 1838.05px; build 2: 1838.05px
- Now: build 1: 1020px; build 2: right; build 3: right
- Evidence, build 1: the notes say "Band background: colour style Ui_AvPfWX (rgb 11,11,11) applied to the template root, from n-000294." and "Colour: none (colour styles applied by token; the Button fill kGbSVOAKj, text Ui_AvPfWX, title and text xls0H5cSq, band n-000294 Ui_AvPfWX)"; the layout plan names this layer.

### ZEPPELIN RENTAL: Heading level, broken in some new builds, 1 of 2 copies
- Website: h2
- Before: build 1: h2; build 2: h2
- Now: build 1: h1; build 2: right; build 3: h1
- Evidence, build 1: the notes do not name this layer; they name its component: "Band background: colour style Ui_AvPfWX (rgb 11,11,11) applied to the template root, from n-000294."; no layout plan names it.
- Evidence, build 3: the notes do not name this layer; they name its component: "Clipping: template root clipped horizontally (section n-000294 overflowX hidden, mirrored on the template root). Cards row n-000302 has no clipping in the source (overflow visible)."; no layout plan names it.

### Direct beschikbare machines, scherpe ...: Layer name, broken in some new builds, 2 of 2 copies
- Website: a readable name
- Before: build 1: Card text n-000315; build 2: Card text
- Now: build 1: Text n-000315; build 2: right; build 3: right
- Evidence, build 1: the notes say "Spacing: Button section n-000316 width 169.16 vs 183.25 (14px narrower, from the weight difference). Title n-000314 and text n-000315 positions within 1 to 2px of source for the cards; card 4 title y 426.28 vs 426.33" and "Text wrapping: n-000315 card 5 (5 lines vs 4 in source); other titles and texts match line counts (card 2 4 lines, card 3 2 lines, card 4 title 2 lines, card 4 text 3 lines)"; the layout plan names this layer.

### background 956 x 7 near "Bekijk de prijslijst": Corner radius, broken in some new builds
- Website: 2 2 2 2px
- Before: build 1: 2 2 2 2px; build 2: 2 2 2 2px
- Now: build 1: 0 0 0 0px; build 2: right; build 3: right
- Evidence, build 1: the notes do not name this layer; they name its component: "Band background: colour style Ui_AvPfWX (rgb 11,11,11) applied to the template root, from n-000294."; the layout plan names this layer.

### background 207 x 7 near "Bekijk de prijslijst": Corner radius, broken in some new builds
- Website: 2 2 2 2px
- Before: build 1: 2 2 2 2px; build 2: 2 2 2 2px
- Now: build 1: 0 0 0 0px; build 2: right; build 3: right
- Evidence, build 1: the notes do not name this layer; they name its component: "Band background: colour style Ui_AvPfWX (rgb 11,11,11) applied to the template root, from n-000294."; the layout plan names this layer.

### border 40 x 40 near "Bekijk het aanbod": Fill, broken in some new builds, 2 of 2 copies
- Website: none
- Before: build 1: none; build 2: none
- Now: build 1: #ffffff; build 2: right; build 3: right
- Evidence, build 1: the notes do not name this layer; they name its component: "Band background: colour style Ui_AvPfWX (rgb 11,11,11) applied to the template root, from n-000294."; the layout plan names this layer.

### border 40 x 40 near "Bekijk het aanbod": Opacity and brightness, broken in some new builds, 1 of 2 copies
- Website: 35 %
- Before: build 1: 35 %; build 2: 35 %
- Now: build 1: right; build 2: 100 %; build 3: right
- Evidence, build 2: the notes do not name this layer; the layout plan names this layer.

### icon 20 x 20 next to "Bekijk het aanbod": Close-up, broken in some new builds, 1 of 2 copies
- Website: at least 0.9
- Before: build 1: 1; build 2: 0.91
- Now: build 1: right; build 2: right; build 3: 0.84
- Evidence, build 3: the notes do not name this layer; they name its component: "Clipping: template root clipped horizontally (section n-000294 overflowX hidden, mirrored on the template root). Cards row n-000302 has no clipping in the source (overflow visible)."; no layout plan names it.

### icon 20 x 20 next to "Bekijk het aanbod": Right picture (must-have), broken in some new builds, 2 of 2 copies
- Website: at least 0.66
- Before: build 1: 1; build 2: 0.99
- Now: build 1: -1; build 2: right; build 3: right
- Evidence, build 1: the notes do not name this layer; they name its component: "Band background: colour style Ui_AvPfWX (rgb 11,11,11) applied to the template root, from n-000294."; the layout plan names this layer.

### icon 20 x 20 next to "Bekijk het aanbod": Picture is there (must-have), broken in some new builds, 2 of 2 copies
- Website: svg
- Before: build 1: svg; build 2: svg
- Now: build 1: right; build 2: one colour; build 3: right
- Evidence, build 2: the notes do not name this layer; they name its component: "Button Outline, next arrow (n-000391, cmp-008): the source icon is a right chevron (16 px viewBox) and the component has the left chevron (cmp-007). Brief says Properties: none. Next arrow is the same component rotated …"; the layout plan names this layer.

## zeppelin-cat, section 03 Machines die het verschil maken

### box of the button "Bekijk graafmachines": Box is there (must-have), broken in some new builds, 3 of 5 copies
- Website: box
- Before: build 1: box; build 2: box
- Now: build 1: missing; build 2: right; build 3: missing
- Evidence, build 1: the notes do not name this layer; they name its component: "Band background rgb(11,11,11) (colour style Ui_AvPfWX) is not on the template. It comes from section n-000294, outside build root n-000395. The assembly phase must place it on the band. Until then the linter reports low…"; no layout plan names it.
- Evidence, build 3: the notes do not name this layer; they name its component: "Colour: root fill RRJGnIGWj (colour.0001, rgb 11,11,11) matches section n-000294; text colour T2NQ3bPAm (rgb 254,254,254) matches both texts"; no layout plan names it.

### Bekijk graafmachines: Text is there (must-have), broken in some new builds, 3 of 8 copies
- Website: "Bekijk graafmachines"
- Before: build 1: Bekijk graafmachines; build 2: Bekijk graafmachines
- Now: build 1: missing; build 2: right; build 3: missing
- Evidence, build 1: the notes do not name this layer; they name its component: "Band background rgb(11,11,11) (colour style Ui_AvPfWX) is not on the template. It comes from section n-000294, outside build root n-000395. The assembly phase must place it on the band. Until then the linter reports low…"; no layout plan names it.
- Evidence, build 3: the notes do not name this layer; they name its component: "Colour: root fill RRJGnIGWj (colour.0001, rgb 11,11,11) matches section n-000294; text colour T2NQ3bPAm (rgb 254,254,254) matches both texts"; no layout plan names it.

### MACHINES DIE HET VERSCHIL MAKEN: Overflow, broken in some new builds
- Website: 0px
- Before: build 1: 0px; build 2: 0px
- Now: build 1: 139px; build 2: right; build 3: right
- Evidence, build 1: the notes say "Typography: title n-000398 uses text/h2/ztype-cn-64px-700-64px-0em-uppercase (oD83S8Qg7); intro n-000400 uses text/body/ztypevar-18px-400-27-9px-0em-none (G7laJJtQJ). Both match the source sizes. Card title and text com…" and "Text wrapping: Title n-000398 2 lines (source 2); Text n-000400 3 lines (source 3); card text n-000315 1 line (source 2); see Missing."; the layout plan names this layer.

### MACHINES DIE HET VERSCHIL MAKEN: Text is there (must-have), broken in some new builds
- Website: "MACHINES DIE HET VERSCHIL MAKEN"
- Before: build 1: MACHINES DIE HET VERSCHIL MAKEN; build 2: MACHINES DIE HET VERSCHIL MAKEN
- Now: build 1: right; build 2: one colour; build 3: right
- Evidence, build 2: the notes say "Typography: Title n-000398 and card titles built at weight 400 (see Missing). Sizes, families and line-heights match the source."; the layout plan names this layer.

### Deze CAT machines worden veel ingezet...: Close-up, broken in some new builds
- Website: at least 0.9
- Before: build 1: 1; build 2: 1
- Now: build 1: 0; build 2: right; build 3: right
- Evidence, build 1: the notes say "Typography: title n-000398 uses text/h2/ztype-cn-64px-700-64px-0em-uppercase (oD83S8Qg7); intro n-000400 uses text/body/ztypevar-18px-400-27-9px-0em-none (G7laJJtQJ). Both match the source sizes. Card title and text com…" and "Text wrapping: Title n-000398 2 lines (source 2); Text n-000400 3 lines (source 3); card text n-000315 1 line (source 2); see Missing."; the layout plan names this layer.

### Deze CAT machines worden veel ingezet...: Overflow, broken in some new builds
- Website: 0px
- Before: build 1: 0px; build 2: 0px
- Now: build 1: 109.14px; build 2: right; build 3: right
- Evidence, build 1: the notes say "Typography: title n-000398 uses text/h2/ztype-cn-64px-700-64px-0em-uppercase (oD83S8Qg7); intro n-000400 uses text/body/ztypevar-18px-400-27-9px-0em-none (G7laJJtQJ). Both match the source sizes. Card title and text com…" and "Text wrapping: Title n-000398 2 lines (source 2); Text n-000400 3 lines (source 3); card text n-000315 1 line (source 2); see Missing."; the layout plan names this layer.

### Deze CAT machines worden veel ingezet...: Text is there (must-have), broken in some new builds
- Website: "Deze CAT machines worden veel ingezet binnen bouw, infra en…"
- Before: build 1: Deze CAT machines worden veel ingezet binnen bouw, infra en…; build 2: Deze CAT machines worden veel ingezet binnen bouw, infra en…
- Now: build 1: one colour; build 2: one colour; build 3: right
- Evidence, build 1: the notes say "Typography: title n-000398 uses text/h2/ztype-cn-64px-700-64px-0em-uppercase (oD83S8Qg7); intro n-000400 uses text/body/ztypevar-18px-400-27-9px-0em-none (G7laJJtQJ). Both match the source sizes. Card title and text com…" and "Text wrapping: Title n-000398 2 lines (source 2); Text n-000400 3 lines (source 3); card text n-000315 1 line (source 2); see Missing."; the layout plan names this layer.
- Evidence, build 2: the notes do not name this layer; the layout plan names this layer.

### CAT graafmachine middelgroot: Right picture (must-have), broken in some new builds, 3 of 3 copies
- Website: at least 0.66
- Before: build 1: 1; build 2: 1
- Now: build 1: 0.26; build 2: right; build 3: 0.26
- Evidence, build 1: the notes do not name this layer; they name its component: "Band background rgb(11,11,11) (colour style Ui_AvPfWX) is not on the template. It comes from section n-000294, outside build root n-000395. The assembly phase must place it on the band. Until then the linter reports low…"; no layout plan names it.
- Evidence, build 3: the notes do not name this layer; they name its component: "Colour: root fill RRJGnIGWj (colour.0001, rgb 11,11,11) matches section n-000294; text colour T2NQ3bPAm (rgb 254,254,254) matches both texts"; no layout plan names it.

### CAT graafmachine middelgroot: Overflow, broken in some new builds, 3 of 3 copies
- Website: 0px
- Before: build 1: 0px; build 2: 0px
- Now: build 1: 658.05px; build 2: right; build 3: right
- Evidence, build 1: the notes do not name this layer; they name its component: "Band background rgb(11,11,11) (colour style Ui_AvPfWX) is not on the template. It comes from section n-000294, outside build root n-000395. The assembly phase must place it on the band. Until then the linter reports low…"; no layout plan names it.

### CAT graafmachine middelgroot: Corner radius, broken in some new builds, 3 of 3 copies
- Website: 12 12 12 12px
- Before: build 1: 12 12 12 12px; build 2: 12 12 12 12px
- Now: build 1: 16 16 16 16px; build 2: right; build 3: 16 16 16 16px
- Evidence, build 1: the notes do not name this layer; they name its component: "Band background rgb(11,11,11) (colour style Ui_AvPfWX) is not on the template. It comes from section n-000294, outside build root n-000395. The assembly phase must place it on the band. Until then the linter reports low…"; no layout plan names it.
- Evidence, build 3: the notes do not name this layer; they name its component: "Colour: root fill RRJGnIGWj (colour.0001, rgb 11,11,11) matches section n-000294; text colour T2NQ3bPAm (rgb 254,254,254) matches both texts"; no layout plan names it.

### gradient background behind "Graafmachines": Overflow, broken in some new builds, 3 of 3 copies
- Website: 0px
- Before: build 1: 0px; build 2: 0px
- Now: build 1: 658.05px; build 2: right; build 3: right
- Evidence, build 1: the notes do not name this layer; they name its component: "Band background rgb(11,11,11) (colour style Ui_AvPfWX) is not on the template. It comes from section n-000294, outside build root n-000395. The assembly phase must place it on the band. Until then the linter reports low…"; no layout plan names it.

### gradient background behind "Graafmachines": Corner radius, broken in some new builds, 3 of 3 copies
- Website: 12 12 12 12px
- Before: build 1: 12 12 12 12px; build 2: 12 12 12 12px
- Now: build 1: 16 16 16 16px; build 2: right; build 3: 16 16 16 16px
- Evidence, build 1: the notes do not name this layer; they name its component: "Band background rgb(11,11,11) (colour style Ui_AvPfWX) is not on the template. It comes from section n-000294, outside build root n-000395. The assembly phase must place it on the band. Until then the linter reports low…"; no layout plan names it.
- Evidence, build 3: the notes do not name this layer; they name its component: "Colour: root fill RRJGnIGWj (colour.0001, rgb 11,11,11) matches section n-000294; text colour T2NQ3bPAm (rgb 254,254,254) matches both texts"; no layout plan names it.

### gradient background behind "Graafmachines": Size, broken in some new builds, 3 of 3 copies
- Website: 348px
- Before: build 1: 348px; build 2: 348px
- Now: build 1: 372px; build 2: right; build 3: 372px
- Evidence, build 1: the notes do not name this layer; they name its component: "Band background rgb(11,11,11) (colour style Ui_AvPfWX) is not on the template. It comes from section n-000294, outside build root n-000395. The assembly phase must place it on the band. Until then the linter reports low…"; no layout plan names it.
- Evidence, build 3: the notes do not name this layer; they name its component: "Colour: root fill RRJGnIGWj (colour.0001, rgb 11,11,11) matches section n-000294; text colour T2NQ3bPAm (rgb 254,254,254) matches both texts"; no layout plan names it.

### Graafmachines: Font size, broken in some new builds, 3 of 3 copies
- Website: 32px
- Before: build 1: 32px; build 2: 32px
- Now: build 1: 64px; build 2: right; build 3: 64px
- Evidence, build 1: the notes do not name this layer; they name its component: "Band background rgb(11,11,11) (colour style Ui_AvPfWX) is not on the template. It comes from section n-000294, outside build root n-000395. The assembly phase must place it on the band. Until then the linter reports low…"; no layout plan names it.
- Evidence, build 3: the notes do not name this layer; they name its component: "Colour: root fill RRJGnIGWj (colour.0001, rgb 11,11,11) matches section n-000294; text colour T2NQ3bPAm (rgb 254,254,254) matches both texts"; no layout plan names it.

### Graafmachines: Font, broken in some new builds, 3 of 3 copies
- Website: ZTypeVar
- Before: build 1: ZTypeVar Regular; build 2: ZTypeVar Regular
- Now: build 1: ZType-Cn Cn; build 2: right; build 3: ZType-Cn Cn
- Evidence, build 1: the notes do not name this layer; they name its component: "Band background rgb(11,11,11) (colour style Ui_AvPfWX) is not on the template. It comes from section n-000294, outside build root n-000395. The assembly phase must place it on the band. Until then the linter reports low…"; no layout plan names it.
- Evidence, build 3: the notes do not name this layer; they name its component: "Colour: root fill RRJGnIGWj (colour.0001, rgb 11,11,11) matches section n-000294; text colour T2NQ3bPAm (rgb 254,254,254) matches both texts"; no layout plan names it.

### Graafmachines: Heading level, broken in some new builds, 3 of 3 copies
- Website: no heading
- Before: build 1: no heading; build 2: no heading
- Now: build 1: h1; build 2: right; build 3: h1
- Evidence, build 1: the notes do not name this layer; they name its component: "Band background rgb(11,11,11) (colour style Ui_AvPfWX) is not on the template. It comes from section n-000294, outside build root n-000395. The assembly phase must place it on the band. Until then the linter reports low…"; no layout plan names it.
- Evidence, build 3: the notes do not name this layer; they name its component: "Colour: root fill RRJGnIGWj (colour.0001, rgb 11,11,11) matches section n-000294; text colour T2NQ3bPAm (rgb 254,254,254) matches both texts"; no layout plan names it.

### Graafmachines: Text style, broken in some new builds, 3 of 3 copies
- Website: a Framer text style
- Before: build 1: uses one; build 2: uses one
- Now: build 1: no style; build 2: right; build 3: no style
- Evidence, build 1: the notes do not name this layer; they name its component: "Band background rgb(11,11,11) (colour style Ui_AvPfWX) is not on the template. It comes from section n-000294, outside build root n-000395. The assembly phase must place it on the band. Until then the linter reports low…"; no layout plan names it.
- Evidence, build 3: the notes do not name this layer; they name its component: "Colour: root fill RRJGnIGWj (colour.0001, rgb 11,11,11) matches section n-000294; text colour T2NQ3bPAm (rgb 254,254,254) matches both texts"; no layout plan names it.

### Graafmachines: Words (must-have), broken in some new builds, 3 of 3 copies
- Website: Graafmachines
- Before: build 1: Graafmachines; build 2: Graafmachines
- Now: build 1: GRAAFMACHINES; build 2: right; build 3: GRAAFMACHINES
- Evidence, build 1: the notes do not name this layer; they name its component: "Band background rgb(11,11,11) (colour style Ui_AvPfWX) is not on the template. It comes from section n-000294, outside build root n-000395. The assembly phase must place it on the band. Until then the linter reports low…"; no layout plan names it.
- Evidence, build 3: the notes do not name this layer; they name its component: "Colour: root fill RRJGnIGWj (colour.0001, rgb 11,11,11) matches section n-000294; text colour T2NQ3bPAm (rgb 254,254,254) matches both texts"; no layout plan names it.

### Kracht, precisie en slimme technologi...: Text is there (must-have), broken in some new builds, 3 of 3 copies
- Website: "Kracht, precisie en slimme technologie voor elke klus."
- Before: build 1: Kracht, precisie en slimme technologie voor elke klus.; build 2: Kracht, precisie en slimme technologie voor elke klus.
- Now: build 1: missing; build 2: right; build 3: missing
- Evidence, build 1: the notes do not name this layer; they name its component: "Band background rgb(11,11,11) (colour style Ui_AvPfWX) is not on the template. It comes from section n-000294, outside build root n-000395. The assembly phase must place it on the band. Until then the linter reports low…"; no layout plan names it.
- Evidence, build 3: the notes do not name this layer; they name its component: "Colour: root fill RRJGnIGWj (colour.0001, rgb 11,11,11) matches section n-000294; text colour T2NQ3bPAm (rgb 254,254,254) matches both texts"; no layout plan names it.
