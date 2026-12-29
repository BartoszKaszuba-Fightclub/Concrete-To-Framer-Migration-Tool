# Result 02: Voorraadactie
Status: done
Started: 2026-12-28 17:26 CET
Finished: 2026-12-28 17:39 CET
Component: Voorraadactie (NfuXzcPZ_), folder Templates (zVw9BVxto)
Primary variant: NfuXzcPZ_
Components:
- Button Yellow (MjtLnaQLg) folder Buttons. Properties: Label (string, LZ id epPGbZxSi), Link (link, Bs35NbPdR)
- Button Outline (gCmJMW7i9) folder Buttons. Properties: none
- Hero Slide Card (LzbJrunBj) folder Cards. Properties: Heading (string, hZZ6ubCOg), Body text (string, sJu4a7_6c), Button label (string, gDYpaQTJn), Link (link, TJmEkojeP), Image (image, ckNAkjX6I), Content padding (padding, H1SVmhiYy; unused, see Missing)
Last step: 7
Layers: 19 native, 0 code
Branch: q0zuu6miq (no child branch; no branchChange reported)
Preview: https://enchanting-whoever-200188--2026-12-28-1711-zeppelin-c-q0zuu6miq.framer.app/agent-preview (instance "preview 02" zAOCdh27t, left in place for assemble to delete)
Custom code: none
Missing:
- Weights: ZType-Cn and ZTypeVar read back at 400 only. Button label is 758 in the capture (not set). Heading of slide 1 is 668 (not set). Heading styles are 700 in the capture and read 400 in Framer.
- Button label text (Button Yellow): no text style in tokens.json. Set directly: ZType-Cn 20px, line-height 30px, colour color/rgba-11-11-11-1, no text transform. Weight gap as above.
- Button Outline, next arrow (n-000391, cmp-008): the source icon is a right chevron (16 px viewBox) and the component has the left chevron (cmp-007). Brief says Properties: none. Next arrow is the same component rotated 180deg. Icon size differs by about 2 px. Needs an icon property or a second component to match exactly.
- Button Outline links: cmp-007 and cmp-008 both have href "#" (anchor, no destination). No link set.
- Hero Slide Card radius: brief says 0; digest says 16px on the card (n-000304) and its content. Used 16px and clipped the card. Confirm which is right.
- Hero Slide Card heading tag: card 1 (cmp-038) is h1; cards 2 to 5 are h2. Tag is per component, so set h2 for all. Card 1 heading is h2 in the build.
- Hero Slide Card layout per slide: the brief's single component uses slide 1 positions. Slides 2 to 5 start their text at other heights (heading top 462, 518, 426, 462 px from card top, against 358 px in the component) and use other column widths (628 to 910 px, against 446 px). Content right padding is 40 px so headings keep the source line count. Slides 2 to 5 content runs past the card's 600 px; the button of slide 4 is clipped. Per-slide padding needs variants or a second component.
- Content padding variable (H1SVmhiYy) was created on Hero Slide Card for the per-slide top and right padding. Framer does not bind padding to a number variable, so the variable is unused. Its values on the five card instances are also unused. Delete the variable in Framer.
- Hero Slide Card photo alt: alt is per instance in the source. Component photo alt is "Designer (2).png" only. Other slides' alt values not placed: rental_cat_zeppelin_rental_caterpillar_testimonial.jpg, Open_Dag_Compact_Rent.webp, CatCentral_Fahrerkabine.jpg, Zeppelin_Site_Home.jpeg.
- Card 5 body (Zeppelin Servicebelofte) wraps to 5 lines; source has 4.
- Carousel and cards row: digest clipping is none, so cards 2 to 5 stay visible beyond the carousel box (source dims inactive slides with an overlay; not reproduced).
- Section background: the source page is dark, and that colour sits outside the component. The preview page is white, so the white arrow icons and borders are not visible in the preview. Check on the live site or branch with a dark background before judging the arrows.
- Shared branch: place-canvas.js moved every component on the branch, including Product Card and Machines die het verschil maken (other workers' components). Positions were set by the script as written.
Checks:
- Height: 1020 vs 1020 (Bounds). Measured on preview 02 (boxes 02-boxes.json, compare 02-framer-compare.png in the scratch folder).
- Typography: all text, see Missing (weights; button label set directly).
- Spacing: Hero Slide Card content top and right padding on slides 2 to 5 (see Missing). Button Yellow, Button Outline and template spacing match the plan.
- Colour: none on the measured layers. Svg fills are the literal #fefefe (colour style not usable inside svg markup).
- Text wrapping: Card text n-000315 slide 5 is 5 lines vs 4 in source. Card title slide 4 is 2 lines (matches). Other lines match.
- Overflow: Hero Slide Card content on slides 2 to 5 (see Missing).
- Clipping: Hero Slide Card root clipped at 16px radius (per digest). Button Outline content clipped (per digest). Carousel and cards row: none (per digest).
Plans: review-runs/builds/2026-12-28-1711-zeppelin-cat-2/plans/plan-clip-02.json, plan-cmp-002.json, plan-cmp-007.json, plan-cmp-038.json
Plan lines: none (no plan value was wrong against the screenshot)
