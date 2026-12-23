# Bet: facts packet

Mechanism: the section agent reads `section-facts.json` for digest text, assets, svg, type, and boxes, and opens a digest file only when that facts row is missing the needed field.

Files: `.cursor/SKILLS/SECTIONS.md`, `.cursor/SKILLS/COLLECTOR.md`, `scripts/digest/section-facts.mjs`.

Success: both sites write a usable `sections-prompt.md`; facts stay under half the digest bytes; a fresh agent does not open every digest; bands, overlay, digest coverage, and Components hold the floor.

Closed mechanism this is not: opening every digest as the only source, and a site-specific card size.
