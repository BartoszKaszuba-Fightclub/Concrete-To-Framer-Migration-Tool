# Antipatterns

Walk every item. Cite a line, or write `not present`. A hit is a candidate. Step 6 of the skill decides whether it becomes an edit.

## Kitchen sink

Every run loads a branch that run will not take: a recipe, a phase, or a product case sitting in the file with no pointer in front of it.

Direction: move that branch behind a pointer, or into the skill that owns it.

## Fuzzy done

The step ends on a judgment the agent cannot show: "when it matches", "when you understand", "fix what differs", with no file, count, command, or returned line.

Direction: name the artifact the next step reads, and the threshold that artifact must meet.

## Search tax

The agent must discover the project, the folder, the script, or the id. The skill never names the path.

Direction: the parent passes the path, or the skill states the one path pattern.

## Chat state

Ids, decisions, or "remember this" exist only in the conversation. A fresh agent cannot continue the run from a file.

Direction: write them to the contract file, from a template, before the step ends.

## Unchecked status

A report can say done, met, or pass without citing the check that produced it.

Direction: the status is allowed only with the file, the id, or the command output that shows it.

## Silent continue

A failed part is skipped, and the final contract still reads as a finished success.

Direction: the contract names the failed part. The run may continue. The success line may not hide it.

## Hand-edited output

The agent is told to patch a file a command owns, after the command wrote it.

Direction: fix the generator, run the command again, and read the new file.

## Second reader

The skill tells the agent to open a raw source after a derived file has already extracted the facts this step needs. The two reads can drift.

Direction: name the one file this step reads. Point other readers at that file.

## Re-derived measurement

The skill tells the agent to rebuild a measured result from declarations (CSS into another layout engine, a size from a style rule) when the measured result is already in a file.

Direction: place from the measurement. Keep the declarations as a check, in one named case.

## Copied rule

The same order is pasted into several skills, and the copies can disagree. Or they already do.

Direction: one owner. Every other file points at it. Copy the order only when this file's reader will not load the owner.

## Bare prohibition

A forbidden list is the instruction. The paragraph never says what the agent does instead. The banned act is the salient sentence.

Direction: write the action. Keep the ban in that same paragraph when it is a guardrail.

## Options menu

The skill offers two or more ways with no default ("A or B or C", "you can either").

Direction: one default. A second way only for a named case, in the same sentence.

## Sediment

A line describes a world that moves: a date, a plan limit, a model name, "not tested yet", "if before <month>". The behavior no longer depends on it, or the fact now lives in the tool.

Direction: delete the line, or move the durable rule into the current method and the dated note out of the skill.

## Help-text cache

The skill restates flags, fields, or file lists the agent can get by reading the command or the schema. When the tool changes, the skill lies.

Direction: keep the command the agent must run. Leave the lookup to the tool.

## Checklist theater

A checklist is copied into the reply and ticked there. Nothing on disk proves the tick.

Direction: done is the contract file. The tick follows the file, or it goes.

## Child that must spawn

A step tells a subagent to spawn the next agents. The child has no spawn tool, so the step stops. Or the parent does the child's job and also spawns.

Direction: the parent spawns. The child does the one job and returns the contract.

## Contradiction

Two instructions the same run will load give opposite orders. Both are cited, or this item is `not present`.

Direction: keep the owner's order. Point the other file at it.

## Phase bleed

A phase does the next phase's work, or edits the previous phase's output. Setup builds the thing. The worker places the page. A later phase rewrites the earlier result.

Direction: the phase names the one contract it writes, and the one thing it leaves untouched.

## Look-and-see ownership

The agent decides that another agent has finished by inspecting the live tool (a panel, a canvas, a list) instead of a result file with a status.

Direction: read the owner's result file. Place what it records when the status is done. Record a missing line when it is failed.

## Invented source

The skill lets the agent improve, simplify, fill, or swap in plausible content where the source file is silent.

Direction: copy the source. A missing source value is a line in the contract, not a guess.

## Substitute retry

After a rejection, the agent sends a different value, or retries with no bound. Or a thrown step is rerun whole and creates a second copy.

Direction: repeat the same call once. On a second failure, write the field, the value, and the rejection into the contract, and continue with the next item. Re-read before a write that already happened.

## Image in context

A step returns a picture into the model's context, or opens an image of unbounded height. A known failure mode is an image the model rejects, which ends the chat.

Direction: write the picture to a file. Open a bounded part. Measure from the file the tool prints.

## Sprawl

Every line is live, and the file is still too long for the step in front of the agent. Attention thins, and later steps pull the agent off the current one.

Direction: disclose reference behind a pointer. Split a sequence only when the later steps tempt a rush and a real handoff can hide them.

## No-op

The sentence tells the agent to do what it already does: "be careful", "think step by step", "consider edge cases", with no new check.

Direction: delete it. If a real miss remains, replace it with the check.

## Appended repair

A miss was "fixed" by a new paragraph under the old sentence. The old sentence still gives the other order.

Direction: replace the old sentence. One place holds the order.

## Local fact in the skill

A rule that is true of one site, one customer, or one run is written into the skill, so the next run inherits it.

Direction: the run's notes file holds that fact. The skill keeps the rule that is true for every run.

## Premature completion

The easy later steps are visible beside a hard current check, so the agent marks done before the check exists.

Direction: the current step's done line is a file the next step refuses to start without.

## Ask loop

The skill asks again after the inputs exist, or it never asks for the one fact only the user knows, then guesses.

Direction: ask for the inputs that are not on disk. Then run to the contract without another question. A block stops the run and is written into the contract.
