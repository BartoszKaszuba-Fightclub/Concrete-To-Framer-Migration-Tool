# Met rows by run

Taken from the passes in `docs/test-report-improvement pipeline.md`. Each section names the table or run record that holds the score. Tables live on commit `f6f5218` (`hitory of the pipeline improvment`), under `docs/pipeline-runs/`.

A row is listed here only when that source marks it met, or, where the file has a failed list and a count and no matrix, when it is one of the scored rows that list leaves out. Those sections say so.

## Fixture pass 1, 9 November 2026

Source: `docs/pipeline-runs/pass-1-summary.md`, Matrix. Score 0 of 13.

No requirement was met.

## Fixture pass 2, 10 November 2026

Source: `docs/pipeline-runs/pass-2-summary.md`, Matrix. Score 11 of 13.

Met:

- Capture content, styles, measurements, screenshots, links, metadata, and assets
- Preserve H1–H6 independently of visual styling
- Build pages with native, reusable Framer components
- Expose text, images, colours, variants, and interactions as Framer controls
- Use custom code only when necessary, and explain why
- Put images in Framer image fields, not text URLs
- Turn nested HTML into Framer layers and stacks
- Classify repeated elements with Atomic Design
- Migrate reliable links and flag uncertain ones
- Keep the result editable and leave uncertain choices to a designer
- Document classification rules and a repeatable workflow

Open: style mapping (letter-spacing `-0.02em`, card border raw rgb) and alt text (both card images say `Card one image`).

## Fixture pass 3, 10 November 2026

Source: `docs/pipeline-runs/pass-3-summary.md`, Matrix. Score 12 of 13.

Met: the same eleven rows as fixture pass 2, plus style mapping. The border uses the Line colour token, and the letter-spacing rejection is written in the build report.

Open: alt text on shared frame `slVaJcJoN`.

## Fixture pass 4, 10 November 2026

Source: `docs/pipeline-runs/pass-4-summary.md`, Matrix. Score 12 of 13.

Met: the same twelve rows as fixture pass 3.

Open: the same shared alt on `slVaJcJoN`.

## Test pass, 5 November 2026

Source: `docs/poc-v2/test-pass.md`. The pass index says this file is the run record and that it has no scorecard.

No metric or requirement row is marked met.

## Metrics pass 3, 10 November 2026

Source: `docs/pipeline-runs/metrics-pass-3-summary.md`, Matrix. Score 10 met and 8 not met.

Met:

- M1 Total generation time
- M2 Native component percentage
- M3 Font family
- M4 Font size
- M5 Font weight
- M6 Line-height
- M8 Padding
- M11 Text colour
- M13 Border colour
- M17 Text wrapping

The requirements matrix is not in this file.

## Test 4, 10 November 2026

Source: `docs/pipeline-runs/test-4-rating.md`. The table uses Correct for a met row. The report counts 10 correct and 21 room for improvement.

Correct:

- Preserve H1–H6 semantics independently of visual styling
- Build pages with native, reusable Framer components
- Use custom code or overrides only when necessary, and explain why
- Preserve image metadata, including alt text, and flag missing essential metadata
- Map images to Framer image fields, not text URLs
- Identify repeated elements and classify them with Atomic Design
- Document component-classification rules and a repeatable migration workflow
- M2 Native component percentage
- M3 Font family
- M16 Unintended overlap

## Unattended improvement 1, 10 November 2026

Source: `docs/pipeline-runs/unattended-improvement-1.md`, heading "Which criteria failed, and why". No matrix and no total.

The file names these as met and left in place:

- Capture
- Native components
- Exposed properties
- Custom code none
- Nested layers
- Editable result
- M2 through M6
- M9 through M15
- M17
- M18

M2 is 8 of 8 native components, 0 code files.

## Unattended improvement 2, 10 November 2026

Source: `docs/pipeline-runs/unattended-improvement-2.md`. Score 23 of 32 (71.9%). Scored set: 7 Must, 6 Should, M1–M18, and one Other row. The file lists failures and has no matrix. The met rows below are the scored rows that list leaves out.

Met:

- Capture
- Headings
- Native components
- Exposed properties
- Custom code
- Alt text
- Image fields
- Nested layers
- Atomic design
- Editable result
- Documentation
- M2, M3, M4, M5, M6, M8, M11, M12, M13, M14, M15, M18

Left out of that list, and named as failed: style mapping, links, M1, M7, M9, M10, M16, M17, and the Other row (hero curve and cookie control).

## Unattended improvement 3, 10 November 2026

Source: `docs/pipeline-runs/unattended-improvement-3.md`. Score 21 of 34 (61.8%). The file states the met rows:

- Native components
- Properties
- Custom code
- Alt text
- Image fields
- Atomic design
- Documentation
- M2–M6
- M10–M18

## Unattended improvement 4, 11 November 2026

Source: `docs/pipeline-runs/unattended-improvement-4.md`. Score 19 of 34 (55.9%). The file lists what was not met and has no matrix. The met rows below are the scored rows that list leaves out. Scored set: 7 Must, 6 Should, M1–M18, and three Other rows.

Met:

- Capture
- Headings
- Native components
- Exposed properties
- Custom code
- Image fields
- Nested layers
- Atomic design
- Editable result
- Documentation
- M2, M3, M5, M6, M10, M13, M14, M15, M16

The file also says this pass newly met capture, headings, nested layers, and editable, and that M10, M13, M14, M15, and M16 stayed met.

Left out, and named as not met: style mapping, alt text, links, M1, M4, M7, M8, M9, M11, M12, M17, M18, and three Other rows (phone and email icons, the LinkedIn mark, corner radius).

## Unattended improvement 5, 11 November 2026

Source: `docs/pipeline-runs/unattended-improvement-5.md`. Score 26 of 31 (83.9%). No Other row was written, so the scored set is the 13 requirements plus M1–M18. The file lists what was not met and has no matrix. The met rows below are the scored rows that list leaves out.

Met:

- Capture
- Headings
- Native components
- Exposed properties
- Custom code
- Alt text
- Image fields
- Nested layers
- Atomic design
- Editable result
- Documentation
- M1, M2, M3, M4, M5, M6, M8, M10, M11, M12, M13, M14, M15, M16, M18

The file also says this pass newly met alt text, M1, M4, M8, M11, M12, and M18.

Left out, and named as not met: style mapping, M7, links, M9, and M17.

## Improvement pass 1

Source: `docs/pipeline-runs/improvement.md`, heading "Pass 1". No page was scored. No metric or requirement row is marked met.

## Improvement pass 2, 11 November 2026

Source: `docs/pipeline-runs/improvement.md`, heading "Pass 2". Towmotive on Framer branch silken-delta. Score 15 of 32. The step table is the only table in that section. It does not say which of the 32 rows were met.

## Improvement pass 3

Source: `docs/pipeline-runs/improvement.md`, heading "Pass 3". Yellow Hive on Framer branch mellow-harbor. Score 25 of 32. That section has no row table, so the met rows are not named.
