# Zero-height header, local notes

Zeppelin 1440 `structure.json`:

- `n-000004` `header`, static, 1440×0, child `n-000005`
- `n-000005` `div`, fixed, 1440×108, children `n-000006` (top contact row, 48 px) and `n-000018` (`nav`, 60 px)

`isHidden` in `scripts/generic-extractor/sections.ts` treats `box.height <= 0` as hidden. `collectLandmarks` returns on a hidden node and never walks its children. The painted fixed bar never becomes a candidate. `sectionCandidates` on this capture are only `clip-01` `main` and `clip-02` `footer`.

The header does not hide the bar on the page. The extractor skips the subtree. The useful layer is `n-000005`. The zero-height `header` is a wrapper.

A walk that continues through a zero-size wrapper when a descendant has a real box finds `n-000005` as a pinned landmark. Towmotive stays `n-000003` nav, `main`, and `footer`.

Facts packet already lists `n-000005` under `pinned`.
