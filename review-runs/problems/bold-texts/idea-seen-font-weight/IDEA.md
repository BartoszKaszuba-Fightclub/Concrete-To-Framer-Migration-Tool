# Idea: use the font weight that a visitor sees

**Status, 28 December 2026: finished, not tested.** The change is in `change.patch`. It takes away cause A of `../PROBLEM.md`, and that is 2 spots of the list: towmotive-04-2 and towmotive-06-2. It does nothing for causes B and C on Zeppelin Cat, so it cannot go into `main` alone.

- **Problem.** The 14 card titles in Towmotive sections 04 and 06 are too bold. The build shows weight 900, a visitor of the source sees 700.
- **Cause.** The tool copies the weight from the CSS. The CSS asks for Poppins 900, but the page loads Poppins only from 400 to 700, so the browser shows 700. Framer has Poppins 900 and shows it. Two scripts copy the 900: `scripts/design-tokens/collect.ts` puts it in the text style, and `scripts/digest/generate.ts` (`measureNode`) puts it in the digest that the worker reads.
- **Change.** One helper, `scripts/design-tokens/seen-weight.ts`, corrects the weight before both scripts use it. It reads from the saved page which weights the page loads, and follows the rule that a browser uses to choose the nearest one.
- **One unit.** The two scripts must change together. A worker uses a text style only when its weight equals the weight in the digest (`matchTextName` in `generate.ts`, step 7 of `CONTENT-STYLES.md`). With one of the two alone, the text loses its text style.
- **Files.** The helper, `scripts/design-tokens/cli.ts`, `scripts/digest/cli.ts`, and the token file and 17 digests of Towmotive, made again with the changed scripts.
- **Can a pass prove it?** Yes. In the record, build 1 has the right weight by luck: its worker took 700 from the `h5`, the worker of build 2 took 900 from the `strong` in it. Two such spots, right in both new builds: luck alone does that in 9 % of the cases, and the limit is 10 %.
- **Must not drop.** `text-style` and `heading`.

## Expected effect

| Site | Effect |
| --- | --- |
| Towmotive | One text style fewer. The style with 900 becomes equal to the `h5` style of the same size, so the two merge. That is correct: each of these titles is a `<strong>` inside an `<h5>`. |
| Zeppelin Cat | None. Its saved page names only the font Anton, and no text on the page uses it. |

The change works for every website that loads its fonts from Google. For other websites the capture must also save which fonts the page loaded. It does not do that now, and that is a separate change.

## Apply it

On a new branch, from the top folder of the repository. `change.patch` holds the scripts only. The two scripts make the data again.

```bash
git apply review-runs/problems/bold-texts/idea-seen-font-weight/change.patch
for s in towmotive zeppelin-cat; do
  D=Database/digest/nesting/$s/1440/default
  node --import tsx scripts/design-tokens/cli.ts --structure $D/structure.json --computed $D/computed.json
  node --import tsx scripts/digest/cli.ts --all --structure $D/structure.json --computed $D/computed.json --tokens Database/digest/tokens/$s/1440/tokens.json --screenshot Database/Screenshots/$s/1440/default/screenshot.png
done
```

`git status --short` must show the three scripts, the token file and 17 digests of Towmotive, and nothing of Zeppelin Cat. Checked on 27 December 2026 from a clean copy: the weight of 14 titles changes from 900 to 700, their references move to the `h5` style, and nothing else changes in meaning. The ids of later text styles in the digests change by one, because one style is gone.
