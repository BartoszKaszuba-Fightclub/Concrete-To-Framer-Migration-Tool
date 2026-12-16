# R9: How CMS content maps to components in Framer

Date read for all sources: 2026-12-08. Research for the atomic-reuse plan ([plan.md](../plan.md)). Component variables of Basis are taken from [basis-inventory.md](basis-inventory.md).

## Question

How should CMS content be mapped to components in Framer? This covers how Framer binds CMS fields to component variables (component properties) in Collection Lists (a Framer element that repeats one designed item for every CMS item) and on CMS detail pages (one page layout that Framer fills with the fields of each item), which field type fits which variable type, how one-off page content (hero text, intro) is modelled when "all content is CMS", which limits apply, how other systems model this, and what the trade-offs are for designers and editors.

## Answer in short

Framer connects a CMS field to a layer or component property through a CMS variable (a placeholder that takes the value of the current item). The binding works in a Collection List and on a detail page, so a Basis component placed in a list can receive its Title, Link, Image and similar properties from fields [1][2]. Text, rich text, image, link, boolean and option fields have a clear counterpart in the Basis variable types. Arrays (repeating groups), variants and Collection Lists nested inside components are the weak points: Framer documents a List field with a Repeat property [6], and documents CMS-driven variants only through an Option field with a Convert condition [8]. Nothing in the Framer sources describes a "sections" collection that picks a different section component per item, because every item of a collection shares one detail layout [1]. For one-off content, a hybrid is better supported than "everything in a collection": repeated and editorial content in collections, singletons (a hero or intro that exists once) either bound to a one-item collection or kept as component properties on the canvas. The plan limits matter: Basic allows 2 collections and Pro 10 (third-party source [11]), so one collection per singleton does not scale.

## Common trends

1. Content is modelled by meaning, presentation is left to components. Sanity states this directly for page builders [12]; Contentful's "topics and assemblies" pattern (topics hold content, assemblies hold layout and references) follows the same split [13].
2. A page is an ordered list of typed blocks. Sanity uses an array of block objects [12], Storyblok a Blocks field that holds nestable blocks [14], Contentful a reference field with many entries ("flexible assembly") [13]. All three let the editor choose the block type per entry, which Framer's single detail layout does not [1].
3. Reuse is bought with references, simplicity with embedded objects. References allow shared content but need resolving at query time [12]; Contentful lists orphaned or duplicated content and a growing number of content types as the cost [13].
4. Single-use content is separated from shared content. Contentful's pattern calls a fixed assembly (one reference, such as SEO metadata) a distinct case from a flexible one [13]; Storyblok has "universal" blocks that work both standalone and nested [14].
5. Flexible layouts in Framer are built from conditions on fields (visibility, Option, Convert) rather than from block lists [8][9].
6. Size limits push towards several smaller collections [10]; plan limits cap the number of collections [11].

## What Framer supports and does not support

Supported (with source):

- Collection fields connect to layers through CMS variables, on detail pages and in collection lists; one detail layout serves every item [1][2].
- On a detail page, each text layer, image and link control is bound to a matching field; visibility can depend on a field value, for example hiding a button when a URL is empty [1].
- A Collection List repeats one designed item. Sorting, filtering, pagination, an item limit and an empty state are configurable [2]. Sorting works on text, date, number and toggle values [11].
- Binding a component property to a CMS field works through the "+" next to the property. This is confirmed by a Framer Marketplace component's documentation seen in search results and by third-party guides, and is not stated on the Academy pages read for [1] to [3]. The Academy lesson for Vector Sets also binds an icon property to a field (search result, page not read).
- Field types in the plugin API (the programmatic interface to the CMS): boolean, color, number, string, formattedText (rich text; HTML by default, Markdown converted), image, link, date, file, enum (option list with ids and names), collectionReference, multiCollectionReference, array [4][5]. The array type currently accepts exactly one image field (a gallery) and is in beta [4].
- References: a single reference points to one item of another collection, a multi-reference to several; list and detail pages can bind fields of the referenced item, so shared details such as author or category are not copied [3].
- List field: a field type for repeating rows (FAQs, features, steps). A designed card is repeated for each row with the Repeat property; the Framer Agent can convert repeated fields into a List [6].
- CMS Index variable: gives the position of an item in a list and enables conditional component variants (for example alternating left and right cards) [7].
- Flexible detail pages: an Option field with values such as "Show 1 Image" and "Show 3 Images" is mapped through the Option condition and Convert (equal, not equal, fallback for unmatched values) to show elements or pick a component variant; "Is Set" shows an element only when the field has content [8]. A practitioner example uses one layout dropdown plus one image field and one conditional per block, 25 blocks in the example [9].
- Collection size: a collection, page, component or module that grows too large stops updating on publish; the advised fix is to split collections and reuse components [10]. No numeric size is given [10].
- Plan limits (third-party summary): Basic 2 collections and 1,000 items; Pro 10 collections (add-ons up to 40) and 2,500 items (add-ons up to 40,000); Free 10 collections per the pricing FAQ [11].
- Plugin-managed collections: up to 30 custom fields, field ids up to 64 characters, references only between collections of the same plugin [4]. This limit is stated for managed collections; no source states a fields-per-collection limit for collections created in the editor.

Not documented or not found (to be tested in the pipeline, not assumed):

- Nesting a Collection List inside a component or inside another Collection List: the Academy list lesson does not cover it [2]; Framer's own blog on category pages only shows related data through references (search result, not read in full). Webflow documents nested lists with fixed limits (search result, page returned 403 and was not read), which cannot be transferred to Framer.
- Binding an enum or option field directly to a component's Variant property: the Framer help article routes it through the Option condition and Convert on an element or variant [8]; the Framer dictionary page on component variants says nothing about CMS [no separate source number; page read, no CMS content].
- Binding a number field to a Number property such as Truncate, and a multi-reference to an array property such as Logo or Labels: not stated in the pages read. The documented route for repeating content is the List field with Repeat [6].
- Depth limit for chains of references, maximum references per item: not stated [3].
- Different layouts per item of one collection: not possible on one detail page [1].

## Field-to-variable mapping table

Basis variable types come from the inventory. "Confirmed" means a Framer source describes the binding; "to test" means the type pair is plausible but not documented in the pages read.

| CMS field type (Framer) | Component variable type | Example Basis component and variable | Status |
| --- | --- | --- | --- |
| String (plain text) | string | Feature Card: Headline, Description; Testimonial Card: Name, Position | Confirmed for text layers [1]; component property binding via "+" (see above) |
| Formatted text (rich text) | richtext | Accordeon: Content | To test (rich text property bound to a formattedText field) |
| Image | image | Card: Image; Testimonial Card: Profile Image, Logo; Logo Cell: Image | Confirmed for image layers [1]; property binding to test |
| Link | link | Primary Button: Link; Card: Link; Nav Card: Link | Confirmed for link controls [1] |
| Boolean (toggle) | boolean | Primary Button: New Tab; Feature Card: Show Icon | Visibility from toggle confirmed [8]; property binding to test |
| Option (enum) | enum, or top-level variant | Primary Button: Icon Placement; Card variants | Variant choice through Option and Convert confirmed [8]; enum property binding to test |
| Number | number | Feature Card: Truncate | To test |
| Color | color | Badge: Background; Status: Background | To test; also against the plan rule that colours come from colour styles |
| Date | string (formatted) | Metric Card: Value (as text) | To test |
| File | link | Download Button: Link (Primary Button with a file URL) | To test |
| List field (repeating rows) | array, via Repeat on a card | Pricing Card: Feature List; Card: Labels | Repeat property confirmed [6]; array property binding to test |
| Gallery (array of images) | array | Logo Ticker: Logo | To test; the API restricts arrays to one image field [4] |
| Reference | fields of the referenced item bound to properties | Testimonial Card: Name and Position from an author-like collection | Confirmed [3] |
| Multi-reference | repeated items inside a list | Nav Menu: List 1 to 3 | Reference confirmed [3]; use inside a component to test |
| Vector set item (icon) | vectorsetitem | Primary Button: Icon; Feature Card: Icon | Binding of icon property to a field described in the Framer Academy Vector Sets lesson (search result, not read in full); to test |
| Slug, status (item settings, not fields) | none | none | Controls the URL and draft or live state [3] |

Border radius, event handlers (Click, Hover) and the control reference types have no CMS counterpart and stay design-time settings.

## Options for one-off content

| Option | How it works | Fits | Trade-offs |
| --- | --- | --- | --- |
| A. Component properties on the canvas (no CMS) | The hero text sits in the section component's properties, edited in the Properties panel | Hero, intro, unique banners | Easiest to build and exact to the source; the editor must open Framer; conflicts with "all content is CMS" |
| B. Single-item collection per singleton | One collection with one item; the section is placed in a Collection List with the item limit at 1 [2] | A site-wide hero or contact block | Content editable in the CMS; each singleton costs one collection, against 2 (Basic) or 10 (Pro) allowed [11]; does not scale to dozens of one-off blocks |
| C. One collection per page type with singleton fields | A "Home" or "Landing" collection holds fields for hero headline, intro and so on, one item per page of that type | Pages sharing a template (landing pages, product pages) | Works with detail pages and Option or "Is Set" conditions [1][8]; one layout for all items, so only pages of the same structure fit [1]; fields grow quickly, and Contentful warns about large, hard-to-read assemblies [13] |
| D. "Sections" collection with a type field | Each item is a section with fields and a type (option) that selects a component; a page references or lists sections | The editor-led page builder known from Sanity, Storyblok, Contentful [12][13][14] | Needs per-type visibility or variant conditions inside one repeated item (the 25-block example needed one conditional per block [9]); a union of all fields for all section types in one collection; no Framer source shows a type field choosing among different components, and an order of sections per page needs a reference or sort field that Framer documents only for single and multi-references [3]. Highest risk |
| E. Hybrid (recommended) | Repeated and list-like content in collections (A-style content that repeats: cards, FAQs, testimonials, logos); one-off page content in option A or B | Mixed sites such as Zeppelin | Matches what Framer documents; editors get CMS for the content that changes often; one-off copy stays in the component |

## Proposed mapping rules for the pipeline

1. Treat a block as repeated content when the capture shows the same component type at least twice on one page or across pages with the same structure (cards, accordion rows, logos, testimonials, price rows). Create one collection per content type (for example Testimonials), one field per Basis variable that carries content, field type per the mapping table.
2. Name fields after the Basis variable (Title, Description, Link, New Tab, Image) so that binding is mechanical and a designer sees the same names in both places.
3. Put one item in the collection per captured occurrence; bind the Basis component inside a Collection List sized to the item count or filtered to the occurrences of that page [2].
4. Content that is shared between items (author, category, product group) becomes its own collection, linked with a reference or multi-reference [3], instead of copied text.
5. Rows inside one item (feature list of a pricing card, labels of a card) become a List field with Repeat [6]; the gallery array type only holds images [4].
6. Optional parts (icon, badge, image, button) use "Is Set" visibility instead of an extra boolean [8]; a boolean is added only when the source shows the part for some items and the content exists for all.
7. A discrete design difference between items (icon left or right, card style) becomes an Option field converted to a variant or enum property [8]; the pipeline records which variant belongs to which option value.
8. Alternating layouts use the Index variable, not an extra field [7].
9. One-off content (hero, intro, unique banners) stays in component properties (option A) in the first pipeline version, and moves to a one-item collection (option B) only for sites that need CMS editing and stay under the plan's collection limit [11]. Option D is not used until a test shows a type field can drive component choice.
10. Check the plan limits before creation: number of collections [11], publish size [10]; split or merge collections by content type, not by page.
11. Never use a CMS field for presentation values (colours, radius, spacing); these stay in styles and variants, as Sanity advises for content models [12] and as the plan already requires.
12. Test pairs marked "to test" in the table with one probe project before the pipeline relies on them: rich text to richtext property, number to Truncate, array to array property, multi-reference inside a component, a Collection List inside a component.

## Test of the author's position "all content becomes a CMS collection"

The position holds in part.

- For content that repeats or is edited often (cards, FAQs, testimonials, logos, news), a collection is the best fit and every documented Framer binding supports it [1][2][3][6].
- For one-off content, a collection gives a single editing place, but every singleton needs a collection or a singleton field set; the plan limits make this expensive (2 collections on Basic, 10 on Pro [11]), and the Framer docs show no mechanism to give items of one collection different layouts [1].
- The headless systems that model whole pages from CMS content do so with a block list per page (Sanity array, Storyblok Blocks field, Contentful many-reference field) [12][13][14]. Framer's documented equivalents are conditions on a fixed layout [8][9], which covers variation of a known layout, not free composition of sections. A "sections" collection with a type field is therefore not supported by the sources and would be an experiment.
- Contentful and Sanity both warn against over-structuring: a page builder is not always needed [12], and large assemblies are hard to understand [13]. Using a CMS for every sentence adds fields that an editor must find again.
- Maintainability for designers: components with named properties stay editable on the canvas; CMS bindings add a second place where content lives and a risk of a hard-coded text that does not change per item (a third-party guide warns of exactly this).

Conclusion: "all content is CMS" is better stated as "all repeated and editor-owned content is CMS; one-off content is component properties unless the client needs CMS editing". This statement is supported by the documented limits and needs the probe tests listed in rule 12 before it is fixed.

## Sources

Date read for every source: 2026-12-08. "No date shown" means the fetched page displayed no publication date.

1. Framer. "CMS pages and dynamic content" (Framer Academy lesson). Framer. No date shown. https://www.framer.com/academy/lessons/cms-pages-dynamic-content . Supports: CMS variables, detail page binding of text, image and link, visibility conditions, one layout for all items.
2. Framer. "Utilizing collection lists in Framer" (Framer Academy lesson). Framer. No date shown. https://www.framer.com/academy/lessons/creating-cms-collection-lists . Supports: repeated item design, sorting, filtering, pagination, item limit, empty state; no nesting covered.
3. Framer. "CMS collection references introduction" (Framer Academy lesson). Framer. No date shown. https://www.framer.com/academy/lessons/cms-collection-references-introduction . Supports: single and multi-references, binding fields of referenced items; no numeric limits given.
4. Framer. "Working with CMS Collections" (Developers documentation). Framer. No date shown. https://www.framer.com/developers/cms . Supports: field types, array limited to one image field, 30 custom fields in managed collections, reference rules.
5. Framer. "Type Field" (plugin API reference). Framer. No date shown. https://www.framer.com/developers/reference/plugins-type-field . Supports: the list of 15 field types.
6. Framer. "CMS list field" (product update). Framer. No date shown. https://www.framer.com/updates/cms-list-field . Supports: List field for repeating rows, Repeat property, Agent conversion.
7. Framer. "CMS index variable" (product update). Framer. No date shown. https://www.framer.com/updates/cms-index-variable . Supports: item position variable and conditional component variants.
8. Framer. "How to create flexible CMS detail pages" (Help Center). Framer. No date shown. https://framer.com/help/articles/how-to-create-flexible-cms-detail-pages . Supports: Is Set, Option field, Convert, variant choice from an option, toggle visibility.
9. Framer University. "The Secret to Flexible CMS Pages in Framer" (blog). Framer University. No date shown. https://framer.university/blog/the-secret-to-flexible-cms-pages-in-framer . Supports: layout dropdown plus per-block conditionals; manual work per block (25 blocks in example).
10. Framer. "How to fix the module too large warning" (Framer Learn). Framer. No date shown. https://www.framer.com/learn/module-too-large . Supports: oversized collections stop updating on publish; split collections; no numeric limit.
11. Waida Studio. "Framer CMS: How It Works, Limits and Plans (2026)" (third-party guide). Waida Studio. 2026 (per title). https://waidastudio.com/learn/framer-cms . Supports: plan limits for collections and items, field types, collection list behaviour; no fields-per-collection limit stated. Third-party, to be checked against Framer pricing.
12. Melvaer, K., Griggs, S., Blumenfeld, I. "How to use structured content for page building" (guide). Sanity. No date shown. https://www.sanity.io/guides/how-to-use-structured-content-for-page-building . Supports: page builder as an array of block objects, objects versus references, content modelled by meaning, caution that a page builder is not always needed.
13. Contentful. "Content modeling patterns" (Help Center). Contentful. 2021-01-12 (timestamp on page). https://www.contentful.com/help/content-models/content-modeling-patterns/ . Supports: topics and assemblies, fixed versus flexible assemblies, pros and cons.
14. Storyblok. "Blocks" (documentation concept page). Storyblok. Page last updated 2026-12-01. https://www.storyblok.com/docs/concepts/blocks . Supports: content type, nestable and universal blocks, Blocks field for nesting.

Not cited because the page could not be read: Webflow Help Center pages on component properties and nested Collection lists (HTTP 403 or 404 on fetch). Webflow claims seen only in search snippets are not used as facts.
