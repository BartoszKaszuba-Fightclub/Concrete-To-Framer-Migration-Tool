# Spike 2: section 03 at 390 px with the patch script (one run, not part of the verdict)

Date 2026-11-26. Framer branch `spike-2-390-section-03` (vit3k4l64), from plush-ridge. Git branch `component-test/three-breakpoints-spike`.

Command: `node scripts/digest/responsive-patch.mjs --base-structure ... --target-structure ... --organism 03 --width 390`
Result: patchable, 14 patches, 0 blockers (`patch-03-390.json`).
Applied through `exec` on a new replica variant, no hand fixes except removing the text style on the two resized text layers.
Height 1035 px, source 1034 px. Heading and intro sizes right, both buttons fill the width.
Still wrong: list item n-000121 is cut off (the 1200 build made its row hug; the plan says fill).
Side effect to know: the fill rule changed 1200 plans in 6 digests when it ran at every width, so it was limited to captures below 1200 px.
