# Prompt

State dump of run 2. Prompt given to the Cursor agent on 2026-11-26 at 16:59.

```text
Read-only task. Change nothing in Framer or the repo. Branch pastel-vista (wu6kdwgi6).

For section 08 at 390 (replica id from your findings) and section 10 at 390, answer from the live replica, not from the patch files:

1. Dump every layer of the replica as a table: layer name, type, width, height, fontSize, textStylePreset, stackDirection, overflow. Do the same for the primary component, so I can compare both.
2. The raw return value of the NN-2-patch.js program for these two rows (matched, total, applied, missing, swept), and the exact error text of every tree.patch call that failed or was skipped.
3. Name one layer where the parent got smaller while its children stayed the same size. Give the parent's height before and after, and its children's heights before and after.
4. Name one text layer whose font size the patch list asked to change. Give the size it has now, and whether textStylePreset was null when you read it.
5. List every layer in the primary whose height is a fixed px value and that has children. Say which of them the patch list touches.

Write the answers to docs/component-tests/2026-11-25-three-breakpoints/evidence/run-2/state-dump.md.
```
