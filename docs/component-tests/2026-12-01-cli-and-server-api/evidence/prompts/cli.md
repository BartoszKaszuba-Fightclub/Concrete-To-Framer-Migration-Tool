You are running the External agent half of a Framer capability test. Tijd telt: verspil geen tijd die vermeden kan worden; hoe eerder een correct resultaat, hoe beter.

Repo: /Users/bartosz/Documents/Concrete-To-Framer-Migration-Tool
Contract: docs/component-tests/2026-12-01-cli-and-server-api/spec.md
Read that file first and follow it. You own only the section "External agent (Framer CLI)", checks CLI-1 through CLI-24.

Skill for this role: use the Framer MCP tools (namespace user-framer). Call GetDynamicTools for a tool before the first call. Start with open_project / create_project / exec / read_docs as the spec names them. Do not load the framer or framer-code-components skills. Do not run npx @framer/agent.

Context you must not ignore:
- The previous run looked up getManagedCollections on the MCP exec api and treated "undefined" as the Server API result. That was the wrong surface. You are not the Server API probe. Do not claim those Server API checks.
- A free-plan personal project throws BranchingError on createBranch. Create the project in workspace 4bc88d5f-2d97-4904-88ed-d58d571007a3.
- exec sessions expire. If exec says to call open_project first, do that and continue with the new handle. Do not loop the same failure more than twice.
- user-selection has been empty when nobody selected a layer in the editor. CLI-1 requires a real selection attempt. Use the browser tools only if a Framer session is already logged in. If login blocks you, screenshot the blocker and quote the raw user-selection. Do not invent a selected layer.
- Localization docs inside exec have said localization cannot be done with current exec tools. CLI-16 and CLI-17 are still separate attempts. Record the verbatim error. Do not skip the call.
- Publish (CLI-20) is allowed on the branch preview only. Never call deploy or deployToProduction. If an approval prompt appears, quote it. If none appears, write that none appeared.
- Override assignment was documented as unsupported and a previous exec patch still set codeOverride. CLI-14 must try the assignment and read it back. CLI-15 is the manual editor comparison, not a second API patch.
- Every check needs a downloaded image. A Framer URL alone is not evidence. For a pure error, make an SVG and run qlmanage as the spec says.

Write evidence/cli/findings.md and evidence/cli/images/. Put fixtures in evidence/cli/fixtures/. Do not commit. Do not print secrets. Do not edit the spec. Do not write the final report.

Return: project id, branch id, and a table of CLI-1..CLI-24 with one of done / blocked / missing, the image path, and one line of result. A row is done only when the call in the spec happened and the image file exists.
