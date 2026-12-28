# Card identification, local notes

Section skill: digest root under 1200 px wide, shorter side at least 80 px, title plus image or svg. Title is a heading, or a paragraph that names the card.

Towmotive waitlist `cmp-074`–`cmp-083`: 283×72, paragraph name, image, svg, no heading. The 80 px floor rejects them. The 23 Dec baseline wrote `cards none` on that band.

Builder `layout-plan.mjs` `isRepeatedCard`: two or more siblings with text (`h1`–`h6` or `p`) and media (`img` or `svg`). No height floor. `plan-cmp-041.json` places `n-000447` as `component: "card"`, label `Mercedes C-Class EQ`, 283×72.

A 40 px card would fail the section skill and could still pass `isRepeatedCard` when it is one of a repeated row.

The section `Components` line should name the same cards the builder will instance. Height is a weak test. Repeated siblings with a name and an image or svg are the structure the builder already uses.
