# Decision Journal

<!-- Append DEC-NNN entries below. Gate/Inform: full format. Auto-tier: logged in decisions-auto.log. -->
<!-- Target: .gse/decisions.md -->
<!-- This is the AUTHORITATIVE format — spec §11 and activities reference this template. -->

## Format

Each DEC-NNN entry follows this canonical structure — the single DEC format; activities and spec §11.2 — Format follow it. The `sprint:` field is REQUIRED — it lets `/gse:compound` Axe 2 filter entries by sprint.

### DEC-NNN — <Short title>

- **Sprint:** {NN}                           <!-- integer sprint number; `null` for pre-sprint-1 decisions (e.g., Intent Capture, Adopt Mode choices) -->
- **Type:** scope-shaping | architectural | methodology-deviation | behavioral | cosmetic
- **Tier:** Gate | Inform | Auto             <!-- per spec §P7 — Risk-Based Decision Classification -->
- **Date:** YYYY-MM-DD
- **Activity:** /gse:<activity>                <!-- the activity that raised the decision -->
- **Branch:** <branch name>                  <!-- optional -->
- **Decision:** <what was decided, one sentence>
- **Context:** <why this decision was needed — the situation that prompted it>
- **Options considered:** <if Tier=Gate: list the options presented to the user; otherwise: "not applicable (Inform/Auto tier)">
- **Chosen:** <the selected option>          <!-- Tier=Gate only -->
- **Excluded alternative:** <choice-Gates with P8 consequence analysis only: the credible option deliberately NOT offered + exclusion reason (spec §P8 — anti-framing rule); omit this line otherwise>
- **Rationale:** <why this option was chosen — link to requirements, constraints, or trade-offs>
- **Consequence horizon:**                   <!-- choice-Gates with P8 analysis: the CHOSEN option's horizons only; omit otherwise -->
  - **Now:** <immediate effect>
  - **3 months:** <medium-term effect>
  - **1 year:** <long-term effect>
- **Reversibility:** High cost | Medium cost | Low cost   <!-- Tier=Gate; omit otherwise -->
- **Review trigger:** <when to revisit this decision>     <!-- optional -->
- **Traces:**                                <!-- optional, lists of related artefact IDs -->
  - derives_from: [OQ-NNN | REQ-NNN | DES-NNN | ...]
  - impacts: [DES-NNN | TASK-NNN | ...]
  - supersedes: [DEC-NNN]
- **Status:** draft | accepted | superseded
- **Decided by:** user | agent

<!-- Begin DEC entries below this line. Entries are appended chronologically. -->

### DEC-001 — Project lifecycle mode: Full

- **Sprint:** null
- **Type:** scope-shaping
- **Tier:** Gate
- **Date:** 2026-12-10
- **Activity:** /gse:go
- **Branch:** main
- **Decision:** Run TRUSTLAB in Full mode (LC01 > LC02 > LC03) with the full artifact set.
- **Context:** First /gse:go on greenfield TRUSTLAB. The structural scan found an empty tree (0 source files, no manifest, no persistence, no entry points, no tests, no CI/Dockerfile) — the rules resolve to Lightweight with low confidence; INT-001 describes a multi-module browser app (simulator / policy engine / scoring / report export) with a pinned Vitest suite and a containerized deploy.
- **Options considered:** (1) Full — complete artifact trail, worktree isolation, 8-dim health; (2) Lightweight — PLAN > REQS > PRODUCE > DELIVER, branch-only, no DESIGN/REVIEW artifacts, upgradable later.
- **Chosen:** Full
- **Excluded alternative:** Micro — fails the triviality pre-filter (the repo has git history) and cannot carry a multi-module deliverable with pinned tests; excluded without a Gate.
- **Rationale:** The intended scope (per INT-001) produces the signals that push to Full once code exists (multi-module, pinned tests, Docker deploy); Full preserves the DESIGN + test-strategy + REVIEW trail referenced by the project's demo; the upgrade path is one-way — starting Full avoids retro-scaffolding artifacts mid-course.
- **Consequence horizon:**
  - **Now:** worktree-based git workflow; LC01 (COLLECT > ASSESS > PLAN) opens next.
  - **3 months:** full sprint artifacts (design.md, test-strategy.md, review.md, compound.md) accumulated; heavier ceremony per sprint.
  - **1 year:** complete traceability trail INT-001 → REQ → TST → delivery, at the cost of more process overhead.
- **Reversibility:** Medium cost
- **Review trigger:** If ceremony proves too heavy for the course cadence (OQ-006 resolved at PLAN), adjust within Full — downgrade is not supported.
- **Traces:**
  - derives_from: [INT-001]
  - impacts: [TASK-001, TASK-002, TASK-003, TASK-004, TASK-005, TASK-006, TASK-007, TASK-008, TASK-009]
- **Status:** accepted
- **Decided by:** user
