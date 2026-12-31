## #4 US10: Link validation
Drop: none
Rows: Links
Metrics: none

The tool extracts and validates all links, with correct relative and absolute handling.
Broken links and uncertain links are flagged in a report before publication.
Designers can review and correct those links before publication.

## #5 US9: Image metadata preservation
Drop: none
Rows: Alt text, Image fields
Metrics: none

The workflow preserves available image metadata, such as alt text, during migration.
The workflow flags missing essential metadata, such as alt text, for editor review.

## #6 US8: CMS population
Drop: none
Rows: none
Metrics: none

The process populates approved Framer CMS collections with migrated content through mapping and batching.
Editors do not enter every item manually.
Editors can review and correct imported field values before publication.

## #8 US6: Editable component properties
Drop: none
Rows: Editable controls
Metrics: none

Reusable components expose text, images, colours, variants, and interaction settings through standard Framer controls.
Designers can adjust those values without custom code.
Exposed properties stay limited to content and design variations that matter.

## #10 US4: Use native Framer components
Drop: none
Rows: Native components, Editable result
Metrics: M2 native

Migrated pages primarily use native, reusable Framer components.
The system prefers native components over code-heavy structures whenever possible.
Designers can adjust reusable structures in the Framer UI without custom code.

## #11 US5: Content and style mapping
Drop: #9
Rows: Style mapping
Metrics: none

The workflow maps text, typography, colours, and spacing to the correct Framer components and reusable styles.
Designers can review and override a mapping where the source styling is ambiguous.

## #13 US2: Preserve heading semantics from H1 to H6
Drop: none
Rows: Headings H1–H6
Metrics: none

Heading levels from H1 to H6 are preserved separately from visual styling.
Semantic hierarchy stays intact when source styling differs from the heading level.
Designers can quickly correct ambiguous heading semantics, including H3 to H6.

## #14 US10: Validate links and flag broken or uncertain links
Drop: none
Rows: Links
Metrics: none

The workflow detects broken links, missing destinations, and uncertain link mappings before publication.
Designers receive a list of those issues to fix before publication.

## #16 US1: Automatic website capture
Drop: #15
Rows: Capture
Metrics: none

The tool captures every source page in scope automatically, including structure, metadata, and key content.
Designers do not import pages one by one.
Designers can review captured pages and identify missing or incomplete coverage.

## #17 US3: Responsive layout generation
Drop: #12
Rows: none
Metrics: none

The tool proposes desktop, tablet, and mobile Framer layouts that keep source intent and target breakpoints.
Designers only review and adjust the result.
Designers do not rebuild each breakpoint from scratch.

## #18 US7: Minimal use of code overrides
Drop: #7
Rows: Custom code only when needed
Metrics: M2 native

The tool prefers native Framer elements for standard patterns so non-developers can edit the result.
Custom code and overrides are used only when necessary.
Each required override is documented and justified, including why it is required and how it affects editor usability.

## Drops
#7 same as #18
#9 same as #11
#12 same as #17
#15 same as #16
