#!/usr/bin/env node
// Hook: lets Claude change only this project's own git repository. Reading other repositories is allowed.
// Wired as a PreToolUse hook in .claude/settings.json (the main session installs it).
// Reads the tool call as JSON on stdin. Prints a "deny" decision, or nothing to allow.
// Not covered:
// - A script or program that writes into another repository from inside itself (npm/make scripts).
// - awk or sed code that writes a file (sed "w file", awk print > file): both count as readers.
// - A script run by file name, and interpreter code without a literal "/" path.
// - A variable that is never set counts as empty; wrapper options that take a value (nice -n, sudo -u) are read as the program.
// - Folder checks look at most 4 levels deep and 3000 folders.
// - MCP tools other than the ones wired for this hook (Bash, terminal, Edit/Write, session tools).
// - A crash (exit 1) or broken JSON lets the call go through.
// - It only holds for Claude Code in this project.

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const OWN_NAME = "BartoszKaszuba-Fightclub/Concrete-To-Framer-Migration-Tool";
const LIT = "\u0001"; // stands for a "$" that came from quotes, so it does not start a variable
let E = null; // settings of this run: ownRoot, ownName, home, tmp (set by decide)

const under = (p, dir) => p === dir || p.startsWith(dir.endsWith("/") ? dir : dir + "/");
const lit = (s) => s.replaceAll("$", LIT);
const exists = (p) => fs.existsSync(p);

// Resolves links on the deepest part of p that exists.
function realish(p) {
  const rest = [];
  let cur = path.resolve(p);
  for (;;) {
    try {
      return path.join(fs.realpathSync(cur), ...rest);
    } catch {
      const up = path.dirname(cur);
      if (up === cur) return path.resolve(p);
      rest.unshift(path.basename(cur));
      cur = up;
    }
  }
}

// Like realish, but the last part is not followed: rm of a link removes the link itself.
const parentReal = (p) => path.join(realish(path.dirname(p)), path.basename(p));

// The folder with a .git entry at p or above it, or null.
function repoOf(p) {
  for (let d = p; ; d = path.dirname(d)) {
    if (exists(path.join(d, ".git"))) return d;
    if (path.dirname(d) === d) return null;
  }
}

// True for this project's own repository, or one of its worktrees.
function isOwnRoot(root) {
  if (root === E.ownRoot) return true;
  try {
    const m = fs.readFileSync(path.join(root, ".git"), "utf8").match(/^gitdir:\s*(.+)$/m);
    return !!m && under(path.resolve(root, m[1].trim()), path.join(E.ownRoot, ".git", "worktrees"));
  } catch {
    return false;
  }
}

// True when p is inside a repository that is not ours. Repositories in the temp folder count as local.
// A link is judged by the folder that holds it, not by its target: removing the link removes no file of the target.
function isLink(p) {
  try {
    return fs.lstatSync(p).isSymbolicLink();
  } catch {
    return false;
  }
}
function isOther(p) {
  const root = repoOf(isLink(p) ? path.dirname(p) : p);
  return !!root && !isOwnRoot(root) && !under(root, E.tmp);
}

// True when a repository that is not ours sits at most 4 folders below dir. Stops at the first one.
function containsOther(dir) {
  let level = [dir], seen = 0;
  for (let depth = 0; depth < 4 && level.length; depth++) {
    const next = [];
    for (const d of level) {
      let entries = [];
      try { entries = fs.readdirSync(d, { withFileTypes: true }); } catch { continue; }
      for (const e of entries) {
        if (!e.isDirectory() || e.name === "node_modules" || e.name === ".git" || ++seen > 3000) continue;
        const sub = path.join(d, e.name);
        if (!exists(path.join(sub, ".git"))) next.push(sub);
        else if (isOther(sub)) return true;
      }
    }
    level = next;
  }
  return false;
}

// The owner/name a GitHub address points to, or null.
function repoName(url) {
  const m = String(url).replace(/\.git\/?$/i, "").replace(/\/+$/, "").match(/(?:^|[\/@])github\.com[:\/](.+)$/i);
  return m ? m[1] : null;
}
const isOwnRepo = (name) => !!name && name.replace(/\.git$/i, "").toLowerCase() === E.ownName.toLowerCase();

// The url of a remote, read from the config of the repository above folder. Undefined when unknown.
function remoteUrl(folder, name) {
  const root = repoOf(folder);
  if (!root) return undefined;
  try {
    let file = path.join(root, ".git", "config");
    const dotGit = path.join(root, ".git");
    if (fs.statSync(dotGit).isFile()) {
      const dir = path.resolve(root, fs.readFileSync(dotGit, "utf8").replace(/^gitdir:\s*/, "").trim());
      file = path.join(dir, "..", "..", "config"); // worktree: the config is in the main .git folder
    }
    const esc = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const m = fs.readFileSync(file, "utf8").match(new RegExp(`\\[remote "${esc}"\\][^\\[]*?url\\s*=\\s*(\\S+)`));
    return m ? m[1] : undefined;
  } catch {
    return undefined;
  }
}

// ---- splitting a shell command into commands ----
// Returns items: a command {words, redirs, body}, a loop {t:"for"}, or a scope mark {s:"("|")"}.
// Substitutions $( ), backticks, <( ) and >( ) become items too, placed before the command they sit in.
function lex(src, pos = 0, closer = null) {
  let i = pos, depth = 0, cmd = null;
  const n = src.length, out = [], pending = [];
  const cur = () => (cmd ??= { words: [], redirs: [], body: null });
  const endCmd = () => {
    if (!cmd) return;
    const w = cmd.words;
    if (w[0] === "for" && w.length >= 4 && w[2] === "in") out.push({ t: "for", name: w[1], values: w.slice(3) });
    else if (w.length || cmd.redirs.length) out.push(cmd);
    cmd = null;
  };
  // Reads the here-document bodies that started on the line that has just ended.
  const readBodies = () => {
    for (const h of pending.splice(0)) {
      let body = "";
      while (i < n) {
        let e = src.indexOf("\n", i);
        if (e < 0) e = n;
        const line = src.slice(i, e);
        i = e + 1;
        if ((h.strip ? line.replace(/^\t+/, "") : line) === h.delim) break;
        body += line + "\n";
      }
      h.cmd.body = body;
    }
  };
  const sub = (close) => {
    const r = lex(src, i, close);
    out.push({ s: "(" }, ...r.items, { s: ")" });
    i = r.end;
  };
  // One "$" piece at i: a variable name, a ${...} text, or a substitution (returns "").
  const dollar = () => {
    if (src[i + 1] === "(" && src[i + 2] === "(") { const e = src.indexOf("))", i); i = e < 0 ? n : e + 2; return ""; }
    if (src[i + 1] === "(") { i += 2; sub(")"); return ""; }
    if (src[i + 1] === "{") { const e = src.indexOf("}", i); const t = src.slice(i, e < 0 ? n : e + 1); i = e < 0 ? n : e + 1; return t; }
    const m = src.slice(i + 1).match(/^\w+/);
    if (m) { i += 1 + m[0].length; return "$" + m[0]; }
    i++;
    return LIT;
  };
  // One piece inside double quotes.
  const dq = () => {
    const c = src[i];
    if (c === "\\" && '"\\$`\n'.includes(src[i + 1] ?? "x")) { const x = src[i + 1]; i += 2; return x === "\n" ? "" : lit(x); }
    if (c === "$") return dollar();
    if (c === "`") { i++; sub("`"); return ""; }
    i++;
    return lit(c);
  };
  // One word at i, with quotes removed. Returns null when no word starts here.
  const word = () => {
    let w = "", any = false;
    while (i < n) {
      const c = src[i];
      if (" \t\n;&|()<>".includes(c) || (c === "`" && closer === "`")) break;
      any = true;
      if (c === "\\") { if (src[i + 1] !== "\n") w += lit(src[i + 1] ?? ""); i += 2; }
      else if (c === "'") { const e = src.indexOf("'", i + 1); const end = e < 0 ? n : e; w += lit(src.slice(i + 1, end)); i = end + 1; }
      else if (c === '"') { i++; while (i < n && src[i] !== '"') w += dq(); i++; }
      else if (c === "$" && src[i + 1] === "'") {
        i += 2;
        while (i < n && src[i] !== "'") { if (src[i] === "\\") i++; w += lit(src[i] ?? ""); i++; }
        i++;
      }
      else if (c === "$") w += dollar();
      else if (c === "`") { i++; sub("`"); }
      else if (c === "~" && w === "" && (i + 1 >= n || "/ \t\n;&|".includes(src[i + 1]))) { w += "$HOME"; i++; }
      else { w += c; i++; }
    }
    return any ? w : null;
  };
  for (;;) {
    while (src[i] === " " || src[i] === "\t") i++;
    if (i >= n) break;
    const c = src[i];
    if (c === "\\" && src[i + 1] === "\n") { i += 2; continue; }
    if (c === "\n") { i++; endCmd(); readBodies(); continue; }
    if (c === "#") { while (i < n && src[i] !== "\n") i++; continue; }
    if (c === "`" && closer === "`") { i++; break; }
    if (c === ")" && depth === 0) { i++; if (closer === ")") break; continue; }
    if (c === ")") { depth--; endCmd(); out.push({ s: ")" }); i++; continue; }
    if (c === "(") { endCmd(); depth++; out.push({ s: "(" }); i++; continue; }
    if (c === ";" || c === "|" || (c === "&" && src[i + 1] !== ">")) {
      endCmd();
      i += src[i + 1] === c || (c === "|" && src[i + 1] === "&") ? 2 : 1;
      continue;
    }
    if ((c === "<" || c === ">") && src[i + 1] === "(") { i += 2; sub(")"); continue; }
    if (c === "<" || c === ">" || c === "&") {
      const op = src.slice(i).match(/^(&>>|&>|>>|>\||>&|<&|<>|<<<|<<-|<<|>|<)/)[0];
      i += op.length;
      while (src[i] === " " || src[i] === "\t") i++;
      if (op === "<<" || op === "<<-") pending.push({ cmd: cur(), delim: word() ?? "", strip: op === "<<-" });
      else { const t = word() ?? ""; if (!op.startsWith("<")) cur().redirs.push({ op, t }); }
      continue;
    }
    const w = word();
    if (w === null) { i++; continue; }
    if (/^\d+$/.test(w) && (src[i] === "<" || src[i] === ">")) continue; // a file descriptor number before a redirect
    cur().words.push(w);
  }
  endCmd();
  readBodies();
  return { items: out, end: i };
}

// ---- deciding one command ----
const READ = new Set(("cat ls head tail grep egrep fgrep rg wc stat file du tree diff cmp uniq cut jq realpath readlink " +
  "echo printf test [ [[ cd pushd popd awk sort find sed pwd date whoami true false which type dirname basename " +
  "md5sum sha1sum sha256sum nl tr seq sleep source . read alias uname id hostname").split(" "));
const DECL = new Set(["export", "declare", "local", "readonly", "typeset"]);
const COPY = new Set(["cp", "install", "ln", "rsync", "scp", "tar"]); // only the destination counts
const CONTAIN = new Set(["rm", "mv", "chmod", "chown", "rsync", "find"]); // a folder that holds another repo counts too
const WRITE_FLAG = { sort: /^-o|^--output/, sed: /^-[a-zA-Z]*i|^--in-place/, find: /^-(delete|exec|execdir|ok|okdir|fprint)/ };
const WRAP = new Set(["sudo", "doas", "env", "timeout", "nohup", "command", "exec", "nice", "ionice", "time", "builtin",
  "stdbuf", "setsid", "unbuffer", "systemd-run", "xargs"]);
const KEYWORD = new Set(["if", "then", "else", "elif", "fi", "do", "done", "while", "until", "!", "{", "}", "case", "esac"]);
const SHELL = /^(bash|sh|zsh|dash|ksh)$/;
const INTERP = /^(python\d*(\.\d+)?|node|perl|ruby|php|deno|bun|lua)$/;
const READG = new Set(("status log show diff blame grep describe shortlog rev-parse rev-list ls-files ls-tree ls-remote " +
  "cat-file reflog for-each-ref show-ref merge-base name-rev count-objects check-ignore check-attr version help " +
  "whatchanged cherry verify-commit verify-tag").split(" "));

const expand = (raw, st) =>
  raw.replace(/\$\{(\w+)\}|\$(\w+)/g, (m, a, b) => {
    const v = st.vars.get(a ?? b);
    return v === undefined ? "" : [v].flat().join(" ");
  }).replaceAll(LIT, "$");
const spl = (s) => (s.includes(" ") ? [s, ...s.split(" ")] : [s]);
// Words that may be paths: the word and its part after "=". Only those with a "/" or a plain dot path.
const pathCands = (args) =>
  args.flatMap((a) => [...spl(a), ...(a.includes("=") ? spl(a.slice(a.indexOf("=") + 1)) : [])])
    .filter((s) => s.includes("/") || s === "." || s === "..");
const newState = (cwd) => ({ cwd, prev: cwd, stack: [], vars: new Map([["HOME", E.home]]), touched: false });
const cwdRel = (st, s) => path.resolve(st.cwd, s);

// Runs items in order. Returns the reason for a deny, or null.
function analyze(items, st) {
  for (const it of items) {
    let what = null;
    if (it.s === "(") st.stack.push(st.cwd);
    else if (it.s === ")") st.cwd = st.stack.pop() ?? st.cwd;
    else if (it.t === "for") st.vars.set(it.name, it.values.map((v) => expand(v, st)));
    else what = command(it, st);
    if (what) return what;
  }
  return null;
}
const text = (code, st) => analyze(lex(code).items, st);

function command(c, st) {
  const w = c.words.map((x) => expand(x, st));
  const envSet = [];
  const setVar = (s) => { const k = s.indexOf("="); st.vars.set(s.slice(0, k), s.slice(k + 1)); envSet.push(s); };
  while (w.length && /^[A-Za-z_]\w*=/.test(w[0])) setVar(w.shift());
  let piped = false;
  while (w.length) { // skip keywords and wrappers in front of the program
    const p = path.basename(w[0]);
    if (KEYWORD.has(p)) { w.shift(); continue; }
    if (!WRAP.has(p)) break;
    w.shift();
    piped ||= p === "xargs";
    if (p === "systemd-run" && w.includes("--")) { w.splice(0, w.indexOf("--") + 1); continue; }
    if (p === "timeout") { while (w[0]?.startsWith("-")) w.shift(); w.shift(); continue; }
    while (w.length && (w[0].startsWith("-") || (p === "env" && /^\w+=/.test(w[0])))) {
      if (/^\w+=/.test(w[0])) setVar(w[0]);
      w.shift();
    }
  }
  if (!w.length) return redirCheck(c, st);
  const p = path.basename(w[0]), args = w.slice(1);
  if (p === "cd" || p === "pushd") {
    const t = args[0] === "-" ? st.prev : (args.find((a) => !a.startsWith("-")) ?? E.home);
    st.prev = st.cwd;
    st.cwd = realish(cwdRel(st, t));
    return redirCheck(c, st);
  }
  if (DECL.has(p)) { args.filter((a) => /^[A-Za-z_]\w*=/.test(a)).forEach(setVar); return redirCheck(c, st); }
  let what;
  if (SHELL.test(p)) what = shellCode(w, c, st);
  else if (p === "eval") what = text(args.join(" "), st);
  else if (p === "git") what = git(args, st, envSet);
  else if (p === "gh") what = gh(args, st, envSet);
  else if (p === "curl" || p === "wget") what = web(p, args, st) ?? general(p, args, st, false);
  else if (INTERP.test(p)) what = general(p, args, st, false) ?? codeCheck(w, c, st);
  else what = general(p, args, st, piped);
  return what ?? redirCheck(c, st);
}

// bash -c "...", or a here-document that goes into a shell. The cd inside it does not leave the shell.
function shellCode(w, c, st) {
  const k = w.findIndex((a, j) => j > 0 && /^-[a-zA-Z]*c[a-zA-Z]*$/.test(a));
  const code = k > 0 ? w[k + 1] : c.body;
  if (code === undefined || code === null) return general(path.basename(w[0]), w.slice(1), st, false);
  const saved = st.cwd;
  const what = text(code, st);
  st.cwd = saved;
  return what;
}

// Code given to an interpreter (-c, -e, or a here-document) that names a path in another repository.
function codeCheck(w, c, st) {
  const k = w.findIndex((a, j) => j > 0 && /^(-c|-e|--eval|-p)$/.test(a));
  const code = k > 0 ? w[k + 1] : c.body;
  if (typeof code !== "string") return null;
  const hit = (code.match(/[~.\w-]*\/[^\s'"`,;)(\]\[{}]*/g) ?? [])
    .some((m) => isOther(realish(path.resolve(st.cwd, m.replace(/^~/, E.home)))));
  return hit ? "code that uses a path in another repository" : null;
}

// Where a copy goes: -t, a tar archive or extract folder, or the last word.
function copyDest(p, args) {
  const after = (flag) => { const j = args.indexOf(flag); return j >= 0 ? args[j + 1] : undefined; };
  const eq = args.find((a) => a.startsWith("--target-directory="));
  if (eq) return eq.slice(19);
  if (p === "tar") {
    if (args.some((a) => /^-[a-zA-Z]*x|^--extract/.test(a))) return after("-C") ?? ".";
    const f = args.find((a) => /^-[a-zA-Z]*f$/.test(a));
    return f ? after(f) : undefined;
  }
  const t = after("-t") ?? after("--target-directory");
  if (t !== undefined) return t;
  const pos = args.filter((a) => !a.startsWith("-"));
  return pos.length ? pos[pos.length - 1] : undefined;
}

// The general rule: a program that touches another repository may only read. Other programs are denied.
function general(p, args, st, piped) {
  const abs = pathCands(args.filter((a, j) => args[j - 1] !== "-m" && args[j - 1] !== "--message")).map((s) => cwdRel(st, s));
  const hit = abs.filter((a) => isOther(parentReal(a)));
  if (hit.length) st.touched = true;
  if (COPY.has(p)) {
    const d = copyDest(p, args);
    return d !== undefined && isOther(parentReal(cwdRel(st, d))) ? "a copy into another repository (" + cwdRel(st, d) + ")" : null;
  }
  const isWrite = !!(WRITE_FLAG[p] && args.some((a) => WRITE_FLAG[p].test(a))) || !READ.has(p);
  if (!isWrite) return null;
  if (piped && st.touched) return "a command fed by a pipe from another repository";
  if (hit.length) return "files in another repository (" + hit[0] + ")";
  if (isOther(st.cwd)) return "a command run in another repository (" + st.cwd + ")";
  if (CONTAIN.has(p)) {
    for (const a of abs) {
      const glob = /[*?[]/.test(path.basename(a));
      if (containsOther(realish(glob ? path.dirname(a) : a))) return "a folder that holds another repository (" + a + ")";
    }
  }
  return null;
}

// Output redirects (> >> >| &> and the like) must not go into another repository.
function redirCheck(c, st) {
  for (const r of c.redirs) {
    const t = expand(r.t, st);
    if (t === "" || /^\d+$|^-$/.test(t)) continue;
    const abs = realish(cwdRel(st, t));
    if (isOther(abs)) return "a redirect into another repository (" + abs + ")";
  }
  return null;
}

// ---- git and GitHub ----
function git(args, st, envSet) {
  const dirs = [];
  let i = 0;
  for (; i < args.length && args[i].startsWith("-"); i++) {
    const a = args[i];
    if (a === "-C") dirs.push(args[++i] ?? "");
    else if (a === "-c") { if (/url|insteadof/i.test(args[++i] ?? "")) return "a git setting that changes a remote address"; }
    else if (/^--(git-dir|work-tree)(=|$)/.test(a)) dirs.push(a.includes("=") ? a.slice(a.indexOf("=") + 1) : (args[++i] ?? ""));
  }
  for (const e of envSet) if (/^GIT_(DIR|WORK_TREE)=/.test(e)) dirs.push(e.slice(e.indexOf("=") + 1));
  const sub = args[i];
  if (sub === undefined) return null;
  const rest = args.slice(i + 1);
  const folders = (dirs.length ? dirs.flatMap(spl) : [st.cwd]).map((d) => realish(cwdRel(st, d)));
  const flags = rest.filter((x) => x.startsWith("-")), pos = rest.filter((x) => !x.startsWith("-"));
  const has = (re) => flags.some((f) => re.test(f));
  let write;
  switch (sub) {
    case "branch": write = has(/^-[dDmMcCfu]+$|^--(delete|move|copy|force|set-upstream-to|unset-upstream)/) ||
      (pos.length > 0 && !has(/^-[alrv]+$|^--(list|contains|merged|no-merged|show-current|verbose)/)); break;
    case "tag": write = has(/^-[daFsfm]+$|^--(delete|force|annotate|sign)/) || (pos.length > 0 && !has(/^-l$|^--list$/)); break;
    case "stash": write = !["list", "show"].includes(pos[0]); break;
    case "worktree": write = pos[0] !== "list"; break;
    case "remote": write = ["add", "set-url", "rename", "remove", "rm", "prune", "set-head", "set-branches", "update"].includes(pos[0]); break;
    case "config": write = pos.length >= 2 && !has(/^--(get|get-all|get-regexp|list|show-origin)$|^-l$/); break;
    case "symbolic-ref": write = pos.length >= 2; break;
    default: write = !READG.has(sub);
  }
  if (!write) return null;
  const bad = folders.find((f) => isOther(f));
  if (bad) return "a git change in another repository (" + bad + ")";
  if (sub === "push") {
    const r = pos[0] ?? "origin";
    const url = /[:\/]/.test(r) ? r : remoteUrl(folders[folders.length - 1], r);
    if (url === undefined) return "a push to a remote this repository does not know (" + r + ")";
    return isOwnRepo(repoName(url)) ? null : "a push to another repository (" + url + ")";
  }
  if (sub === "remote" && /^(add|set-url)$/.test(pos[0] ?? "")) {
    if (pos.slice(1).filter((x) => /[:\/]/.test(x)).some((u) => !isOwnRepo(repoName(u)))) return "a remote address change to another repository";
  }
  if (sub === "config" && pos.some((x) => /url|insteadof/i.test(x))) return "a git setting that changes a remote address";
  const hit = pathCands(rest.filter((a, j) => rest[j - 1] !== "-m" && rest[j - 1] !== "--message"))
    .map((s) => cwdRel(st, s)).find((a) => isOther(parentReal(a)));
  return hit ? "files in another repository (" + hit + ")" : null;
}

function gh(args, st, envSet) {
  const pos = args.filter((x) => !x.startsWith("-"));
  const [res, act = ""] = pos;
  if (res === "api") {
    const txt = args.join(" ");
    if (/graphql/.test(txt) && /mutation/.test(txt)) return "a GitHub GraphQL mutation";
    const m = txt.match(/(?:-X|--method)[ =]?([A-Za-z]+)/);
    const method = m ? m[1].toUpperCase() : /(^|\s)(-f|-F|--field|--raw-field|--input)\b/.test(txt) ? "POST" : "GET";
    return method === "GET" ? null : repoCheck(args, res, st, envSet);
  }
  if (res === "gist" && /^(create|edit|delete)$/.test(act)) return "a GitHub gist change";
  if (res === "repo" && /^(create|fork)$/.test(act)) return "a new or forked GitHub repository";
  if (res === "auth" || /^(view|list|status|diff|checks|search)$/.test(act)) return null;
  return repoCheck(args, res, st, envSet);
}

// A GitHub write must name only this repository: -R, GH_REPO, a URL, repos/<owner>/<name>, or the origin.
function repoCheck(args, res, st, envSet) {
  const names = [];
  args.forEach((a, j) => {
    if ((a === "-R" || a === "--repo") && args[j + 1]) names.push(args[j + 1]);
    if (a.startsWith("--repo=")) names.push(a.slice(7));
    const m = a.match(/github\.com\/([\w.-]+\/[\w.-]+)/) ?? a.match(/repos\/([\w.-]+\/[\w.-]+)/);
    if (m) names.push(m[1]);
  });
  for (const e of envSet) if (e.startsWith("GH_REPO=")) names.push(e.slice(8));
  if (res === "repo") {
    const p = pos0(args).slice(2).find((x) => /^[\w.-]+\/[\w.-]+$/.test(x));
    if (p) names.push(p);
  }
  if (!names.length) {
    const url = remoteUrl(st.cwd, "origin");
    if (url === undefined) return null;
    names.push(repoName(url) ?? "?");
  }
  const bad = names.find((n) => !isOwnRepo(n));
  return bad ? "a GitHub change to another repository (" + bad + ")" : null;
}
const pos0 = (args) => args.filter((x) => !x.startsWith("-"));

// curl or wget that writes to the GitHub API: only to this repository.
function web(p, args, st) {
  const txt = args.join(" ");
  if (!txt.includes("api.github.com")) return null;
  const write = p === "curl"
    ? /(^|\s)(-X|--request)[ =]?(?!GET\b)[A-Z]+\b|(^|\s)(-d|--data\S*|-F|--form\S*|-T|--upload-file)(\s|=|$)/.test(txt)
    : /--post-(data|file)|--method/.test(txt);
  if (!write) return null;
  const m = txt.match(/repos\/([\w.-]+\/[\w.-]+)/);
  return m && isOwnRepo(m[1]) ? null : "a GitHub write to another repository";
}

// ---- entry points ----
const fileWhat = (p, cwd, kind) => {
  if (typeof p !== "string" || !p) return null;
  const abs = realish(path.resolve(cwd, p));
  return isOther(abs) ? kind + " " + abs : null;
};
const deny = (what) =>
  "Blocked: in this project Claude may change only the repository " + E.ownName + ". This call would change " + what +
  ". Reading other repositories is allowed. If this change is really needed, ask the user to make it, or to change the rule in scripts/hooks/only-this-repo.mjs.";

// A worktree's .git is a file "gitdir: <main>/.git/worktrees/<name>": the main checkout is then the own root.
function mainRoot(root) {
  try {
    const m = fs.readFileSync(path.join(root, ".git"), "utf8").match(/^gitdir:\s*(.+)$/m);
    const gd = m ? path.resolve(root, m[1].trim()) : "";
    if (path.basename(path.dirname(gd)) === "worktrees" && path.basename(path.dirname(path.dirname(gd))) === ".git") {
      return path.dirname(path.dirname(path.dirname(gd)));
    }
  } catch { /* not a worktree: the root stays as it is */ }
  return root;
}

// Returns the deny message for a tool call, or null to allow it.
export function decide(ev, env) {
  E = { ...env, ownRoot: mainRoot(realish(env.ownRoot)), tmp: realish(env.tmp) };
  const cwd = realish(ev.cwd || E.ownRoot);
  const inp = ev.tool_input || {};
  const t = ev.tool_name;
  let what = null;
  if (t === "Edit" || t === "Write" || t === "MultiEdit") what = fileWhat(inp.file_path, cwd, "the file");
  else if (t === "NotebookEdit") what = fileWhat(inp.notebook_path, cwd, "the file");
  else if (t === "EnterWorktree" || t === "mcp__ccd_directory__change_directory") what = fileWhat(inp.path, cwd, "the folder");
  else if (t === "mcp__ccd_session__start_session") {
    what = fileWhat(inp.cwd, cwd, "a session in the folder") ||
      (typeof inp.repository === "string" && !isOwnRepo(inp.repository) ? "a session in another repository (" + inp.repository + ")" : null);
  } else if (t === "Bash" || t === "mcp__terminal__run_in_terminal") {
    const dir = t === "Bash" ? cwd : realish(path.resolve(cwd, inp.cwd || "."));
    if (typeof inp.command === "string") what = analyze(lex(inp.command).items, newState(dir));
  }
  return what ? deny(what) : null;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  let raw = "";
  for await (const c of process.stdin) raw += c;
  let ev = null;
  try { ev = JSON.parse(raw); } catch { ev = null; }
  if (ev && typeof ev === "object") {
    try {
      const here = path.dirname(fileURLToPath(import.meta.url));
      const why = decide(ev, {
        ownRoot: process.env.CLAUDE_PROJECT_DIR || path.resolve(here, "..", ".."),
        ownName: OWN_NAME, home: os.homedir(), tmp: os.tmpdir(),
      });
      if (why) process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: why } }));
    } catch (e) {
      console.error(e.stack || e);
      process.exit(1);
    }
  }
}
