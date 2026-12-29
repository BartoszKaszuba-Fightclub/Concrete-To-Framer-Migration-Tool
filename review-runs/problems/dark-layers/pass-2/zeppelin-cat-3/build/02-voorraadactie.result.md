# Result 02: Voorraadactie
Status: done
Started: 2026-12-29 12:48 CET
Finished: 2026-12-29 13:05 CET
Component: Voorraadactie (Y2yGDe2U3), folder Templates
Primary variant: none (no variants; the five cards do not share a box)
Components:
- Yellow Button (rR1zgSAin) folder Buttons. Properties: Label (string, lZS1gNOKa), Link (link, dyzk16KB7)
- White Button (huP6Xqgy0) folder Buttons. Properties: none (see Missing)
- Card (FbHtdiFtP) folder Cards. Properties: Image (image, ex_FiI6Rh), Title (string, le27kWUal), Text (string, Y9reEyTDT), Button label (string, O3gDfykPl), Link (link, HEkzI_RA0)
Last step: 7
Layers: 26 native, 0 code
Preview: https://enchanting-whoever-200188--2026-12-29-1241-zeppelin-c-fplbi9n0i.framer.app (instance "preview 02" on /agent-preview, node L0ldbHH1F; assemble deletes it)
Missing:
- Font weight: ZType-Cn carries weight 758 (button label) and 668 (card title) in the digest; Framer keeps only 400 on this family, so the layers use 400. Not substituted with another family.
- Text style: the button label (typography-0001) has no named text style; font set on the layer from the run. The card title has no matching text style; set from the run, with textTransform uppercase.
- White Button: cmp-007 and cmp-008 carry no label text, and their href is "#". Built as an icon-only button, so no label property and no link.
- White Button fill: colour-0002 is transparent in the digest (alpha 0), so no fill is set. Framer's default white fill was removed.
- Next arrow: drawn as the previous arrow's chevron rotated 180 degrees. The cmp-008 markup has a 16x16 viewBox with a slightly different path, so the two chevrons differ by about 2px. The exact cmp-008 markup is not used.
- Card radius: the digest gives 16px on the card wrapper (n-000304, n-000313). The brief's look says 0px. Used 16px, per the node.
- Card title tag: the component uses h1 for all five cards. The source tags are h1 for card 1 and h2 for cards 2 to 5. Tags cannot vary per instance.
- Card alt text: per-instance alt is passed in the image value ({src, alt}). Not checked in the published preview.
- Card 2 to 5 photos and text: only card 1 was checked visually; cards 2 to 5 were measured only.
- Build root: n-000298 is folded in clip-02, so n-000299 was built as the root (as the brief says).
Plan: n-000315 width auto -> 1fr because the card texts of cards 2 to 5 wrap in the 445.84px text column (the source column width); card 2 text measures 5 lines in Framer.
Plan: n-000318 width 1fr -> hug (auto), as the button label is single-line in the source.
Checks:
- Height: 1020 vs 1020
- Typography: n-000318 (button label weight 758 vs 400, width 129.16 vs source 143.25 for card 1 label), n-000314 (weight 668 vs 400)
- Spacing: none
- Colour: none
- Text wrapping: n-000314 card 3 ("CAT Ambassador Club") wraps to 3 lines in Framer (uppercase is wider) vs 2 in the source. Other cards not compared line by line.
- Overflow: none
- Clipping: template root clipped horizontally (section n-000294 overflowX hidden, mirrored on the template root). Cards row n-000302 has no clipping in the source (overflow visible).
