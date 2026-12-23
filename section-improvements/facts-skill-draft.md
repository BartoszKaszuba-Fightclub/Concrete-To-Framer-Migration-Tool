# Facts packet skill draft

Not applied. The title and screenshot probes still use the current digest read.

When the packet stays, `SECTIONS.md` reads `section-facts.json` after the collector or the probe writes it:

```bash
node scripts/digest/section-facts.mjs --slug <slug> --width <width>
```

The section agent then reads `structure.json` fields already allowed, the screenshot for band edges, and `section-facts.json`. It opens a digest only when the packet lacks the visible text, assets, or svg count for that id.

The packet already stores `title`, candidate boxes, pinned boxes, wide boxes, and each digest's headings, text, images, and svg count.
