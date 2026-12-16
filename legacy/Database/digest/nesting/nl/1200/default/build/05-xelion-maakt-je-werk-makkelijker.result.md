# Result 05: Xelion maakt je werk makkelijker
Status: done
Started: 2026-11-20 13:58:59
Finished: 2026-11-20 14:06:30
Component: Xelion maakt je werk makkelijker (XTEf0JMKz), primary variant FeagK0BSn, folder reference entity-ref-XTEf0JMKz in Organisms
Last step: 7
Layers: 108 native, 0 code
Missing:
- Build roots cmp-085 (n-000449), cmp-087 (n-000466), cmp-089 (n-000483) are the wrappers around the name texts n-000450, n-000467, n-000484, which cmp-016 already holds. They were built in place as wrapper frames inside n-000448, n-000465, n-000482, not as separate absolute roots, so the names are not doubled.
- Link variables "Integraties & koppelingen", "Rapportages", "Klantverhalen": tree.var type link with initialValue = digest href rejected ("Link variables do not have an initial value"). No link variables exist. n-000520 wrapper (IphjCwbUX) link.href is the literal digest href https://www.xelion.com/nl/klantverhalen.
- Links: n-000425 "Integraties & koppelingen" (status value, external, https://www.xelion.com/nl/functionaliteiten/integraties-en-koppelingen, inline run in n-000424) and n-000494 "Rapportages" (status value, external, https://www.xelion.com/nl/functionaliteiten/rapportages, inline run in n-000493) are text-range links with the literal URL. n-000520 "Klantverhalen" (status value, external, https://www.xelion.com/nl/klantverhalen, not inline) is on its wrapper frame.
- Anchors around "Gespreksbeheer" (n-000443), "Telefonie" (n-000461), "Gespreksanalyse" (n-000478) are not in the build-root digests (only in nested cmp-082/083/084). The orange runs have no link.
- n-000513, n-000515: ::before glyph  /  in Font Awesome 6 Pro, which is not in Framer (api.fonts.get returns null). The chevrons are not drawn; the 10x16 leaf frames are empty.
- n-000512, n-000514 ::after content "prev" / "next" and n-000520 ::before (opacity 0 border) are not drawn: not a painting pseudo.
- No style from the nl token file exists on the branch: font, size, weight, line-height, letter-spacing, text colour, fills and borders are set as values on the layers.
- RichTextNode root styling on n-000424, n-000441, n-000459, n-000476, n-000493 rejected ("Expected text in the same patch or styling on inserted TextRun children"); the blocks and runs carry the same values (read back). Each of these five layers also has a leading empty TextBlock that the API refuses to remove; no visible line in the screenshot.
- These five rich-text layers are not bound to a string variable (a binding would drop the inline runs). All 31 other text layers and the 5 images are bound to variables with the captured value as default.
- italic on RichTextNode n-000444 rejected (not a supported property); set fontStyle italic instead.
- Fix applied once: n-000430, n-000448, n-000465, n-000482, n-000499 set to their measured heights 60, 60, 92, 60, 60px (plan auto). The plan note moves the role line absolute, which collapsed these columns and made the band 10px short.
- n-000413 (h2) keeps width 1fr with centre alignment instead of hug, so it can centre in its start-aligned parent. n-000520 wrapper takes width 1fr (the a box, 280px) with the label centred.
- Capture warnings on every digest: dom-changed, settle-timeout (27 images still loading).
- No alt-missing warnings. Alts placed: remmerswaal.jpg, solis-logo.png, kroft_events.jpg, Fernando Buitenhuis (1).png, _SU16112-ps-lr.jpg.
- No variants: the five cards sit side by side and do not share a box.
Checks:
- Height: 856 vs 856
- Typography: n-000427, n-000462, n-000479, n-000496 fontStyle normal built vs italic in the source screenshot (the digest has no font-style field); otherwise none
- Spacing: none (after the fix above)
- Colour: none
- Text wrapping: none in the visible cards; n-000418 and n-000487 cards are opacity 0 and n-000496 lies outside the crop, so their line counts were not checked visually
- Overflow: none (n-000417 cards run past its box as in the source; n-000408 clips at 1200px as in the source)
- Clipping: none
