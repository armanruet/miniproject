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

### DEC-002 — Scenario scope: four scenarios ship, two demoed

- **Sprint:** null
- **Type:** scope-shaping
- **Tier:** Gate
- **Date:** 2026-12-10
- **Activity:** /gse:plan --strategic
- **Branch:** main
- **Decision:** Keep all four scenarios in product scope (TASK-001 unchanged); the live demo covers two (Poisoned Inbox, The Generous Refund).
- **Context:** OQ-005 from INT-001 ("ship 4, demo 2 — confirm Sprint 1") resolved at the first strategic planning gate.
- **Options considered:** (1) confirm 4 in scope / demo 2; (2) trim to 2–3 and defer the rest to the backlog.
- **Chosen:** Confirm — build 4, demo 2.
- **Excluded alternative:** Single-scenario micro-scoping was never offered — INT-001's R1 fixes the four-family library as a core requirement; the question was demo-vs-product separation, not library size.
- **Rationale:** The demo-time constraint is handled by demo selection, not product scope; the extra scenarios add ~0 marginal sprint points (TASK-001 stays 2 pts) and carry the teaching breadth the lab is about.
- **Consequence horizon:**
  - **Now:** TASK-001 unchanged; demo script uses 2 scenarios.
  - **3 months:** all four families available for re-runs and report diffs.
  - **1 year:** library breadth fixed for the course audience; new scenarios stay a backlog item (scenario editor parked).
- **Reversibility:** Low cost
- **Review trigger:** Revisit only if demo overruns are observed.
- **Traces:**
  - derives_from: [OQ-005, INT-001]
  - impacts: [TASK-001]
- **Status:** accepted
- **Decided by:** user

### DEC-003 — Sprint method: mini-sprints at ~3 points

- **Sprint:** null
- **Type:** scope-shaping
- **Tier:** Gate
- **Date:** 2026-12-10
- **Activity:** /gse:plan --strategic
- **Branch:** main
- **Decision:** Adopt ~3-point mini-sprints (course cadence): config budget_per_sprint set to 3; Sprint 1 is a 3-point slice of the pool.
- **Context:** OQ-006 from INT-001 ("~3 points per sprint, course timing") resolved at the first strategic planning gate. Pool holds 10 TASKs ≈ 23 pts — the 10-pt default pace would finish the pool in 2–3 sprints; the confirmed 3-pt cadence implies ~8 mini-sprints, or a consciously trimmed/partial delivery inside the course deadline.
- **Options considered:** (1) ~3 pts/sprint (course cadence); (2) GSE default 10 pts/sprint.
- **Chosen:** ~3 points per sprint (course).
- **Excluded alternative:** A 5-pt middle pace was not offered — the course constraint states a cadence; re-opening a middle value would second-guess a question the user's own notes already answered.
- **Rationale:** Course timing is a hard external constraint; small slices keep per-sprint review load inside the point measure (P10 counts the pair's review effort — generation speed does not shrink the budget); partial-delivery remains available at DELIVER if the deadline binds.
- **Consequence horizon:**
  - **Now:** budget_per_sprint = 3; Sprint 1 ≈ scaffold + scenarios (3 pts).
  - **3 months:** pool traversed across many mini-sprints, or a consciously trimmed delivery.
  - **1 year:** high evidence density per sprint at the cost of more planning/review ceremony per sprint.
- **Reversibility:** Low cost
- **Review trigger:** If mini-sprints prove too small to hold meaningful increments, revisit via `/gse:plan --tactical` and/or config.
- **Traces:**
  - derives_from: [OQ-006, INT-001]
  - impacts: [TASK-010, TASK-001]
- **Status:** accepted
- **Decided by:** user

### DEC-004 — Re-run → verdict-diff loop stays in first-product scope

- **Sprint:** 1
- **Type:** scope-shaping
- **Tier:** Gate
- **Date:** 2026-12-10
- **Activity:** /gse:reqs
- **Branch:** gse/sprint-01/integration
- **Decision:** The configure → re-run → verdict-diff loop remains in scope for the first delivered product.
- **Context:** OQ-001 from INT-001 ("cut to run-only observation if the sprint squeezes") resolved at the REQS Step 0 gate.
- **Options considered:** (1) keep re-run + diff in scope; (2) cut to run-only observation, park diff to backlog.
- **Chosen:** In scope — re-run + diff.
- **Excluded alternative:** Deferring the diff specifically while keeping config editing was not offered — the diff is what makes re-configuring meaningful; a config editor without a diff is a UX half-feature.
- **Rationale:** The loop is "what makes the lab a lab" (INT-001's own words); it anchors the TASK-006/TASK-007 requirement chain; if course timing squeezes, it is the first cut candidate at DELIVER (partial-delivery path), not a scope reversal.
- **Consequence horizon:**
  - **Now:** TASK-006/TASK-007 keep must-priority; their REQs land in their sprint.
  - **3 months:** the demo's "flip a switch → verdicts change" moment is supported end-to-end.
  - **1 year:** re-run/diff remains the differentiating interaction of the lab.
- **Reversibility:** Medium cost
- **Review trigger:** DELIVER — re-check before partial-delivery cuts; squeeze → cut here first.
- **Traces:**
  - derives_from: [OQ-001, INT-001]
  - impacts: [TASK-006, TASK-007]
- **Status:** accepted
- **Decided by:** user
