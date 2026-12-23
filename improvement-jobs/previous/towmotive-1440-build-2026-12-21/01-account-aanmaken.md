# Brief 01: Account aanmaken
Project: Enchanting Whoever
Branch: azure-quartz (lz3omf18r)
Role: overlay
Bounds: x 0 to 1440, y 0 to 94
Component: Account aanmaken, in Templates, assembled from the components built first into the folders in TOKENGEN part A
Create:
- Nav Link, folder Navigation, look: transparent fill, text rgb(255, 255, 255), no border, radius 0, Poppins 16px 600. Digest examples: clip-01 Producten n-000019, Automerken cmp-029, Contact cmp-030, Adviesgesprek cmp-031. Producten has a dropdown chevron; keep that chevron on the Producten instance only if the look stays the same, otherwise record it.
- Account Icon Button, folder Buttons, look: transparent fill, no label, 2px solid border rgb(255, 255, 255), radius 48px, 64x53. Source clip-01 n-000042.
- Primary Button, folder Buttons, look: fill rgb(227, 6, 19), text rgb(255, 255, 255), 2px solid border rgb(227, 6, 19), radius 48px, Poppins 18px 600. Source cmp-001 Account aanmaken. Label is a property.
- Site Navigation, folder Navigation, look: fill rgb(0, 0, 0), text rgb(255, 255, 255), no border, radius 0, Poppins 16px 600. Header bar 1440x94 from clip-01. Assemble it from Nav Link, Account Icon Button, and Primary Button. This is a Navigation component, not a Templates section.
Wait:
- none, when this brief creates every component it places
Build roots, in order: clip-01 (clip-01.json)
Nested, do not build again: cmp-001, cmp-029, cmp-030, cmp-031
Contains: TowMotive logo image, nav links Producten (with dropdown chevron), Automerken, Contact, Adviesgesprek, account icon SVG, Account aanmaken button
Tokens: Database/digest/tokens/towmotive/1440/tokens.json
Digests: Database/digest/nesting/towmotive/1440/default/digests/
Screenshot: Database/Screenshots/towmotive/1440/default/screenshot.png, crop y 0 to 94
Missing in the capture: clip-01: alt-missing: No alt attribute for https://towmotive.com/application/files/9617/6103/2819/towmotive-logo.svg.
Result file: Database/digest/nesting/towmotive/1440/default/build/01-account-aanmaken.result.md
Skill: .cursor/SKILLS/BUILDER/ORGANISM.md
Constraints: the Constraints section of .cursor/SKILLS/BUILDER/BUILDER.md
Framer notes: Database/digest/nesting/towmotive/1440/default/build/framer-api.md
Scratch folder: .scratch/towmotive-1440/w01/
Scope: sections. Site Navigation Ezr86NVjM is already built in Navigation. Do not create a Templates section. Do not rebuild Create components. Do not assemble the page.
