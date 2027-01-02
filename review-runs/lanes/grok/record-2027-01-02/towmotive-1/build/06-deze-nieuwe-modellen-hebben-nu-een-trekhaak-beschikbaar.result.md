# Result 06: Deze nieuwe modellen hebben nu een trekhaak beschikbaar
Status: done
Started: 2027-01-02T11:51:00+01:00
Finished: 2027-01-02T12:01:00+01:00
Component: Deze nieuwe modellen hebben nu een trekhaak beschikbaar (f9SxY0r6E)
Primary variant: fSjrKQVgz
Components:
- Carousel Arrow (svG0Omp9x) folder Buttons. Properties: none. Variants: Prev (XIq_lqlZ8), Next (IlBSxYx14)
- Pagination Active (fzWs9sln1) folder Buttons. Properties: none
- Pagination Dot (Xb6XJ9_HW) folder Buttons. Properties: none
- Assortiment Button (tGg_81Ee1) folder Buttons. Properties: label: string (EoTJWmpEK), link: link (DfXOFwTAt)
- Product Card (G3Mmn8YjC) folder Cards. Properties: Image: image (nYqfk5CxT), Title: string (hQxLaEutR), Link: link (WvL8rszYM)
- Product Arrow (Y9CTAUfQ0) folder Buttons. Properties: Link: link (jIJxDI1hL)
Last step: 7
Layers: 44 native, 0 code
Missing:
- Carousel Arrow uses a Next variant so the right chevron and opacity 1 can differ from the first source; the brief listed no properties
- Hidden ::after labels "prev" and "next" were not drawn
- Plan: n-000427 label width 1fr -> auto because 1fr collapsed the hug button to 1px
- Product Card photo n-000138 is 359px wide inside the 349px instance
- Card photos have no dark overlay; the live crop is darker than the captured files
- Link n-000313: label empty, destination value, kind external, href https://towmotive.com/automerken/volkswagen/Volkswagen-T-Roc-II, not an inline run
- Link n-000327: label empty, destination value, kind external, href https://towmotive.com/automerken/volkswagen/volkswagen-id-buzz, not an inline run
- Link n-000341: label empty, destination value, kind external, href https://towmotive.com/automerken/volkswagen/volkswagen-id-polo-gti, not an inline run
- Link n-000355: label empty, destination value, kind external, href https://towmotive.com/automerken/nio/nio-es9, not an inline run
- Link n-000369: label empty, destination value, kind external, href https://towmotive.com/automerken/nio/nio-es6, not an inline run
- Link n-000383: label empty, destination value, kind external, href https://towmotive.com/automerken/mg/mg-s9-phev, not an inline run
- Link n-000397: label empty, destination value, kind external, href https://towmotive.com/automerken/mg/mg-s6, not an inline run
- Link n-000411: label empty, destination value, kind external, href https://towmotive.com/automerken/ebro/ebro-s800, not an inline run
- Link n-000427: label Zie het volledige assortiment, destination value, kind external, href https://partnerportal.towmotive.com/login, not an inline run
Checks:
- Height: 923 vs 923
- Typography: none
- Spacing: none
- Colour: card photos lighter than the live crop; digest assets have no overlay
- Text wrapping: none (Title n-000294 4, Text n-000297 6, Label n-000427 1)
- Overflow: Photo n-000138 359px inside Card 349px; carousel cards past x 1440 as in the source
- Clipping: none
