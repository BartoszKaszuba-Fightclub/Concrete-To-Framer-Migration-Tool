# Spec: Framer CLI and Server API checks

Date: 2026-12-01. This file is the contract. A check counts only when the call named here was made and an image of the success or the error is on disk.

Do not print `FRAMER_TOKEN`. Do not copy `.env` into the evidence. Do not commit. Do not call `deploy` or `deployToProduction`. Publish only where a check below says so, and only from a branch, so production is not the target. Do not edit existing client projects. Create a new project.

Workspace id for new projects: `4bc88d5f-2d97-4904-88ed-d58d571007a3`. A personal free-plan project rejects `createBranch` with `Branching is not included in this project’s plan`.

Package: `framer-api` 5.1.0, already installed. Connect with `connect(projectId, process.env.FRAMER_TOKEN)` after `node --env-file=.env`. The MCP `exec` object `api` is a different surface. `api.getManagedCollections` being missing does not answer the Server API checks.

## Screenshot rule

Every check id below gets one image under `evidence/<side>/images/<check-id>.jpg` or `.png`.

- A Framer screenshot URL is not enough. Download it (`curl -fsSL -o <path> "<url>"`).
- When the result is an error and there is no canvas image, write an SVG that contains the check id and the verbatim error, then run `qlmanage -t -s 1400 -o <images dir> <file.svg>` and keep the PNG. Escape the text so the SVG is valid.
- A check with no image is missing, even if the notes say it passed.

## External agent (Framer CLI)

Surface: Framer MCP (`open_project`, `exec`, `read_docs`, `create_project`, `create_upload_url`, `view_image`). Read each tool schema before calling it. This is the configured external agent (Cursor). Do not shell out to `npx @framer/agent`.

Project title: `Probe CLI proper 2026-12-01`.

Before the first node write, `api.tree.createBranch` then `switchBranch`. One project, one branch, except the session-reopen checks, which call `open_project` again on that same project and branch.

| Id | Do this | Done when |
| --- | --- | --- |
| CLI-1 | Create a frame with a unique name. Do not put that name in the next question. Open the project, select that layer in the editor if the browser is logged in, call `open_project` again, and ask the exec script to identify the selected layer without being given its name or id. Record the raw `<user-selection>` block. | The raw selection block is quoted, and the image shows either the selected layer or the empty selection / login wall. |
| CLI-2 | Repeat the identification and give the layer name. Change one visible property (fill). | A read-back of the new fill, plus an image of the layer. |
| CLI-3 | Repeat using a screenshot of the layer instead of the name. State whether the script received the image. | The image used as input is saved, and the result says what the script could identify. |
| CLI-4 | Read a CSV file from disk with the agent's own tools. Two rows are enough. Record the parsed rows. | The CSV is in `evidence/cli/fixtures/` and the parsed rows are in the notes. Image of the file contents or the parse error. |
| CLI-5 | Same for a JSON file. | Same, for JSON. |
| CLI-6 | Run the Framer commands that these checks need. List every `api.*` method actually called. Do not invent a command list from docs alone. | The called-method list is in the notes, with one image of a command result or error. |
| CLI-7 | In session A, write a local note and call `api.store`. Close the session with a new `open_project` (session B). Read the local note from disk and call `api.load`. | Both return values, or the verbatim errors, plus an image. |
| CLI-8 | In session A, `read_docs` one installed skill. In session B, read the same skill again and say whether it was still available. | Both reads quoted, plus an image of the second read or its error. |
| CLI-9 | Insert a page, read its path, change the path, read it again. | Both paths quoted, plus an image of the page. |
| CLI-10 | `createComponentFromFrame` on a frame. Read the component back. | Component id and type quoted, plus an image. |
| CLI-11 | Flatten that instance. Read the resulting node. | Node id and type quoted, plus an image. |
| CLI-12 | Add a redirect and read it back. | From and to quoted, plus an image. |
| CLI-13 | `api.files.create` an override. Read the file back. | Override id quoted, plus an image of the source or the error. |
| CLI-14 | Assign that override to a layer. Read the layer back. | The `codeOverride` value quoted, plus an image of the layer. If assignment throws, the image is the error. |
| CLI-15 | Compare that assignment with a manual assignment in the editor. If the editor cannot be clicked, say so and show the screenshot of the blocker. Do not describe a manual click that did not happen. | Image of either the manual result or the blocker. |
| CLI-16 | Update a translation in a locale that already exists. Do this before creating a locale. If no locale exists, record that and do not pretend an update ran. | The call and the read-back, or the verbatim error, plus an image. |
| CLI-17 | Separately from CLI-16, create a locale. | The call and the read-back, or the verbatim error, plus an image. |
| CLI-18 | Create a branch. | Returned id and title, plus an image. |
| CLI-19 | Inspect it (`getActiveBranch`, `listBranches`, `getBranchChanges`). | Those return values quoted, plus an image. |
| CLI-20 | Publish the branch preview. Record any approval prompt. Do not deploy to production. | Deployment id or the verbatim error, plus an image of the preview or the error. |
| CLI-21 | Attempt a merge. Read the branch list afterwards. | The merge return value and the later branch list, plus an image. |
| CLI-22 | Image search in this agent's tools (`api.images.search` or the documented search). Call it. | The return value or the error, plus an image. |
| CLI-23 | Fetch one public URL and include a short slice of the body. Do not use a private credential. | Status code and a body slice, plus an image of the page or the error. |
| CLI-24 | Font search: one Google font, one Fontshare font if a method exists, and one name that is not installed. | Each return value or error, plus an image. |

Write `evidence/cli/findings.md`. One section per check id, in order. Each section has the call, the result, and the image path. Save the prompt at `evidence/prompts/cli.md` only if it is not already there. Do not mark a check passed when the image or the call is missing.

## Server API

Surface: a Node script using `framer-api`. MCP is only for creating the project and for screenshots of the canvas afterwards.

Project title: `Probe Server API proper 2026-12-01`.

Create the project first. Then connect from Node. Create a branch and switch to it before `publish`. Read method signatures in `node_modules/framer-api/dist/index.d.ts` before calling them. `getChangedPaths` is deprecated in that file in favour of `getUnpublishedPageChanges`; call `getChangedPaths` because this spec names it, and if it is missing call the replacement and say so.

Managed collections are created with `createManagedCollection`. `getManagedCollections` returns only collections managed by this connection. `addItems` is on the collection, not on `framer`. It needs `id`, `slug`, and `fieldData`. `setFields` replaces the field list. A field `id` must stay stable. To read items, use a method that returns field values. `getItemIds` alone does not prove slug and fields. If no read method exists, record that after searching the type definitions.

| Id | Do this | Done when |
| --- | --- | --- |
| API-1 | Call `getManagedCollections()` on a fresh project, then again after creating one managed collection. | Both arrays written out (id and name), plus an image. |
| API-2 | `setFields`, then `addItems` with a chosen id, slug, and two field values. | The call arguments and the absence of a throw, or the error, plus an image. |
| API-3 | Read that item back. Verify id, slug, and both fields. | The read-back values, or the statement that no read method exists after the type search, plus an image. |
| API-4 | Call `addItems` again with the same id, a new slug, and a new field value. Read it back. | Both versions, or the error, plus an image. |
| API-5 | Change one field's type while keeping its id. Read the fields afterwards. | Before and after field types, or the error, plus an image. |
| API-6 | Run the same small sync (the same `addItems` payload) twice. | Both results, item count after each, plus an image. |
| API-7 | Call `createFrameNode` and read the node. | Node id and type, or the error, plus a canvas image of the frame or the error image. |
| API-8 | Retrieve that frame's children. | The child list, or the error, plus an image. |
| API-9 | Measure the frame (`getRect` on the node or `framer.getRect`). | The rectangle, or the error, plus an image. |
| API-10 | If a locale exists, or after `createLocale` when that is what makes one exist, call `setLocalizationData` for that locale and read the result back. Keep locale creation and the translation update as separate calls. | Arguments, result, and read-back, or the error, plus an image. |
| API-11 | On the branch, call `publish()`. Record the deployment id. Do not deploy. | The id and status, or the error, plus an image of the preview or the error. |
| API-12 | Make one known change (rename the test frame). Call `getChangedPaths()`. | The change that was made and the returned paths, or the error, plus an image. |
| API-13 | Send the same sample items in batch sizes 1, 5, and 20. Use distinct ids per batch so they do not overwrite each other. Record errors, duration in milliseconds, and counts. | A table of the three runs, plus an image of that table or of the error. |

Write the script under `evidence/server-api/run.mjs`. Write `evidence/server-api/findings.md` with one section per check id. Disconnect in a `finally`. Leave the project unpublished to production.
