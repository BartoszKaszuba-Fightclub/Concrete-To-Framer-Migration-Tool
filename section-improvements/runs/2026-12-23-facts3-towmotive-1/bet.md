# Bet: facts packet plus a read-back check

Mechanism: the section agent reads `section-facts.json`. After the prompt is written, the agent reads it back and adds every missing index id and every matching card, button, and form.

Files: `scripts/digest/section-facts.mjs`, `.cursor/SKILLS/SECTIONS.md`, `.cursor/SKILLS/COLLECTOR.md`.

Success: both sites write a usable `sections-prompt.md`; facts stay under half the digest bytes; a fresh agent holds the current floor, including Towmotive footer card `cmp-093` and hero cards `cmp-032`–`cmp-035`, and Zeppelin bands y 5449–6393 and y 6393–6956.

Closed mechanism this is not: reading the facts packet with no read-back of the written prompt.
