# Expert interview: breakpoints and the 1200 build

Summary of the interview with Jasper Peters, lead designer at Fightclub and Framer expert, held during the test period (25 November to 2 December 2026), in Dutch. Summarised in English by the author. Moved out of section 7 of the report in version 1.1, where an assessment form now takes its place. Section 5 of the report gives a short summary.

**Feedback.** The goal of the interview was to show the results of the tool and get feedback from a Framer expert. The expert looked at the Framer branches of the tests (one branch per test) and the built pages.
- **The prototype works, with small errors.** The expert saw small errors in the breakpoint prototype, for example in the header. This is the header of zeppelin-cat (report, milestone 5, finding 9).
- **Too many loose layers, nested too deeply.** Many parts of the 1200 build are separate layers, not components, and frames sit inside frames too many levels deep. A card belongs in the project as a component, with the button as a component inside it. A list of cars belongs in one repeated component. This matches section 03 of zeppelin-cat, whose intro sits outside the cards component and cannot be added on a replica (report, milestone 5, finding 2).
- **Build from the inside out.** Button in card, card in slider, slider in section. Settings (variables) are passed up to the parent component, so the parent controls its children.
- **No fixed sizes.** The page structure should not use fixed widths or heights. Components should use "fill" or a position relative to their parent. Otherwise a dark edge remains on a larger screen.
- **Framer's standard breakpoints.** The breakpoints become 1920, 1440, 810 and 390. The tool builds 1200, 810 and 390 today.
- **Breakpoints come last.** As long as the components are not in place, breakpoints are not yet relevant. First the components, then the pages, then the breakpoints.
- **Styles.** Text styles for H1 to H6, body, text and intro. Colours primary, secondary and background, each with shades (100, 90, 80). Figma plugins exist that make such shades.
- **Not looked at yet.** The CMS link: pages with the same structure should become one CMS collection. And the client's fonts: when they cannot be imported, they must come from the client, for example as a font file uploaded to the workspace by hand. This matches the Inter problem of milestone 4, finding 2.

**Suggested improvement.** Go back to the core of Framer before building pages. Rebuild the Framer output from small to large components (button, card, slider, section), with variables passed to the parent. Plan a new implementation round, possibly in two weeks, and ask colleagues to help split the pages into components. The breakpoint method of this report is then run on top of the component-based build. Section 5 of the report ("Overall direction") takes this over.
