# Result 09: Uw partner in Trekhaken
Status: done
Started: 2026-12-29 13:25:28 CET
Finished: 2026-12-29 13:30:10 CET
Component: Uw partner in Trekhaken (PHYhKSqA6), in Templates CNSS_GOsf. Section frame oMlphAMhS.
Primary variant: PHYhKSqA6
Components:
- Red Pill Button (j7p_HtLq1) folder Buttons GDUtv1iCY. Properties: Label (string, ZdxIE7h86), Link (link, jrfsNGFKu)
- Partner Card (Ee7UeWKzH) folder Cards tgo7kxjjE. Properties: Title (string, VFRhifw74), Text (string, JlAWY_H7C), variant (enum, variant) with four variants that hold the icon: wrench kvLzDgyTh, Key JlPP_Tf2Y, Barcode xBNgujq_9, Truck pmna3mi1g
Last step: 7
Layers: 12 native in the template, 8 native in the two components (2 button, 6 card), 3 Partner Card icon variants, 0 code
Preview: preview 09 (bAW4OFk0n) in the Desktop breakpoint NX8DjB3Gq on /agent-preview, branch preview https://enchanting-whoever-200188--2026-12-29-1318-towmotive--lqfdtppbp.framer.app (version b4227357d)
Child branch: none
Missing:
- Partner Card link (card href): no card digest has an href, so the Partner Card has no link property.
- Partner Card icon: one icon per variant (wrench, key, barcode, truck) chosen by the variant control. The icon colour is written literally as rgb(227, 6, 19) inside the markup.
- Spacer of 64px before Controls n-000581 is the top padding of Controls, not the parent gap. The parent gap would also add 64px between Content and Cards.
- Linter: Partner Card text contrast warning, because the card is transparent in the source and sits on the dark band. Variant fill warning for the same reason.
- Preview instance was first placed outside the breakpoint (page child). Moved into NX8DjB3Gq, republished, and measured.
Checks:
- Height: 616.81 vs 617 (Bounds 6581 to 7198)
- Typography: none. Title mEJ9Dv6uu, paragraph IWYaeh8Wb, card title hxDaLgnQQ, card text dMacwxF__, button qEp133MOe.
- Spacing: none beyond the spacer note above.
- Colour: none. Paragraph opacity 0.6 set on Text n-000549, as in the source.
- Text wrapping: none. Line counts match the plan: title 1, paragraph 2, card titles 2/1/1/2, card texts 1/2/1/1, button 1.
- Overflow: none. Cards n-000551 (1132) is wider than Cards n-000550 (1108) in the source too, and the measured boxes match.
- Clipping: none
