# Result 09: Uw partner in Trekhaken
Status: done
Started: 2026-12-29 13:59:00 CET
Finished: 2026-12-29 14:04:02 CET
Component: Uw partner in Trekhaken (Jz1YgTnAz)
Primary variant: Jz1YgTnAz
Components:
- Red Filled Button (RxJw9xbme) folder Buttons. Properties: Label (string, Doc3_4RdA), Link (link, b94xFNqKs)
- Benefit Card (qHVan2F46) folder Cards. Properties: Title (string, psvBoWuda), Text (string, KKdkQVqaW), Icon (image, YikvC8e4M)
Last step: 7
Layers: 21 native, 0 code
Missing:
- Icon: the card icon is an image asset (SVG file, fill #e30613), bound to the Icon image property. Source is an inline SVG. The icon is not a Framer svg layer.
- Link: the Link property has no default value in the API. The template instance sets https://towmotive.com/contact.
- Card 4 (Voor 15:30 besteld): the source icon is 42.5 px wide (truck, wide viewBox), but the component icon column is 34 px. The text column sits about 7 px left of the source. Not fixed: the width is per component, not per instance.
Checks:
- Height: 616.81 vs 617 (preview 09 measured 1440 x 616.81)
- Typography: none (title text/h2/poppins-56px-700-64-4px, paragraph text/body/poppins-17-008px-400-28-0132px, card heading and body, button label all as run)
- Spacing: Card 4 text column, see Missing (about 7 px)
- Colour: none (card fills cleared; white text, red icon and button fill as run)
- Text wrapping: none (line counts match: title 1, paragraph 2, card 1 heading 2 / body 1, card 2 heading 1 / body 2, card 3 1/1, card 4 2/1, button 1)
- Overflow: none (Cards n-000550 has no clipping in source; children extend beyond its 1108 px box as in source)
- Clipping: none
Plan notes: none. Custom code: none.
