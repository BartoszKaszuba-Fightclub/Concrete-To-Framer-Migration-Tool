# Result 07: Deze trekhaken zijn binnenkort beschikbaar
Status: done
Started: 2026-12-27 17:36 CET
Finished: 2026-12-27 17:41 CET
Component: Deze trekhaken zijn binnenkort beschikbaar (Fr03tazU0), in Templates (fRaH7Kguj)
Primary variant: RRml2bueQ (Section)
Components:
- Pill button white (Uw9pOXOKM) folder Buttons (XD45_2Gff). Primary variant kBj4ihe6C. Properties: label (string, kFj9tBQhc), link (link, J1IpD4t8R)
- Waitlist Card (BKYMWPQYo) folder Cards (ZYFHDNGXH). Primary variant sJ5i5oHRD. Properties: logo (image, TOaKiXGu_), title (string, AoZboOQzc), link (link, FOEeMQ2GJ)
- Preview instance: preview 07 (OYjuWS2XW) on agent-preview (iqhtHWWtw)
Last step: 7
Layers: 29 native, 0 code
Missing:
- Card title ellipsis: Framer cuts titles earlier than the source ("BYD Great...", "Hyundai..." against "BYD Great T...", "Hyundai Bay..."). Glyphs measure wider in Framer. Left as it is.
- Card primary variant has a transparent fill, as the source wrapper does. The linter asks for an opaque fill on variants (sJ5i5oHRD). Intended, not changed.
- swiper-icons font is not used in this build.
Checks:
- Height: 999.84 vs 1001 (Bounds 4790 to 5791; 1.16 px, within 4 px)
- Typography: none (after fix: title 56px/700 and paragraph 17.008px/400 match; card title 17px/700 matches)
- Spacing: none (rows at y 460.86, 558.86, 656.86 vs source 460.83 offset; controls and button match within 1 px)
- Colour: none after fix (paragraph colour color/rgba-108-117-125-1; title and card text color/rgba-33-37-41-1)
- Text wrapping: none (every title 1 line, paragraph 3 lines, heading 2 lines as in source)
- Overflow: n-000446 row is 1132 px in a 1108 px box, as the plan notes; overflow visible, as the source
- Clipping: none (logo box clip 5px radius)
Plan: none
