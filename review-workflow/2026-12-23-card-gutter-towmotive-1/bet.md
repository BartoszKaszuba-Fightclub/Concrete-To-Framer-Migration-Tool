# Bet: card gutter unwrap

## Benchmark

This test scores whether a card component starts at the painted card, with the column gutter on the parent.

Proof files:
- `baseline/plan-summary.json` and `candidate/plan-summary.json`
- `baseline/framer-cards.json` and `candidate/framer-cards.json`
- Playwright pictures of the capture and of the published preview

Speed is not a metric.

Floor:
- Waitlist Card primary is the painted card, width 259 px, with no 12 px outer padding wrapper.
- USP Item primary has no 12 px column padding.
- Photo Card stays the painted card.
- Parent waitlist instances are 259 px and the row gap holds the 24 px gutter.
- Text the baseline kept stays present.
- A heading does not get smaller.
- Cards, buttons, and forms stay named.

## Mechanism

`layout-plan.mjs` sizes a nested card instance from the unpainted column box. The card digest already skips that wrapper when one painted child fills it. The parent plan still instances the column, so the builder puts the wrapper back.

## One change

When a nested node is a card, measure and instance the content box inside an unpainted column wrapper. Keep the gutter as parent gap or padding.

## Success

Both sites write card instances at the painted width. Towmotive Waitlist Card and USP Item have no outer 12 px wrapper. Zeppelin Machine Card stays 348 px. Floor holds.
