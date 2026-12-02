Below are the **M1–M18 metrics**, the **v2 acceptance criteria**, and the **28 broader project requirements**. The v2 criteria apply to a narrower, one-width component test—not the complete migration project.

## Metrics

| ID | Metric | What to check |
| --- | --- | --- |
| M1 | Generation time | Time taken to generate the requested components |
| M2 | Native component percentage | Percentage of inspected definitions built entirely from native Framer layers |
| M3 | Font family | Whether the correct font is loaded and used |
| M4 | Font size | Size of rendered text |
| M5 | Font weight | Weight of rendered text |
| M6 | Line-height | Vertical spacing between text lines |
| M7 | Letter-spacing | Spacing between characters |
| M8 | Padding | Space inside an element |
| M9 | Margin | Space outside an element |
| M10 | Gap | Space between children in a layout |
| M11 | Text colour | Rendered text colour |
| M12 | Fill colour | Backgrounds, fills and relevant images |
| M13 | Border colour | Border colour and presence |
| M14 | Unintended overflow | Content escaping its intended container |
| M15 | Unintended clipping | Content being cut off unintentionally |
| M16 | Unintended overlap | Elements overlapping unintentionally |
| M17 | Text wrapping | Line count and line breaks |
| M18 | Stacking | Element order and layout at the tested width |



A check that cannot be measured remains **not measured or blocked**, not passed. One-width testing does not establish responsive fidelity across widths. 

## Broader project requirements

The gap analysis contains **28 prioritised user stories**. These are broader than the v2 component test; some concern CMS, links and interactions that are outside that test’s scope. 
### Must have

1. **Automatic capture:** collect source-page HTML, CSS, screenshots, links, metadata and assets.
2. **Heading semantics:** preserve H1–H6 independently of visual styling.
3. **Responsive layouts:** propose desktop, tablet and mobile layouts.
4. **Native components:** use reusable, editable Framer components.
5. **Content and style mapping:** map text, typography, colours and spacing correctly.
6. **Editable properties:** expose relevant text, images, colours, variants and interaction settings.
7. **Minimal code overrides:** prefer native elements and explain necessary overrides.
8. **CMS text population:** populate approved collections with migrated text.
9. **Image metadata:** preserve available metadata and flag missing essentials.
10. **Link validation:** report broken or uncertain links.

### Should have

1. Map images to the correct components and styles.
2. Translate nested HTML into clean Framer layers, stacks and components.
3. Identify repeated elements and classify components.
4. Migrate reliable links and flag uncertain destinations.
5. Place images in Framer image fields rather than text URL fields.
6. Propose source-to-Framer CMS field mappings.
7. Keep the final result native, editable and maintainable.
8. Automate repetitive work while leaving uncertain decisions under designer control.

### Could have

1. Provide a structured review of differences, uncertainty and technical issues.
2. Compare the source and output across breakpoints.
3. Detect interactions and animations.
4. Propose and create approved CMS structures.
5. Document consistent Atomic Design classification rules.
6. Provide a repeatable migration workflow with inputs, responsibilities and checks.
7. Report unsupported interactions for manual recreation.

### Won’t have in the documented scope

1. Automatically flag ambiguous CMS mappings for review.
2. Group similar legacy pages.
3. Track migration time by page type and complexity, including CMS work. [[3]](https://app.notion.com/p/Gap-analysis-and-user-stories-Concrete-to-Framer-tool-e7ca114c9db747f28b8a795e8287cfac?pvs=21)

