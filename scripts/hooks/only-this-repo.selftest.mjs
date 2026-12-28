#!/usr/bin/env node
// Self-test for only-this-repo.mjs. Builds fake repositories in a new temp folder, checks decide() on
// denied and allowed calls, then runs the hook file as a child process. Usage: node only-this-repo.selftest.mjs [hook file]
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const hookPath = path.resolve(process.argv[2] ?? path.join(here, "only-this-repo.mjs"));
const { decide } = await import(pathToFileURL(hookPath).href);

const base = fs.mkdtempSync(path.join(os.tmpdir(), "only-this-repo-selftest-"));
let wrong = 0, denied = 0, allowed = 0;
const failed = (label) => { wrong++; console.log("FAIL " + label); };
try {
  // Fake folders: own (with a worktree), other (a repository), notes (plain), link (to other).
  const home = path.join(base, "home"), own = path.join(home, "work", "own"), other = path.join(home, "work", "other");
  const notes = path.join(home, "notes"), link = path.join(home, "work", "link"), wt = path.join(own, ".claude", "worktrees", "w1");
  const noTmp = path.join(base, "no-tmp"); // the temp value given to decide: not a parent of the fake folders
  const repo = (dir, url) => {
    fs.mkdirSync(path.join(dir, ".git"), { recursive: true });
    fs.writeFileSync(path.join(dir, ".git", "config"), `[remote "origin"]\n\turl = ${url}\n`);
  };
  repo(own, "https://github.com/example-org/own.git");
  repo(other, "https://github.com/example-org/other.git");
  fs.mkdirSync(path.join(own, ".git", "worktrees", "w1"), { recursive: true });
  fs.mkdirSync(wt, { recursive: true });
  fs.writeFileSync(path.join(wt, ".git"), `gitdir: ${path.join(own, ".git", "worktrees", "w1")}\n`);
  fs.mkdirSync(notes, { recursive: true });
  fs.writeFileSync(path.join(notes, "README.md"), "x\n");
  fs.symlinkSync(other, link);
  const wt2 = path.join(own, ".claude", "worktrees", "w2"); // a second worktree of own
  fs.mkdirSync(path.join(own, ".git", "worktrees", "w2"), { recursive: true });
  fs.mkdirSync(wt2, { recursive: true });
  fs.writeFileSync(path.join(wt2, ".git"), `gitdir: ${path.join(own, ".git", "worktrees", "w2")}\n`);

  const env = { ownRoot: own, ownName: "example-org/own", home, tmp: noTmp };
  const O = other, L = link, N = notes, H = home, W = wt;
  const bashDeny = [
    `rm -rf ${O}`, `echo x > ${O}/a.txt`, `echo x >> ${O}/a.txt`, `cp README.md ${O}/README.md`, `mv ${O}/a.txt /tmp/a.txt`,
    `touch ${O}/new.txt`, `mkdir -p ${O}/sub`, `cd ${O} && git commit -am x`, `git -C ${O} push origin main`,
    `git -C ${O} reset --hard`, `sed -i 's/a/b/' ${O}/x.txt`, `find ${O} -name '*.log' -delete`, `ls ${O} | xargs rm`,
    `bash -c 'rm ${O}/x'`, `sh -c "cd ${O} && git push"`, `eval "touch ${O}/x"`, `printf x | tee ${O}/x`,
    `cat > ${O}/x.txt <<'E'\nhi\nE`, `rm -rf ${L}/README.md`, `git push https://github.com/example-org/other.git main`,
    `git remote add upstream https://github.com/example-org/other.git`, `git push upstream main`,
    `gh pr create -R example-org/other --title x --body y`, `gh repo create new-thing --public`,
    `gh api -X DELETE repos/example-org/other`, `curl -X DELETE https://api.github.com/repos/example-org/other`,
    `python3 -c 'open("${O}/x","w")'`, `rm -rf ${H}/work`, `rm -rf ${H}`, `chmod -R 700 ${O}`,
    `dd if=/dev/zero of=${O}/x bs=1 count=1`, `npm --prefix ${O} install`, `cp README.md ${O}`, `ln -s /tmp/x ${O}/x`,
    `rsync -a src/ ${O}/src/`, `git -c url.x.insteadOf=y push`, `GIT_DIR=${O}/.git git commit --allow-empty -m x`,
    `(cd ${O} && git checkout -b x)`, `for f in ${O}/a; do rm "$f"; done`, `gh pr merge 3 --repo example-org/other`,
    `git clone https://github.com/a/b ${O}/b`, `unzip x.zip -d ${O}`, `wget -O ${O}/x https://example.com/x`,
    `touch ${O}/{a,b}`, `git -C ${L} commit -am x`, `curl -d '{}' https://api.github.com/repos/example-org/other/issues`,
    `gh api graphql -f query='mutation { x }'`, `exec 3> ${O}/x`, `cd ${O}; touch x`, `git -C ${O} stash`,
  ];
  const toolDeny = [
    ["Write", { file_path: path.join(O, "a.md") }, own], ["Edit", { file_path: path.join(L, "README.md") }, own],
    ["Write", { file_path: "../other/x.md" }, own], ["NotebookEdit", { notebook_path: path.join(O, "x.ipynb") }, own],
    ["EnterWorktree", { path: O }, own], ["mcp__ccd_directory__change_directory", { path: O }, own],
    ["mcp__ccd_session__start_session", { cwd: O, prompt: "x" }, own],
    ["mcp__ccd_session__start_session", { repository: "example-org/other", prompt: "x" }, own],
    ["mcp__terminal__run_in_terminal", { command: "rm -rf x" }, O], ["mcp__terminal__run_in_terminal", { command: "git push" }, O],
    ["Bash", { command: "git commit -am x" }, O], ["Bash", { command: "touch x" }, O],
  ];
  const bashAllow = [
    "git status --short", "git push -u origin main", "git log --oneline -3", `git -C ${O} log --oneline -3`,
    `cat ${O}/README.md`, `ls -la ${O}`, `grep -rn foo ${O}/src`, `cp ${O}/README.md /tmp/readme-copy.md`,
    `cp ${O}/README.md docs/copy.md`, `echo "rm -rf ${O}"`, `git commit -m "rm -rf ${O}"`,
    `cat > docs/notes.md <<'E'\nrm -rf ${O}\nE`, "rm docs/old.md", `rm -rf ${N}/tmp-thing`, `mkdir -p ${N}/x && touch ${N}/x/y`,
    "node scripts/check.mjs --all", "npm run build", "gh pr view 3 -R example-org/other", "gh repo view example-org/other",
    "gh pr create --title x --body y", "gh api repos/example-org/other/commits", "gh api -X POST repos/example-org/own/issues -f title=x",
    "curl -s https://api.github.com/repos/example-org/other", `curl -X POST https://api.github.com/repos/example-org/own/issues -d '{}'`,
    `git -C ${W} status`, `cd ${W} && touch x`, `cd ${O} && cat README.md`, `(cd ${O} && ls); touch docs/x`,
    `R=${O}; ls "$R"`, `find ${O} -name '*.ts' | wc -l`, `sed -n 1,5p ${O}/README.md`, `export PATH="${N}/bin:$PATH"; npm run lint`,
    `bash -c 'ls ${O}'`, "python3 -c 'print(1)'", "python3 - <<'E'\nprint(open(\"package.json\").read()[:5])\nE",
    "git fetch origin", "git stash list", `git -C ${own} commit --allow-empty -m x`, `rm -rf ${N}`, `cp -r docs ${N}/copy`,
    `echo x > ${N}/out.txt`, `tar -czf ${N}/a.tgz -C ${O} src`, `test -d ${O}/.git`, `git -C ${O} config --get remote.origin.url`,
    `git -C ${O} remote -v`, "gh auth status", `cat ${L}/README.md`, `rm ${L}`, `git -C ${O} branch --show-current`, `diff -r ${O}/src src`,
  ];
  const toolAllow = [
    ["Edit", { file_path: path.join(own, "README.md") }, own], ["Write", { file_path: path.join(N, "x.txt") }, own],
    ["Write", { file_path: "docs/x.md" }, own], ["Read", { file_path: path.join(O, "README.md") }, own],
    ["EnterWorktree", { path: W }, own], ["mcp__ccd_session__start_session", { cwd: own, prompt: "x" }, own],
    ["mcp__ccd_session__start_session", { repository: "example-org/own", prompt: "x" }, own],
    ["mcp__terminal__run_in_terminal", { command: "npm run build" }, own], ["mcp__terminal__run_in_terminal", { command: "git status" }, O],
    ["Bash", { command: "ls" }, O], ["SomethingElse", { x: 1 }, own],
  ];

  const check = (ev, want, label) => {
    let got;
    try { got = decide(ev, env) !== null; } catch { got = "throws"; }
    if (want) denied++; else allowed++;
    if (got !== want) failed(label + " " + JSON.stringify(ev.tool_input ?? ev).slice(0, 120));
  };
  for (const c of bashDeny) check({ tool_name: "Bash", cwd: own, tool_input: { command: c } }, true, "deny");
  for (const [t, i, cwd] of toolDeny) check({ tool_name: t, cwd, tool_input: i }, true, "deny " + t);
  for (const c of bashAllow) check({ tool_name: "Bash", cwd: own, tool_input: { command: c } }, false, "allow");
  for (const [t, i, cwd] of toolAllow) check({ tool_name: t, cwd, tool_input: i }, false, "allow " + t);

  // ownRoot is a worktree: the main checkout and the other worktrees of the same repository are own too.
  const wenv = { ownRoot: wt, ownName: "example-org/own", home, tmp: noTmp };
  const wcases = [
    [`git -C ${own} status`, false], [`touch ${own}/x`, false], [`cd ${wt2} && git commit -am x`, false], [`touch ${O}/x`, true],
  ];
  for (const [command, want] of wcases) {
    let got; try { got = decide({ tool_name: "Bash", cwd: wt, tool_input: { command } }, wenv) !== null; } catch { got = "throws"; }
    if (want) denied++; else allowed++;
    if (got !== want) failed("worktree " + command);
  }

  // The hook file as a child process. TMPDIR moves the child's temp folder away from the fake folders.
  const childEnv = { ...process.env, CLAUDE_PROJECT_DIR: own, HOME: home, TMPDIR: noTmp };
  const run = (input) => spawnSync(process.execPath, [hookPath], { input, env: childEnv, encoding: "utf8", timeout: 10000 });
  const d = run(JSON.stringify({ tool_name: "Bash", cwd: own, tool_input: { command: `rm -rf ${O}` } }));
  let decision = null;
  try { decision = JSON.parse(d.stdout).hookSpecificOutput.permissionDecision; } catch { decision = null; }
  if (d.status !== 0 || decision !== "deny") failed("child: denied call");
  const a = run(JSON.stringify({ tool_name: "Bash", cwd: own, tool_input: { command: "ls" } }));
  if (a.status !== 0 || a.stdout !== "") failed("child: allowed call");
  const b = run("not json");
  if (b.status !== 0 || b.stdout !== "") failed("child: broken JSON");

  console.log(`checked ${denied} denied and ${allowed} allowed calls, plus 3 child runs`);
  console.log(wrong ? `${wrong} wrong` : "self-test passed");
  process.exitCode = wrong ? 1 : 0;
} finally {
  fs.rmSync(base, { recursive: true, force: true });
}
