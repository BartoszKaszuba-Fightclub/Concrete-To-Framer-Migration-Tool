# Result 07: Deze trekhaken zijn binnenkort beschikbaar
Status: done
Started: 2026-12-27 17:38 CET
Finished: 2026-12-27 17:42 CET
Component: Deze trekhaken zijn binnenkort beschikbaar (JFhNV8MvT), folder Templates (reference entity-ref-JFhNV8MvT)
Primary variant: JFhNV8MvT
Components:
- Waitlist Button (iJ101nBZv) folder Buttons (reference entity-ref-iJ101nBZv). Properties: label: string (IQ6VYKIJA), link: link (BYJCoR3lI)
- Waitlist Card (hdNHuMhbk) folder Cards (reference entity-ref-hdNHuMhbk). Properties: logo: image (R700C8PzT), title: string (jW5jCcwql), link: link (RZNSZhhZX)
Child branch: none (every write stayed on z78xahw1e)
Preview instance: preview 07 (YeuXVsAm1) on /agent-preview (fMrE1oZa1), width 1440
Preview version: 8ff24fd6d, https://enchanting-whoever-200188--2026-12-27-record-towmotiv-z78xahw1e.framer.app
Last step: 7
Layers: 30 native, 0 code (button 2, card 7, template 21: 10 frame/text layers, 10 card instances, 1 button instance)
Missing:
- Waitlist Card: the brief names border colour color/rgba-33-37-41-1 (border-0004). Every border width in cmp-074 is 0px, so no border is set. Radius 16px is on the inner white frame.
- Plan: n-000447 skip -> kept as the component root, 283 x 72 transparent, padding 0 12px, because the instance box is 283 px and the white box starts 12 px inside it.
- Waitlist Card: the outer root has a linter warning "component variants should have an opaque fill". Intended, the brief's card fill is transparent.
- Waitlist Card title: the source wraps nothing and truncates with an ellipsis, so the title has textTruncation 1 at 125 px. Framer cuts earlier than the source (BYD Great T..., Nissan Juke..., Iveco e-..., Hyundai...), because Framer glyphs measure wider.
- Logo alt: set in the logo value of each instance (digest alt, e.g. Rivian (2).png). Not read back.
- place-canvas.js moved every component on the branch, including other briefs' components, to the canvas below the pages. That is the script's design. No overlaps were reported.
Checks:
- Height: 1000.22 vs 1001 (Bounds 4790 to 5791, digest 1000.2). Difference 0.78 px.
- Typography: none differ (h2 WIiMDSIcW, p S38kKpnNc, button tqu_3iV4f, title yJWijGjLU).
- Spacing: none differ over 0.1 px in the boxes file (section, content, cards, rows at 98 px steps, controls, button, card padding).
- Colour: none differ on the template. The outer card fill was #FFFFFF by default and is now cleared; the inner white is c0nVpKMV3.
- Text wrapping: none. All ten titles measure 1 line with truncation.
- Overflow: none.
- Clipping: none beyond the logo frame (overflow clip, radius 5 px) and the title (text truncation).
