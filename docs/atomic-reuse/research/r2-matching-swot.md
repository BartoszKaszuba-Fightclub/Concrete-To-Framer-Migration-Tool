# R2: Script or agent for matching captured blocks to Basis components

Date: 2026-12-08. Branch `atomic-reuse`. Research only; nothing in Framer or in the capture was changed.

## Question

Which approach matches each captured block of a page to the Basis UI kit component that needs the fewest changes, within 10 minutes per page, without a person approving it, and with output within 4 px of the source?

1. **Script.** A deterministic program (same input, same output) compares captured subtrees (a block and everything inside it) with a catalogue of Basis component signatures (slots, structure, sizing) and scores the change cost.
2. **Agent with catalogue.** An LLM agent (a language model that reads input and decides) reads a JSON description of each Basis component and the digests (per-block JSON files of the capture) and picks the component per block.
3. **Hybrid.** The script proposes the top candidates with scores; the agent decides close calls.

## Answer in short

The sources point to a hybrid. Tree comparison is cheap at this page size and gives the same answer on every run [4] [5], while LLMs are unstable between runs even when set to be deterministic [3], lose detail in long inputs [9], and are weakest at layout and exact visual elements [1] [2]. Choosing from a short candidate list is the LLM strategy that held up best in a matching study [10]. The recommendation is a script that does all measuring and scoring (structure, slot count, size, text style) and produces the top 3 candidates per block, with an agent called only for blocks where the best two scores are close or no candidate is good enough. The 4 px rule is checked by the script after the build step, never by the agent. No source measured the whole task (capture to design-system component), so the time and accuracy figures below are estimates from stated assumptions and need a test.

## What the capture already provides

Facts from `/Users/bartosz/Documents/Concrete-To-Framer-Migration-Tool/Database/digest/nesting/zeppelin-cat/1200/default/` (one site, one width):

- `structure.json` (472 KB): 563 nodes, each with tag, classes, parent, ordered children, a box (x, y, width, height), render state and traits. Of these, 461 are visible nodes and 124 are wrapper nodes (layers that only position a child), per `component-candidates-v2-1200.txt`.
- `components.json` (68 KB): 120 records (100 molecules, 19 buttons, 1 field) and 29 definitions (signatures built from computed style: font, size, weight, colour, border). The grouping compares only the block tag and the tags of its direct children (`scripts/generic-extractor/components.ts`), so it is one level deep.
- `digests/`: 120 `cmp-*.json` files plus 2 `clip-*.json` and an index. Together 9,993,058 bytes, about 22 KB for one digest (`cmp-001.json`) with assets, evidence, hierarchy, tokens and warnings.
- `computed.json` (892 KB): computed styles per node.
- Experiment E1 ([synthesis](../2026-12-02-component-first-build/synthesis.md), output [`component-candidates-v2-1200.txt`](../2026-12-02-component-first-build/scripts/component-candidates-v2-1200.txt)): of 29 groups, 16 differ only in content, 2 in one style value (variant), 11 in structure below the first level (distinct). Largest block: a section of 1200 x 1838 px with 91 layers and 19 wrappers (`sig-007`, which the capture wrongly grouped as 3 equal sections).
- Basis catalogue (`docs/atomic-reuse/research/basis-inventory.md`): 31 components, 25 colour styles, 25 text styles. Each component lists variables (name and type) and a variant count (for example Card: Image, Badge, Headline, Description, Truncate, Link, New Tab, Labels; 4 variants). It holds no sizes, slot positions or layer structure yet.

Implication: the input is small for a script (a page has hundreds of nodes and about 30 groups, with a few dozen distinct block shapes) and large for an agent if every digest is read (about 10 MB, so roughly 2.5 million tokens at an assumed 4 bytes per token). Per group, one representative digest (about 6,000 tokens) is enough.

## SWOT: script

| | |
| --- | --- |
| **Strengths** | Same input gives the same output, so a run can be repeated and diffed; LLM runs cannot guarantee this [3]. Exact numbers: box sizes, paddings and font values are compared as numbers, which suits the 4 px rule. Tree edit distance (the minimum number of node insertions, deletions and renames that turn one tree into another) is a standard way to compare DOM subtrees [4] [6]. Cost at this size is small: the general algorithm is cubic in node count [5], which is trivial for subtrees of 2 to 91 layers, and the restricted top-down variant is cheaper still [4]. Runs without a person, cost per page near zero, and the score is explainable (which slot, which style value). |
| **Weaknesses** | Needs hand-built signatures for 31 components, and the catalogue holds none yet (no sizes, no layer structure). Cannot judge meaning: a heading plus text plus image could be Card, Feature Card or Row Card, and only slot and size rules separate them. Unit costs (what an extra layer costs against a different font size) are chosen by a person and need tuning. The capture contains wrappers (124 wrapper nodes against 461 visible nodes) that must be stripped first or they inflate distances. The existing grouping is one level deep, so a better subtree comparison must be written. |
| **Opportunities** | The same comparison already exists in the repo for grouping (E1), so the code and the tests are partly there. The score can be used as a gate: a block above a cost limit is built as plain layers. Repeated-sibling handling (a variant of the metric that treats equal siblings with different counts as similar [4]) matches footer link lists of 4 to 11 items. Signatures can be generated from the Basis project itself once, then versioned. |
| **Threats** | Unseen block shapes (the 11 distinct groups in E1) produce poor scores and no good match. A wrong signature silently misranks every page that contains the block. Tree distance counts structure, not look, so two structurally equal blocks with different design intent tie. Overfitting to one site (zeppelin-cat at 1200) is possible; only one capture was examined. |

## SWOT: agent with catalogue

| | |
| --- | --- |
| **Strengths** | Judges meaning and intent that numbers miss, such as whether a block is a testimonial or a feature card; this is the part of the task where models are used in design-to-code and prototyping work [11]. Needs little setup: the catalogue is a JSON file and a prompt. Handles unseen shapes by reasoning instead of failing a threshold. Picking the best option from a candidate list is the strongest of the tested LLM strategies for matching records [10]. |
| **Weaknesses** | Not repeatable: models set to be deterministic still varied in accuracy by up to 15% between runs, and no model was repeatable on every task [3]. Weak on the exact things this project needs: models lag in recalling visual elements and in layout [1], and omission, distortion and misarrangement of elements are documented failures [2]. Relevant detail inside long input is used less reliably when it sits in the middle [9], which affects a 22 KB digest or a 31-component catalogue. Pixel numbers (4 px) are not a strength; no source reports pixel-level accuracy for an LLM. Needs about 30 calls per page with a representative per group, each costing money and latency (no measured figure in the sources; see the estimate below). |
| **Opportunities** | Splitting the input into small parts improves results: dividing a screenshot into segments raised visual similarity by up to 15% [2], which supports one call per group with a short digest. A structured output with a fixed schema (component name, slot mapping, reason) can be validated by code. The agent can write the reason for each pick, which helps a designer reviewing the result. |
| **Threats** | Silent wrong picks that look plausible; without a score there is no signal to catch them. Results change when the model version changes. Front-end benchmarks report results that vary by task and condition [12], and one other search summary reports lower accuracy on large inputs (not verified on the page read). Without a person approving, a bad pick reaches the build step unless a code check stops it. |

## Hybrid

The script computes, for every block (or for one representative per group), a change cost against all 31 components and keeps the top 3. If the best score is clearly better than the second (gap above a threshold), or clearly good (below a limit), the script decides alone. If the gap is small, or all scores are poor, the agent receives the block digest and only the 3 candidates, and returns one choice or "none, build as layers". After the choice, the script maps the slots and checks sizes against the 4 px rule; the agent never edits numbers.

Why the sources favour it:

- Selecting from a candidate list beat judging each pair separately in LLM matching, and a compound strategy was proposed for cost-effectiveness [10]. A small candidate list also shortens the prompt, which lowers the risk of losing detail in the middle [9] and the call cost.
- Repeatability: the script decides the majority of blocks deterministically, so only close calls are exposed to the variation in [3]. Close calls can be asked twice or three times and compared.

The open question is the thresholds; they must be set from a labelled test set, which does not exist yet.

## Estimated time per page

Assumptions (none measured in the sources): 563 nodes and about 30 groups per page as in the zeppelin-cat capture; one representative per group; 31 components; an LLM call with a 6,000-token digest, a 3,000-token catalogue and a 500-token answer takes 15 to 40 s; calls may run in parallel up to 5 at a time; a person is not involved.

| Approach | Steps | Estimated time per page | Meets 10 min? |
| --- | --- | --- | --- |
| Script | Strip wrappers, build signatures for about 120 blocks, score against 31 signatures, map slots | 5 to 60 s | Yes, large margin |
| Agent with catalogue | About 30 calls (one per group) plus retries for invalid output | 8 to 20 min sequential, 2 to 5 min with 5 in parallel; about 0.3 to 0.5 million input tokens | Only in parallel; no margin if retried |
| Hybrid | Script as above, then agent on an assumed 5 to 10 close groups | 1 to 4 min with 5 in parallel; about 0.05 to 0.1 million input tokens | Yes |

The 4 px check is a code step in all three (seconds). The estimates must be replaced by a timed test on 3 to 5 pages before they are used in a plan.

## Common trends in the sources

- Tree comparison is established and cost is known: general tree edit distance is cubic and cannot be improved much beyond that [5], restricted versions are cheaper and fit DOM work [4], and the method is used to adapt wrappers when page structure changes [6]. For pages of hundreds of nodes, cost is not the limit.
- Models are weakest at layout and exact visual fidelity [1] [2], so numbers are best left to code.
- Models are not repeatable even when told to be [3], and use long input unevenly [9]. Both argue for short prompts and a code check.
- Splitting the task into parts helps [2] [11]; choosing from a short list works better than open judgement [10].
- Trained detectors reach about 91% component classification in one study [7] and work from pixels [8]. This is useful when no structure exists; the capture already has the structure, so the accuracy is not the reference here.
- No source compares a script and an LLM on mapping a captured DOM subtree to design-system components. The comparison in this document is built from neighbouring evidence.

## Recommendation and what the catalogue must contain

Build the hybrid, with the script as the main path. First step: the script alone, scored on the 29 groups of zeppelin-cat, with the agent added only where the script cannot decide.

Catalogue per Basis component, generated from the Basis project and stored as JSON:

- name, variants (name and what changes), and the variables with type (already in `basis-inventory.md`);
- slots: for each slot its type (text, image, link, icon, button, list), whether optional, and its position in the layer order;
- structure: layer tree with the wrapper layers removed, tag-neutral roles (container, heading, text, media, action), and repeat rules (list of items, min and max count);
- sizing: width and height per variant and breakpoint (1200, 810, 390), whether each is fixed, fill or hug, padding and gap;
- text styles and colour styles used by each slot (one of the 25 text styles and 25 colour styles), so a style change is part of the cost;
- nested components (for example the button inside Card);
- change cost rules: cost per slot added or removed, per size delta in px (zero up to 4 px), per style change, per wrapper;
- a list of near-twins (Card, Feature Card, Row Card, Link List) with the one rule that separates each pair;
- a labelled test set: for the captured groups, the correct component chosen by a person once, used to set thresholds and to count wrong picks.

Stop rule: if the script plus agent pick differs from the labelled set on more than a small agreed number of groups, or any matched block exceeds 4 px after the build step, the block is built as plain layers.

## Sources

Date read for all: 2026-12-08. Items 1 to 3, 5, 7 to 12 were read as the arXiv abstract page; item 4 as the conference page; the full papers were not read, so details beyond the abstracts are not used.

1. Chenglei Si, Yanzhe Zhang, Ryan Li, Zhengyuan Yang, Ruibo Liu, Diyi Yang. *Design2Code: Benchmarking Multimodal Code Generation for Automated Front-End Engineering.* arXiv (NAACL 2025), submitted 2024-03-05, v3 2025-02-09. https://arxiv.org/abs/2403.03163. Supports: models lag in recalling visual elements and generating correct layout.
2. Yuxuan Wan, Chaozheng Wang, Yi Dong, Wenxuan Wang, Shuqing Li, Yintong Huo, Michael R. Lyu. *Automatically Generating UI Code from Screenshot: A Divide-and-Conquer-Based Approach (DCGen).* arXiv (FSE 2025), submitted 2024-06-24, v3 2025-04-25. https://arxiv.org/abs/2406.16386. Supports: element omission, distortion and misarrangement failures; splitting into segments improved visual similarity by up to 15%.
3. Berk Atil, Sarp Aykent, Alexa Chittams, Lisheng Fu, Rebecca Passonneau, Evan Radcliffe, Guru Rajagopal, Adam Sloan, Tomasz Tudrej, Ferhan Ture, Zhe Wu, Lixinyu Xu, Breck Baldwin. *Non-Determinism of "Deterministic" LLM Settings.* arXiv, submitted 2024-08-06, v5 2025-04-02. https://arxiv.org/abs/2408.04667. Supports: accuracy varied by up to 15% across runs of models set to be deterministic.
4. Omer Barkol, Ruth Bergman, Shahar Golan (HP Labs). *A New Frequent Similar Tree Algorithm Motivated by DOM Mining: Using RTDM and its New Variant, SiSTeR.* KDIR 2011, SciTePress, 2011. https://www.scitepress.org/PublishedPapers/2011/36581/pdf/index.html. Supports: restricted top-down tree distance suits DOM mining, with an O(n²) all-subtree algorithm and handling of repeated siblings.
5. Erik D. Demaine, Shay Mozes, Benjamin Rossman, Oren Weimann. *An O(n^3)-Time Algorithm for Tree Edit Distance.* arXiv cs/0604037, 2006; ACM Transactions on Algorithms 6(1), 2009. https://arxiv.org/abs/cs/0604037. Supports: worst-case cubic cost of general tree edit distance and its optimality among decomposition algorithms.
6. Emilio Ferrara, Robert Baumgartner. *Automatic Wrapper Adaptation by Tree Edit Distance Matching.* arXiv 1103.1252, submitted 2011-03-07. https://arxiv.org/abs/1103.1252. Supports: tree edit distance matching used to find the same web data when page structure changes.
7. Kevin Moran, Carlos Bernal-Cárdenas, Michael Curcio, Richard Bonett, Denys Poshyvanyk. *Machine Learning-Based Prototyping of Graphical User Interfaces for Mobile Apps (ReDraw).* arXiv, submitted 2018-02-07, v2 2018-06-05 (IEEE TSE). https://arxiv.org/abs/1802.02312. Supports: detect, classify and assemble pipeline with 91% average component classification accuracy.
8. Xiaoyi Zhang and 11 co-authors (Apple, University of Washington). *Screen Recognition: Creating Accessibility Metadata for Mobile Applications from Pixels.* arXiv 2101.04893, submitted 2021-01-13. https://arxiv.org/abs/2101.04893. Supports: UI element detection from pixels with a trained model, built on 77,637 annotated screens; no accuracy figure was on the page.
9. Nelson F. Liu, Kevin Lin, John Hewitt, Ashwin Paranjape, Michele Bevilacqua, Fabio Petroni, Percy Liang. *Lost in the Middle: How Language Models Use Long Contexts.* arXiv (TACL 2023), submitted 2023-07-06, v3 2023-11-20. https://arxiv.org/abs/2307.03172. Supports: relevant information in the middle of a long input is used less reliably.
10. Tianshu Wang, Xiaoyang Chen, Hongyu Lin, Xuanang Chen, Xianpei Han, Hao Wang, Zhenyu Zeng, Le Sun. *Match, Compare, or Select? An Investigation of Large Language Models for Entity Matching.* arXiv (COLING 2025), submitted 2024-05-27, v3 2024-12-12. https://arxiv.org/abs/2405.16884. Supports: the selecting strategy (choose from a candidate list) is superior to pairwise matching; a compound framework adds cost-effectiveness.
11. Kristian Kolthoff, Felix Kretzer, Christian Bartelt, Alexander Maedche, Simone Paolo Ponzetto. *GUIDE: LLM-Driven GUI Generation Decomposition for Automated Prototyping.* arXiv 2502.21068, submitted 2025-02-28. https://arxiv.org/abs/2502.21068. Supports: LLM plus retrieval over a component library, decomposed into small requirements; no accuracy figure on the page.
12. Jingyu Xiao, Ming Wang, Man Ho Lam, Yuxuan Wan, Junliang Liu, Yintong Huo, Michael R. Lyu. *DesignBench: A Comprehensive Benchmark for MLLM-based Front-end Code Generation.* arXiv 2506.06251, submitted 2025-06-06, v3 2026-03-15. https://arxiv.org/abs/2506.06251. Supports: model performance varies by framework, task and condition; the abstract page gave no pixel figure (a claim of lower accuracy on large inputs comes from a search summary only and is not relied on).
