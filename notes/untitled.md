The main pipeline how did it go?:

The unattended loop built Yellow Hive five times on 10–11 November 2026. It scored each page, changed the kit, and ran again. The score fell from pass 3 to pass 4. Pass 5 then crossed 80% and the loop stopped.

what happened

Each pass collected https://yellowhive.com/nl at width 1200, built a new Framer branch, and scored 7 Must, 6 Should, and M1–M18. Other rows were extra. Git branch: `pipeline-improvement`.

Pass 2 scored 23 of 32, with one Other row. Pass 3 scored 21 of 34. Pass 4 scored 19 of 34. Both of those use three Other rows. Pass 5 scored 26 of 31, wrote no Other row, added no kit commit, and stopped.

On the 31 rows with Other removed, pass 3 met 21 and pass 4 met 19.

The pass 4 build ran from 00:27 to 01:15 on 11 November. Commit `31a7c6f` had landed at 00:19 and edits only `BUILDER.md`. Step 8 says the other hero slides are not extra frames in the primary. Step 10 still binds `altText` to those copies. The parent commit does not contain that pair. Pass 4 says hero photo `cKzjdJ45c` has no alt.

The same commit says header anchor `n-000017` keeps padding `20px 30px`. Contact `n-000066` on the live page is 18px white on gold, padding `10px 25px`, radius 6px. Built frame `zIVaoN4Kz` has padding `20px 30px` and no fill. Text layer `yihUV7Ry4` uses the 16px navy preset `v3NdNBwDw`.

Repairs `12b7911` (alt on the one remaining photo) and `42f2a7f` (Contact back on the 18px white style) are timestamped 02:29, after that build. Pass 5 used them. It met alt text, font size, text colour, fill colour, and stacking again.

Text wrapping stayed unmet. Pass 5 says the third news title wraps one line early because letter-spacing is stored as `-0.02em`. `31a7c6f` does not mention that title. Pass 3 counts this row only inside the range "M10–M18".

`npm test` was 29 passed on every pass that records it. At commit `f6f5218` the script is the extractor, digest, and token tests. It does not open Framer.

What is the result

Pass 4 is two rows below pass 3 on the same 31 rows.

Lost: alt text, font size (M4), text colour (M11), fill colour (M12), text wrapping (M17), stacking (M18).

Gained: capture, headings, nested layers, editable. Capture and headings gained with no commit between the two builds.

Pass 5 reached 26 of 31 (83.9%). The stop rule fired. The h1 style was still `-0.02em`. The header still sat over the hero. Phone and email icons, the LinkedIn mark, and corner radius were Other rows on pass 4 and were not written on pass 5.

What can we learn from the result

Step 8 and step 10 of `31a7c6f` contradict each other. The new sentence removes the slide copies. The old sentence still puts the alt text on those copies. Alt text had been met. Pass 4 missed it.

The new padding sentence names one header anchor, `n-000017`. The Contact frame in that build has the same `20px 30px` padding, the 16px navy style, and no gold fill. Font size, text colour, and fill colour had been met. Pass 4 missed all three.

A green `npm test` did not move with the page score. The score that tracks the kit is those 31 rows against the previous pass.

Capture and headings changed state with no kit commit. One pass does not show that a rule was fixed. Text wrapping was unmet on pass 2 and pass 5 for the same `-0.02em` value. Pass 3 marked the whole range met and did not write a sentence for that row.

The stop rule reads one percentage. The denominator went from 32 to 34 to 31 because Other rows were added and then left out. Pass 5 stopped with letter-spacing and the header overlap still open.

A mapping that is a condition on the digest, such as which frame gets the padding or which photo gets the alt, can be a function with a fixture. In `BUILDER.md` the same rule is a sentence. The next sentence can contradict it, and `npm test` stays green.
