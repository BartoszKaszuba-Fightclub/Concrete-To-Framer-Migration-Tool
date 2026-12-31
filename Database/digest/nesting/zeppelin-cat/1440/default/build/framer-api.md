# Framer API
Tools: list_projects, open_project, exec, read_only_exec, read_docs
Project: Enchanting Whoever
Project id: B64kxxljgwceYGrBUPBt
Project URL: https://framer.com/projects/B64kxxljgwceYGrBUPBt
Session: OSXH55
Run branch: zeppelin-cat-1440 (utl9dhi26)
Child branch: none
Preview page: HLI2EKCzn, /agent-preview
Preview breakpoint: m_LLDyd9L, Desktop, 1440px, stack vertical, height auto
Assets folder: assetsEntityRoot
Buttons: r9KrGSJ7V
Navigation: mXdWdq9XA
Cards: jte9TKFyG
Templates: yuEF92wYX
Forms: K9sr0z3_T
Specials: nyxMN_XUR
Colors: wiMPOs4KG
Text: usPge9ml3

Workers use session OSXH55. Do not open the project. Do not create another branch.

## Open the branch

Setup opened the project URL, which landed on main, then created the branch and switched before any folder or style write.

```js
const before = api.tree.getActiveBranch()
const created = api.tree.createBranch({ title: "zeppelin-cat-1440", baseId: "main" })
const switched = await api.tree.switchBranch(created.id)
const active = api.tree.getActiveBranch()
```

Read back: `active.id` is `utl9dhi26`, `active.title` is `zeppelin-cat-1440`, `active.baseId` is `main`.

Workers reuse session OSXH55. Reopen this branch only if that handle is refused:

```js
open_project({ projectId: "B64kxxljgwceYGrBUPBt", branch: "utl9dhi26" })
```

## Folder reference

This call placed colour style `color/rgba-0-0-0-1` in Colors. The same call, with a component id, is how a component goes in Buttons, Navigation, Cards, Templates, Forms, or Specials.

```js
api.tree.insert("VirtualReferenceNode", "ref-" + id, {
  parent: folderId,
  reference: id,
})
```

Framer stored the colour reference as `entity-ref-nJqGNuwSu`. Colors then had 23 children. Text then had 41 children.

## Colour style

```js
const color = api.tree.insert("ColorStyleTokenNode", "col-color-rgba-0-0-0-1", {
  name: "color/rgba-0-0-0-1",
  light: "rgba(0, 0, 0, 1)",
})
```

Read back: id `nJqGNuwSu`, light `rgba(0, 0, 0, 1)`.

Applied on a frame, then the proof component was removed:

```js
const frame = api.tree.insert("FrameNode", "style-proof-frame", {
  parent: primary.id,
  name: "Style proof frame",
  layout: "stack",
  width: "160px",
  height: "48px",
  fill: api.tree.token("nJqGNuwSu"),
})
```

Read back: `fill` is `var(--token-nJqGNuwSu)`.

## Text style

```js
const textStyle = api.tree.insert("TextStylePresetNode", "txt-text-h2-ztypevar-40px-700-40px-0em-none", {
  name: "text/h2/ztypevar-40px-700-40px-0em-none",
  tag: "h2",
  fontName: "ZTypeVar",
  fontWeight: 700,
  fontSize: "40px",
  lineHeight: "40px",
  letterSpacing: "0em",
  textTransform: "none",
  textColor: api.tree.token("vLGC2BFiF"),
})
```

Read back: id `Czshc7odz`, fontName `ZTypeVar`, fontWeight `400`. ZTypeVar in this project has weight 400 only. A patch of fontWeight 700 did not stick.

Applied on a rich text node:

```js
api.tree.insert("RichTextNode", "style-proof-text", {
  parent: frame.id,
  name: "Style proof text",
  text: "Proof",
  textStylePreset: "Czshc7odz",
})
```

Read back: `textStylePreset` is `Czshc7odz`. The proof component was then `tree.remove`d. `tree.get` of that component returned null.

Do not send a different font family. Missing families and stored weights are in `run.md`. Apply a text style with `textStylePreset` set to the id in `run.md`.

## Preview page

```js
const page = api.tree.insert("WebPageNode", "page-agent-preview", { name: "agent preview", path: "/agent-preview" })
api.tree.patch("m_LLDyd9L", { width: "1440px", layout: "stack", stackDirection: "vertical", height: "auto" })
```

Read back: page `HLI2EKCzn`, path `/agent-preview`, Desktop `m_LLDyd9L` width `1440px`, height `auto`, layout `stack`, stackDirection `vertical`.

## Colour ids
- color/rgba-0-0-0-0-176 (AekDqiWeR)
- color/rgba-0-0-0-0-65 (aawufUusO)
- color/rgba-0-0-0-1 (nJqGNuwSu)
- color/rgba-11-11-11-1 (MBP2PYNf0)
- color/rgba-13-110-253-1 (Do2qNOkiE)
- color/rgba-133-133-133-1 (rn8PiB8JG)
- color/rgba-157-157-157-1 (hJwnjTRxv)
- color/rgba-182-182-182-1 (cvq46LLEE)
- color/rgba-193-193-193-1 (ufsnXBBS1)
- color/rgba-2-129-54-1 (AuCtcUYzK)
- color/rgba-231-231-231-1 (y6XSoyHT7)
- color/rgba-235-235-235-1 (bxFFloWOZ)
- color/rgba-241-174-181-1 (T768kJajo)
- color/rgba-248-215-218-1 (qXPYRtnKq)
- color/rgba-248-248-248-1 (WtrTykYx8)
- color/rgba-254-254-254-1 (gHzzDF7lE)
- color/rgba-255-204-0-1 (vLGC2BFiF)
- color/rgba-255-255-255-1 (ekpgFC_4_)
- color/rgba-28-97-49-1 (T7CmGIIyN)
- color/rgba-33-37-41-1 (jJaVjZAxs)
- color/rgba-35-35-35-1 (Zu0xd9NVb)
- color/rgba-59-59-59-1 (avClKPYsc)
- color/rgba-84-84-84-1 (SkQbcROmc)

## Text ids
- text/h2/ztypevar-40px-700-40px-0em-none (Czshc7odz)
- text/h2/ztype-cn-64px-700-64px-0em-uppercase (wP0kePghh)
- text/h2/ztype-cn-64px-700-64px-0em-uppercase-2 (VGxXt8UJL)
- text/h3/ztypevar-32px-700-32px-0em-none (w2SqnrWvs)
- text/button/ztypevar-20px-400-0px-0em-none (PygQB64Ah)
- text/link/ztypevar-14px-400-21-7px-0em-none (t_EZB8Fyc)
- text/link/ztypevar-14px-400-21-7px-0em-none-2 (jHg0EAtfw)
- text/link/ztypevar-14px-400-28px-0-56px-none (vxeR6OfWW)
- text/link/ztypevar-15px-400-15px-0-15008px-none (YHUzJFwXT)
- text/link/ztype-cn-16px-400-24px-0em-none (Dse6W7YlC)
- text/link/ztype-cn-16px-700-24-8px-0em-none (HYz7h7OJ7)
- text/link/ztypevar-16px-400-24-8px-0em-none (cGnGTNKjq)
- text/link/ztypevar-16px-400-24px-0em-none (gwCrf6X6q)
- text/link/ztypevar-18px-400-27-9px-0em-none (bTxKs3a9g)
- text/link/ztypevar-20px-400-31px-0em-none (cxe15AVnR)
- text/link/ztypevar-32px-400-32px-0em-none (eLXpgvwG2)
- text/link/ztypevar-32px-700-36px-0-15008px-none (qzjmkbZmo)
- text/body/font-awesome-6-pro-12px-900-12px-0-15008px-none (l92Xz_Gzd)
- text/body/font-awesome-6-sharp-12px-900-12px-0-15008px-none (QSw8CY056)
- text/body/font-awesome-6-sharp-12px-900-12px-0em-none (mrbd00vFI)
- text/body/font-awesome-6-pro-14px-900-14px-0em-none (mpuGNRUku)
- text/body/ztype-cn-14px-400-21-7px-0em-none (Sr_SD3F1Q)
- text/body/ztypevar-14px-900-14px-0-16px-none (SGOqsmEoh)
- text/body/font-awesome-6-sharp-16px-900-16px-0em-uppercase (GSDf8owFv)
- text/body/ztypevar-16px-400-16px-0-16px-none (SlOhxHxtx)
- text/body/ztypevar-16px-400-26px-0-16px-none (DMzjYYFXy)
- text/body/ztypevar-16px-400-26px-0em-none (rW8xCTMvL)
- text/body/ztypevar-16px-400-26px-0em-none-2 (OT3HazOGW)
- text/body/ztypevar-16px-600-28px-0em-uppercase (KnUY4jWCR)
- text/body/ztypevar-18px-400-18px-0em-none (MxtqSLjGl)
- text/body/ztypevar-18px-400-18px-0em-none-2 (iS9vl_jHG)
- text/body/ztypevar-18px-400-27-9px-0em-none (kVoa8gcvV)
- text/body/ztypevar-18px-400-27-9px-0em-none-2 (I95hFlgIN)
- text/body/ztypevar-18px-400-27-9px-0em-none-3 (iDpmwFv86)
- text/body/ztypevar-18px-400-28px-0em-none (roDIGVSa1)
- text/body/ztypevar-18px-400-28px-0em-none-2 (Iz9cPIiHl)
- text/body/ztypevar-18px-600-28px-0em-uppercase (Jaj1kVXkP)
- text/body/ztypevar-18px-700-27-9px-0em-none (Gp_shDhxa)
- text/body/font-awesome-6-brands-32px-400-32px-0em-none (swUsM_82m)
- text/body/univers-condensed-32px-700-40px-0em-none (wOpNSLa0C)
- text/body/ztypevar-32px-700-32px-0em-none (h2IgO3yu0)

Missing fonts: Font Awesome 6 Pro, Font Awesome 6 Sharp, Font Awesome 6 Brands, Univers Condensed. Framer stored Inter on those seven styles. ZTypeVar and ZType-Cn stored weight 400 where tokens asked for 600, 700, or 900. Do not substitute a font.

No Framer program takes a screenshot. Publish only with scripts/framer/publish-preview.js. Measure with node scripts/framer/preview.mjs.
