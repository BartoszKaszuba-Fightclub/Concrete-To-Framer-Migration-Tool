> 🧪 Duplicate this page for each component test. Replace the placeholders with what actually happened and link the evidence. Write completed work in the past tense; mark planned or missing work clearly.

**Commit:** 
**Date:** 
**Author:** 
**Related requirement or research question:** 

## Introduction

This document is a template for reporting an individual component test within Fightclub's Concrete-to-Framer migration project. The project explores an AI-assisted pipeline that helps recreate Concrete CMS websites in Framer more efficiently while preserving visual quality, responsive behaviour, and native editability. See the 39 - Project plan 2.0 for the wider context.

Testing the complete pipeline can make it difficult to identify which variables caused a particular result. Component tests focus on a smaller part of the pipeline to investigate whether a specific assumption or condition affects a measurable outcome. Each completed report should describe the actual test and its evidence without implying that results have been proven in advance.

The report starts with the assumption, hypothesis, and success criterion, then explains the methodology and presents the results. It considers limitations, sets out recommendations, and concludes whether the hypothesis was supported, not supported, or inconclusive. The final section records expert validation where available.

## 1. Assumption and hypothesis

**Why this test?** [Problem, stakeholder need, and decision this test supports. Link to the evidence for the problem.]

**Hypothesis:** This test was conducted to investigate whether [specific change or condition] would lead to [measurable outcome] for [component].

**Variable under test:** [Exactly one change. If several changes were made, split them into separate tests.]

**Also changed (confounds):** [Anything else that differed between baseline and test, or "none".]

**Success criterion:** [Metric, threshold, and baseline or expected result.]

## 2. Methodology

[Describe the setup, inputs, tools and versions, steps, and how the result was measured. State what changed and what stayed the same so the test can be repeated. Link to the test procedure and raw output.]

**Baseline:** [run, commit, branch]

**Comparable?** [Same input, model and skill version? List all differences, including manual fixes made to the baseline.]

**Number of runs (required):** [Runs for baseline and for the test. One run cannot separate improvement from chance.]

| DOT strategy | Method | Question | Application and evidence |
| --- | --- | --- | --- |
| Lab | [e.g. component test] | [What does it investigate?] | [What was done; link to results] |
| [Library or Field] | [Choose an appropriate method based on where the sources for the document's assumptions, hypotheses, and claims were found.] | [What does the method investigate or verify?] | [Explain the choice, what was done, and link to the sources and evidence.] |
| [DOT strategy for expert validation] | [Expert validation method] | [What should the expert evaluate?] | [Record the expert's role, feedback, and evidence, or mark validation as planned or missing. See section 7.] |
| [Second strategy, if used] | [Method] | [What does it investigate?] | [What was done; link to evidence] |

**Triangulation:** [Compare the test finding with evidence from another DOT strategy, such as a documented expert review or source analysis. State whether they agree or differ. If not yet available, mark it as a gap rather than claiming triangulation.]

DOT framework: ictresearchmethods.nl.

## 3. Results

Show the spread across runs (e.g. min–max or each run), not a single number.

**Incidents:** [Access problems, session limits, branch forks]

**Excluded time:** [Minutes and reason, e.g. waiting for access or a merge decision]

**As expected:** [What happened as expected?]

**Unexpected:** [What differed?]

**Possible explanation:** [Why might this have happened? Separate observation from an unverified explanation.]

### 3b. Agent behaviour

[Report how the agent behaved as a finding in itself: deviations from the skill, improvisations, rules that conflicted, fields it ignored, and what it did not look at. Distinguish literal compliance from deliberate deviation.]

## 4. Limitations

[What did the test not prove? Identify missing or weak evidence, uncontrolled variables, sample size, and conditions that limit the result.]

## 5. Recommendations

| Rank | Finding | Recommendation | Evidence |
| --- | --- | --- | --- |
| [Must / Should / Could] | [What happened, which means what it implies] | [To prevent that, I recommend to ... A second sentence may say where the result shows up.] | [Section, test or source] |

[When the evidence is thin, the recommendation is a follow-up test.]

## 6. Conclusion

[Answer the hypothesis directly: supported, not supported, or inconclusive. Summarise the evidence and the most important limitation; do not introduce new findings.]

## 7. Expert validation

**Expert / role / date:** [To be completed by the expert]

**Relevant learning outcome(s):** [Only those this test claims to support]

**Feedback and evidence:** [Expert input, referring to specific results or artefacts]

**Suggested improvement:** [Expert input]

## Appendix: References

[List the sources used to support the document's context, assumptions, hypotheses, methods, and claims. For each reference, include the author or organisation, title, date if available, and a link. Link each relevant claim or section to its source. Mark missing references clearly.]
