# Prompt

Run 1, first pass. Prompt given to the Cursor agent on 2026-11-26 at 10:04. The prompt for the second pass was written by the developer and was not recorded.

```text
Build the tablet (810) and phone (390) breakpoints for ALL sections of the home page.

Scope. Do only the steps below. Do not rebuild, restyle or fix anything else. Do not edit main or the 1200 build. Do not change the skills or the scripts. If a step is blocked, stop that section, write down why, and go on to the next one.

Setup
1. Make a new Framer branch from plush-ridge (yx12hw3c9). Use it for everything.
2. Capture each width once: npm run extract:generic -- https://towmotive.com/ --widths 810 --slug home --out <scratch>, and the same with 390.

For each section (one build brief per section in Database/digest/nesting/home/1200/default/build/)
3. Take the section's root from its brief (Build roots). Find the same root in the 810 and 390 structure.json by selector. Digest it at that width with scripts/digest/cli.ts (--root, --viewport <w>x900).
4. Run scripts/digest/responsive-patch.mjs (1200 digest of the section as base, the new digest as target). Read its status.
   - "patchable": go to step 5.
   - "needs-worker": do NOT build it. Write the blockers in the findings and go to the next section.
5. Make one replica variant of the section component (tree.createVariant, gesture null, left of the last variant, width = the breakpoint width). Framer renames the new id after the program ends, so read the real id in a second program.
6. Apply every entry of the patch list to the replica through the compound id (replica id + primary node id). Find the primary node by the capture id in the layer name (n-000123). For font changes, remove the text style on that layer first and write it down as a known gap. Apply nothing that is not in the list.
7. Take one screenshot of the replica.

Log. For each section write: start time, end time, number of patches applied, and every change as layer, field, old value, new value. Keep tool time and thinking time separate.

Compare. For each section and width, report: height in Framer against the height on the live site at the same width (limit 4 px), and the screenshot next to the live site. Only report. Do not improve.

Output. One file: evidence/run-1/findings.md in docs/component-tests/2026-11-25-three-breakpoints/. Write each fact once. Per section one table row (section, width, status, patches, time, height Framer, height live, difference). Below the table, one list of blockers and known gaps, each once.
```
