# Result 10: Zeppelin Equipment
Status: done
Started: 2026-11-27 16:19 CET
Finished: 2026-11-27 16:37 CET
Component: Zeppelin Equipment (L_625ZxLV)
Primary variant: vNm98GQ6J
Last step: 7
Layers: 199 native, 0 code
Missing:
- n-000350 Modellen kind anchor href #collapse-7627 status value unlinked; target is not in this digest
- n-000380 Rental kind anchor href #collapse-7468 status value unlinked; target is not in this digest
- n-000398 Duurzame oplossingen kind anchor href #collapse-9632 status value unlinked; target is not in this digest
- n-000411 Onderhoud kind anchor href #collapse-8885 status value unlinked; target is not in this digest
- n-000431 Services kind anchor href #collapse-8884 status value unlinked; target is not in this digest
- n-000453 Over ons kind anchor href #collapse-7616 status value unlinked; target is not in this digest
- n-000470 borderTop 1px solid rgb(59, 59, 59); borderRight 0px none rgb(59, 59, 59); borderBottom 0px none rgb(59, 59, 59); borderLeft 0px none rgb(59, 59, 59)
- n-000529 borderTop 1px solid rgb(59, 59, 59); borderRight 0px none rgb(59, 59, 59); borderBottom 0px none rgb(59, 59, 59); borderLeft 0px none rgb(59, 59, 59)
- Icon font ::before glyphs not drawn on n-000557 (uf082), n-000560 (uf08c), n-000563 (uf431); Font Awesome 6 Brands is not available in Framer
- clip-02 unsupported-boundary: iframe content was not traversed (n-000515); node is not in the digest
- n-000501 form-behaviour: field values are static; submission and validation are not represented
- fontName ZTypeVar rejected on the link labels and n-000505 (No available font variant matches the requested font settings); Framer stored Inter
- fontName ZType-Cn rejected on n-000480 and n-000525; Framer stored Inter, and fontWeight 758 was stored as 800
- n-000501 formTextInputType, formInputPlaceholder and formInputPlaceholderColor rejected on FrameNode; the field was inserted as FormPlainTextInputNode
- n-000501 overflow clip rejected on FormPlainTextInputNode
- n-000505 leading empty text block could not be removed (virtual rich text node is unsupported); the visible copy is still two lines
Plan:
- n-000501 leaf has no padding -> 14px 20px 14px 20px from the field box so the placeholder sits inside the border
- n-000402 width 1fr -> auto, and n-000398 and n-000397 width -> auto, because the crop shows Duurzame oplossingen on one line and Inter wrapped it
- n-000394-text, n-000394, n-000393, n-000380 and n-000379 width -> auto, because the crop shows Overslag machines on one line
- n-000480, n-000479 and n-000478 width -> auto, because the crop shows Neem contact op on one line inside the yellow button
- n-000525 width 1fr -> auto; n-000524 padding 8px 116.18px 8px 116.19px -> 8px 20px 8px 20px and alignment center, because the crop shows Nu inschrijven on one centred line
- n-000536, n-000538, n-000540, n-000550 and their list items n-000535, n-000537, n-000539, n-000549 width -> auto, because those labels wrapped inside the source glyph widths
- n-000470 and n-000529 fill -> color/rgba-59-59-59-1 because the border sides differ and the 1px rule would otherwise be invisible
Checks:
- Height: 987 vs 986
- Typography: n-000358-text, n-000360-text, n-000362-text, n-000364-text, n-000366-text, n-000368-text, n-000370-text, n-000372-text, n-000374-text, n-000376-text, n-000378-text, n-000388-text, n-000390-text, n-000392-text, n-000394-text, n-000396-text, n-000406-text, n-000408-text, n-000410-text, n-000419-text, n-000421-text, n-000423-text, n-000425-text, n-000427-text, n-000429-text, n-000439-text, n-000441-text, n-000443-text, n-000445-text, n-000447-text, n-000449-text, n-000451-text, n-000461-text, n-000463-text, n-000465-text, n-000467-text, n-000505 fontName built Inter vs ZTypeVar; n-000480 and n-000525 fontName built Inter vs ZType-Cn, fontWeight built 800 vs 758. Size, line-height, letter-spacing and colour match the read-back on n-000358-text (16px, 24px, 0em, color/rgba-254-254-254-1) and the preset layers.
- Spacing: n-000524 padding built 8px 20px 8px 20px vs plan 8px 116.18px 8px 116.19px, alignment built center vs start. Widths set to auto are listed under Plan.
- Colour: n-000470 and n-000529 fill built color/rgba-59-59-59-1 vs source transparent
- Text wrapping: none
- Overflow: none
- Clipping: none
Links:
- n-000350 label Modellen status value kind anchor href #collapse-7627 reason None inline false
- n-000358 label Graafmachines status value kind external href https://www.zeppelin-cat.nl/nl/modellen/graafmachines reason None inline false
- n-000360 label Minigravers status value kind external href https://www.zeppelin-cat.nl/nl/modellen/minigravers reason None inline false
- n-000362 label Bulldozers status value kind external href https://www.zeppelin-cat.nl/nl/modellen/bulldozers reason None inline false
- n-000364 label Wielladers status value kind external href https://www.zeppelin-cat.nl/nl/modellen/wielladers reason None inline false
- n-000366 label Overslag machines status value kind external href https://www.zeppelin-cat.nl/nl/modellen/overslagmachines reason None inline false
- n-000368 label Asfalt machines status value kind external href https://www.zeppelin-cat.nl/nl/modellen/asfaltmachines reason None inline false
- n-000370 label Schrankladers status value kind external href https://www.zeppelin-cat.nl/nl/modellen/schrankladers reason None inline false
- n-000372 label Walsen status value kind external href https://www.zeppelin-cat.nl/nl/modellen/walsen reason None inline false
- n-000374 label Elektrische machines status value kind external href https://www.zeppelin-cat.nl/nl/modellen/elektrische-machines reason None inline false
- n-000376 label Komptech status value kind external href https://www.zeppelin-cat.nl/nl/recycling/komptech reason None inline false
- n-000378 label McCloskey status value kind external href https://www.zeppelin-cat.nl/nl/recycling/mcCloskey reason None inline false
- n-000380 label Rental status value kind anchor href #collapse-7468 reason None inline false
- n-000388 label Graafmachines status value kind external href https://www.zeppelin-cat.nl/verhuur/graafmachines reason None inline false
- n-000390 label Bulldozers status value kind external href https://www.zeppelin-cat.nl/verhuur/minigravers reason None inline false
- n-000392 label Wielladers status value kind external href https://www.zeppelin-cat.nl/verhuur/wielladers reason None inline false
- n-000394 label Overslag machines status value kind external href https://www.zeppelin-cat.nl/verhuur/mobiele-overslagmachine reason None inline false
- n-000396 label Walsen status value kind external href https://www.zeppelin-cat.nl/verhuur/walsen reason None inline false
- n-000398 label Duurzame oplossingen status value kind anchor href #collapse-9632 reason None inline false
- n-000406 label Batterij en laadoplossingen status value kind external href https://www.zeppelin-cat.nl/nl/duurzame-oplossingen/batterij-en-laadoplossingen reason None inline false
- n-000408 label Zline Energy System status value kind external href https://www.zeppelin-cat.nl/nl/duurzame-oplossingen/batterij-en-laadoplossingen/zline-energy-systeem reason None inline false
- n-000410 label Advies op elektrificatie status value kind external href https://www.zeppelin-cat.nl/nl/duurzame-oplossingen reason None inline false
- n-000411 label Onderhoud status value kind anchor href #collapse-8885 reason None inline false
- n-000419 label Service plannen status value kind external href https://www.zeppelin-cat.nl/nl/onderhoud/service-plannen reason None inline false
- n-000421 label Rebuild status value kind external href https://www.zeppelin-cat.nl/nl/onderhoud/rebuild reason None inline false
- n-000423 label Rijwerk status value kind external href https://www.zeppelin-cat.nl/nl/onderhoud/rijwerk reason None inline false
- n-000425 label Filters en vloeistoffen status value kind external href https://www.zeppelin-cat.nl/nl/onderhoud/filters-vloeistoffen reason None inline false
- n-000427 label Motor status value kind external href https://www.zeppelin-cat.nl/nl/onderhoud/motor reason None inline false
- n-000429 label Slangen en koppelingen status value kind external href https://www.zeppelin-cat.nl/nl/onderhoud/slangen-en-koppelingen reason None inline false
- n-000431 label Services status value kind anchor href #collapse-8884 reason None inline false
- n-000439 label Servicecontracten status value kind external href https://www.zeppelin-cat.nl/nl/services/servicecontracten reason None inline false
- n-000441 label VisionLink status value kind external href https://www.zeppelin-cat.nl/nl/services/visionlink reason None inline false
- n-000443 label Parts.cat.com status value kind external href https://www.zeppelin-cat.nl/nl/services/parts-cat-com reason None inline false
- n-000445 label SIS(2GO) status value kind external href https://www.zeppelin-cat.nl/nl/services/SIS-2GO reason None inline false
- n-000447 label CAT Central status value kind external href https://www.zeppelin-cat.nl/nl/services/CAT-Central reason None inline false
- n-000449 label Condition monitoring status value kind external href https://www.zeppelin-cat.nl/nl/services/condition-monitoring reason None inline false
- n-000451 label Vloeistofanalyse status value kind external href https://www.zeppelin-cat.nl/nl/services/vloeistofanalyse-1 reason None inline false
- n-000453 label Over ons status value kind anchor href #collapse-7616 reason None inline false
- n-000461 label Werken bij status value kind external href https://www.zeppelin-cat.nl/nl/werken-bij reason None inline false
- n-000463 label Over Zeppelin Equipment status value kind external href https://www.zeppelin-cat.nl/nl/over-ons reason None inline false
- n-000465 label Onze locaties status value kind external href https://www.zeppelin-cat.nl/nl/locaties reason None inline false
- n-000467 label Blogs & Nieuws status value kind external href https://www.zeppelin-cat.nl/nl/nieuws reason None inline false
- n-000478 label Neem contact op status value kind external href https://www.zeppelin-cat.nl/nl/contact reason None inline false
- n-000506 label privacy voorwaarden status value kind external href https://www.zeppelin-cat.nl/nl/privacyverklaring reason None inline true
- n-000536 label Cookies status value kind external href https://www.zeppelin-cat.nl/nl/cookies reason None inline false
- n-000538 label Gebruikersvoorwaarden status value kind external href https://www.zeppelin-cat.nl/nl/gebruikersvoorwaarden reason None inline false
- n-000540 label Privacyverklaring status value kind external href https://www.zeppelin-cat.nl/nl/privacyverklaring reason None inline false
- n-000546 label Zeppelin Power Netherlands status value kind external href https://zeppelinpower.com reason None inline false
- n-000548 label Zeppelin Equipment Norway status value kind external href https://www.zeppelin-cat.no/no/equipment reason None inline false
- n-000550 label Zeppelin Power Norway status value kind external href https://www.zeppelin-cat.no/no/power reason None inline false
