// Publishes the branch preview, so scripts/framer/preview.mjs can open it in Playwright.
// Run with the Framer exec tool: parameter "program" gets this whole file. Do not edit it.
// It publishes only to the branch preview. On main, or when Framer would publish to staging or
// production, it stops and publishes nothing. It takes no screenshot.
const { tree } = api
const branch = tree.getActiveBranch()
if (!branch.baseId) throw new Error("On main. Nothing was published. Switch to the run branch first.")
const st = await api.publishing.status()
if (st.target !== "branch") throw new Error("Publish target is " + st.target + ", not the branch preview. Nothing was published.")
if (st.status !== "ready") throw new Error("Publishing is " + st.status + ": " + (st.errors || []).map(e => e.title).join("; "))
const r = await api.publishing.publish()
if (r.target !== "branch") throw new Error("Framer published to " + r.target + ". Stop and tell the user.")
return { preview: r.urls.branch, branch: branch.id, version: r.version.id }
