# Result 03: Machines die het verschil maken
Status: done
Started: 2026-12-29 12:47 CET
Finished: 2026-12-29 12:56 CET
Component: Machines die het verschil maken (IXt76rIJG), folder Templates (reference entity-ref-IXt76rIJG)
Primary variant: GnQsFlw4X (Content n-000395, 1440 wide, height auto)
Components:
- Card (FbHtdiFtP, brief 02, Wait) folder Cards. Properties: Image (image, ex_FiI6Rh), Title (string, le27kWUal), Text (string, Y9reEyTDT), Button label (string, O3gDfykPl), Link (link, HEkzI_RA0). Instances: Ueb_Y95Si (Graafmachines), KMYOpIKIy (Wielladers), tClt74xee (Bulldozers)
- Yellow Button (rR1zgSAin, brief 02, Wait): not placed directly. Cmp-009, cmp-010 and cmp-011 are the buttons inside the three cards, and they are part of the Card component.
Preview instance: l6Tt48tnv "preview 03" on /agent-preview (MdDv0aacl), width 1440
Preview URL: https://enchanting-whoever-200188--2026-12-29-1241-zeppelin-c-fplbi9n0i.framer.app (version 842a0a0a2)
Child branch: none
Last step: 7
Layers: 10 native, 0 code
Missing:
- Card (brief 02), n-000312 and n-000313: the photo is 991 px wide in a 372 px card, and it is not clipped. In the compare, the photos cover the neighbouring cards. This sits in the Card component, which brief 02 owns.
- Card (brief 02), n-000314: the title is 64 px uppercase at the bottom of the photo, not the source's card title. In the compare, the card text and the button do not show, although their boxes lie inside the card (y 662 and 749). Images are cropped differently from the live page.
- Card (brief 02), n-000315: card 3 text is 1 line, cards 1 and 2 are 2 lines.
- Card (brief 02): the card radius is 16 px in the digest (n-000304 and n-000313). The brief's look says 0 px; brief 02 used 16 px.
- Title n-000398 (text/h2/ztype-cn-64px-700-64px-0em-uppercase): weight 700 in the source, 400 in Framer. Framer keeps only 400 on this family (run.md Notes).
- Card alt text for cards 2 is "BRM00761.webp", the file name in the digest. Kept as the digest alt.
Checks:
- Height: 818.05 vs 818 (difference 0.05 px)
- Typography: n-000398 weight 700 vs 400 (see Missing); n-000400 matches (ZTypeVar 18px, line 27.9 px, white)
- Spacing: none. Title frame 558 with padding 12 px each side, intro padding 28.33/12/16/12, row 1116, gap 80 (cards at y 208.05 = 128 + 80)
- Colour: root fill RRJGnIGWj (colour.0001, rgb 11,11,11) matches section n-000294; text colour T2NQ3bPAm (rgb 254,254,254) matches both texts
- Text wrapping: n-000398 2 lines (source 2); n-000400 3 lines (source 3)
- Overflow: row and cards 1116 px against the 1092 px content box, the same as the source (x 162 to 1278). Intended.
- Clipping: n-000395 has no clipping in the source. Section n-000294 has clipping, and it sits outside this template. The card photo overflow is listed under Missing.
Plan: none
