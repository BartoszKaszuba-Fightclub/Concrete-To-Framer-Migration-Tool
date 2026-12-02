#!/usr/bin/env node
// Hook: blocks a Framer program that takes a screenshot, and a screenshot from a Playwright or browser
// MCP tool, before it runs. Rule and reason: .cursor/SKILLS/SCREENSHOTS.md. The Framer exec tool puts
// every screenshot into the agent's context as an image; an image with extreme dimensions ends the
// chat ("Invalid Image", zeppelin-cat section 10, 1 December 2026).
//
// Wired in .claude/settings.json (Claude Code, PreToolUse, also inside subagents) and in
// .cursor/hooks.json (Cursor, beforeMCPExecution). Reads the tool call as JSON on stdin.
//   Claude Code: prints a PreToolUse "deny" decision; prints nothing to allow.
//   Cursor: prints { permission: "deny" | "allow", ... }.
// The Cursor input and output fields are not confirmed against Cursor's docs (they redirected
// off-host on 1 December 2026), so this script reads both shapes and never blocks on bad input.

let raw = "";
for await (const c of process.stdin) raw += c;
let ev = {};
try { ev = JSON.parse(raw || "{}"); } catch { ev = {}; }

const claude = !!ev.hook_event_name;
const tool = String(ev.tool_name || ev.toolName || ev.tool || "");
let input = ev.tool_input ?? ev.toolInput ?? ev.input ?? ev.arguments ?? {};
if (typeof input === "string") { try { input = JSON.parse(input); } catch { input = { program: input }; } }
const program = typeof input.program === "string" ? input.program : "";

// A Framer program: any exec tool whose input has a "program". A screenshot call in it, in any form.
const shotCall = /\bscreenshot\s*\(|\[\s*["'`]screenshot["'`]\s*\]|\{\s*[^}]*\bscreenshot\b[^}]*\}\s*=\s*(api|tree|api\.tree)\b/;
const framerShot = /exec/i.test(tool) && program && shotCall.test(program.replace(/\/\/[^\n]*/g, "").replace(/\/\*[\s\S]*?\*\//g, ""));
// A picture from a Playwright or browser MCP tool (Cursor's playwright server: browser_take_screenshot).
const mcpShot = /playwright|browser/i.test(tool + " " + (ev.server || ev.server_name || "")) && /screenshot/i.test(tool);

const why = framerShot
  ? "This Framer program takes a screenshot (tree.screenshot or api.screenshot). Not allowed: the exec tool puts every screenshot into your context as an image, and an image with extreme dimensions ends the chat. Remove the screenshot call. Publish the branch preview (scripts/framer/publish-preview.js) and measure or picture it with `node scripts/framer/preview.mjs`. See .cursor/SKILLS/SCREENSHOTS.md."
  : mcpShot
    ? "Screenshots from a Playwright or browser MCP tool are not allowed here: the image goes into your context. Use `node scripts/framer/preview.mjs`, which saves pictures to files and prints sizes. See .cursor/SKILLS/SCREENSHOTS.md."
    : null;

if (claude) {
  if (why) process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: why } }));
  process.exit(0);
}
process.stdout.write(JSON.stringify(why
  ? { permission: "deny", userMessage: "Blocked: a screenshot through Framer or a browser tool (see .cursor/SKILLS/SCREENSHOTS.md).", agentMessage: why, user_message: "Blocked: a screenshot through Framer or a browser tool.", agent_message: why }
  : { permission: "allow" }));
process.exit(0);
