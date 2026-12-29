# Result 06: Deze nieuwe modellen hebben nu een trekhaak beschikbaar
Status: done
Started: 2026-12-29 14:14:47 CET
Finished: 2026-12-29 16:15:18 CET
Component: Deze nieuwe modellen hebben nu een trekhaak beschikbaar (o8aeSBPeu), folder Templates (ref entity-ref-o8aeSBPeu)
Primary variant: Section n-000284 (ef7krG9kA)
Components:
- Grey Fill Button (ZBlXPRktc) folder Buttons. Properties: Label (string, umiyOJanL), Link (link, tUX6kQU7E)
- Carousel Arrow Button Previous (hSUMUup19) folder Buttons. Properties: none
- Carousel Arrow Button Next (OCWJkB4EU) folder Buttons. Properties: none
- Pagination Button (GUJHrIvAk) folder Buttons. Properties: none
- Carousel Dot Button (F92ODjlmu) folder Buttons. Properties: none
- Model Card (DHLcG5eog) folder Cards. Properties: Image (image, dSMzQ0I7H), Title (string, LP5eCt2jk), Link (link, k2qYJwOAc). Holds Blue Link Button (xot4bfbB2, brief 04, waited and placed)
Last step: 7
Layers: native (see 06-boxes.json for the measured layer list), 0 code
Preview: https://enchanting-whoever-200188--2026-12-29-1408-towmotive--z4g1wnaia.framer.app/agent-preview (version 551149eb9), instance "preview 06" (sGU2sDvjE)
Branch: z4g1wnaia, no child branch created. One session used for every write. One extra session was opened by an early open_project call and not used.
Missing:
- Dark Text Button not built. Digests cmp-017 and cmp-024 are 12px chevron svgs with no label and no text style. Built as Carousel Arrow Button Previous (chevron-left) and Next (chevron-right) instead.
- Carousel Arrow Button (brief sources cmp-019 to cmp-023) is 8px dots in the digest, not arrows. Built as Carousel Dot Button. Pagination Button (cmp-018, 10px) built as listed.
- Model Card look: digest fill is rgb(255,255,255) with 16px radius, brief says transparent and 0px. Built from the digest (same as brief 04 Product Card).
- Grey Fill Button look: digest radius 48px and 2px solid border rgb(108,117,125), brief says radius 0 and no visible stroke. Built from the digest.
- Model Card photo alt text (Volkswagen T-Roc II.png etc.) not set: no alt field reachable on the component instance.
- Model Card link property is bound to the card wrapper and the Blue Link Button (both take the button href from digest links). The digest puts the link on the button only.
- Card title "Volkswagen T-Roc II" measures 1 line in Framer (plan 2 lines, card width 301 px). The title runs under the 40 px button in the Framer compare. Not fixed.
- Paragraph colour: compare shows the Framer paragraph darker than the live crop. Colour style UgrWyL6Em applied from digest; not fixed.
- Card titles and photos differ from the live crop, but the live crop shows broken photos (alt text only), so that side is not a fair comparison.
Checks:
- Height: 923 vs 923 (Bounds 3867 to 4790), difference 0
- Typography: Title 4 lines vs 4 in plan, paragraph 6 lines vs 6 in plan. Glyph styles not numerically compared.
- Spacing: arrow x 595 and 833, dots x 709 to 771 match the digest. Row y offsets match.
- Colour: paragraph darker than live (visual only, see Missing).
- Text wrapping: n-000310 (card 1) 1 line vs plan 2. Other card titles and the Title and Text match the plan.
- Overflow: none. Cards row holds 8 instances at 1108 px, the Section clips to 1440 px (digest clipping) as in source.
- Clipping: Section and Controls clip as in the digest.
- Placement: place-canvas run, no overlaps; template in Templates row.
