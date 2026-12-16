# Assumptions

Recorded so a later reader can see what was filled in without a source.

1. The question "the pipeline started working much better after Opus improved it" is taken to mean the builder rewrite of 20–23 November 2026 (tag `baseline-builder` through branch `builder-flow`) and the measured pages built with that kit afterwards. The phrase is the user's. The repo's own case study is the document that names Opus as the author of that rewrite (`docs/skill-improvement-write-up.md`).

2. A `Co-Authored-By` trailer is treated as the repo's attribution of which agent wrote the commit. It is not an independent audit. Commits with no trailer are not assigned to a model.

3. The November 10–11 unattended passes are the "before" the case study cites. Their model is unknown. They are not treated as Grok 4.7 runs.

4. Transcripts under the Grok agent-host store are Cursor sessions in this environment. A model name is used only when the transcript, a commit trailer, or a run file states it.

5. The uncommitted edits on branch `clean-layers` (10 December, transcript `c17d41ee`) are a later proposal. They are not part of the Opus rewrite and they have no measured run.

6. "Out of scope" means listed so it is not dropped, and not used as evidence for the four questions. Atomic reuse, the C4 diagrams, the assessment-report prose, and the untracked `.claude/skills` copies are out of scope.
