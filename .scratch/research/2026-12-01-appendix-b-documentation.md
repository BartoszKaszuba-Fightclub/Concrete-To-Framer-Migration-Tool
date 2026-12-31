# Appendix B checked against current Framer documentation

Checked 1 December 2026. Sources are official Framer pages: help articles, Academy lessons, the developer reference, and first-party product pages. Plugin API pages describe plugins. They do not, by themselves, show that the in-editor Agent, the local `@framer/agent` CLI, Framer MCP, or the Server API exposes the same call.

Four tools stay separate below:

- **In-editor Agent:** the Agent inside the Framer editor.
- **Local CLI:** External Agents through the `@framer/agent` bridge and installed skills.
- **Framer MCP:** the remote MCP server. Official pages say this is the recommended connection for new work, and that localization is missing there at launch.
- **Server API:** the `framer-api` package. It shares most Plugin API methods and adds connection and publishing methods.
- **Plugin API:** methods on `framer` inside a plugin. Cited only as the API that owns a method, never as proof that an agent exposes it.

“No official source found” means this search did not find a page that states the claim. It does not mean the feature is absent.

Project test screenshots and notes are not used as documentation.

---

## Framer AI capability matrix

### C1 Project reader

**Screenshots of the project.** No official source found for the in-editor Agent capturing screenshots of pages, sections, or variants.

What is documented is reading the canvas and accepting images the user attaches.

> “The Agent reads your current canvas, generates the necessary design and code, and places the result directly on your page.”

https://www.framer.com/help/articles/how-to-use-agents/ (updated 16 November 2026)

> “The Agent can accept any image as a reference, screenshots, wireframes, exported mockups, or even hand-drawn sketches…”

Same page.

**Public websites.** The help article documents a live URL as input for interaction behaviour, not a general page-screenshot tool.

> “When recreating an existing interaction, provide both: a screenshot showing the visual appearance [and] a live URL demonstrating the interaction.”

Same page.

The product page shows prompts that pass a URL or an attached screenshot of another site:

> “Here’s a URL of our current site. Rebuild its structure and visual style in Framer…”

https://www.framer.com/agents/

**Font search.** No official source found for a font-search operation. The product page shows a prompt, “Find a font that feels like a luxury fashion magazine…”, on the same page. That is a suggested prompt, not an API.

Fonts that exist in the product, for a person using the font picker:

> “Framer includes a wide range of built-in fonts and provides access to Google Fonts and Fontshare.”

https://www.framer.com/help/articles/how-to-add-custom-fonts/ (updated 19 November 2026)

**Internal how-to guides.** No official source found for the Agent loading Framer’s internal how-to guides. Skills are a different mechanism. See C16.

### C2 Scripting

No official source found for an in-editor Agent JavaScript tool, or for a claim that it reads only the needed layers and therefore uses less model input.

The help article documents editing by prompt:

> “Agents let you create and edit websites directly inside Framer using prompts. Describe what you want to build, and the Agent will generate and update content, layouts, interactions, and code on your canvas.”

https://www.framer.com/help/articles/how-to-use-agents/

The Plugin API is a different surface. Its node queries are listed under C2.1.

### C2.1 Reading the layer tree

Documented for the **Plugin API**, not for the in-editor Agent.

> “Nodes are the building blocks that make up the content in a project. They are represented as ‘layers’ in the editor UI.”

https://www.framer.com/developers/nodes

> “It’s possible to also get nodes all the Nodes in a Project that match a certain criteria. In these cases you can use the `getNodesWith…()` set of APIs.”

Same page. Documented calls include `getNode`, `getChildren`, `getNodesWithType`, `getNodesWithAttribute`, and `walk` on a node.

https://www.framer.com/developers/reference

The Server API page says it shares most Plugin API methods. That is a general statement, not a per-method guarantee for the Agent:

> “The Server API is based on our Plugin API and shares most methods.”

https://www.framer.com/developers/server-api-reference

### C2.2 Measuring layers

Documented for the **Plugin API**.

> “Get the rect of a node”

`framer.getRect(nodeId: NodeId): Promise<Rect | null>`

https://www.framer.com/developers/reference/plugins-get-rect

`WebPageNode.getRect` is “Get the bounding box of this node.”

https://www.framer.com/developers/reference/plugins-web-page-node

No official source found that the in-editor Agent returns sizes and positions as data.

### C2.3 Listing components and icons

No official source found for a list-components or list-icons call on the Agent.

Related product copy says the Agent can reuse what is already in the project:

> “Give it an existing page, Frame, Component, or screenshot as context so the result follows your current visual system.”

https://www.framer.com/academy/lessons/framer-agents-generation-layout-style

> “Type `@` to reference pages, CMS collections, styles, or assets.”

https://www.framer.com/agents/

### C2.4 Extracting design patterns

No official source found for a call that collects colors, fonts, and spacing as data.

The Academy lesson says you can ask the Agent to follow existing styles:

> “Mention the existing styles or nearby sections the Agent should follow.”

https://www.framer.com/academy/lessons/framer-agents-generation-layout-style

### C2.5 Running analytics queries

The product page documents analytics questions as prompts for the in-editor Agent. It does not name a method or say the data is Framer Analytics rather than a connector.

> “The agent handles titles, descriptions, alt text, and Open Graph content, and surfaces analytics insights…”

Example prompt on the same page: “What are my top traffic sources right now, and roughly how big is each one?”

https://www.framer.com/agents/

Connectors document Google Analytics as a connected tool, which is not Framer’s own analytics product:

> “Google Analytics. Explore traffic and conversions.”

https://www.framer.com/connectors

The Plugin API documents writing tracking IDs, not querying page views. `useTracking().track(trackingId)` records a custom event.

https://www.framer.com/developers/property-controls

No `getAnalytics` method appeared in the Plugin API reference index.

https://www.framer.com/developers/reference

The local CLI has an explicit negative, and it does not transfer to the in-editor Agent:

> “External agents cannot currently: … Access analytics data.”

https://www.framer.com/help/articles/use-external-agents-with-framer/ (updated 21 October 2026)

### C2.6 Parsing attached files

Documented for the in-editor Agent as attachments, including CSV and JSON, on the product page.

> “References. Upload images, files, or URLs to guide AI toward the exact result you want.”

The same section lists `blog.csv`, `DESIGN.md`, `shader.mp4`, `data.json`, `component.tsx`, and `screenshot.png`.

https://www.framer.com/agents/

Prompt on the same page:

> “Import this CSV file into the Blog collection and match columns to the CMS fields Title, Slug, Author, Publish Date, and Body.”

> “Migrate all the blog content from my old site into the CMS using this JSON file.”

Same page.

The help article documents image attachments and does not list CSV or JSON:

> “Yes. You can attach screenshots, design references, and image assets directly to your prompt.”

https://www.framer.com/help/articles/how-to-use-agents/

### C2.7 Storing data between scripts

No official source found for Agent memory between script runs.

The Plugin API can store data on a node:

> “Set plugin data by key.” (`setPluginData`)

https://www.framer.com/developers/reference/plugins-web-page-node

That is plugin storage on a node, not an Agent session store.

### C3 Project editor

Documented at the product level for the in-editor Agent: pages, layouts, content, interactions, code, forms, CMS, links, and redirects appear as supported prompt work. The pages do not list every verb in the matrix (duplicate, move, delete).

> “The Agent can create sections, pages, forms, animations, and responsive layouts directly on the Framer canvas.”

https://www.framer.com/academy/lessons/framer-agents-generation-layout-style

> “Add a contact form section with name, email, and message fields…”

> “Find any redirects that are chained together … and make them go directly to the final destination.”

https://www.framer.com/agents/

Page deletion is a Plugin API method, not an Agent statement:

> “Remove this node from the canvas tree.” (`WebPageNode.remove`)

https://www.framer.com/developers/reference/plugins-web-page-node

No official source found that says the Agent cannot delete pages. See L3.

### C4 Create component from layer

Documented for the in-editor Agent.

> “Yes. Select a representative layer and ask the Agent to turn it into a Component and replace visually matching elements with instances.”

https://www.framer.com/academy/lessons/creating-components-and-instances-in-framer

The lesson also describes the manual command: select the layer, choose Create Component.

### C5 Flatten component instance

No official source found for the Agent detaching an instance back into layers.

The Plugin API can insert a component as detached layers. That is a different operation from flattening an instance already on the canvas.

> “Components designed in Framer can be inserted as detached layers instead of a component instance.”

https://www.framer.com/developers/plugins-with-components

### C6 Make external component local

No official source found for copying a library component into the project, or for an “this instance or all instances?” confirmation, on the Agent or the CLI.

### C7 Coding assistant

The in-editor Agent is documented as generating code, including code-component style work, in product copy.

> “…the Agent will generate and update content, layouts, interactions, and code on your canvas.”

https://www.framer.com/help/articles/how-to-use-agents/

> “Build a cursor trail where images follow the mouse…”

https://www.framer.com/agents/

Code files themselves are a Plugin API:

> “Represents a code file in the Framer project, such as a code component or code override.”

`CodeFile.setFileContent`: “Set the content of this code file. Creates a new version.”

https://www.framer.com/developers/reference/plugins-code-file

Applying an override to a layer is documented as a manual step in the editor:

> “Now that you have your new Override, you can apply it to any element on the canvas from the same section in the property panel.”

https://www.framer.com/developers/overrides-introduction

No official source found that the in-editor Agent assigns overrides. The local CLI is explicitly blocked. See CL3.

### C8 Image search

No official source found that the Agent searches Unsplash.

Unsplash search is documented as a marketplace plugin:

> “Quickly find the exact photo you need by searching with relevant keywords.”

https://www.framer.com/marketplace/plugins/unsplash/

### C9 Image viewer

No official source found for a separate image viewer used to compare and sort images.

The help article says attached images are used as visual context and can be placed in the design:

> “The Agent uses them as visual context and can also incorporate them into the generated design.”

https://www.framer.com/help/articles/how-to-use-agents/

### C10 Web fetch

Documented as supplying a URL to the in-editor Agent, not as an open-ended fetch of arbitrary pages and APIs.

> “Reference the layout and structure of example.com/contact as a guide for this page.”

https://www.framer.com/agents/

> “A live URL demonstrating the interaction.”

https://www.framer.com/help/articles/how-to-use-agents/

No official source found for the limits “public text, HTML, or JSON only” or for a ban on binary files. See L9.

### C11 Clarification

The help article says to answer likely questions in the prompt. It does not document a multiple-choice question tool.

> “If you already know the answers to questions the Agent might need to ask, include them in the prompt.”

https://www.framer.com/help/articles/how-to-use-agents/

### C12 Branching

Documented for the in-editor Agent as automatic branch creation from Main, and for the user as review, preview, and merge.

> “The Agent also creates a branch automatically when you run a prompt from Main.”

> “The Changes panel shows what was edited and who created the branch.”

> “Merge a successful child branch into its parent, then merge the parent into Main when the complete change is approved.”

https://www.framer.com/academy/lessons/branching-explore-variations-safely (15 September 2026)

The lesson does not say the Agent itself merges. Merging is described as a user action. Preview is separate from production:

> “You can use Preview or publish the branch to its own preview URL for browser-based QA. Your official domain stays on the last published version of Main.”

> “No. Merging moves changes into another branch, such as Main. Publishing is a separate action…”

Same page.

### C13 Publishing

The Academy lesson separates editing, merging, and publishing for Agent work. It tells the user to keep publishing separate. It does not specify an approval dialog, staging, or a promote-to-production command for the Agent.

> “Keep publishing separate from editing so you can revise or reject changes before visitors see them.”

https://www.framer.com/academy/lessons/framer-agents-generation-layout-style

Plugin and Server API publishing rules are under S4 and S5. They are not Agent permissions.

### C14 Document reading

See C2.6. The product page lists Markdown, CSV, JSON, TSX, PNG, and MP4 as reference files. No official source found for a `docs` command or for a stated format limit.

### C15 Context

Documented behaviour is the current chat plus the canvas selection. No official source found for the context-window size or for memory after the session ends.

> “You can continue prompting within the same session to refine, expand, or update what has already been created.”

https://www.framer.com/help/articles/how-to-use-agents/

> “Select a specific section on the canvas before prompting. The Agent will scope its changes to the selected area…”

Same page.

> “Chats. Start a new one for each task to keep the agent focused.”

https://www.framer.com/agents/

### C16 Skills

Documented for the in-editor Agent as project skills, stored in settings and invoked with a slash command.

> “A Framer skill is a reusable set of instructions that tells the AI agent how to handle a specific task in your project.”

> “Open Settings / Skills in your project and create a new skill.”

> “Type `/skills` in your agent chat, then paste the skill you copied.”

https://www.framer.com/skills

Installed skills for external agents are a different mechanism. See the CLI section for C16.

---

## Framer AI CLI comparison

The local CLI and Framer MCP are different products. A capability on one is not a capability on the other.

Local CLI, official description:

> “External Agents connect a locally running AI coding assistant to Framer through the `@framer/agent` CLI.”

https://www.framer.com/help/articles/what-you-can-do-with-local-agents/ (updated 16 November 2026)

Framer MCP:

> “Framer MCP connects compatible AI tools such as Codex, Claude, Cursor, and more to your Framer projects.”

https://www.framer.com/help/articles/what-you-can-do-with-framer-mcp/ (updated 16 November 2026)

> “Localization support is not available in Framer MCP at launch. For localization workflows, use the local @framer/agent CLI setup.”

Same page.

### C1 Project reader

No official source found for CLI screenshot, font-search, or guide-lookup parity with the in-editor Agent.

What the local CLI page does say:

> “The assistant uses the `@framer/agent` CLI and installed skills to inspect the project and apply changes.”

https://www.framer.com/help/articles/what-you-can-do-with-local-agents/

> “Open Framer to review changes on the canvas.”

Same page.

### C2 Scripting

Documented as the client’s own local tools, not as a Framer JavaScript sandbox with saved state between calls.

> “The AI client can also use files, scripts, APIs, command-line tools, and structured data available in your local environment. Access depends on the client, its permissions, and the tools you have configured.”

https://www.framer.com/help/articles/what-you-can-do-with-local-agents/

Example on the same page: “Run the existing content import script, update the matching CMS entries, and summarize what changed.”

No official source found for Framer-side state kept between CLI script runs.

### C3 Project editor

Documented for the local CLI: pages, layouts, CMS, existing-locale translations, and redirects.

> “Pages and layouts: create pages, update layouts, and make content or design changes using the project’s existing styles and components.”

> “CMS content: create collections and items, update fields, and import or reconcile structured content.”

> “Localization: work with existing locales, update translations, and flag missing or uncertain localized content for review.”

> “Redirects and structured updates: apply redirect mappings and repeat consistent changes across project content.”

https://www.framer.com/help/articles/what-you-can-do-with-local-agents/

> “Make sure every URL in a file has a redirect pointing to its new URL.”

https://www.framer.com/help/articles/use-external-agents-with-framer/

No official source found for a page-path restriction on the CLI. See CL1.

Framer MCP documents pages, layouts, CMS, SEO, and branches, and says localization is missing:

> “Your agent can create pages, edit layouts and content, manage CMS collections, review SEO, and combine Framer with tools available in the client.”

https://www.framer.com/help/articles/what-you-can-do-with-framer-mcp/

### C4 Create component from layer

The Academy sentence in C4 is about the in-editor Agent. No official source found for the same action through the local CLI or Framer MCP.

### C5 Flatten, C6 Make local

No official source found for either operation on the local CLI or Framer MCP, including the confirmation prompt in the matrix.

### C7 Coding assistant

Creating and editing code files through the client’s own tools is implied by “files, scripts, APIs, command-line tools” on the local-agents page. Assigning an override is explicitly unsupported for external agents:

> “External agents cannot currently: … Assign overrides to nodes.”

https://www.framer.com/help/articles/use-external-agents-with-framer/

That sentence is about external agents. It does not mention Framer MCP.

### C8 Image search

No official source found for Unsplash search through the local CLI or Framer MCP. The Unsplash marketplace plugin is an editor plugin. See C8 above.

### C9 Image viewer

No official source found for an image-viewer tool in the CLI. The local client can use local files, which may include images, depending on the client:

> “Access depends on the client, its permissions, and the tools you have configured.”

https://www.framer.com/help/articles/what-you-can-do-with-local-agents/

### C10 Web fetch

Documented as whatever the AI client can already reach, not as a Framer-provided fetch tool.

> “Your agent can use files, scripts, APIs, research, and other connected tools available in its AI client…”

https://www.framer.com/help/articles/what-you-can-do-with-framer-mcp/

> “Local files and tools can also be available through an MCP client, depending on that client’s connections; they are not exclusive to External Agents.”

https://www.framer.com/help/articles/what-you-can-do-with-local-agents/

### C11 Clarification

No official source found for a clarification or multiple-choice tool in the CLI or MCP articles.

### C12 Branching

Framer MCP documents branch creation by the agent, and tells the person to review before merging or publishing. It does not say the agent merges, and it does not say merge is unavailable.

> “Ask your agent to create a Framer branch and make changes there. Review the result in Framer before you merge the branch or publish.”

https://www.framer.com/help/articles/what-you-can-do-with-framer-mcp/

The local CLI articles do not mention branch create, rename, inspect, preview, or merge.

The Plugin API does document those operations, for plugins:

> “Creates a branch and switches the editor to it.” (`createBranch`)

https://www.framer.com/developers/reference/plugins-create-branch

> “Merges this branch into its base branch or a compatible target, then switches the editor to the merge target.” (`Branch.merge`)

https://www.framer.com/developers/reference/plugins-branch-merge

> “Renames this branch when the current user has joined it.” (`Branch.rename`)

> “Gets the changes in this branch relative to its base branch.” (`Branch.getChanges`)

https://www.framer.com/developers/reference/plugins-branch

Plugin `publish` on a branch:

> “On a branch, this updates the branch deployment without affecting production. On the main branch, this publishes to staging when staging is enabled; otherwise, it publishes directly to production.”

https://www.framer.com/developers/reference/plugins-publish

Those plugin methods do not establish CLI or MCP merge support.

### C13 Publishing

No official source found that the local CLI has the same preview, confirm, and promote-to-production flow as the matrix describes.

Server API publishing is documented separately. See S4 and S5.

The MCP page says to review in Framer before you merge or publish. It does not describe staging or a promote step.

### C14 Document reading

Local files are documented. CSV and Markdown appear in the examples (“Read this local JSON file”, and the in-editor product page lists `DESIGN.md` and `blog.csv`). No official source found for a Framer `docs` command.

> “Read this local JSON file, create the missing CMS items, and report any records you skipped.”

https://www.framer.com/help/articles/what-you-can-do-with-local-agents/

### C15 Context

Documented as the client keeping its own files, scripts, and skills between tasks. No official source found for a Framer context window that persists on the CLI side.

> “A task depends on a local script or command-line tool, such as an existing content importer.”

https://www.framer.com/help/articles/what-you-can-do-with-local-agents/

### C16 Skills

Documented for external agents as installed skills, which is why the local CLI remains supported.

> “External Agents remain supported through the local @framer/agent CLI bridge and installed skills, including for localization workflows.”

https://www.framer.com/help/articles/use-external-agents-with-framer/

> “Use External Agents if you need localization support or depend on the existing local CLI and installed skills.”

Same page.

No official source found for `SkillNode`.

### Fontshare row

Fontshare is documented as fonts inside Framer’s font picker, since 4 July 2023. No official source found for a CLI font-search tool that covers Fontshare, Google Fonts, and custom fonts.

> “All of the Fontshare fonts are now available directly within Framer. Select a Text Layer, head over to the Font Picker…”

https://www.framer.com/updates/fontshare

Plugin `getFonts` is a different surface, and it excludes custom fonts:

> “Get all available fonts.”

> “Note: Custom fonts are not available to plugins.”

https://www.framer.com/developers/reference/plugins-get-fonts

---

## Server API capabilities

### S1 Headless connection

Documented.

> “You can update and publish your Framer projects with a simple script from any server at any time, without opening the Framer project from a client.”

https://www.framer.com/developers/server-api-introduction

> “These keys authenticate your script as the user who created them, and are bound to a specific project.”

> “You can generate a new API key by going to the General section in Site Settings for a project.”

https://www.framer.com/developers/server-api-quick-start

```
import { connect } from "framer-api"
const framer = await connect(projectUrl, process.env.FRAMER_API_KEY)
await framer.disconnect()
```

Same page. `using` can replace the manual `disconnect` on TypeScript 5.2+.

### S2 Read CMS collections

`getManagedCollections` is documented on the Plugin API, and the Server API says it shares most Plugin API methods.

> “Retrieve Collections that are managed by the current Plugin.”

> “Only Collections created or controlled by your Plugin appear in this list.”

https://www.framer.com/developers/reference/plugins-get-managed-collections

That is narrower than “all managed CMS collections of the project” if “managed” is read as every CMS collection. Collections the current key does not control are excluded.

All collections, managed and unmanaged, are a different method:

> “Get all Collections in the project, both managed and unmanaged.” (`getCollections`)

https://www.framer.com/developers/reference/plugins-get-collections

### S3 Write CMS items

`addItems` is documented on the Plugin API. The Server API’s “shares most methods” sentence is the bridge, not a separate Server API page for `addItems`.

Method reference:

> “Add new items to this Collection, or update existing ones if their IDs match.”

> “If an `id` is provided and matches an existing item, that item will be updated. Items without an `id` are created as new records. `slug` should be unique.”

https://www.framer.com/developers/reference/plugins-collection-add-items

The CMS guide, which is the managed-collection walkthrough, says both id and slug are required:

> “Each item has a required `id` and `slug`. The data for the custom fields has to be added via `fieldData`.”

> “The `addItems` method can be used for both adding new items as well as updating existing ones.”

https://www.framer.com/developers/cms

Those two pages disagree on whether `id` is required for a new item. Both say the slug is part of the item input. Neither page is an Agent page.

### S4 Publish a preview

Documented on the Server API.

> “Publish a new preview link”

`framer.publish(): Promise<{deployment: { id: string }}`

https://www.framer.com/developers/server-api-reference

The quick start prints `{ deployment, hostnames }`.

https://www.framer.com/developers/server-api-quick-start

The Plugin API page, which the Server API points at for shared methods, qualifies the target:

> “On a branch, this updates the branch deployment without affecting production. On the main branch, this publishes to staging when staging is enabled; otherwise, it publishes directly to production.”

https://www.framer.com/developers/reference/plugins-publish

So `publish` is not always “a new preview link” on main when staging is off.

### S5 Deploy to production

Documented.

> “Promote a published link to production”

`framer.deploy(deployment.id)`

https://www.framer.com/developers/server-api-reference

The Plugin API names the same idea as deploying to custom domains:

> “Deploy a published version to custom domains.” (`deploy`)

https://www.framer.com/developers/reference

### S6 Track changes

Documented.

> “Get the paths of pages that have changed between versions”

`framer.getChangedPaths(): Promise<{ added: string[], removed: string[], modified: string[] }`

https://www.framer.com/developers/server-api-reference

An extra method on the same page, not in the matrix: `getChangeContributors(fromVersion?, toVersion?)`.

### Server API notes that qualify several rows

> “The Server API is not in any way transactional. It is possible that your script may error part way through…”

> “Your code runs in a true v8 sandbox on the server … as well as a full DOM API so we can offer advanced features like image exports.”

> “The Server API uses streaming WebSockets, so it works well for batch processing or LLMs.”

https://www.framer.com/developers/server-api-faq

The introduction’s sync example:

> “Automatically sync your Notion database to your site CMS (and publish a new version).”

https://www.framer.com/developers/server-api-introduction

That is a stated use case for a script you write. It is not a built-in Notion connector on the Server API.

---

## Canvas features and access

### E1 Live canvas view and selection

In-editor Agent, documented:

> “The Agent reads your current canvas…”

> “Once the section is created, select it on the canvas before sending your next prompt. This activates the context tool and tells the Agent to focus only on the selected area.”

https://www.framer.com/help/articles/how-to-use-agents/

> “Contexts. Select layers on the canvas and add them as context to your chat.”

https://www.framer.com/agents/

That page contradicts a blanket claim that the in-editor Agent does not see the canvas or the selection.

Local CLI and MCP, documented as working while the editor can be used afterwards for review:

> “Open Framer to review changes on the canvas.”

https://www.framer.com/help/articles/what-you-can-do-with-local-agents/

> “Does Framer need to stay open? No. Once connected, your agent can work with projects your Framer account can access while the editor is closed. Open Framer to review the result.”

https://www.framer.com/help/articles/what-you-can-do-with-framer-mcp/

The MCP answer is about the editor being closed. It does not say what project data the agent can read.

Plugin selection, a different surface:

> “Get the current selection.” `framer.getSelection(): Promise<CanvasNode[]>`

https://www.framer.com/developers/reference/plugins-get-selection

No official source found that says the local CLI cannot read the user’s selection. The external-agent “cannot currently” list does not mention selection. See CL5.

### E2 Hands-on drawing

No official source found that says the Agent or the CLI cannot drag layers or use the pen tool.

Plugin canvas APIs that are documented include `createFrameNode`, `addText`, `removeNodes`, and `cloneNode`.

https://www.framer.com/developers/reference

https://www.framer.com/developers/nodes

The product page says the person can take over on the canvas:

> “Every edit shows up on the canvas where you can tweak it, undo it, or take over by hand.”

https://www.framer.com/ai/

### E3 Platform administration

Documented for external agents, and only for part of the matrix list:

> “External agents cannot currently: Update some site or project settings like project names and domains.”

https://www.framer.com/help/articles/use-external-agents-with-framer/

No official source found, in that article or the in-editor Agent articles, for a ban on billing, plans, team members, permissions, integrations, plugins, A/B tests, rewrites, proxies, custom headers, or static files.

The interface lesson describes where a person manages those areas. It is not an agent limitation:

> “Settings covers domains, redirects, versions, and plans.”

https://www.framer.com/academy/lessons/framer-interface

---

## Framer AI limitations

### L1 Restricted local file uploads

The help article and the product page document attaching the user’s images and other files to the prompt. That qualifies a claim that files cannot be uploaded from the user’s computer.

> “When your design requires specific assets, attach them directly to your prompt… Logos, product images, team photos, background illustrations, marketing graphics.”

https://www.framer.com/help/articles/how-to-use-agents/

> “References. Upload images, files, or URLs…”

File names shown there include CSV, Markdown, JSON, TSX, PNG, and MP4.

https://www.framer.com/agents/

No official source found that limits image sources to attachments, Unsplash, and public URLs.

Plugin image upload is a different surface:

> “Upload an image without assigning it to a property.” `framer.uploadImage(image: NamedImageAssetInput | File)`

https://www.framer.com/developers/reference/plugins-upload-image

### L2 Restricted font uploads

No official source found that the Agent cannot upload a font file.

What is documented is the manual upload path, and which libraries already exist:

> “If your preferred typeface isn’t available, you can upload custom font files and use them throughout your project.”

Steps: select a text layer, open the font picker, Custom tab, Upload Fonts, choose a file. “For the best performance, use the `.woff2` file format.”

https://www.framer.com/help/articles/how-to-add-custom-fonts/

> “Framer includes a wide range of built-in fonts and provides access to Google Fonts and Fontshare.”

Same page.

Plugin `getFonts` says “Custom fonts are not available to plugins.” That does not say the Agent cannot apply a font that is already uploaded.

https://www.framer.com/developers/reference/plugins-get-fonts

### L3 Cannot delete pages

No official source found that the Agent cannot delete a page, or that deletion must be done by the user.

`WebPageNode.remove` exists on the Plugin API. See C3.

### L4 Limited branch control

The branching lesson contradicts “cannot create branches” for the in-editor Agent when the prompt starts on Main:

> “The Agent also creates a branch automatically when you run a prompt from Main.”

Creating and renaming by hand is also documented, as a person using the branch menu:

> “Open the branch menu beside the project name, select the plus button, and rename the new branch…”

https://www.framer.com/academy/lessons/branching-explore-variations-safely

Preview and merge are documented as user actions on that page. See C12.

Framer MCP, a different tool, documents asking the agent to create a branch:

> “Ask your agent to create a Framer branch and make changes there.”

https://www.framer.com/help/articles/what-you-can-do-with-framer-mcp/

No official source found that says the in-editor Agent can or cannot switch branches on request.

### L5 Limited memory across sessions

The help article documents refinement inside the current session. It does not say that a new session remembers the previous one, and it does not state a loss of detail during long tasks.

> “You can continue prompting within the same session to refine, expand, or update what has already been created.”

https://www.framer.com/help/articles/how-to-use-agents/

Skills are the documented way to reuse instructions later. See C16.

> “Start a new one for each task to keep the agent focused.”

https://www.framer.com/agents/

### L6 CMS field types cannot be changed directly

The CMS guide documents the opposite for a managed-collection plugin: the type can change while the id stays.

> “You can change the type of a field while reusing the existing `id`, Framer will take make sure that won't result in any errors.”

https://www.framer.com/developers/cms

The in-editor Agent product page includes this prompt:

> “Move every item from the ‘News’ collection into ‘Articles’, and convert the Category text field into a dropdown using its existing values.”

https://www.framer.com/agents/

That is a suggested prompt, not a method reference. It does not support the limitation as written. No official source found for “only with approval” on a field-type change.

### L7 Cannot create or edit slug fields

The Plugin API and the Agent product page both treat slug as a field you supply.

CMS guide: “Each item has a required `id` and `slug`.”

https://www.framer.com/developers/cms

`addItems`: “`slug` should be unique.”

https://www.framer.com/developers/reference/plugins-collection-add-items

Agent prompt: “Create a Blog CMS collection with fields: Title, Slug, Author…” and “Import this CSV file into the Blog collection and match columns to the CMS fields Title, Slug…”

https://www.framer.com/agents/

No official source found that says slugs are generated automatically and cannot be edited. The two API pages disagree on whether `id` is required for a new item. See S3.

### L8 No CMS sync plugins

The limitation says the Agent cannot connect to CMS sync plugins such as Notion or Airtable.

What is documented:

- A Notion marketplace plugin that syncs Notion databases to the Framer CMS.

> “The Notion plugin for Framer allows you to connect your Notion databases to Framer CMS…”

https://www.framer.com/marketplace/plugins/notion/

- Connectors, which let the in-editor Agent use Notion. That is the Agent reading and editing Notion, not the Notion CMS plugin.

> “Framer Connectors are integrations that let Framer’s AI agent find information and take action through external tools, without leaving Framer.”

> “Notion. Search and edit pages.”

https://www.framer.com/connectors

- The Server API introduction lists a Notion-to-CMS sync as something you can script.

> “Automatically sync your Notion database to your site CMS (and publish a new version).”

https://www.framer.com/developers/server-api-introduction

No official source found for an Airtable connector or for a claim that the Agent cannot use CMS sync plugins.

### L9 Restricted web fetching

No official source found for the stated limits (public text, HTML, or JSON only; no private APIs; no login-protected content; no binary files) on the in-editor Agent.

Connectors qualify a blanket private-access ban for the in-editor Agent, because authorized tools are the point of the feature:

> “You choose which tools to connect and what access to grant.”

https://www.framer.com/connectors

The local CLI page says the client may use APIs and local files, depending on that client. See C10 in the CLI section. MCP clients can do the same, “depending on that client’s connections.”

https://www.framer.com/help/articles/what-you-can-do-with-local-agents/

### L10 Large imports may need batching

No official source found for an Agent time or size limit that forces batching.

The Server API FAQ says the socket suits batch work, and that a script can fail part way through because the API is not transactional.

> “The Server API uses streaming WebSockets, so it works well for batch processing or LLMs.”

> “The Server API is not in any way transactional.”

https://www.framer.com/developers/server-api-faq

The Agent help article recommends one section at a time. That is guidance, not a documented import limit.

> “For the best results, start by generating a single section instead of an entire page.”

https://www.framer.com/help/articles/how-to-use-agents/

### L11 Approval required for dependent destructive changes

No official source found for a rule that the Agent refuses to publish, merge, or delete dependent content without explicit approval.

What is documented is advice to the user to review before publishing:

> “The Agent should not make the final design or publishing decision for you.”

> “Keep publishing separate from editing so you can revise or reject changes before visitors see them.”

https://www.framer.com/academy/lessons/framer-agents-generation-layout-style

Plugin `publish` tells the plugin author to check permission first:

> “Check `framer.isAllowedTo("publish")` before calling this method.”

https://www.framer.com/developers/reference/plugins-publish

### L12 Image request limit of 10

No official source found for a ten-image limit.

---

## Framer AI CLI limitations

### CL1 Cannot change page paths

No official source found for this restriction on the local CLI or Framer MCP.

The local CLI page documents creating pages and applying redirects. It does not mention paths.

https://www.framer.com/help/articles/what-you-can-do-with-local-agents/

Plugin API, different surface: `WebPageNode.path` is “The relative path to the WebPage”, type `string | null`.

https://www.framer.com/developers/reference/plugins-web-page-node-path

The traits reference lists `path` as a WebPageNode trait and describes traits as properties that can be read or edited. It does not include an example that writes a new path.

https://www.framer.com/developers/reference-legacy/plugins-traits

Redirects, which the CLI articles do document, are also a Plugin API:

> “Add new redirects or update existing ones if their IDs match.”

`from` can contain `*`, and captured groups are `:1`, `:2`, and so on. The call throws when the user lacks Site Settings permission, when the plan has no Redirects, or when the project already has 2500 redirects.

https://www.framer.com/developers/reference/plugins-add-redirects

### CL2 Component from layer uncertain

No official CLI or MCP page found for this operation. The in-editor Agent lesson remains the only page that states it. See C4.

### CL3 Limited code override assignment

Documented for external agents.

> “External agents cannot currently: … Assign overrides to nodes.”

https://www.framer.com/help/articles/use-external-agents-with-framer/

The same article says external agents can still do design and content edits, and the code-override guide says a person applies an override from the property panel.

https://www.framer.com/developers/overrides-introduction

The sentence does not mention Framer MCP or the in-editor Agent.

### CL4 No branch merge

No official source found that says the local CLI or Framer MCP has no merge API.

The MCP page assumes a person merges in Framer after the agent has worked on a branch. See C12 in the CLI section.

`Branch.merge` exists on the Plugin API. That does not establish or remove a CLI merge command.

https://www.framer.com/developers/reference/plugins-branch-merge

Plugin `publish` on a branch “updates the branch deployment without affecting production.”

https://www.framer.com/developers/reference/plugins-publish

### CL5 No access to the editor selection

Documented for the in-editor Agent that selection is an input. See E1.

No official source found that says the local CLI cannot see the current selection or the screen. The external-agent “cannot currently” list names project settings, override assignment, and analytics. Selection is not on that list.

https://www.framer.com/help/articles/use-external-agents-with-framer/

Plugin `getSelection` does not prove the CLI can call it.

---

## Shared limitations

### SL1 No live canvas view

Contradicted for the in-editor Agent by the help article quoted under E1: “The Agent reads your current canvas.”

For the local CLI and Framer MCP, the docs say you open Framer to review the canvas, and MCP can run while the editor is closed. They do not say “neither tool sees the canvas” as a shared rule, and they do not mention screenshot capture by either agent.

### SL2 No hands-on drawing

No official source found. See E2.

SVG can be inserted through the Plugin API as an `SVGNode`, which is a node type in the nodes guide, not a pen tool.

https://www.framer.com/developers/nodes

### SL3 Limited platform administration

Partly documented, and only for external agents: project names and domains are examples of settings they cannot update. The rest of the matrix list has no matching sentence. See E3.

The in-editor Agent articles do not carry that “cannot currently” list.

### SL4 No localization setup

Three different statements exist, for three different tools.

Local CLI, existing locales and translations, documented:

> “Localization: work with existing locales, update translations, and flag missing or uncertain localized content for review.”

https://www.framer.com/help/articles/what-you-can-do-with-local-agents/

> “Update the Spanish translations of the home page to use a more relaxed tone.”

https://www.framer.com/help/articles/use-external-agents-with-framer/

Framer MCP, localization absent at launch:

> “Localization support is not available in Framer MCP at launch.”

https://www.framer.com/help/articles/what-you-can-do-with-framer-mcp/

Plugin API, update translations. The reference index lists `getLocales`, `getDefaultLocale`, `getActiveLocale`, `getLocalizationGroups`, and `setLocalizationData`. No `createLocale` appeared in that index.

> “Update localization data.” (`setLocalizationData`)

https://www.framer.com/developers/reference/plugins-set-localization-data

> “Plugins can support the `localization` mode to run within Framer’s localization view.”

https://www.framer.com/developers/plugins-localization

No official source found that says the in-editor Agent cannot configure localization, or that creating a locale is unsupported. The local CLI pages say “existing locales” and do not describe creating one.

### SL5 No undo through Framer history

No official source found that says an agent cannot call Framer’s history.

What is documented is the person undoing on the canvas:

> “You can review, edit, undo, or refine the work on the canvas.”

https://www.framer.com/academy/lessons/framer-agents-generation-layout-style

> “Every edit shows up on the canvas where you can tweak it, undo it, or take over by hand.”

https://www.framer.com/ai/

Branches are the documented way to keep Main unchanged. See C12.

### SL6 Model context-window limit

No official source found for a context-window size, for any model, in the Framer agent docs.

The product page says you can choose a model:

> “Models. Choose GPT, Sonnet, Opus, or Fable depending on the task.”

https://www.framer.com/agents/

The practical guidance that is documented is a new chat per task, section-by-section prompts, and skills or local files for instructions you want again. See C15, C16, and L5.

---

## Claims with no official source in this search

These rows were checked. No Framer page found states them. That is not evidence that the feature or the limit exists.

- In-editor Agent captures screenshots of pages, sections, variants, or public sites (C1).
- In-editor Agent font search, and CLI font search covering Fontshare, Google Fonts, and custom fonts (C1, Fontshare row).
- In-editor Agent loads internal how-to guides (C1).
- In-editor Agent JavaScript tool, selective layer reads, and a store between script runs (C2, C2.7).
- Agent or CLI returns a measured rect as data (C2.2 is Plugin API only).
- Agent or CLI lists components and icons, or extracts a style inventory (C2.3, C2.4).
- Agent or CLI flattens an instance, or copies a library component into the project, including the confirmation prompt (C5, C6).
- Agent searches Unsplash, or has a separate image viewer (C8, C9).
- Agent asks multiple-choice clarification questions (C11).
- A `docs` command, and `SkillNode` (C14, C16).
- Agent cannot upload local files, cannot upload fonts, cannot delete pages (L1, L2, L3).
- A ten-image request limit (L12).
- CLI cannot change a page path (CL1).
- CLI or MCP has no merge API (CL4).
- CLI cannot see the editor selection (CL5). The cannot-do list does not mention it.
- Neither tool can draw with the pen (E2, SL2).
- The full administration list in SL3, beyond project names and domains for external agents.
- An agent-invoked history undo (SL5).
- A documented context-window size (SL6).
- A `createLocale` method. The localization reference index that was retrieved lists read and update calls, not a create call.
