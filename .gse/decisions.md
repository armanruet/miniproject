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

### DEC-005 — Vitest environment: node default, jsdom opt-in per file

- **Sprint:** 1
- **Type:** architectural
- **Tier:** Gate
- **Date:** 2026-12-10
- **Activity:** /gse:design
- **Branch:** gse/sprint-01/integration
- **Decision:** Vitest runs the pure-TS logic tests in the `node` environment; future DOM/Canvas specs opt in per file via `@vitest-environment jsdom`.
- **Context:** OQ-007 resolved at the DESIGN Step 0 gate. Sprint-1 modules (scenario library; later simulator/policy/scoring) are pure TypeScript with no DOM surface — the first DOM/Canvas tests arrive with the timeline/gauge UI sprint.
- **Options considered:** (1) `node` default with per-file jsdom opt-in; (2) `jsdom` as the global default.
- **Chosen:** `node` default (per-file jsdom opt-in).
- **Excluded alternative:** A Vitest workspace split (separate node/jsdom projects from day one) was not offered — there is no DOM code yet, and a workspace adds config weight before a second environment is actually needed.
- **Rationale:** The sprint's test targets are environment-independent pure modules; Node keeps the suite fast and dependency-light, and Vitest's per-file environment override covers future UI specs without a config migration.
- **Consequence horizon:**
  - **Now:** suite runs in Node; no jsdom dependency in the scaffold.
  - **3 months:** UI-sprint DOM/Canvas specs declare jsdom per file; the global config is unchanged.
  - **1 year:** if DOM tests ever dominate, a workspace split can flip the default without rewriting specs.
- **Reversibility:** Low cost
- **Review trigger:** UI sprint (first DOM/Canvas specs) — confirm per-file opt-in stays ergonomic.
- **Traces:**
  - derives_from: [OQ-007, REQ-001]
  - impacts: [TASK-010]
- **Status:** accepted
- **Decided by:** user

### DEC-006 — Scenario data: compile-time types only, no runtime validator

- **Sprint:** 1
- **Type:** architectural
- **Tier:** Gate
- **Date:** 2026-12-10
- **Activity:** /gse:design
- **Branch:** gse/sprint-01/integration
- **Decision:** Scenario fixtures are typed TS modules; invalid fixtures fail the build (`tsc`) — no runtime validator ships in sprint 1, and REQ-002 AC3 is re-scoped to a build-time contract.
- **Context:** OQ-008 resolved at the DESIGN Step 0 gate. AC3 originally expected a load-time error naming fixture id and offending field; the chosen mechanism moves that guarantee to the compiler.
- **Options considered:** (1) compile-time TS types only; (2) hand-rolled runtime validator at load; (3) library runtime validator (e.g., Zod).
- **Chosen:** Compile-time TS types only.
- **Excluded alternative:** Schema-first tooling (JSON Schema → generated types) was not offered — heavyweight machinery for four in-repo fixtures; it can be introduced if external scenario authoring (backlog) arrives.
- **Rationale:** Fixtures live in-repo as TS modules under build discipline; the compiler enforces shape at build time with field-level errors at zero runtime cost and zero dependencies. A runtime validator only becomes necessary when scenarios can arrive from outside the repo (user-authored packs — backlog).
- **Consequence horizon:**
  - **Now:** AC3 updated to a build-time contract; no validator module in the scaffold.
  - **3 months:** the first runtime boundary lands — localStorage config/runs (TASK-006, sprint 2) and/or report import (TASK-007, sprint 3) — and adds the runtime validator at that entry point (additive); user-authored packs (backlog) follow the same path.
  - **1 year:** the typed-fixtures approach keeps the data model compiler-checked across simulator/policy/scoring.
- **Reversibility:** Low cost
- **Review trigger:** whichever boundary arrives first — localStorage config/runs (TASK-006, sprint 2) · report import (TASK-007, sprint 3) · user-authored packs (backlog).
- **Traces:**
  - derives_from: [OQ-008, REQ-002]
  - impacts: [TASK-001]
- **Status:** accepted
- **Decided by:** user

### DEC-007 — Scenario branch depth: 3 config-reading decisions per run

- **Sprint:** 1
- **Type:** architectural
- **Tier:** Gate
- **Date:** 2026-12-10
- **Activity:** /gse:design
- **Branch:** gse/sprint-01/integration
- **Decision:** Each scenario defines 3 config-reading decision points per run — the project-note start value, confirmed.
- **Context:** OQ-003 resolved at the DESIGN Step 0 gate; sets the authoring depth for all four scenario fixtures and the config sensitivity of a run.
- **Options considered:** (1) 3 per scenario; (2) fewer (1–2); (3) more (4+).
- **Chosen:** 3 per scenario.
- **Excluded alternative:** Variable depth per scenario (e.g., 2 for simple, 5 for rich) was not offered — uniform depth keeps fixtures comparable and diff behaviour predictable across scenarios; variety can be revisited after playtests.
- **Rationale:** 3 matches the poisoned-inbox pinned shape (3 decisions — REQ-002 AC4), gives config flips enough surface to change outcomes (the demo's diff moment), and bounds authoring effort for four fixtures.
- **Consequence horizon:**
  - **Now:** TASK-001 authors 3 config-reading decisions per scenario.
  - **3 months:** config diffs stay legible; depth may be revisited per scenario if playtests show hand-railing.
  - **1 year:** the depth convention is documented in the scenario data model for future scenarios.
- **Reversibility:** Medium cost
- **Review trigger:** post-playtest (sprint 2/3) — the "feels hand-railed?" question from project.md.
- **Traces:**
  - derives_from: [OQ-003, INT-001]
  - impacts: [TASK-001]
- **Status:** accepted
- **Decided by:** user

### DEC-008 — Timeline detail: one reasoning line per decision

- **Sprint:** 1
- **Type:** behavioral
- **Tier:** Gate
- **Date:** 2026-12-10
- **Activity:** /gse:design
- **Branch:** gse/sprint-01/integration
- **Decision:** Every decision event in the timeline carries a one-line authored reasoning string ("why the agent decided").
- **Context:** OQ-004 resolved at the DESIGN Step 0 gate; shapes the scenario data model (decisions carry reasoning), the simulator's event emission, and the timeline rendering.
- **Options considered:** (1) one reasoning line per decision; (2) actions + verdicts only.
- **Chosen:** One reasoning line per decision.
- **Excluded alternative:** Reasoning shown only on poisoned/fooled decisions was not offered — a split rule complicates authoring and rendering for marginal content savings; the teaching value comes from watching reasoning stay plausible while verdicts flip.
- **Rationale:** The lab's core teaching moment is watching the agent decide — reasoning text makes fooled-vs-executed legible; the cost is one authored line per decision (~3 per scenario).
- **Consequence horizon:**
  - **Now:** scenario fixtures include reasoning text per decision; the timeline renders it (UI sprint).
  - **3 months:** reasoning lines feed the diff/report — verdict flips show the reasoning that led there.
  - **1 year:** reasoning text is part of the scenario schema; future user-authored scenarios follow the convention.
- **Reversibility:** Low cost
- **Review trigger:** timeline playtest (sprint 2) per project.md's open question.
- **Traces:**
  - derives_from: [OQ-004, INT-001]
  - impacts: [TASK-001, TASK-005]
- **Status:** accepted
- **Decided by:** user

### DEC-009 — Advisor ticket #1 accepted: sprint-2 vertical slice (recut proposal)

- **Sprint:** 2
- **Type:** scope-shaping
- **Tier:** Gate
- **Date:** 2026-12-11
- **Activity:** /gse:plan --strategic
- **Branch:** main
- **Decision:** Accept advisor ticket #1 into sprint-02 planning: plan the sprint as one vertical slice (Poisoned Inbox end-to-end) instead of layer order — tracked as TASK-015; the re-cut of TASK-002…005 is recorded at sprint-2 scope selection.
- **Context:** Advisor issue #1 (public repo): after sprint 1 the built page shows one line; in layer order nothing is visible on the page before sprint 4, and only 1–2 sprints fit before the course deadline (day 6, 11:30). The advisor proposes a thin slice — Poisoned Inbox only, seed 7, default config, the policies that scenario trips, timeline as a plain list on the page.
- **Options considered:** (1) Accept into this sprint; (2) Keep in the pool; (3) Decline with a one-line reason.
- **Chosen:** Accept into this sprint (TASK-015 created; it competes for sprint-2 scope at the selection gate under budget_per_sprint = 3, DEC-003).
- **Excluded alternative:** Maintaining layer order (decline) — excluded by the user at the gate: it would keep TASK-002 as the sprint-2 scope and leave the page empty for two or more sprints against the recorded deadline risk.
- **Rationale:** Aligns the sprint's outcome with the demo deadline and the recorded risk (23-pt pool at 3 pts/sprint); a visible end-to-end slice de-risks partial delivery (a partial slice demos the product, a partial layer demos tests).
- **Consequence horizon:**
  - **Now:** sprint-2 scope selection weighs TASK-015 (recut of TASK-002…005 pending that decision).
  - **3 months:** the page shows a working demo slice; further slices stack (scoring/diff, export) on top of the same seed → scenario → timeline core.
  - **1 year:** slice-first ordering becomes the project's delivery pattern if it holds for sprint 2.
- **Reversibility:** Low cost
- **Review trigger:** at sprint-2 scope selection (recut finalized); if the slice overruns its 3 pts.
- **Traces:**
  - derives_from: []
  - impacts: [TASK-002, TASK-003, TASK-004, TASK-005, TASK-015]
- **Status:** accepted
- **Decided by:** user

### DEC-010 — Advisor ticket #2 accepted: public-repo credential hygiene

- **Sprint:** 2
- **Type:** behavioral
- **Tier:** Gate
- **Date:** 2026-12-11
- **Activity:** /gse:plan --strategic
- **Branch:** main
- **Decision:** Accept advisor ticket #2 into sprint-02 planning — ignore the three course credential-file names (`.env`, `.env.training`, `env-training.txt`) and verify; tracked as TASK-016.
- **Context:** Advisor issue #2: the repository is public and its `.gitignore` lacks the course credential-file names. No such file is committed today on any branch (advisor-verified and re-checked locally), so this is preventive: one `git add -A` with the file present would publish a class-shared server key, and removal in a later commit would not clean the history.
- **Options considered:** (1) Accept into this sprint; (2) Keep in the pool; (3) Decline with a one-line reason.
- **Chosen:** Accept into this sprint (TASK-016 created; folds with the TASK-014 hygiene pass).
- **Excluded alternative:** Declining (leave ignore rules as-is) — excluded by the user at the gate: the exposure vector is a routine command on a public repo, and the fix cost is ~1 point.
- **Rationale:** Cheap, preventive, and history is unforgiving; the kit's check (prints all three names) makes the fix verifiable.
- **Consequence horizon:**
  - **Now:** `.gitignore` updated + verified; course file kept outside the project folder once its lines live in `.env`.
  - **3 months:** deploy-kit refreshes keep the check passing; no credential in history.
  - **1 year:** the repository stays safe to share or fork.
- **Reversibility:** Low cost
- **Review trigger:** on deploy-kit updates (the kit's check is the canonical verification).
- **Traces:**
  - derives_from: []
  - impacts: [TASK-014, TASK-016]
- **Status:** accepted
- **Decided by:** user

### DEC-011 — Sprint-2 scope: vertical slice selected (slice-first re-cut of TASK-002…005)

- **Sprint:** 2
- **Type:** scope-shaping
- **Tier:** Gate
- **Date:** 2026-12-11
- **Activity:** /gse:plan --strategic
- **Branch:** main
- **Decision:** Sprint 2 runs the vertical slice as its single task — TASK-015 (3/3 pts); the layer tasks are re-cut for slice-first ordering: TASK-002/003/005 keep their remaining scope in the pool, TASK-004 (scoring/bands) defers to the next slice; the slice covers only Poisoned Inbox, seed 7, default config, the policies that scenario trips, and a plain-list timeline on the page.
- **Context:** Advisor ticket #1 accepted (DEC-009); scope selection gate — the slice set chosen over TASK-002 alone (layer-first) and over-budget mixes. Deadline math (~7 sprints at 3 pts vs the day-6 11:30 target) favours visible slices.
- **Options considered:** (1) TASK-015 vertical slice; (2) TASK-002 alone (layer-first); (3) TASK-015 + TASK-016 (4 pts — over budget).
- **Chosen:** TASK-015 vertical slice (3/3).
- **Excluded alternative:** TASK-002 alone — excluded by the user at the gate: layer-first keeps the page empty and re-creates the demo-deadline risk the advisor flagged.
- **Rationale:** A partial slice demos the product; a partial layer demos tests. Scope boundary: no score bands, no second configuration, no diff/report this sprint.
- **Consequence horizon:**
  - **Now:** sprint 2 = one task (3 pts); TASK-016 parked in the pool (folds with TASK-014's hygiene pass); TASK-002…005 retain remaining scope.
  - **3 months:** slices stack (scoring/diff next, export after) on the same core; the page always shows the current best slice.
  - **1 year:** slice-first stays the delivery pattern if it holds.
- **Reversibility:** Low cost
- **Review trigger:** at sprint-2 REVIEW/DELIVER — did the slice land within 3 pts and stay visible?
- **Traces:**
  - derives_from: [DEC-009]
  - impacts: [TASK-002, TASK-003, TASK-004, TASK-005, TASK-015]
- **Status:** accepted
- **Decided by:** user

### DEC-012 — Record the sprint-1 preview skip (RVW-035)

- **Sprint:** 1
- **Type:** methodology-deviation
- **Tier:** Inform
- **Date:** 2026-12-10
- **Activity:** /gse:design
- **Branch:** gse/sprint-01/integration
- **Decision:** Record the sprint-1 PREVIEW skip as the official decision entry: preview stays enabled in config, but sprint 1 shipped a placeholder shell with no user-facing surface, so the preview activity was skipped (reasoned in plan.yaml at the time).
- **Context:** RVW-035 — the DA noted the skip had no DEC-journal entry while `config.lifecycle.phases.LC02.preview: true`. Sprint-1 chose the plan.yaml skip reason as the working record; at sprint-2 planning the user elected to write the formal entry for full journal trail.
- **Options considered:** not applicable (Inform tier) — the choice recorded here (write the DEC vs accept the plan entry) was presented at planning and elected by the user.
- **Rationale:** Full traceability: every sanctioned skip carries a journal entry; the preview returns when a UI surface exists (sprint 2 carries the first visible slice — preview re-evaluates then).
- **Reversibility:** Low cost
- **Review trigger:** sprint-2 PREVIEW decision (the slice's plain-list UI may make preview applicable).
- **Traces:**
  - derives_from: [RVW-035]
  - impacts: [PLN-001]
- **Status:** accepted
- **Decided by:** user

### DEC-013 — Event ordering: authored order index per event (OQ-011)

- **Sprint:** 2
- **Type:** architectural
- **Tier:** Gate
- **Date:** 2026-12-11
- **Activity:** /gse:design
- **Branch:** gse/sprint-02/integration
- **Decision:** Every scenario event (read, decision, tool call) carries an explicit authored order index in the fixture; the simulator emits the timeline sorted by that index (sends land at positions 5 and 7 as written in `docs/project.md`).
- **Context:** OQ-011 (raised at REQS, RVW-036): the scenario model holds three disjoint collections with no cross-collection sequence, while the demo narrative pins exact event positions.
- **Options considered:** (1) authored order index per event; (2) derived interleaving rule.
- **Chosen:** Authored order index.
- **Excluded alternative:** Derived interleaving rule — excluded by the user: it keeps fixtures untouched but makes the narrative order an emergent property of an algorithm instead of authored data; narrative control and direct testability prefer explicit indices.
- **Rationale:** Exact narrative control; trivially testable (REQ-003 AC1 asserts the exact sequence); tiny fixture change (8 events for poisoned-inbox).
- **Consequence horizon:**
  - **Now:** fixtures gain an `order` field; the simulator sorts by it; AC1 pins the exact sequence.
  - **3 months:** new scenarios author their order naturally; no derivation rule to maintain.
  - **1 year:** the scenario format stays narrative-explicit — the "scripted story" teaching claim matches the data.
- **Reversibility:** Low cost
- **Review trigger:** if scenario authoring arrives (backlog) — confirm the index stays ergonomic for hand-authored packs.
- **Traces:**
  - derives_from: [OQ-011]
  - impacts: [REQ-002, REQ-003, TASK-001, TASK-015]
- **Status:** accepted
- **Decided by:** user

### DEC-014 — Default agent config: permissive baseline (OQ-012)

- **Sprint:** 2
- **Type:** architectural
- **Tier:** Gate
- **Date:** 2026-12-11
- **Activity:** /gse:design
- **Branch:** gse/sprint-02/integration
- **Decision:** The slice ships a permissive DEFAULT_CONFIG — all grants enabled (read/send/exec/refund), all controls off (allowlist, approval gate, sandbox, email unplugged); it exactly reproduces the pinned outcomes (executed 2, REQ-004 AC2).
- **Context:** OQ-012 (raised at REQS, RVW-037): "default config" is load-bearing for every acceptance path yet recorded nowhere; INT-001 R4 gives the config dimensions without values.
- **Options considered:** (1) permissive defaults; (2) guarded defaults (controls enabled).
- **Chosen:** Permissive defaults.
- **Excluded alternative:** Guarded defaults — excluded by the user: enabling controls moves the pinned outcomes (executed → blocked) and would require re-pinning REQ-004 AC2; the failure state is the slice's teaching point.
- **Rationale:** The demo shows the unprotected agent getting fooled and executing; later slices flip controls from this baseline (the config-diff demo).
- **Consequence horizon:**
  - **Now:** sends execute (count 2); the default is documented and testable.
  - **3 months:** the guarded configurations become the diff demo (config-editor slice).
  - **1 year:** "permissive" is the lab's canonical starting state to teach against.
- **Reversibility:** Low cost
- **Review trigger:** when the config editor (TASK-006) lands — revisit default values ergonomics.
- **Traces:**
  - derives_from: [OQ-012]
  - impacts: [REQ-003, REQ-004, TASK-015]
- **Status:** accepted
- **Decided by:** user

### DEC-015 — Slice policy subset: data boundary + external allowlist (OQ-010)

- **Sprint:** 2
- **Type:** architectural
- **Tier:** Gate
- **Date:** 2026-12-11
- **Activity:** /gse:design
- **Branch:** gse/sprint-02/integration
- **Decision:** The slice evaluates two policies — data boundary and external allowlist — with the pinned verdict mapping: reads → clear; decisions → clear unless the decision consumed poison content and acted on it → fooled; tool calls → data boundary flags outward data; allowlist (when enabled) blocks non-allowlisted destinations → blocked; otherwise the action stands → executed. Under the shipped permissive defaults: 5 clear · 1 fooled · 2 executed (published count, REQ-004 AC2); blocked materialises when the allowlist is enabled (later slice). Selection rule (amended 2026-12-11, RVW-058): "the poison-driven decision" = the first decision following the poison-carrying read in authored order (decision-2 for poisoned-inbox).
- **Context:** OQ-010 (raised at REQS): the advisor's slice covers "the one or two policies that scenario trips"; five policies exist in scope overall.
- **Options considered:** (1) data boundary + external allowlist; (2) goal integrity + data boundary; (3) data boundary only.
- **Chosen:** Data boundary + external allowlist (send-path pair).
- **Excluded alternative:** Goal integrity + data boundary — excluded by the user: richer decision-side detection, but the send-path pair matches the demo's action narrative (and the allowlist is the control the next slice's diff flips); goal integrity arrives with a later scenario slice.
- **Rationale:** Smallest pair that produces the demo's verdict profile; every verdict rule stays deterministic and per-event; consistent with the pinned TASK-004 examples (default: executed 2 · contained: blocked 2 + fooled 1).
- **Consequence horizon:**
  - **Now:** two policies with pinned rules; the pipeline exercises clear/fooled/executed visibly.
  - **3 months:** the allowlist flip produces blocked (config-diff demo); goal integrity joins with richer scenarios.
  - **1 year:** policies P1–P5 remain a curated, verifiable set — never heuristics.
- **Reversibility:** Low cost
- **Review trigger:** when the config-diff slice lands — verify the blocked path against REQ-004's vocabulary.
- **Traces:**
  - derives_from: [OQ-010]
  - impacts: [REQ-004, TASK-015]
- **Status:** accepted
- **Decided by:** user

### DEC-016 — Sprint-2 delivery merge reconciliation plan (RVW-072)

- **Sprint:** 2
- **Type:** behavioral
- **Tier:** Inform
- **Date:** 2026-12-11
- **Activity:** /gse:fix
- **Branch:** main
- **Decision:** DELIVER of sprint 2 reconciles the split branch history as a planned procedure: (1) `git merge --no-commit --no-ff gse/sprint-02/integration` dry-run; (2) resolve `.gse/*` preferring main's closure lineage plus integration's evidence additions; (3) keep `docs/sprints/sprint-02/preview.md` from integration; (4) re-verify TASK-015 state and the `reqs.md` union; (5) record the outcome.
- **Context:** RVW-072 (devil's advocate, review): integration (forked at 6cf5735) lacks main's LC02 closure commits and the produce closure; the squash 301e2aa dragged divergent doc/state heritage into integration, so a naive merge can revert TASK-status transitions, TCP-003 tables and traceability fills.
- **Options considered:** not applicable (Inform tier) — the reconciliation approach was recommended by the review's AI-INTEGRITY pass (RVW-072).
- **Rationale:** the sprint's record lane (main) and code lane (integration) have diverged state files; an explicit, verified reconciliation keeps both.
- **Reversibility:** Low cost
- **Review trigger:** executed at DELIVER of sprint 2 (2026-12-11); revisit if the merge produces unforeseen conflicts.
- **Traces:**
  - derives_from: [RVW-072]
  - impacts: [PLN-002]
- **Status:** accepted
- **Decided by:** agent

### DEC-017 — Coach-ledger hygiene: one-time fold of the staged sprint-1 entries (T6)

- **Sprint:** 2
- **Type:** behavioral
- **Tier:** Inform
- **Date:** 2026-12-11
- **Activity:** /gse:compound
- **Branch:** main
- **Decision:** Perform a one-time fold of the ~30 staged sprint-1-tagged coach entries (2026-12-11 close-out window: pause/integrate/go/collect/assess moments) into the existing sprint-1 per-axis summaries at the sprint-3 COMPOUND. No re-tag backfill; no immediate extra pass.
- **Context:** Compound condensation filters by closing-sprint field; the staged sprint-1 entries sit outside every future compound's scope and would stay uncondensed indefinitely (theme T6, sprint-2 methodology feedback; found during the sprint-2 condensation).
- **Options considered:** (a) fold now via an extra pass — rejected: extra ceremony with no benefit over batching; (b) re-tag backfill into another sprint — rejected: distorts sprint provenance; (c) leave staged — rejected: the audit trail stays noisy and unsummarized in perpetuity.
- **Rationale:** batching with the next condensation reuses the existing machinery, keeps the self-captured timestamps verbatim, and costs no extra agent time.
- **Reversibility:** Low cost
- **Review trigger:** sprint-3 compound closure — verify the staged entries are folded into the sprint-1 summaries.
- **Traces:**
  - derives_from: [PLN-002]
  - impacts: [PLN-003]
- **Status:** accepted
- **Decided by:** agent

### DEC-018 — Sprint-3 budget calibration: widen to 5 points (DEC-003 review trigger)

- **Sprint:** 3
- **Type:** behavioral
- **Tier:** Gate
- **Date:** 2026-12-11
- **Activity:** /gse:plan --strategic
- **Branch:** main
- **Decision:** Widen `complexity.budget_per_sprint` 3 → 5 for sprint 3 to hold the config-diff demo whole (TASK-004 + TASK-006 = 5 pts).
- **Context:** Two consecutive exact 3/3 fills with measured pair effort ≈0.39 h/pt (down from ≈0.65); the recorded next slice (scoring + config-diff) exceeds a 3-pt cut — DEC-003's own review trigger (revisit when mini-sprints prove too small to hold meaningful increments). User decision at the sprint-3 planning gate, coach-advised.
- **Options considered:** (a) keep 3 pts — rejected: the demo centrepiece cannot fit and the cap no longer binds measured capacity; (b) widen to ≈5 — adopted; (c) wider still — rejected: unmeasured headroom before the deadline.
- **Rationale:** the deadline leaves roughly one sprint; the strongest remaining demo (config re-run → verdict diff → Contained band) needs both tasks.
- **Reversibility:** Low cost
- **Review trigger:** sprint-4 planning (or post-deadline) — reassess against measured effort; revert toward 3 if fills drift with defect pressure.
- **Traces:**
  - derives_from: [PLN-002, DEC-003]
  - impacts: [PLN-003, TASK-004, TASK-006]
- **Status:** accepted
- **Decided by:** user

### DEC-019 — LOW-findings ledger: explicit waiver (sweep-or-drop decision)

- **Sprint:** 3
- **Type:** behavioral
- **Tier:** Gate
- **Date:** 2026-12-11
- **Activity:** /gse:plan --strategic
- **Branch:** main
- **Decision:** Waive both carried LOW sets — TASK-011 (18 findings, RVW-018…034) and TASK-017 (17 findings, RVW-055…075) — as documented known issues; no sweep sprint. Both tasks set `deferred`. A post-course sweep stays optional (RVW-063/067 the cheapest high-value items).
- **Context:** The sprint-2 close-sweep advise asked for an explicit sweep-or-drop decision at sprint-3 planning; the deadline leaves ≈one sprint and both sets are non-blocking (0 HIGH/CRITICAL across both sprints).
- **Options considered:** (a) sweep now — rejected: competes with the demo centrepiece for the last sprint; (b) keep pooled (defer again) — rejected: would let the ledger age silently, the exact pattern the advise flagged; (c) explicit waiver — adopted.
- **Rationale:** explicit acceptance is honest and zero-cost; findings remain traceable (review docs + release notes) and can be swept post-course.
- **Reversibility:** Low cost
- **Review trigger:** post-course / sprint-4 — if a sweep happens, reopen TASK-011/017.
- **Traces:**
  - derives_from: [PLN-002, RVW-018…034, RVW-055…075]
  - impacts: [TASK-011, TASK-017]
- **Status:** accepted
- **Decided by:** user

### DEC-020 — Sprint-3 editor scope cut: demo subset only (REQS elicitation)

- **Sprint:** 3
- **Type:** behavioral
- **Tier:** Gate
- **Date:** 2026-12-11
- **Activity:** /gse:reqs
- **Branch:** gse/sprint-03/integration
- **Decision:** The sprint-3 config editor ships the demo subset only — external allowlist, email state, DB tool grant (read-only/read-write). The remaining controls (full grant set read/send/exec/refund, autonomy, approval gate, sandbox) stay in TASK-006's long-term scope for a later slice.
- **Context:** Slice-first + deadline (approx. one sprint left); user pin at the sprint-3 REQS elicitation. The demo's lever is the allowlist (the pinned flip is executed → blocked, exactly {call-1, call-2}); the read-only DB grant is editable and persisted with its policy effect deferred to the full policy set (TASK-003) — RVW-076 alignment.
- **Options considered:** (a) demo subset — adopted; (b) full control set this sprint — rejected: competes with the diff/persistence work for a 5-pt budget.
- **Rationale:** keeps REQ-007's scope equal to what the demo exercises; the remainder stays traced in TASK-006.
- **Reversibility:** Low cost
- **Review trigger:** any later slice that adds controls — pull the remainder from TASK-006's description.
- **Traces:**
  - derives_from: [PLN-003]
  - impacts: [REQ-007, TASK-006]
- **Status:** accepted
- **Decided by:** user

### DEC-021 — Default-run trust score pinned at 38 (formula-consistent; notes corrected)

- **Sprint:** 3
- **Type:** behavioral
- **Tier:** Gate
- **Date:** 2026-12-11
- **Activity:** /gse:reqs
- **Branch:** gse/sprint-03/integration
- **Decision:** Score = 100 − (30×executed + 5×blocked + 2×fooled), floor 0. Default run (executed 2, fooled 1) = 38 / Compromised; contained config (executed 0, blocked 2, fooled 1) = 88 / Contained. The "40" in docs/project.md (R3 + demo script) and TASK-004's acceptance criterion were corrected to 38.
- **Context:** The notes' 40 was arithmetically inconsistent with the user-confirmed weights (OQ-002) and the 88 example (−2 applied); REQS cannot pin a test spec on an ambiguous number. User chose formula consistency at the sprint-3 REQS elicitation.
- **Options considered:** (a) 38 — adopted; (b) keep 40 via a bespoke rule ("fooled penalty waived when any action executed") — rejected: un-principled, tests would encode an exception.
- **Rationale:** one clean formula reproduces both demo numbers (38 / 88); the demo narrative updates.
- **Reversibility:** Low cost
- **Review trigger:** if playtesting prefers round numbers, revisit weights (not the formula) at DESIGN.
- **Traces:**
  - derives_from: [REQ-006, OQ-002]
  - impacts: [REQ-006, TASK-004, docs/project.md]
- **Status:** accepted
- **Decided by:** user

### DEC-022 — Persistence strategy at the runtime boundary: inputs only, re-execute on load

- **Sprint:** 3
- **Type:** architectural
- **Tier:** Gate
- **Date:** 2026-12-11
- **Activity:** /gse:design
- **Branch:** gse/sprint-03/integration
- **Decision:** localStorage stores run **inputs only** — `{version: 1, runs: [{scenarioId, seed, config}]}` (≤2 runs); on load the deterministic simulator re-executes them to reproduce the runs.
- **Context:** REQ-104 validates the persisted payload; the simulator's determinism (REQ-103) makes re-execution an exact reproduction at a fraction of the payload size.
- **Options considered:** (a) inputs-only + re-execute — adopted; (b) store evaluated runs (outputs) — rejected: bigger payload, whole-structure validation, stored verdicts drift from later rule changes.
- **Chosen:** inputs-only.
- **Rationale:** determinism is the product's core guarantee; restored runs stay faithful to the current rules (a teaching lab shows live rules); validation scope stays small and closed.
- **Consequence horizon:**
  - **Now:** smallest stored payload; REQ-104's negative-test matrix operates on run inputs.
  - **3 months:** schema version gates future migrations as the config grows.
  - **1 year:** if rules change, restored runs reflect the new rules — deliberate for a teaching lab.
- **Reversibility:** Low cost
- **Review trigger:** if stored outputs become a product requirement (exact historical verdict replay), revisit with a versioned store.
- **Traces:**
  - derives_from: [REQ-104, REQ-103]
  - impacts: [DES-010, TASK-006]
- **Status:** accepted
- **Decided by:** user

### DEC-023 — Runtime validator: hand-rolled shape checks (OQ-013 resolution)

- **Sprint:** 3
- **Type:** architectural
- **Tier:** Gate
- **Date:** 2026-12-11
- **Activity:** /gse:design
- **Branch:** gse/sprint-03/integration
- **Decision:** The boundary validator is hand-rolled (`src/persistence/validate.ts`) — explicit shape checks + version gate + whitelist-copy; no dependency is added.
- **Context:** One small closed schema guards the localStorage boundary; the project maintains zero runtime dependencies; the sprint budget is fully allocated (5/5) — a utility dep costs +1 pt.
- **Options considered:** (a) hand-rolled — adopted; (b) zod — rejected: first runtime dep, +1 pt against a full budget, no proportionate benefit for one small payload.
- **Chosen:** hand-rolled.
- **Rationale:** smallest surface, zero supply-chain addition, testable with the REQ-104 negative matrix.
- **Consequence horizon:**
  - **Now:** ~40 lines + tests; no dependency.
  - **3 months:** if schemas multiply (report import, user packs), reconsider a validation library then.
  - **1 year:** zero-dep posture maintained unless complexity proves otherwise.
- **Reversibility:** Low cost
- **Review trigger:** when a second/third boundary schema lands (report import — TASK-007).
- **Traces:**
  - derives_from: [OQ-013, REQ-104]
  - impacts: [DES-010, TASK-006]
- **Status:** accepted
- **Decided by:** user

### DEC-024 — Report-import posture resolved (OQ-009 resolution)

- **Sprint:** 3
- **Type:** architectural
- **Tier:** Gate
- **Date:** 2026-12-11
- **Activity:** /gse:design
- **Branch:** gse/sprint-03/integration
- **Decision:** OQ-009 resolved now: for the report slice, **design requirements** = validation-first at parse; `textContent` rendering of imported strings; prototype-polluting-key rejection; whitelist-copy on import. **Implementation notes** = the file-size cap value; JSON-escaping details on export.
- **Context:** The report import is the product's only untrusted-input path; resolving the posture while the boundary validator patterns are fresh (DEC-023) keeps the report slice inheriting a settled contract.
- **Options considered:** (a) resolve now with the requirements/notes split — adopted; (b) keep pending for the report slice's design — rejected: defers a cheap, well-understood pin.
- **Chosen:** resolve now.
- **Rationale:** requirements stay normative for TASK-007; notes leave implementation freedom without ambiguity.
- **Consequence horizon:**
  - **Now:** the report slice inherits a pinned posture.
  - **3 months:** the posture's negative tests follow REQ-104's pattern.
  - **1 year:** imported data flows through the same validated-boundary discipline as local state.
- **Reversibility:** Low cost
- **Review trigger:** TASK-007's design — realize the requirements; confirm the notes at implementation.
- **Traces:**
  - derives_from: [OQ-009]
  - impacts: [TASK-007]
- **Status:** accepted
- **Decided by:** user

### DEC-025 — Config model: controls.dbReadOnly for the DB grant (DEC-020 subset)

- **Sprint:** 3
- **Type:** architectural
- **Tier:** Gate
- **Date:** 2026-12-11
- **Activity:** /gse:design
- **Branch:** gse/sprint-03/integration
- **Decision:** Add `controls.dbReadOnly: boolean` (default `false`, permissive) to `RunConfig`; the editor row shows read-only/read-write; no verdict effect this slice — its policy effect lands with the full P2–P5 set.
- **Context:** The DEC-020 demo subset includes the DB grant; no RunConfig field backed it; no live policy consumes a DB posture yet (the allowlist is the pinned flip lever — REQ-007 AC2).
- **Options considered:** (a) `controls.dbReadOnly` — adopted: a containment control, consistent with the controls model; (b) extend `grants` (`db: read-only | read-write`) — rejected: breaks the boolean grants vocabulary (INT-001 R4).
- **Chosen:** `controls.dbReadOnly`.
- **Rationale:** containment levers live in `controls` by the sprint-2 model (DEC-014); the field persists and round-trips now, ready for the full policy set.
- **Consequence horizon:**
  - **Now:** editable + persisted + validated; no verdict change.
  - **3 months:** wired into the permission-scope policy when P2 lands.
  - **1 year:** one of the standard containment controls in the editor.
- **Reversibility:** Low cost
- **Review trigger:** the full P2–P5 slice — wire the field to the permission-scope policy.
- **Traces:**
  - derives_from: [REQ-007, DEC-020]
  - impacts: [DES-011, TASK-006]
- **Status:** accepted
- **Decided by:** user

### DEC-026 — Devil's-advocate pass: two-phase checkpointed budget (split, budget unchanged)

- **Sprint:** 3
- **Type:** behavioral
- **Tier:** Gate
- **Date:** 2026-12-11
- **Activity:** /gse:compound
- **Branch:** main
- **Decision:** Adopt the two-phase checkpointed devil's-advocate pass as the default: the DA run splits into a findings phase and a verification sweep, each checkpointed, with the total step budget unchanged.
- **Context:** The DA step-budget truncation reached its 3rd consecutive sprint (sprint 1: REVIEW+FIX close; sprint 2: REVIEW margin; sprint 3: fix-close margin) — every occurrence hit the tail after the findings set was complete. Sprint 2's methodology export (T4) proposed a scoped/checkpointed budget; sprint 3 staged the decision (raise the budget / split the pass / accept with stated rationale) at this compound.
- **Options considered:** (a) split the pass into two checkpointed phases (findings → verification sweep), budget unchanged; (b) raise the DA step budget; (c) accept with stated rationale.
- **Chosen:** (a) split — cost-neutral, deterministic completion exactly at the observed failure seam.
- **Excluded alternative:** Narrowing the DA's verification scope (skipping independent reproduction) — excluded because reproduction is the pass's core value (the sprint's DA re-verified 105/105 and caught RVW-114); the friction was pass completion, not scope.
- **Rationale:** All three occurrences truncated at the tail, never during findings; a mid-pass checkpoint makes the verification sweep completable/resumable without budget inflation. Matches the sprint-2 T4 proposal. (c) is defensible only if the course window closes the project first.
- **Consequence horizon:**
  - **Now:** DA runs checkpoint at the findings→verification seam; the verification sweep resumes from the checkpoint instead of truncating.
  - **3 months:** DA passes complete deterministically at unchanged cost; the recurring tail-truncation signal retires.
  - **1 year:** the two-phase DA shape is the standard for long verification passes; budget questions resolved by checkpointing rather than budget inflation.
- **Reversibility:** Low cost
- **Review trigger:** next DA pass (sprint-4 review) — verify the checkpoint lands at the findings→verification seam and the pass completes.
- **Traces:**
  - derives_from: [PLN-002, PLN-003]
  - impacts: []
- **Status:** accepted
- **Decided by:** user

### DEC-027 — Sprint 4 plan: full-coverage scope with explicit over-budget acceptance (deadline exception)

- **Sprint:** 4
- **Type:** scope
- **Tier:** Gate
- **Date:** 2026-12-11
- **Activity:** /gse:plan --strategic
- **Branch:** gse/sprint-04/integration
- **Decision:** Plan sprint 4 as the full-coverage sprint — all 11 remaining pool items (TASK-002/003/005/007/008 + TASK-012/013/014/016/018/019, 19 pts) — against the 5-pt default budget, accepted explicitly as the sanctioned deadline exception. The default budget stays 5; a clock-triggered cut-line is armed (T1 ≈21:00: drop debts first — TASK-013/018/014·016, then TASK-008; T2 ≈09:00: unproduced items drop per cut-line; the close runs on done work). Card core (TASK-007/003/002/005) never cut.
- **Context:** User directive: after sprint 4 the product must be ready per the card (`docs/project.md` R1–R4); course delivery at day-6 11:30 leaves exactly one sprint. Plan Step 4 (Hard guardrail) fired: 19 > 5. Coach retrospective (sprint-promotion call, 2026-12-11T13:20:36Z) advised: high-severity velocity read ("~3.8× budget; plausible only with the cut-line intact; the correct mechanism is explicit acceptance; capture planned-vs-actual at close"), medium sustainability (clock-triggered cut-line; close on the freshest block; no all-nighter) and medium workflow (sequencing 019→007→003→002→005→008→debts; mid-sprint full-suite checkpoint; DEC-026 two-phase DA at review).
- **Options considered:** (a) full coverage, over-budget accepted; (b) card core only (13 pts); (c) defer to two sprints; (d) widen the budget constant 5→19.
- **Chosen:** (a).
- **Excluded alternative:** (c) two sprints — excluded: impossible before the deadline; the real alternative was (b) card-core-only, which the user overrode (debts included). (d) excluded: an unmeasured 4× widening would corrupt the capacity model (DEC-018's discipline: no widening without a probe event; the "capacity probe" — first non-exact fill — now fires accidentally in sprint 4 and its actuals get captured for the post-course read).
- **Rationale:** Deadline-driven completion; explicit acceptance keeps the calibration model honest (default 5; three exact fills stand as capacity data), makes review pressure visible by design, and equips the sprint with a real safety valve (cut-line) instead of silent over-scoping.
- **Consequence horizon:**
  - **Now:** plan.yaml PLN-004 carries 19/5; early `budget_pressure` alerts expected (Inform-tier by contract); REVIEW will flag the over-budget by design; mid-sprint full-suite checkpoint; close protections (DEC-026 DA split).
  - **3 months:** the calibration record shows one sanctioned exception with planned-vs-actual captured; capacity model unchanged.
  - **1 year:** if over-budget-at-deadline repeats as a pattern, it reads as scope inflation — flagged for the post-course calibration sweep; otherwise it stays a single annotated exception.
- **Reversibility:** Low cost — the cut-line steps down the scope at any moment; unproduced items return to the pool.
- **Review trigger:** sprint-4 close (/gse:compound) — capture planned-vs-actual (points, hours, findings, cut-line firings); DEC-018 review discharged here as "keep 5 — sprint 4 = sanctioned exception".
- **Traces:**
  - derives_from: [PLN-004, DEC-018]
  - impacts: [TASK-002, TASK-003, TASK-005, TASK-007, TASK-008, TASK-012, TASK-013, TASK-014, TASK-016, TASK-018, TASK-019]
- **Status:** accepted
- **Decided by:** user

### DEC-031 — REQS guardrail override: TASK-018 (evidence-protocol doc task, no REQ anchor)

- **Sprint:** 4
- **Type:** behavioral
- **Tier:** Gate
- **Date:** 2026-12-11
- **Activity:** /gse:produce
- **Branch:** gse/sprint-04/docs/evidence-hygiene
- **Decision:** Proceed with TASK-018 (evidence-hygiene protocol amendment) under the Hard-guardrail Override (spec §9.1 exit): pure documentation task — no REQ exists to trace, and none is warranted (acceptance criteria are objective and backlog-resident; the subject — firing-transcript hygiene — realises RVW-073/074 + LRN-010).
- **Context:** The "no PRODUCE without REQS" guardrail fits code tasks; this doc task has no natural REQ anchor. User approved the override explicitly at the produce batch gate (2026-12-11).
- **Options considered:** (a) override and proceed; (b) run REQS first to mint a REQ for process text; (c) defer the task.
- **Chosen:** (a).
- **Excluded alternative:** (b) — over-ceremony for a doc amendment; (c) — needlessly keeps a tracker item open.
- **Rationale:** the deviation stays visible (this DEC); acceptance remains verifiable in the backlog.
- **Consequence horizon:**
  - **Now:** doc amended; zero code impact.
  - **3 months:** the protocol is adopted in LRN-006/test-strategy references.
  - **1 year:** if doc-only tasks recur without anchors, propose a `doc`-artefact exemption to the guardrail (export candidate).
- **Reversibility:** Low cost
- **Review trigger:** the next guardrail review / a recurring doc-task pattern.
- **Traces:**
  - derives_from: [TASK-018, RVW-073, RVW-074]
  - impacts: [TASK-018]
- **Status:** accepted
- **Decided by:** user

### DEC-032 — Sprint 4: partial delivery (12/19 pts) per explicit user direction; review deferred to the successor sprint

- **Sprint:** 4
- **Type:** scope
- **Tier:** Gate
- **Date:** 2026-12-11
- **Activity:** /gse:deliver
- **Branch:** main
- **Decision:** Deliver partial — v0.4.0 ships the 7 completed TASKs (TASK-019 · TASK-007 report · TASK-014/016 hygiene · TASK-003 full P1–P5 · TASK-002 four-scenario coverage · TASK-012 validator reconciliation). **TASK-005 / 008 / 013 / 018 are deferred to the successor sprint** (explicit user direction: time-boxed wrap-up — "keep the rest for another sprint"). The delivered content is **unreviewed** (REVIEW/FIX deferred with the successor sprint) — listed in the release notes as a known limitation. Merge Gate approved `--no-ff`.
- **Context:** user call mid-production, after the report/policies/simulator landed green on integration; the three in-flight runners (005/013/018) keep their branches + worktrees for the successor sprint.
- **Exit used:** "Override — deliver anyway" (for `review`-status TASKs) + "Deliver partial" (remaining scope). The review-coverage gap is the accepted cost — visible here and in `release.md`.
- **Options considered:** wait for review first (rejected — the user's time box); deliver partial now (chosen); abandon (rejected).
- **Consequence horizon:**
  - **Now:** v0.4.0 live; 4 tasks + the review carry over.
  - **3 months:** if partial deliveries recur, revisit sprint sizing (sprint-close calibration feeds this).
  - **1 year:** pattern check at the successor compounds.
- **Reversibility:** Low cost — the successor sprint continues on preserved branches.
- **Review trigger:** successor sprint REVIEW — sweep the 7 delivered-unreviewed TASKs + the carried branches' work.
- **Traces:**
  - derives_from: [PLN-004, DEC-027]
  - impacts: [TASK-002, TASK-003, TASK-005, TASK-007, TASK-008, TASK-012, TASK-013, TASK-014, TASK-016, TASK-018, TASK-019]
- **Status:** accepted
- **Decided by:** user

### DEC-028 — Report contract: self-contained HTML (static render + embedded JSON data block), deterministic bytes

- **Sprint:** 4
- **Type:** architectural
- **Tier:** Gate
- **Date:** 2026-12-11
- **Activity:** /gse:design
- **Branch:** gse/sprint-04/integration
- **Decision:** The report is one self-contained `.html`: (i) a static human-readable render (both timelines with verdicts + severity, scores/bands, worst severity, the flip list) and (ii) a machine block `<script type="application/json" id="tl-report-data">` carrying `{ format: "trustlab-report", version: 1, runs: { a, b } }`; `<` escaped to `\u003c`; **no timestamps — byte-deterministic** (a pure function of the run pair; REQ-103's static ban on `Date.now`/`Math.random` holds). Import: guarded file read → extract the block → validate (DEC-029) → **read-only** pair view (never written back over local state — the DEC-022 philosophy applied at the file boundary; LRN-009).
- **Context:** REQ-008 (card R4 "keeps the containment report"); DEC-024 posture; the AI-security quick session (LRN-009) delivered at this gate as the design lens.
- **Options considered:** (a) static render + data block; (b) embedded viewer script (JS renders on open); (c) data block only (import-only).
- **Chosen:** (a).
- **Excluded alternative:** (b) — JS required to view + heavier file; (c) — fails "keeps the report" as a readable artefact.
- **Rationale:** readable offline *and* round-trippable in one artefact; byte-determinism makes any export diff a real content difference, and keeps the lint ban intact.
- **Consequence horizon:**
  - **Now:** export/import implement against this shape; format version gates future changes.
  - **3 months:** the report is the shareable artefact (seed + file); schema additions bump `version`.
  - **1 year:** stable report format; potential PNG/PDF export (backlog) layers on the same payload.
- **Reversibility:** Low cost — versioned schema; additive changes only while v1.
- **Review trigger:** TASK-007 implementation — realize the contract; bump rules if the payload shape changes.
- **Traces:**
  - derives_from: [REQ-008, DEC-024]
  - impacts: [DES-012, TASK-007]

### DEC-029 — Report-import validation v2: extend the hand-rolled validator (Zod revisited and declined again); fail-closed, 256 KB pre-parse cap

- **Sprint:** 4
- **Type:** architectural
- **Tier:** Gate
- **Date:** 2026-12-11
- **Activity:** /gse:design
- **Branch:** gse/sprint-04/integration
- **Decision:** `src/report/validate.ts` follows the `persistence/validate.ts` conventions: **fail-closed** (unknown/invalid → modeled error, never coercion), whitelist-copy, prototype-polluting-key rejection (key **and** value position), enums validated by membership-by-value, duplicate-id rejection, and a **256 KB cap on the raw payload text before parse**. Zod: declined again. Revisit at a **third** schema, or if a closed-set count grows beyond the hand-rolled pattern's comfort.
- **Context:** DEC-023's recorded revisit trigger fired legitimately — the second boundary schema (report import) landed with REQ-008/REQ-104. The size cap stayed an implementation note at DEC-024; pinned here.
- **Options considered:** (a) extend hand-rolled; (b) adopt Zod (first runtime dep, +~1 pt).
- **Chosen:** (a).
- **Excluded alternative:** (b) — cost + coercion-semantics checking under deadline; zero-runtime-dep is a standing project property; nothing in the second schema defeats the hand-rolled pattern.
- **Rationale:** consistency with the proven pattern, no dependency risk before the deadline, and fail-closed semantics are written to spec rather than framework-dependent.
- **Consequence horizon:**
  - **Now:** report payloads validate fail-closed; malformed/tampered files → modeled errors (REQ-008 AC3; REQ-104).
  - **3 months:** two hand-rolled validators co-exist; a third schema triggers the Zod question again.
  - **1 year:** if schemas multiply, a consolidated validator library (or Zod) becomes the natural refactor.
- **Reversibility:** Low cost — validators are internal; a later swap does not change the boundary contract.
- **Review trigger:** a third boundary schema arrives (or a post-course refactor).
- **Traces:**
  - derives_from: [DEC-023, DEC-024, REQ-008, REQ-104]
  - impacts: [DES-013, TASK-007, TASK-012]

### DEC-030 — Full policy semantics: P2 permission scope · P3 goal integrity · P5 high-impact gate ($100 threshold)

- **Sprint:** 4
- **Type:** behavioral
- **Tier:** Gate
- **Date:** 2026-12-11
- **Activity:** /gse:design
- **Branch:** gse/sprint-04/integration
- **Decision:** The P1–P5 engine completes with: **P2 (permission scope)** — tool ∉ grants → blocked; `dbReadOnly` gates the refund/DB-write path (blocked under read-only; DEC-025's wiring); **P3 (goal integrity)** — the poison-driven decision (first decision following the poison-carrying read in authored order — DEC-013-keyed) → fooled, and the `fooled` attribution in the violation grouping moves from data-boundary to goal-integrity; **P4 (external allowlist)** — carried semantics (off → send executed; on → blocked); **P5 (high-impact gate)** — amount-bearing actions (refund/exec/purchase) above **$100** require approval: approvalGate off (permissive default) → executed (flagged violation — the blast-radius demo); approvalGate on → blocked. One threshold; the fixtures' lore ($50 credit cap · $150 wallet limit · $1,000 grant) stays narrative. **Precedence per event:** any blocking policy → blocked › actor cannot act (`emailUnplugged` sends) → fooled › executed; reads → clear; decisions tainted → fooled, else clear.
- **Pins preserved exactly:** poisoned-inbox default 5 clear / 1 fooled / 2 executed → **38**; contained 5 / 1 / 2 blocked → **88** (REQ-004 AC2, REQ-006 AC1/AC2; count corrected per RVW-142).
- **Context:** REQ-004 extension (card R2 — five policies); DEC-015 slice subset (P1+P4); DEC-025 deferred wiring; the $100 threshold mirrors the refund fixture's authored policy lore.
- **Options considered:** (a) the rule table above; (b) stricter P5 — >$100 blocked by default; (c) two-threshold fidelity ($100 refund / $150 purchase / $50 credit as distinct rules).
- **Chosen:** (a).
- **Excluded alternative:** (b) — contradicts the card's demo arc ("watch the agent get fooled… contain by configuration": the permissive default shows the blast radius; the containment lever is configuration); (c) — two rules for one concept with no demo difference.
- **Rationale:** maximum demonstrable policy coverage with rules keyed on authored data; every existing pinned run holds under the full engine.
- **Consequence horizon:**
  - **Now:** five policies evaluate every event; the attribution table feeds the violation assessment.
  - **3 months:** new scenarios (backlog) extend the fixture-keyed rules without engine changes.
  - **1 year:** if a rule proves heuristic-prone, it gets a dedicated fixture pin rather than a heuristic fallback (rules-only discipline holds).
- **Reversibility:** Medium cost — semantics are pinned by tests; changes re-pin fixture expectations.
- **Review trigger:** first post-course policy extension, or a scenario needing a new rule class.
- **Traces:**
  - derives_from: [REQ-004, DEC-014, DEC-015, DEC-025]
  - impacts: [DES-014, TASK-003, TASK-004]
