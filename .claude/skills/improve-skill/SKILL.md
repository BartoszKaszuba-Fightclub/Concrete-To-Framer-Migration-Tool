---
name: improve-skill
description: Analyzes any agent skill for its steps, concepts, chosen limits, and antipatterns, and on an improve request applies the smallest edit that makes the next run checkable. Use when asked to improve or fix a skill, or to analyze or review one, including a pipeline card, a rule, or an instruction file that is not named SKILL.md.
---

# Improve a skill

You change how an agent is instructed. The skill's own task waits for its own run.

A **skill** is any document an agent is told to follow: a `SKILL.md`, a pipeline card, a rule, or a section of `AGENTS.md`. The procedure is the same for all of them. It needs no product, no language, and no transcript.

A transcript counts only when the user hands it to you. Then it is evidence for a gap you can still point at in the skill text. A grade of past chats is a different job: say so and stop.

Two outcomes, from the user's verb:

- **Analyze** (analyze, review, audit): the report. The file stays as it is.
- **Improve** (improve, fix, sharpen, update): the edits, then the report.

Any other verb: the report, and the file stays as it is.

## Rules

Abide by these for the whole run.

1. **One job.** The skill produces one contract. Name a second job as a missing skill.
2. **The pointer matches the body.** The description states the outcome and the case that should load the file. State a non-goal there when agents keep taking that path.
3. **Done is checkable.** Every step ends on a file, a command result, a count, or a line returned to the parent. The next step reads that result.
4. **Paths are given.** The parent, or the skill, names the inputs and the output path.
5. **Later state is a file.** What a later step or a later agent must read is written from a template in the skill. That file is the store the next agent reads.
6. **A limit stays when it earns the goal.** A **chosen limit** stops two agents doing the same work, or blocks a failure the skill already names. A **gap** blocks the goal, or is a missing boundary where the skill already describes a failure.
7. **The command is a contract.** Keep a command the agent must run as written. The agent reads flags and file lists from the tool.
8. **One owner.** A meaning lives in one file. Other files point at it. Copy the text only when the reader of this file will not load the owner.
9. **Name the action.** The sentence says what the agent does. A ban stays only as a guardrail, in the same paragraph as that action.
10. **Evidence, then the smallest edit.** Change a sentence when it is missing, wrong, or not checkable, and a competent agent following it would still do the wrong thing. Replace or delete before you add. One behavior per edit.
11. **A failure stays in the contract.** A run that continues past a failed part names that part in the file the parent reads.
12. **Keep the skill's facts.** Leave domain numbers, field names, and product rules alone, unless two instructions in the set contradict.
13. **Keep its words.** Use the terms the skill already defines. Add a definition only for a repeated word that has none.

## Steps

Map the skill from its own text in steps 1–4. Open the antipattern list at step 5.

### 1. Read the goal

Read the skill once. Read a file it points to only when you need that file to say what this skill produces. Stay one level deep.

Write the goal in one sentence, in the skill's words. Write each non-goal the same way.

Done: you can point at the sentence the goal came from. When the file never says what it produces, the goal is `unstated`, and that is the first finding.

### 2. Map the structure

Fill every line from the text. Write `absent` when the file has no such part.

- Pointer
- Steps, in order, each with its done line or `absent`
- In-file reference
- Disclosed reference
- Inputs
- Contract: the file, command result, or returned line a later reader needs
- Started by / starts
- State: where a later agent reads what this run decided

Done: every line above is filled.

### 3. Name the concepts

A **concept** is a word the skill uses as a type of thing (a role, a file, a status, a phase) and that a later step treats as already understood.

For each: the definition sentence, or `undefined`; the rule that turns on that word; whether another file in this set uses the same word for the same thing.

Done: every such word is on the list. A word that appears once, in ordinary English, stays off it.

### 4. Separate limits

Tag each boundary `chosen limit` or `gap`, using the definitions in the rules, and cite the sentence. Drop a boundary that has no sentence.

Done: every remaining limit is tagged.

### 5. Walk the antipatterns

Open [antipatterns.md](antipatterns.md). For every item, cite the line, or write `not present`.

Done: every item has a citation or `not present`. This step records hits. It does not choose edits.

### 6. Choose edits

Open [examples.md](examples.md) only when you are about to write a sentence and the shape is unclear.

A hit becomes an edit only when all four hold:

- You can name the sentence, or the absence of one.
- You can say the one behavior the next run should show.
- A competent agent who followed the current text would still do the wrong thing.
- The change is a replacement, a deletion, or a pointer to the owner. Add a sentence only when no sentence owns that behavior.

Write each edit as: rule, owns (file and heading), because, change, done when. Put a pointer fix before a body fix when the skill does not load.

If a writing-for-agents skill is available, read it before you rewrite a sentence. It owns how a sentence for an agent is built. This skill owns what changes.

Done: the edit list, or the line `no edit` plus the test each hit failed.

### 7. Apply or stop

Analyze: stop. The report is the result.

Improve: apply the edits in list order. Skip a later edit that an earlier one made unnecessary.

Done: the file matches the edit list, or the request was analyze and the file is unchanged.

### 8. Check

Re-read the file you changed. On an analyze run, re-read the report against the skill instead.

The goal sentence is still true. The pointer still describes the body. Each new done line is a file, a command, a count, or a returned line. Every path you added exists.

Done: you quote the goal sentence and the pointer from the text you just read.

## A set of skills

When the user names more than one file, or a folder of them, do this before step 1 of any single file.

1. One line per file: its goal, or `unstated`.
2. The handoff: which contract the next file reads.
3. Contradictions: two files, opposite orders, both cited. The same word used for two different things.

Then run steps 1–8 on one file at a time. Edit a copied meaning in the owner. Turn the copies into pointers.

Done: the system section is written before any per-file report.

## Report

Use this shape. Fill every heading. `None` is a filled heading.

```markdown
# <skill name>

Goal: <sentence> (<where it is stated>)
Non-goals: <sentences, or unstated>

## Structure
- Pointer:
- Steps:
- In-file reference:
- Disclosed reference:
- Inputs:
- Contract:
- Started by / starts:
- State:

## Concepts
- <term> — <defined at ... | undefined> — <rule> — <same word elsewhere, or none>

## Limits
- Chosen limit: <boundary> — <sentence>
- Gap: <boundary> — <sentence>

## Antipatterns
- <name> — <citation | not present>

## Edits
1. Rule: <behavior>
   Owns: <file, heading>
   Because: <the sentence, and why a competent agent still fails>
   Change: <replace | delete | point | add>
   Done when: <the check>

## Left as it is
- <hit> — failed test <1–4>
```

For a set, put this block first, then one report per file:

```markdown
# Set

## Goals
- <file>: <goal>

## Handoffs
- <file> writes <contract>, <file> reads it

## Contradictions
- <file A line> vs <file B line>
```

The report goes in the reply. Write it to a file only when the user asks for a file.
