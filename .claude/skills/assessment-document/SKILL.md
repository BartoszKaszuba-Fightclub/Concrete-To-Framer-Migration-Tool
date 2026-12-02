---
name: assessment-document
description: Writes, restructures and reviews a project document that assessors read as evidence of learning outcomes (Fontys software and UX outcomes). Covers the Introduction and Background, document structure, research question and subquestions, recommendation tables, conclusion, a learning outcome review and a review checklist. Use when the user asks to write, review or give feedback on a realisation or research document, asks whether a document proves a learning outcome, or mentions assessors, DOT framework, subquestions or learning outcomes.
---

# Assessment document

## Core rules

These rules apply to every task in this skill. Other sections do not repeat them.

1. **Never invent facts.** This covers results, demo contents, numbers, names, dates, sources, links, and which of two conflicting values is correct. If a fact is missing or ambiguous, ask the user or flag it. Never guess silently.
2. **Leave student and assessor work alone.** Never write expert feedback or reflection content. Never award grades or claim that an outcome is achieved.
3. **Preserve the user's work.** Make targeted edits. Keep the user's wording, structure and manual edits made between turns. Reload the page before each new round of edits.
4. **Back every claim.** Every claim of evidence points to a concrete section, appendix or artefact. If there is none, flag the gap instead of filling it.
5. **Write plainly.** Use short sentences in the document's language (usually English). No AI filler, no unclear actors ("the supplied…").
6. **Stay in scope.** Only review the learning outcomes the user names or the document claims to prove. Do not demand work far beyond the document's scope.
7. **Structure is a guide, not a template.** Do not add a section only because this skill lists it. Every section needs a reason: it answers a subquestion, provides evidence, supports traceability, or is required for grading.

## Grading context

Assessors read the document as evidence. The story must read as: *I analysed X (subquestions) → I built or designed it (main chapter + demo) → therefore I recommend Y.*

| Part | What it proves | How to make it count |
| --- | --- | --- |
| Research question + subquestions | What was analysed | Each subquestion maps to a chapter that answers it |
| Recommendation | Insight from the analysis (extra points) | Every recommendation traces to a finding with a section reference |

## Introduction and Background (required in every document)

Every document must have a clear Introduction and Background. If either is missing or weak, flag it and propose text built only from facts in the document or its linked documents.

### Introduction

In one or two short paragraphs, the Introduction states:

1. **Purpose:** why the document exists. Name the problem or need, the stakeholder who has it, the decision the document supports, and the learning outcome(s) it is meant to prove.
2. **Contents:** what the reader can find in the document, in reading order, with one short phrase per main chapter.
3. **Related documents:** links to documents this one builds on or feeds into.

### Background

The Background lets a reader with no prior knowledge understand the context. It simply explains, in this order:

1. **The organisation:** what Fightclub (or the relevant organisation) is and what it does.
2. **The problem:** what goes wrong now and for whom. Support it with evidence: a number, a stakeholder statement or an observation, with a section or appendix reference. "The process takes too long" needs a number or a quote.
3. **The project:** what the project aims to build.
4. **The goal:** what the project should achieve, and how success will be recognised.
5. **Scope:** what is in and out, when relevant.

### Checks

- If the reader has to guess why the document exists, flag it.
- Flag reasons that are assumed but not supported, and reasons the rest of the document never comes back to.
- If the document has no clear reason to exist, or overlaps with another document, say so and suggest merging or reframing it.
- Check that the Introduction's contents list matches the actual chapters.

## Document structure

This order is an example. Keep the user's existing content and restructure only to fit it. Flag sections without a reason and suggest removing or merging them.

1. Document details table (see example below).
2. Version control table: Version, Author, Contributor, Date, Change. Keep every row inside the table. List "Notion AI (editing support)" as contributor for AI-assisted versions.
3. Table of contents.
4. Introduction (see above).
5. Background (see above).
6. Research question and subquestions (in the Background or as its own section).
7. Methodology: DOT framework table with columns Strategy | Method | Subquestions | Application. Strategies: Library, Field, Lab, Showroom, Workshop. Cite ictresearchmethods.nl.
8. Main content chapter (e.g. pipeline steps as Step | Input | How the data is used | Output tables).
9. Demo (optional).
10. Recommendation.
11. Conclusion.
12. Expert feedback.
13. Reflection.
14. Glossary (optional).
15. Appendices: supporting material that would interrupt the main text, such as a stakeholder register, interview questions, raw data or full test results. Reference each appendix from the main text; remove appendices that nothing refers to.

### Document details table example

Place this table at the beginning of the document. Use the document's own details; the values below are only an example.

| Document details | Value |
| --- | --- |
| Project | AI-assisted website migration to Framer |
| Author | Bartosz Kaszuba |
| Contributor(s) | - |
| Date | 2026-10-28 |
| Version | 0.3 |
| Status | Draft — expert feedback and reflection pending |
| Intended audience | Assessors, Fightclub stakeholders |

## Research question

- For a realisation document, phrase the main question as "How does X work … and how can it be improved?" The second half makes the recommendation part of the answer.
- Write 3–5 subquestions in a table (# | Subquestion). Typical pattern: required data/requirements → steps/design → what was actually realised vs planned → what adds little value or leaves gaps.
- Name the user group and define vague terms ("better": faster, fewer steps, user rating). If the main question bundles several problems, give each its own subquestion.
- Link each subquestion to a DOT method in the methodology table.

## Recommendation

Write it as tables grouped by theme (e.g. remove/simplify steps, change data, improve handoff):

| Finding | Evidence | Recommendation |
| --- | --- | --- |
| Concrete observed fact with numbers | Section reference (e.g. "4.1 step 4", "evaluation 4.3") | Imperative action |

- Open with one line stating which subquestion(s) the recommendations answer, then an **Overall direction** sentence.
- Rank the recommendations (e.g. MoSCoW with stakeholders), not just number them. When advising an organisation, add Effort and Success measure columns.
- Use only evidence from the document or its linked documents. If a recommendation has no evidence, find it in a related document, soften it into a test for the next iteration, or merge it with another point. Tell the user which ones were weak.
- If the user asks to keep the document self-contained (e.g. no comparison with another tool), base findings only on the run itself.
- End with a short **Next iteration** subsection.

## Conclusion

Answer each subquestion in 2–3 sentences (bold label "SQ1 – …"), then the main question. Use only facts stated elsewhere in the document.

## Learning outcomes

Use these as the reference for reviewing evidence and structuring the expert feedback section. Source: Learning outcomes. Preserve these descriptions word for word.

### Software (S2)

#### Analysis-S2

Analyze software development processes and products in varied environments. Solve problems creatively using basic and advanced concepts independently.

#### Advise-S2

Advice for organizing processes and information for new software: adapt to changes, select from limited approaches, tailor solutions to constraints.

#### Design-S2

Create software that integrates into ICT systems, meets specific requirements, and can be easily incorporated post-delivery. Deal with unpredictability using a limited range of approaches to design efficiently.

#### Realise-S2

Develop and test software components according to specifications, address requirements, handle unpredictability, integrate smoothly with existing ICT infrastructure, select methods to resolve issues.

#### Manage&Control-S2

Simplify: Oversee software development, improve performance, and ensure compatibility with existing systems. Deal with uncertainties when needed.

### UX (U2)

#### Analysis-U2

Analyze user interactions, products, and information flows in complex environments. Solve problems with limited choices, combining basic and in-depth concepts with some autonomy.

#### Advise-U2

Provide advice on organizing user interactions and information for ICT systems, addressing issues and making recommendations for better communication and user satisfaction.

#### Design-U2

Design user interface for ICT system considering both hardware and software. Meet user requirements, handle unpredictability, choose effective design approach.

#### Realise-U2

Develop and test user interactions for an ICT system, meeting design requirements and managing unpredictability during implementation. Ensure effective communication between user and system, aligning interface components with overall design for a satisfac

#### Manage&Control-U2

Simplify the text: Improve user experience in ICT system based on feedback. Handle unpredictability by selecting methods to enhance performance and communication.

### General

#### Professional standard

You use professional methods to set goals, involve stakeholders, conduct research, provide advice, make decisions, and deliver reports ethically and sustainably, both individually and in teams.

#### Personal leadership

You know your strengths and weaknesses in ICT and personal growth. You act according to your values to improve and learn continuously.

## Learning outcome review

When asked whether a document proves a learning outcome, review it like a Fontys assessor: critical but realistic. Judge what is there and name the real weaknesses; do not nitpick.

1. **Feed up** per outcome: split the description into its parts (e.g. Advise-S2: adapt to changes, select from limited approaches, tailor solutions to constraints). Per part, state what evidence an assessor expects, derived from that outcome's own description. Add what every outcome needs from the research approach: **triangulation** (conclusions rest on more than one DOT strategy) and **traceability** (finding → requirement → design decision → recommendation).
2. **Verdict** per outcome: shown, mostly shown, partly shown, or not shown, with one sentence explaining why. Check each part against the feed up and against that outcome's list in *Things to look out for*.
3. Under each outcome, list **Strengths** with section references, then **Weaknesses an assessor will flag**, phrased from the assessor's point of view: what they expect to see and what is missing.
4. If the document has user stories or requirements, map them per outcome: which stories, gaps or sections support which outcome, and which outcome parts have no support.
5. **Feed forward**: at most 3–5 changes that most improve the grade, ordered by impact and dependency, each named with the DOT method that delivers it (e.g. Interview, Requirements prioritization, Usability testing).
6. Offer to apply the fixes.

## Things to look out for

Use each outcome's list only for that outcome; do not carry feedback from one outcome to another. The research approach list applies to all.

### Research approach (all outcomes)

- Evidence that is claimed but not shown (a method without its questions, prompts, raw output or session notes), and claims that overstate the work ("tests" when it only describes).
- Work that already happened must be in past tense with dates, not written as a plan.
- Evidence from one strategy or one person, especially when that person also framed the problem or reviews the work. Ask to name it as a limitation.
- Each method sits in the methodology table under the right DOT strategy, and the stated approach matches what was done (e.g. prototype fidelity).
- Sources and inputs the student collected but never used.
- Each iteration states what changed and why; nothing disappears between iterations without a reason.
- AI-generated leftovers and errors the student did not catch.

### Analysis

- Claims that repeat one source instead of an observation.
- Subjects of the analysis (users, stakeholders, processes) are described concretely, using sources that are already available.
- Problem statements are verified against the actual current state, with dated evidence.
- Every part of the outcome description is analysed, not only mentioned in the introduction.
- Relevant theory is applied, especially to the core tension in the research question.
- Selection and scoping criteria are backed by data or stand on their own argument.

### Advise

- The rules under *Recommendation* are met: ranked, traceable to an in-scope finding, with effort and a success measure.
- Validation that is claimed without a record.
- The advice is positioned against existing plans and solutions in the organisation.
- Advice and design match: nothing designed without advice, no advice without a design, no open choice between options.

### Design

- The design covers the hardware and contexts of use, not one setup only.
- Every requirement from the analysis is designed; name the ones that are not.
- Unpredictability beyond the happy path: loading, failure, empty, partial and conflict states.
- The organisation's own systems and constraints are visible in the design, not only mentioned.
- Accessibility (contrast, text size) is checked with measurements, not impressions.
- Layout errors and inconsistencies between screens (overlaps, controls, labels, terms the audience does not use).

## Review checklist

When asked for feedback, read the whole document and any linked documents, then report in these groups:

1. **Reason and evidence:** the Introduction and Background checks above; sections without a clear reason.
2. **Contradictions:** facts that differ between sections or with linked documents (language/slug, counts, warning names, who confirms what: designer vs developer); scope that conflicts with recommendations or with data that is still captured; cross-references pointing to the wrong document or section.
3. **Leftovers and polish:** outdated status, version or date; broken or empty table rows; spelling, grammar and name typos; inconsistent spelling of the same name; wrong or skipped heading levels; numbering that does not match; empty headings and paragraphs; stray characters; inconsistent table layout; AI-sounding phrasing.
4. **Framing for grading:** empty chapters that need the student's own input (expert feedback, reflection); subquestions without a matching chapter or conclusion answer.

## Before handing over

Check each point before finishing. If one fails, fix it or tell the user.

1. The Introduction states the purpose and the contents; the Background covers organisation, problem, project and goal.
2. Every subquestion maps to a chapter and is answered in the Conclusion.
3. No fact appears in the Recommendation or Conclusion that is not elsewhere in the document.
4. Every evidence claim has a working section, appendix or artefact reference.
5. No table row sits outside its table; no new empty headings or paragraphs.
6. A version control row exists for AI-assisted changes. Ask the user for the version number if it is unclear.
7. Tell the user what changed and list what still needs their input.
