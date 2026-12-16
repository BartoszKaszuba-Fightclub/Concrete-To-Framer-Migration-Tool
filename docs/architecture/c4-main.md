# C4 van de migratietool

Branch `main`, commit `385ebd3`, 8 december 2026. De plaatjes gaan over die commit. Wat daarna in de werkmap staat, zit er niet in.

## Container en component

De namen komen uit het C4-model: [container](https://c4model.com/abstractions/container) en [component](https://c4model.com/abstractions/component).

Een container is een proces dat op zichzelf start, of een opslag. Een component draait in dat proces: dezelfde procesruimte, een taak, een duidelijke ingang.

Op deze branch pakt dat zo uit.

Een subagent is een container. De orchestrator start hem als eigen sessie, en ze delen geen geheugen.

Een Node-commando is een container zodra het een eigen proces is. Dat blijft zo als een ander proces het commando geeft. `layout-plan.mjs` is daarom een container naast de breakpoint-driver: de driver start hem met een nieuw `node`-proces. `sections.ts` is een component van de pagina-extractor: `extract.ts` roept hem aan in hetzelfde proces.

`Database/` is een container. De bestanden blijven staan als het proces klaar is.

Chromium is een container. Playwright start hem vanuit de extractor, de preview-meting en de breakpoint-check. `browser.js` gaat als tekst de pagina in en draait daar. Die drie processen praten met Chromium via CDP. De contextpijl naar de website is die HTTPS-aanroep, gedaan door Chromium.

| Container | Waar hij start |
| --- | --- |
| Orchestrator | `.cursor/SKILLS/ORCHESTRATION.md` |
| Verzamelaar | `.cursor/SKILLS/COLLECTOR.md` |
| Sectie-agent | `.cursor/SKILLS/SECTIONS.md` |
| Bouwer | `.cursor/SKILLS/BUILDER/BUILDER.md` |
| Organism-werker | `.cursor/SKILLS/BUILDER/ORGANISM.md` |
| Breakpoint-coördinator | `.cursor/SKILLS/BREAKPOINTS.md` |
| Breakpoint-werker | `.cursor/SKILLS/BREAKPOINT-WORKER.md` |
| Pagina-extractor | `npm run extract:generic` |
| Tokenverzamelaar | `scripts/design-tokens/cli.ts` |
| Digestgenerator | `scripts/digest/cli.ts` |
| Layoutplanner | `scripts/digest/layout-plan.mjs` |
| Responsive patch | `scripts/digest/responsive-patch.mjs` |
| Breakpoint-driver | `scripts/digest/breakpoints.mjs` |
| Paginaprogramma | `scripts/digest/bp-page.mjs` |
| Breakpoint-check | `scripts/digest/bp-check.mjs` |
| Rijstatus | `scripts/digest/bp-state.mjs` |
| Zaad | `scripts/digest/bp-seed.mjs` |
| Preview-meting | `scripts/framer/preview.mjs` |
| Chromium | Playwright, vanuit de extractor, de preview-meting en de check |
| Database | map `Database/` |

## De run

De bouwbreedte is 1200, tenzij de operator een andere breedte noemt. Daarna komen 810 en 390.

1. De operator noemt de URL, het Framer-project en de branch.
2. De orchestrator start de verzamelaar. Die start de extractor, daarna de tokenverzamelaar, daarna de digestgenerator.
3. De orchestrator start de sectie-agent.
4. De orchestrator start de bouwer, fase setup.
5. De orchestrator start een organism-werker per brief.
6. De orchestrator start de bouwer, fase assemble.
7. De orchestrator start de breakpoint-coördinator, fase setup.
8. De coördinator start een werker per sectie. De werker doet 810, daarna 390.
9. De orchestrator start de coördinator, fase close.

Framer gaat via MCP op `https://mcp.framer.com/mcp`. Publiceren gaat naar de branch-preview. De organism-werkers delen de sessie die setup opent, en de breakpoint-werkers doen dat ook.

## Hoe de lijnen lopen

Mermaid trekt een relatie als een rechte lijn. Ligt er een blok tussen de uiteinden, dan loopt de lijn door de tekst van dat blok. Elk plaatje is daarom een kolom van twee of drie buren. De opening tussen de blokken is 100 px.

Een pijl wijst met het label mee. Start wijst van de starter naar het proces. Schrijven wijst naar `Database`. Een blok dat vaker terugkomt, is steeds hetzelfde proces of dezelfde map.

Blauw is deze tool. Grijs is een systeem erbuiten. Het kader om een kolom is de migratietool, of, bij een componentplaatje, het ene proces waar die componenten in draaien. Een kolom met een grijs blok heeft geen kader, omdat het label dan op de kadertitel valt.

## Systeemcontext

```mermaid
---
config:
  c4:
    c4ShapeMargin: 100
    c4ShapePadding: 12
    c4ShapeInRow: 1
    c4BoundaryInRow: 1
---
C4Context
title Operator start de tool
UpdateLayoutConfig($c4ShapeInRow="1", $c4BoundaryInRow="1")
Person(op, "Operator", "Noemt de site, het Framer-project en de branch.")
System(tool, "Migratietool", "Legt een publieke pagina vast en bouwt die na als Framer-lagen.")
Rel_D(op, tool, "Start een run")
```

```mermaid
---
config:
  c4:
    c4ShapeMargin: 100
    c4ShapePadding: 12
    c4ShapeInRow: 1
    c4BoundaryInRow: 1
---
C4Context
title De tool leest de pagina
UpdateLayoutConfig($c4ShapeInRow="1", $c4BoundaryInRow="1")
System(tool, "Migratietool", "Legt een publieke pagina vast en bouwt die na als Framer-lagen.")
System_Ext(site, "Publieke website", "De pagina die nagebouwd wordt.")
Rel_D(tool, site, "Leest een pagina", "HTTPS")
```

```mermaid
---
config:
  c4:
    c4ShapeMargin: 100
    c4ShapePadding: 12
    c4ShapeInRow: 1
    c4BoundaryInRow: 1
---
C4Context
title De tool bouwt in Framer
UpdateLayoutConfig($c4ShapeInRow="1", $c4BoundaryInRow="1")
System(tool, "Migratietool", "Legt een publieke pagina vast en bouwt die na als Framer-lagen.")
System_Ext(framer, "Framer", "Project, MCP en de branch-preview.")
Rel_D(tool, framer, "Bouwt de pagina", "Framer MCP")
```

## Agenten die de orchestrator start

```mermaid
---
config:
  c4:
    c4ShapeMargin: 100
    c4ShapePadding: 12
    c4ShapeInRow: 1
    c4BoundaryInRow: 1
---
C4Container
title Orchestrator start de verzamelaar
UpdateLayoutConfig($c4ShapeInRow="1", $c4BoundaryInRow="1")
System_Boundary(scope, "Migratietool") {
  Container(orch, "Orchestrator", "Cursor of Claude Code", "Vraagt site, project en branch, en start elke volgende agent.")
  Container(col, "Verzamelaar", "Cursor of Claude Code", "Start de drie vastleg-commando's na elkaar.")
}
Rel_D(orch, col, "Start met URL en breedte", "subagent")
```

```mermaid
---
config:
  c4:
    c4ShapeMargin: 100
    c4ShapePadding: 12
    c4ShapeInRow: 1
    c4BoundaryInRow: 1
---
C4Container
title Orchestrator start de sectie-agent
UpdateLayoutConfig($c4ShapeInRow="1", $c4BoundaryInRow="1")
System_Boundary(scope, "Migratietool") {
  Container(orch, "Orchestrator", "Cursor of Claude Code", "Vraagt site, project en branch, en start elke volgende agent.")
  Container(sec, "Sectie-agent", "Cursor of Claude Code", "Schrijft sections-prompt.md met de organismen.")
  ContainerDb(db, "Database", "bestanden", "Capture, tokens, digests, screenshots en breakpoints.")
}
Rel_D(orch, sec, "Start met de capturemap", "subagent")
Rel_D(sec, db, "Schrijft sections-prompt.md")
```

```mermaid
---
config:
  c4:
    c4ShapeMargin: 100
    c4ShapePadding: 12
    c4ShapeInRow: 1
    c4BoundaryInRow: 1
---
C4Container
title Orchestrator start de bouwer
UpdateLayoutConfig($c4ShapeInRow="1", $c4BoundaryInRow="1")
System_Boundary(scope, "Migratietool") {
  Container(orch, "Orchestrator", "Cursor of Claude Code", "Vraagt site, project en branch, en start elke volgende agent.")
  Container(bld, "Bouwer", "Cursor of Claude Code", "Setup schrijft de briefs. Assemble plaatst de pagina.")
}
Rel_D(orch, bld, "Start setup, daarna assemble", "subagent")
```

```mermaid
---
config:
  c4:
    c4ShapeMargin: 100
    c4ShapePadding: 12
    c4ShapeInRow: 1
    c4BoundaryInRow: 1
---
C4Container
title Orchestrator start de organism-werker
UpdateLayoutConfig($c4ShapeInRow="1", $c4BoundaryInRow="1")
System_Boundary(scope, "Migratietool") {
  Container(orch, "Orchestrator", "Cursor of Claude Code", "Vraagt site, project en branch, en start elke volgende agent.")
  Container(org, "Organism-werker", "Cursor of Claude Code", "Bouwt een organisme. Een proces per organisme.")
}
Rel_D(orch, org, "Start met een brief", "subagent")
```

```mermaid
---
config:
  c4:
    c4ShapeMargin: 100
    c4ShapePadding: 12
    c4ShapeInRow: 1
    c4BoundaryInRow: 1
---
C4Container
title Orchestrator start de coördinator
UpdateLayoutConfig($c4ShapeInRow="1", $c4BoundaryInRow="1")
System_Boundary(scope, "Migratietool") {
  Container(orch, "Orchestrator", "Cursor of Claude Code", "Vraagt site, project en branch, en start elke volgende agent.")
  Container(coord, "Breakpoint-coördinator", "Cursor of Claude Code", "Setup en close van de ronde op 810 en 390.")
}
Rel_D(orch, coord, "Start setup, daarna close", "subagent")
```

```mermaid
---
config:
  c4:
    c4ShapeMargin: 100
    c4ShapePadding: 12
    c4ShapeInRow: 1
    c4BoundaryInRow: 1
---
C4Container
title Coördinator start een breakpoint-werker
UpdateLayoutConfig($c4ShapeInRow="1", $c4BoundaryInRow="1")
System_Boundary(scope, "Migratietool") {
  Container(coord, "Breakpoint-coördinator", "Cursor of Claude Code", "Setup en close van de ronde op 810 en 390.")
  Container(worker, "Breakpoint-werker", "Cursor of Claude Code", "Bouwt 810 en daarna 390 van een sectie.")
}
Rel_D(coord, worker, "Start voor een sectie", "subagent")
```

## Vastleggen

De verzamelaar wacht tot een commando klaar is voor hij het volgende start.

```mermaid
---
config:
  c4:
    c4ShapeMargin: 100
    c4ShapePadding: 12
    c4ShapeInRow: 1
    c4BoundaryInRow: 1
---
C4Container
title Verzamelaar start de extractor
UpdateLayoutConfig($c4ShapeInRow="1", $c4BoundaryInRow="1")
System_Boundary(scope, "Migratietool") {
  Container(col, "Verzamelaar", "Cursor of Claude Code", "Start de drie vastleg-commando's na elkaar.")
  Container(ext, "Pagina-extractor", "Node.js, Playwright", "Opent de pagina en schrijft de capture.")
  ContainerDb(db, "Database", "bestanden", "Capture, tokens, digests, screenshots en breakpoints.")
}
Rel_D(col, ext, "Start", "child process")
Rel_D(ext, db, "Schrijft de capture")
```

```mermaid
---
config:
  c4:
    c4ShapeMargin: 100
    c4ShapePadding: 12
    c4ShapeInRow: 1
    c4BoundaryInRow: 1
---
C4Container
title Extractor stuurt de paginacode
UpdateLayoutConfig($c4ShapeInRow="1", $c4BoundaryInRow="1")
System_Boundary(scope, "Migratietool") {
  Container(ext, "Pagina-extractor", "Node.js, Playwright", "Opent de pagina en schrijft de capture.")
  Container(chrome, "Chromium", "Playwright", "Draait browser.js en de meetcode in de pagina.")
}
Rel_D(ext, chrome, "Voert browser.js uit", "CDP")
```

```mermaid
---
config:
  c4:
    c4ShapeMargin: 100
    c4ShapePadding: 12
    c4ShapeInRow: 1
    c4BoundaryInRow: 1
---
C4Container
title Chromium opent de pagina
UpdateLayoutConfig($c4ShapeInRow="1", $c4BoundaryInRow="1")
Container(chrome, "Chromium", "Playwright", "Draait browser.js en de meetcode in de pagina.")
System_Ext(site, "Publieke website", "De pagina die nagebouwd wordt.")
Rel_D(chrome, site, "Opent de pagina", "HTTPS")
```

```mermaid
---
config:
  c4:
    c4ShapeMargin: 100
    c4ShapePadding: 12
    c4ShapeInRow: 1
    c4BoundaryInRow: 1
---
C4Container
title Verzamelaar start de tokenverzamelaar
UpdateLayoutConfig($c4ShapeInRow="1", $c4BoundaryInRow="1")
System_Boundary(scope, "Migratietool") {
  Container(col, "Verzamelaar", "Cursor of Claude Code", "Start de drie vastleg-commando's na elkaar.")
  Container(tok, "Tokenverzamelaar", "Node.js", "Schrijft tokens.json uit de gemeten stijlen.")
  ContainerDb(db, "Database", "bestanden", "Capture, tokens, digests, screenshots en breakpoints.")
}
Rel_D(col, tok, "Start", "child process")
Rel_D(tok, db, "Schrijft tokens.json")
```

```mermaid
---
config:
  c4:
    c4ShapeMargin: 100
    c4ShapePadding: 12
    c4ShapeInRow: 1
    c4BoundaryInRow: 1
---
C4Container
title Verzamelaar start de digestgenerator
UpdateLayoutConfig($c4ShapeInRow="1", $c4BoundaryInRow="1")
System_Boundary(scope, "Migratietool") {
  Container(col, "Verzamelaar", "Cursor of Claude Code", "Start de drie vastleg-commando's na elkaar.")
  Container(dig, "Digestgenerator", "Node.js", "Schrijft een digest per knop, veld en sectie.")
  ContainerDb(db, "Database", "bestanden", "Capture, tokens, digests, screenshots en breakpoints.")
}
Rel_D(col, dig, "Start", "child process")
Rel_D(dig, db, "Schrijft de digests")
```

## Bouwen in Framer

```mermaid
---
config:
  c4:
    c4ShapeMargin: 100
    c4ShapePadding: 12
    c4ShapeInRow: 1
    c4BoundaryInRow: 1
---
C4Container
title Bouwer leest de vastlegging
UpdateLayoutConfig($c4ShapeInRow="1", $c4BoundaryInRow="1")
System_Boundary(scope, "Migratietool") {
  Container(bld, "Bouwer", "Cursor of Claude Code", "Setup schrijft de briefs. Assemble plaatst de pagina.")
  ContainerDb(db, "Database", "bestanden", "Capture, tokens, digests, screenshots en breakpoints.")
}
Rel_D(bld, db, "Leest prompt, digests en tokens")
```

```mermaid
---
config:
  c4:
    c4ShapeMargin: 100
    c4ShapePadding: 12
    c4ShapeInRow: 1
    c4BoundaryInRow: 1
---
C4Container
title Bouwer schrijft in Framer
UpdateLayoutConfig($c4ShapeInRow="1", $c4BoundaryInRow="1")
Container(bld, "Bouwer", "Cursor of Claude Code", "Setup schrijft de briefs. Assemble plaatst de pagina.")
System_Ext(framer, "Framer", "Project, MCP en de branch-preview.")
Rel_D(bld, framer, "Zet stijlen en plaatst de pagina", "MCP")
```

```mermaid
---
config:
  c4:
    c4ShapeMargin: 100
    c4ShapePadding: 12
    c4ShapeInRow: 1
    c4BoundaryInRow: 1
---
C4Container
title Organism-werker start de layoutplanner
UpdateLayoutConfig($c4ShapeInRow="1", $c4BoundaryInRow="1")
System_Boundary(scope, "Migratietool") {
  Container(org, "Organism-werker", "Cursor of Claude Code", "Bouwt een organisme. Een proces per organisme.")
  Container(plan, "Layoutplanner", "Node.js", "Maakt een Framer-plan uit de gemeten vakken.")
  ContainerDb(db, "Database", "bestanden", "Capture, tokens, digests, screenshots en breakpoints.")
}
Rel_D(org, plan, "Start voor een digest", "child process")
Rel_D(plan, db, "Schrijft het plan")
```

```mermaid
---
config:
  c4:
    c4ShapeMargin: 100
    c4ShapePadding: 12
    c4ShapeInRow: 1
    c4BoundaryInRow: 1
---
C4Container
title Organism-werker bouwt in Framer
UpdateLayoutConfig($c4ShapeInRow="1", $c4BoundaryInRow="1")
Container(org, "Organism-werker", "Cursor of Claude Code", "Bouwt een organisme. Een proces per organisme.")
System_Ext(framer, "Framer", "Project, MCP en de branch-preview.")
Rel_D(org, framer, "Bouwt een organisme", "MCP")
```

```mermaid
---
config:
  c4:
    c4ShapeMargin: 100
    c4ShapePadding: 12
    c4ShapeInRow: 1
    c4BoundaryInRow: 1
---
C4Container
title Organism-werker start de preview-meting
UpdateLayoutConfig($c4ShapeInRow="1", $c4BoundaryInRow="1")
System_Boundary(scope, "Migratietool") {
  Container(org, "Organism-werker", "Cursor of Claude Code", "Bouwt een organisme. Een proces per organisme.")
  Container(prev, "Preview-meting", "Node.js, Playwright", "Meet de branch-preview en schrijft de compare.")
}
Rel_D(org, prev, "Start voor preview NN", "child process")
```

```mermaid
---
config:
  c4:
    c4ShapeMargin: 100
    c4ShapePadding: 12
    c4ShapeInRow: 1
    c4BoundaryInRow: 1
---
C4Container
title Bouwer start de preview-meting
UpdateLayoutConfig($c4ShapeInRow="1", $c4BoundaryInRow="1")
System_Boundary(scope, "Migratietool") {
  Container(bld, "Bouwer", "Cursor of Claude Code", "Setup schrijft de briefs. Assemble plaatst de pagina.")
  Container(prev, "Preview-meting", "Node.js, Playwright", "Meet de branch-preview en schrijft de compare.")
}
Rel_D(bld, prev, "Start voor de hele pagina", "child process")
```

```mermaid
---
config:
  c4:
    c4ShapeMargin: 100
    c4ShapePadding: 12
    c4ShapeInRow: 1
    c4BoundaryInRow: 1
---
C4Container
title Preview-meting opent de branch-preview
UpdateLayoutConfig($c4ShapeInRow="1", $c4BoundaryInRow="1")
Container(prev, "Preview-meting", "Node.js, Playwright", "Meet de branch-preview en schrijft de compare.")
System_Ext(framer, "Framer", "Project, MCP en de branch-preview.")
Rel_D(prev, framer, "Opent de branch-preview", "HTTPS")
```

```mermaid
---
config:
  c4:
    c4ShapeMargin: 100
    c4ShapePadding: 12
    c4ShapeInRow: 1
    c4BoundaryInRow: 1
---
C4Container
title Preview-meting meet in de pagina
UpdateLayoutConfig($c4ShapeInRow="1", $c4BoundaryInRow="1")
System_Boundary(scope, "Migratietool") {
  Container(prev, "Preview-meting", "Node.js, Playwright", "Meet de branch-preview en schrijft de compare.")
  Container(chrome, "Chromium", "Playwright", "Draait browser.js en de meetcode in de pagina.")
}
Rel_D(prev, chrome, "Meet de HTML in de pagina", "CDP")
```

```mermaid
---
config:
  c4:
    c4ShapeMargin: 100
    c4ShapePadding: 12
    c4ShapeInRow: 1
    c4BoundaryInRow: 1
---
C4Container
title Check meet in de pagina
UpdateLayoutConfig($c4ShapeInRow="1", $c4BoundaryInRow="1")
System_Boundary(scope, "Migratietool") {
  Container(chk, "Breakpoint-check", "Node.js, Playwright", "Vergelijkt de preview met de live pagina.")
  Container(chrome, "Chromium", "Playwright", "Draait browser.js en de meetcode in de pagina.")
}
Rel_D(chk, chrome, "Meet de HTML in de pagina", "CDP")
```

```mermaid
---
config:
  c4:
    c4ShapeMargin: 100
    c4ShapePadding: 12
    c4ShapeInRow: 1
    c4BoundaryInRow: 1
---
C4Container
title Preview-meting schrijft de compare
UpdateLayoutConfig($c4ShapeInRow="1", $c4BoundaryInRow="1")
System_Boundary(scope, "Migratietool") {
  Container(prev, "Preview-meting", "Node.js, Playwright", "Meet de branch-preview en schrijft de compare.")
  ContainerDb(db, "Database", "bestanden", "Capture, tokens, digests, screenshots en breakpoints.")
}
Rel_D(prev, db, "Leest de screenshot, schrijft de compare")
```

## Breakpoints

De driver start de extractor, de tokenverzamelaar en de digestgenerator opnieuw als een breedte nog geen capture heeft. Voor een extra laag start hij de digestgenerator nog een keer. Daarna plant hij de layout en de patch in eigen processen.

```mermaid
---
config:
  c4:
    c4ShapeMargin: 100
    c4ShapePadding: 12
    c4ShapeInRow: 1
    c4BoundaryInRow: 1
---
C4Container
title Coördinator start de driver
UpdateLayoutConfig($c4ShapeInRow="1", $c4BoundaryInRow="1")
System_Boundary(scope, "Migratietool") {
  Container(coord, "Breakpoint-coördinator", "Cursor of Claude Code", "Setup en close van de ronde op 810 en 390.")
  Container(drv, "Breakpoint-driver", "Node.js", "Maakt de 810- en 390-ronde zonder Framer.")
  ContainerDb(db, "Database", "bestanden", "Capture, tokens, digests, screenshots en breakpoints.")
}
Rel_D(coord, drv, "Start", "child process")
Rel_D(drv, db, "Schrijft plannen en state.json")
```

```mermaid
---
config:
  c4:
    c4ShapeMargin: 100
    c4ShapePadding: 12
    c4ShapeInRow: 1
    c4BoundaryInRow: 1
---
C4Container
title Driver vangt een ontbrekende breedte
UpdateLayoutConfig($c4ShapeInRow="1", $c4BoundaryInRow="1")
System_Boundary(scope, "Migratietool") {
  Container(drv, "Breakpoint-driver", "Node.js", "Maakt de 810- en 390-ronde zonder Framer.")
  Container(ext, "Pagina-extractor", "Node.js, Playwright", "Opent de pagina en schrijft de capture.")
}
Rel_D(drv, ext, "Start als de capture ontbreekt", "child process")
```

```mermaid
---
config:
  c4:
    c4ShapeMargin: 100
    c4ShapePadding: 12
    c4ShapeInRow: 1
    c4BoundaryInRow: 1
---
C4Container
title Driver start de tokenverzamelaar
UpdateLayoutConfig($c4ShapeInRow="1", $c4BoundaryInRow="1")
System_Boundary(scope, "Migratietool") {
  Container(drv, "Breakpoint-driver", "Node.js", "Maakt de 810- en 390-ronde zonder Framer.")
  Container(tok, "Tokenverzamelaar", "Node.js", "Schrijft tokens.json uit de gemeten stijlen.")
}
Rel_D(drv, tok, "Start na die capture", "child process")
```

```mermaid
---
config:
  c4:
    c4ShapeMargin: 100
    c4ShapePadding: 12
    c4ShapeInRow: 1
    c4BoundaryInRow: 1
---
C4Container
title Driver start de digestgenerator
UpdateLayoutConfig($c4ShapeInRow="1", $c4BoundaryInRow="1")
System_Boundary(scope, "Migratietool") {
  Container(drv, "Breakpoint-driver", "Node.js", "Maakt de 810- en 390-ronde zonder Framer.")
  Container(dig, "Digestgenerator", "Node.js", "Schrijft een digest per knop, veld en sectie.")
}
Rel_D(drv, dig, "Start na de tokens", "child process")
```

```mermaid
---
config:
  c4:
    c4ShapeMargin: 100
    c4ShapePadding: 12
    c4ShapeInRow: 1
    c4BoundaryInRow: 1
---
C4Container
title Driver start een ad-hoc digest
UpdateLayoutConfig($c4ShapeInRow="1", $c4BoundaryInRow="1")
System_Boundary(scope, "Migratietool") {
  Container(drv, "Breakpoint-driver", "Node.js", "Maakt de 810- en 390-ronde zonder Framer.")
  Container(dig, "Digestgenerator", "Node.js", "Schrijft een digest per knop, veld en sectie.")
}
Rel_D(drv, dig, "Start voor een extra laag", "child process")
```

```mermaid
---
config:
  c4:
    c4ShapeMargin: 100
    c4ShapePadding: 12
    c4ShapeInRow: 1
    c4BoundaryInRow: 1
---
C4Container
title Driver start de layoutplanner
UpdateLayoutConfig($c4ShapeInRow="1", $c4BoundaryInRow="1")
System_Boundary(scope, "Migratietool") {
  Container(drv, "Breakpoint-driver", "Node.js", "Maakt de 810- en 390-ronde zonder Framer.")
  Container(plan, "Layoutplanner", "Node.js", "Maakt een Framer-plan uit de gemeten vakken.")
}
Rel_D(drv, plan, "Start voor een digest", "child process")
```

```mermaid
---
config:
  c4:
    c4ShapeMargin: 100
    c4ShapePadding: 12
    c4ShapeInRow: 1
    c4BoundaryInRow: 1
---
C4Container
title Responsive patch start de layoutplanner
UpdateLayoutConfig($c4ShapeInRow="1", $c4BoundaryInRow="1")
System_Boundary(scope, "Migratietool") {
  Container(patch, "Responsive patch", "Node.js", "Beschrijft het verschil tussen 1200 en een smallere breedte.")
  Container(plan, "Layoutplanner", "Node.js", "Maakt een Framer-plan uit de gemeten vakken.")
}
Rel_D(patch, plan, "Start en leest de stdout", "child process")
```

```mermaid
---
config:
  c4:
    c4ShapeMargin: 100
    c4ShapePadding: 12
    c4ShapeInRow: 1
    c4BoundaryInRow: 1
---
C4Container
title Driver start de responsive patch
UpdateLayoutConfig($c4ShapeInRow="1", $c4BoundaryInRow="1")
System_Boundary(scope, "Migratietool") {
  Container(drv, "Breakpoint-driver", "Node.js", "Maakt de 810- en 390-ronde zonder Framer.")
  Container(patch, "Responsive patch", "Node.js", "Beschrijft het verschil tussen 1200 en een smallere breedte.")
  ContainerDb(db, "Database", "bestanden", "Capture, tokens, digests, screenshots en breakpoints.")
}
Rel_D(drv, patch, "Start voor een sectie", "child process")
Rel_D(patch, db, "Schrijft de patchlijst")
```

```mermaid
---
config:
  c4:
    c4ShapeMargin: 100
    c4ShapePadding: 12
    c4ShapeInRow: 1
    c4BoundaryInRow: 1
---
C4Container
title Coördinator start het paginaprogramma
UpdateLayoutConfig($c4ShapeInRow="1", $c4BoundaryInRow="1")
System_Boundary(scope, "Migratietool") {
  Container(coord, "Breakpoint-coördinator", "Cursor of Claude Code", "Setup en close van de ronde op 810 en 390.")
  Container(page, "Paginaprogramma", "Node.js", "Schrijft het programma dat de varianten op de pagina zet.")
  ContainerDb(db, "Database", "bestanden", "Capture, tokens, digests, screenshots en breakpoints.")
}
Rel_D(coord, page, "Start", "child process")
Rel_D(page, db, "Schrijft page-run.js")
```

```mermaid
---
config:
  c4:
    c4ShapeMargin: 100
    c4ShapePadding: 12
    c4ShapeInRow: 1
    c4BoundaryInRow: 1
---
C4Container
title Coördinator voert het paginaprogramma uit
UpdateLayoutConfig($c4ShapeInRow="1", $c4BoundaryInRow="1")
Container(coord, "Breakpoint-coördinator", "Cursor of Claude Code", "Setup en close van de ronde op 810 en 390.")
System_Ext(framer, "Framer", "Project, MCP en de branch-preview.")
Rel_D(coord, framer, "Voert page-run.js uit", "MCP")
```

```mermaid
---
config:
  c4:
    c4ShapeMargin: 100
    c4ShapePadding: 12
    c4ShapeInRow: 1
    c4BoundaryInRow: 1
---
C4Container
title Werker past de replica aan
UpdateLayoutConfig($c4ShapeInRow="1", $c4BoundaryInRow="1")
Container(worker, "Breakpoint-werker", "Cursor of Claude Code", "Bouwt 810 en daarna 390 van een sectie.")
System_Ext(framer, "Framer", "Project, MCP en de branch-preview.")
Rel_D(worker, framer, "Past 810 en 390 aan", "MCP")
```

```mermaid
---
config:
  c4:
    c4ShapeMargin: 100
    c4ShapePadding: 12
    c4ShapeInRow: 1
    c4BoundaryInRow: 1
---
C4Container
title Werker start de check
UpdateLayoutConfig($c4ShapeInRow="1", $c4BoundaryInRow="1")
System_Boundary(scope, "Migratietool") {
  Container(worker, "Breakpoint-werker", "Cursor of Claude Code", "Bouwt 810 en daarna 390 van een sectie.")
  Container(chk, "Breakpoint-check", "Node.js, Playwright", "Vergelijkt de preview met de live pagina.")
  ContainerDb(db, "Database", "bestanden", "Capture, tokens, digests, screenshots en breakpoints.")
}
Rel_D(worker, chk, "Start", "child process")
Rel_D(chk, db, "Leest de live maten, schrijft de check")
```

```mermaid
---
config:
  c4:
    c4ShapeMargin: 100
    c4ShapePadding: 12
    c4ShapeInRow: 1
    c4BoundaryInRow: 1
---
C4Container
title Check opent de branch-preview
UpdateLayoutConfig($c4ShapeInRow="1", $c4BoundaryInRow="1")
Container(chk, "Breakpoint-check", "Node.js, Playwright", "Vergelijkt de preview met de live pagina.")
System_Ext(framer, "Framer", "Project, MCP en de branch-preview.")
Rel_D(chk, framer, "Opent de branch-preview", "HTTPS")
```

```mermaid
---
config:
  c4:
    c4ShapeMargin: 100
    c4ShapePadding: 12
    c4ShapeInRow: 1
    c4BoundaryInRow: 1
---
C4Container
title Werker schrijft de rijstatus
UpdateLayoutConfig($c4ShapeInRow="1", $c4BoundaryInRow="1")
System_Boundary(scope, "Migratietool") {
  Container(worker, "Breakpoint-werker", "Cursor of Claude Code", "Bouwt 810 en daarna 390 van een sectie.")
  Container(state, "Rijstatus", "Node.js", "Schrijft state.json voor de workers en de coördinator.")
  ContainerDb(db, "Database", "bestanden", "Capture, tokens, digests, screenshots en breakpoints.")
}
Rel_D(worker, state, "Start", "child process")
Rel_D(state, db, "Schrijft state.json")
```

```mermaid
---
config:
  c4:
    c4ShapeMargin: 100
    c4ShapePadding: 12
    c4ShapeInRow: 1
    c4BoundaryInRow: 1
---
C4Container
title Coördinator gebruikt de rijstatus
UpdateLayoutConfig($c4ShapeInRow="1", $c4BoundaryInRow="1")
System_Boundary(scope, "Migratietool") {
  Container(coord, "Breakpoint-coördinator", "Cursor of Claude Code", "Setup en close van de ronde op 810 en 390.")
  Container(state, "Rijstatus", "Node.js", "Schrijft state.json voor de workers en de coördinator.")
}
Rel_D(coord, state, "Leest de rijen, of sluit de run")
```

```mermaid
---
config:
  c4:
    c4ShapeMargin: 100
    c4ShapePadding: 12
    c4ShapeInRow: 1
    c4BoundaryInRow: 1
---
C4Container
title Werker zaait 390 vanuit 810
UpdateLayoutConfig($c4ShapeInRow="1", $c4BoundaryInRow="1")
System_Boundary(scope, "Migratietool") {
  Container(worker, "Breakpoint-werker", "Cursor of Claude Code", "Bouwt 810 en daarna 390 van een sectie.")
  Container(seed, "Zaad", "Node.js", "Kopieert de afgeronde 810-FIX naar de 390-rij.")
  ContainerDb(db, "Database", "bestanden", "Capture, tokens, digests, screenshots en breakpoints.")
}
Rel_D(worker, seed, "Start voor 390", "child process")
Rel_D(seed, db, "Kopieert de 810-FIX")
```

## Componenten

Een pijl in deze plaatjes is een aanroep in hetzelfde proces. Het kader is dat proces.

`bp-state.mjs` komt twee keer voor. De driver importeert `initState`, en de check importeert `updateRow`. Dat zijn componenten van die processen. Het losse commando `node scripts/digest/bp-state.mjs` blijft de container Rijstatus.

`writeParts` in `bp-parts.mjs` knipt een compare die hoger is dan 1600 px. De preview-meting en de paginacheck importeren hem, dus hij draait in hun proces.

```mermaid
---
config:
  c4:
    c4ShapeMargin: 100
    c4ShapePadding: 12
    c4ShapeInRow: 1
    c4BoundaryInRow: 1
---
C4Component
title Extractor kiest de breedte
UpdateLayoutConfig($c4ShapeInRow="1", $c4BoundaryInRow="1")
Container_Boundary(box, "Pagina-extractor") {
  Component(cli, "CLI", "cli.ts", "Start Chromium en schrijft de capturebestanden.")
  Component(width, "Breedtekeuze", "width.ts", "Houdt een breedte aan. Standaard is 1200.")
}
Rel_D(cli, width, "Roept selectCaptureWidth aan")
```

```mermaid
---
config:
  c4:
    c4ShapeMargin: 100
    c4ShapePadding: 12
    c4ShapeInRow: 1
    c4BoundaryInRow: 1
---
C4Component
title Chromium draait de paginasessie
UpdateLayoutConfig($c4ShapeInRow="1", $c4BoundaryInRow="1")
Container_Boundary(box, "Chromium") {
  Component(browser, "Paginasessie", "JavaScript", "browser.js. Sluit de cookiebanner, wacht, en leest de DOM.")
}
```

```mermaid
---
config:
  c4:
    c4ShapeMargin: 100
    c4ShapePadding: 12
    c4ShapeInRow: 1
    c4BoundaryInRow: 1
---
C4Component
title Extractor bouwt de secties
UpdateLayoutConfig($c4ShapeInRow="1", $c4BoundaryInRow="1")
Container_Boundary(box, "Pagina-extractor") {
  Component(cli, "CLI", "cli.ts", "Start Chromium en schrijft de capturebestanden.")
  Component(extract, "Extract", "extract.ts", "Bouwt de nodeboom uit de gelezen DOM.")
  Component(sections, "Secties", "sections.ts", "Maakt de section candidates.")
}
Rel_D(cli, extract, "Roept extract aan")
Rel_D(extract, sections, "Roept de secties aan")
```

```mermaid
---
config:
  c4:
    c4ShapeMargin: 100
    c4ShapePadding: 12
    c4ShapeInRow: 1
    c4BoundaryInRow: 1
---
C4Component
title Extractor groepeert knoppen en velden
UpdateLayoutConfig($c4ShapeInRow="1", $c4BoundaryInRow="1")
Container_Boundary(box, "Pagina-extractor") {
  Component(extract, "Extract", "extract.ts", "Bouwt de nodeboom uit de gelezen DOM.")
  Component(inv, "Componentenlijst", "components.ts", "Zoekt de zichtbare knoppen en velden.")
  Component(sigs, "Handtekeningen", "signatures.ts", "Groepeert op kleur, rand en typografie.")
}
Rel_D(extract, inv, "Roept de lijst aan")
Rel_D(inv, sigs, "Groepeert gelijke stijlen")
```

```mermaid
---
config:
  c4:
    c4ShapeMargin: 100
    c4ShapePadding: 12
    c4ShapeInRow: 1
    c4BoundaryInRow: 1
---
C4Component
title Extractor bewaart de beelden
UpdateLayoutConfig($c4ShapeInRow="1", $c4BoundaryInRow="1")
Container_Boundary(box, "Pagina-extractor") {
  Component(cli, "CLI", "cli.ts", "Start Chromium en schrijft de capturebestanden.")
  Component(assets, "Beelden", "assets.ts", "Downloadt de afbeeldingen naast de capture.")
}
Rel_D(cli, assets, "Roept saveCaptureAssets aan")
```

```mermaid
---
config:
  c4:
    c4ShapeMargin: 100
    c4ShapePadding: 12
    c4ShapeInRow: 1
    c4BoundaryInRow: 1
---
C4Component
title Tokenverzamelaar bouwt de tokens
UpdateLayoutConfig($c4ShapeInRow="1", $c4BoundaryInRow="1")
Container_Boundary(box, "Tokenverzamelaar") {
  Component(tcli, "CLI", "cli.ts", "Leest de capture en schrijft tokens.json.")
  Component(tcol, "Tokenbouw", "collect.ts", "Haalt kleur, tekst, afstand, rand, radius en schaduw eruit.")
}
Rel_D(tcli, tcol, "Roept collectTokens aan")
```

```mermaid
---
config:
  c4:
    c4ShapeMargin: 100
    c4ShapePadding: 12
    c4ShapeInRow: 1
    c4BoundaryInRow: 1
---
C4Component
title Tokenverzamelaar keurt de tokens
UpdateLayoutConfig($c4ShapeInRow="1", $c4BoundaryInRow="1")
Container_Boundary(box, "Tokenverzamelaar") {
  Component(tcli, "CLI", "cli.ts", "Leest de capture en schrijft tokens.json.")
  Component(tval, "Tokencontrole", "schema.ts", "Keurt het document goed voor het schrijven.")
}
Rel_D(tcli, tval, "Roept validateTokens aan")
```

```mermaid
---
config:
  c4:
    c4ShapeMargin: 100
    c4ShapePadding: 12
    c4ShapeInRow: 1
    c4BoundaryInRow: 1
---
C4Component
title Digestgenerator plant de jobs
UpdateLayoutConfig($c4ShapeInRow="1", $c4BoundaryInRow="1")
Container_Boundary(box, "Digestgenerator") {
  Component(dcli, "CLI", "cli.ts", "Leest de capture en schrijft de digests.")
  Component(jobs, "Jobs", "jobs.ts", "Plant een digest per knop, veld en sectie.")
}
Rel_D(dcli, jobs, "Roept planDigestJobs aan")
```

```mermaid
---
config:
  c4:
    c4ShapeMargin: 100
    c4ShapePadding: 12
    c4ShapeInRow: 1
    c4BoundaryInRow: 1
---
C4Component
title Digestgenerator schrijft een digest
UpdateLayoutConfig($c4ShapeInRow="1", $c4BoundaryInRow="1")
Container_Boundary(box, "Digestgenerator") {
  Component(dcli, "CLI", "cli.ts", "Leest de capture en schrijft de digests.")
  Component(gen, "Generator", "generate.ts", "Schrijft het digest. De CLI zet daarna de tokennamen erop.")
}
Rel_D(dcli, gen, "Roept generateDigest aan")
```

```mermaid
---
config:
  c4:
    c4ShapeMargin: 100
    c4ShapePadding: 12
    c4ShapeInRow: 1
    c4BoundaryInRow: 1
---
C4Component
title Digestgenerator keurt een digest
UpdateLayoutConfig($c4ShapeInRow="1", $c4BoundaryInRow="1")
Container_Boundary(box, "Digestgenerator") {
  Component(dcli, "CLI", "cli.ts", "Leest de capture en schrijft de digests.")
  Component(dval, "Digestcontrole", "schema.ts", "Keurt schema 2.0.0 voor het schrijven.")
}
Rel_D(dcli, dval, "Roept validateDigest aan")
```

```mermaid
---
config:
  c4:
    c4ShapeMargin: 100
    c4ShapePadding: 12
    c4ShapeInRow: 1
    c4BoundaryInRow: 1
---
C4Component
title Driver zoekt extra lagen
UpdateLayoutConfig($c4ShapeInRow="1", $c4BoundaryInRow="1")
Container_Boundary(box, "Breakpoint-driver") {
  Component(drv, "Driver", "breakpoints.mjs", "Stuurt de ronde die geen Framer nodig heeft.")
  Component(extra, "Extra lagen", "bp-extra.mjs", "Zoekt lagen die alleen op 810 of 390 bestaan.")
}
Rel_D(drv, extra, "Roept extraLayers aan")
```

```mermaid
---
config:
  c4:
    c4ShapeMargin: 100
    c4ShapePadding: 12
    c4ShapeInRow: 1
    c4BoundaryInRow: 1
---
C4Component
title Driver zet de status klaar
UpdateLayoutConfig($c4ShapeInRow="1", $c4BoundaryInRow="1")
Container_Boundary(box, "Breakpoint-driver") {
  Component(drv, "Driver", "breakpoints.mjs", "Stuurt de ronde die geen Framer nodig heeft.")
  Component(init, "Startstatus", "bp-state.mjs", "Zet state.json klaar. Dit is de import, los van het commando.")
}
Rel_D(drv, init, "Roept initState aan")
```

```mermaid
---
config:
  c4:
    c4ShapeMargin: 100
    c4ShapePadding: 12
    c4ShapeInRow: 1
    c4BoundaryInRow: 1
---
C4Component
title Check meet via de previewmodule
UpdateLayoutConfig($c4ShapeInRow="1", $c4BoundaryInRow="1")
Container_Boundary(box, "Breakpoint-check") {
  Component(chk, "Check", "bp-check.mjs", "Vergelijkt een sectie, of de hele pagina.")
  Component(prev, "Previewmodule", "preview.mjs", "Opent de preview en meet de HTML, in dit proces.")
}
Rel_D(chk, prev, "Roept measure en compare aan")
```

```mermaid
---
config:
  c4:
    c4ShapeMargin: 100
    c4ShapePadding: 12
    c4ShapeInRow: 1
    c4BoundaryInRow: 1
---
C4Component
title Check meet de hele pagina
UpdateLayoutConfig($c4ShapeInRow="1", $c4BoundaryInRow="1")
Container_Boundary(box, "Breakpoint-check") {
  Component(chk, "Check", "bp-check.mjs", "Vergelijkt een sectie, of de hele pagina.")
  Component(pchk, "Paginacheck", "bp-page-check.mjs", "Doet die meting voor elke sectie op de pagina.")
}
Rel_D(chk, pchk, "Roept pageCheck aan")
```

```mermaid
---
config:
  c4:
    c4ShapeMargin: 100
    c4ShapePadding: 12
    c4ShapeInRow: 1
    c4BoundaryInRow: 1
---
C4Component
title Check schrijft de rijstatus
UpdateLayoutConfig($c4ShapeInRow="1", $c4BoundaryInRow="1")
Container_Boundary(box, "Breakpoint-check") {
  Component(chk, "Check", "bp-check.mjs", "Vergelijkt een sectie, of de hele pagina.")
  Component(cst, "Status in proces", "bp-state.mjs", "updateRow en setPage, aangeroepen in de check.")
}
Rel_D(chk, cst, "Roept updateRow aan")
```

```mermaid
---
config:
  c4:
    c4ShapeMargin: 100
    c4ShapePadding: 12
    c4ShapeInRow: 1
    c4BoundaryInRow: 1
---
C4Component
title Paginacheck schrijft de rijstatus
UpdateLayoutConfig($c4ShapeInRow="1", $c4BoundaryInRow="1")
Container_Boundary(box, "Breakpoint-check") {
  Component(pchk, "Paginacheck", "bp-page-check.mjs", "Doet die meting voor elke sectie op de pagina.")
  Component(cst, "Status in proces", "bp-state.mjs", "updateRow en setPage, aangeroepen in de check.")
}
Rel_D(pchk, cst, "Roept setPage aan")
```

## Buiten de plaatjes

`scripts/hooks/no-framer-screenshot.mjs` is een eigen proces. Hij blokkeert een screenshot-tool voor die draait, en hij schrijft geen paginabestand.

`scripts/verify/measure-check.mjs` hermet een capture buiten de negen stappen hierboven.

`scripts/framer/publish-preview.js` en het gegenereerde `page-run.js` draaien in Framer. De agent stuurt de bron naar de Framer-exec. Op main, of als het doel staging of productie zou zijn, publiceren ze niets.
