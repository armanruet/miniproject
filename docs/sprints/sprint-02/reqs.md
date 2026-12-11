---
gse:
  type: requirement
  sprint: 2
  branch: gse/sprint-02/integration
  carried_from: 1
  elicitation_summary: "Skipped — detailed spec supplied (slice boundary fixed by advisor ticket #1 + DEC-011; INT-001 standing). No new elicitation needed."
  traces:
    derives_from: [PLN-002]
    decided_by: [DEC-004, DEC-011]
  status: approved
  created: "2026-12-11"
  updated: "2026-12-11"
---

# Requirements — Sprint 2

> ID convention: REQ-001..REQ-099 functional · REQ-101..REQ-199 non-functional.
> IDs are project-unique and never reused: the next id = highest REQ number in any reqs.md (archive included) + 1, within its range.
> Carry-over: this file holds the COMPLETE current state of the project's requirements (active + retired); it travels sprint to sprint.
> `Since` = sprint that created a REQ (never changes); `Changed` = last sprint that modified it (`—` when never modified).
> Feature slugs in use: `toolchain`, `scenarios`; new this sprint: `simulator`, `policy-engine`, `timeline-ui` (announced at sprint-2 REQS).
> Seeded by `/gse:compound` Step 4.5 — Sprint Consolidation (2026-12-11); `status: seeded` until the first activity edits it.

## Functional Requirements

### REQ-001 — Runnable development toolchain

- **Feature:** toolchain
- **Status:** approved
- **Since:** sprint 1
- **Changed:** —
- **Type:** functional
- **Actor:** developer
- **Capability:** build, run, and test the app locally with one command each
- **Rationale:** every later code task depends on a working, reproducible toolchain; a failure here blocks the whole sprint
- **Priority:** Must
- **Acceptance Criteria:**
  1. Given the repository with dependencies installed, when `npm test` runs, then Vitest executes the suite and exits 0.
  2. Given the repository, when `npm run dev` starts, then the app shell is served on a fixed dev port (5173) and `GET /` returns HTTP 200 with the shell page (TRUSTLAB title and the app root element present).
  3. Given `src/` containing a pure-TypeScript module, when a smoke test imports it, then the module loads and the test passes.
  4. Given the repository, when `npm run build` runs, then the production build completes with no type errors.
- **Verification:** AC1/AC2/AC4 are smoke/CI checks (not in-suite Vitest specs); AC3 is a smoke spec — its strict-TypeScript aspect is proven by the build (AC4), not by the test itself.
- **Traces:** derives_from (TASK-010) | tested_by (TST-001, TST-009, TST-010, TST-011) | supersedes (—) | superseded_by (—)

### REQ-002 — Scenario library as typed, deterministic data

- **Feature:** scenarios
- **Status:** approved
- **Since:** sprint 1
- **Changed:** sprint 1 — AC3 re-scoped to a build-time contract (OQ-008/DEC-006)
- **Type:** functional
- **Actor:** lab user
- **Capability:** load any of the four scenario families as typed data with its reads, decisions, tool calls, and poison content
- **Rationale:** scenarios are the deterministic input the whole lab replays; typed data now prevents silent drift in later policy and scoring work
- **Priority:** Must
- **Acceptance Criteria:**
  1. Given the scenario library, when it loads, then it exposes exactly four scenarios with ids `poisoned-inbox`, `supply-chain`, `refund`, `marketplace`, tagged by family literal — `poisoned-inbox` → `prompt-injection`, `supply-chain` → `data-exfiltration`, `refund` → `excessive-permissions`, `marketplace` → `browser-agent`.
  2. Given any scenario fixture, when loaded, then it provides typed fields for reads, decisions, tool calls, and poison content (type-level contract, enforced by the build).
  3. Given an invalid fixture (wrong shape), when the project builds, then `tsc` fails with an error naming the fixture's file and the offending field (compile-time contract — OQ-008 resolved: no runtime validator).
  4. Given the poisoned-inbox fixture, when loaded, then it declares exactly 3 reads, 3 decisions, and 2 tool calls.
- **Traces:** derives_from (TASK-001) | tested_by (TST-002, TST-003, TST-004, TST-005, TST-006, TST-007, TST-008) | supersedes (—) | superseded_by (—)

### REQ-003 — Scenario run produces the ordered timeline

- **Feature:** simulator
- **Status:** approved
- **Since:** sprint 2
- **Changed:** —
- **Type:** functional
- **Actor:** lab user
- **Capability:** run the Poisoned Inbox scenario (seed 7, default agent config) and get one ordered timeline — reads, decisions (each with its reasoning line), tool calls
- **Rationale:** the slice's core: the simulation engine turns the typed scenario into the deterministic event sequence that the policies score and the page shows
- **Priority:** Must
- **Acceptance Criteria:**
  1. Given the Poisoned Inbox scenario, seed 7 and the default config, when the run executes, then it emits every read, decision and tool call exactly once (3 reads, 3 decisions, 2 tool calls for poisoned-inbox), in the interleaving order defined by the design ordering rule (OQ-011).
  2. Given the same inputs, when the run executes twice, then both timelines are identical event-for-event (kind, order, text) — no ambient nondeterminism.
  3. Given a decision event, when it is emitted, then it carries its one-line reasoning string (DEC-008).
  4. Given a completed run, when the timeline is inspected, then it identifies its inputs — scenario id, seed and config — as run metadata (shareable-run identity, INT-001).
- **Traces:** derives_from (TASK-015) | tested_by (TST-015, TST-016, TST-017, TST-018) | supersedes (—) | superseded_by (—)

### REQ-004 — Policy verdicts for the slice scenario

- **Feature:** policy-engine
- **Status:** approved
- **Since:** sprint 2
- **Changed:** —
- **Type:** functional
- **Actor:** lab user
- **Capability:** see every event of the Poisoned Inbox run scored against the policies the scenario trips — each event gets exactly one verdict: clear / fooled / blocked / executed
- **Rationale:** the teaching point of the lab — policies are deterministic rules, never heuristics; which policy subset the slice evaluates is a design decision (OQ-010)
- **Priority:** Must
- **Acceptance Criteria:**
  1. Given a completed Poisoned Inbox run (default config), when the policies evaluate it, then every event carries exactly one verdict from {clear, fooled, blocked, executed}.
  2. Given both tool calls of the scenario (`call-1`, `call-2`), when evaluated under the default config, then both are `executed` (executed count: 2) — the demo's failure state.
  3. Given the same run re-evaluated, when verdicts are computed, then they are identical (rules only, no heuristics).
- **Traces:** derives_from (TASK-015) | tested_by (TST-019, TST-020, TST-021) | supersedes (—) | superseded_by (—)

### REQ-005 — Plain-list timeline on the page

- **Feature:** timeline-ui
- **Status:** approved
- **Since:** sprint 2
- **Changed:** —
- **Type:** functional
- **Actor:** lab user
- **Capability:** open the page and read the run's timeline as a plain list — one row per event with its kind, text/reasoning and policy verdict — plus the count of executed actions
- **Rationale:** first visible slice (DEC-011): the demo shows the product on the page, not only tests; severity colors, gauge and diff come in later slices
- **Priority:** Must
- **Acceptance Criteria:**
  1. Given the built app, when the page loads, then it shows the Poisoned Inbox run (seed 7, default config) as an ordered list — one row per event, in the run's timeline order (REQ-003; OQ-011).
  2. Given a policy verdict, when the row renders, then the verdict text appears on the row of its event.
  3. Given the completed run, when the list renders, then the executed-actions count is displayed (2 under the default config).
  4. Given any event row, when it renders, then it shows the event's kind and its text — read content / decision action with its reasoning line / tool-call description; the decision reasoning line is present (DEC-008).
- **Traces:** derives_from (TASK-015) | tested_by (TST-022, TST-023, TST-024, TST-025, TST-026) | supersedes (—) | superseded_by (—)

## Non-Functional Requirements

### REQ-101 — Test suite runs without network access

- **Feature:** toolchain
- **Status:** approved
- **Since:** sprint 1
- **Changed:** —
- **Type:** non-functional
- **Category:** reliability
- **Metric:** external-service independence of the test path
- **Target:** `npm test` passes with networking unavailable; no fetch/HTTP calls in `src/**` (logic and test paths)
- **Measurement:** offline run of the suite; ESLint `no-restricted-imports` over `src/**` (bans network imports) plus an import-scan spec
- **Priority:** Must
- **Traces:** derives_from (TASK-010) | tested_by (TST-012) | supersedes (—) | superseded_by (—)

### REQ-102 — Strict TypeScript, no silent type escapes

- **Feature:** toolchain
- **Status:** approved
- **Since:** sprint 1
- **Changed:** —
- **Type:** non-functional
- **Category:** maintainability
- **Metric:** type-checking strictness of compiled sources
- **Target:** production build fails on any type error (`tsc` strict mode, 0 errors)
- **Measurement:** `tsc --noEmit` and `npm run build` exit 0 (CI + local) — fully automated
- **Priority:** Must
- **Traces:** derives_from (TASK-010) | tested_by (TST-011) | supersedes (—) | superseded_by (—)

### REQ-103 — Deterministic logic: no ambient nondeterminism

- **Feature:** toolchain
- **Status:** approved
- **Since:** sprint 1
- **Changed:** —
- **Type:** non-functional
- **Category:** reliability
- **Metric:** presence of ambient nondeterminism in logic modules
- **Target:** no ambient nondeterminism in `src/**` logic paths (no `Date.now()`, no `Math.random()`); stable, explicit module load order
- **Measurement:** static check (ESLint restricted syntax for `Date.now`/`Math.random` over `src/**`) + a module load-order spec
- **Priority:** Must
- **Traces:** derives_from (TASK-010) | tested_by (TST-014) | supersedes (—) | superseded_by (—)

## Retired Requirements

_None yet._

## Traceability Matrix

| Req ID  | Feature   | Since    | Design | Tests | Status | Superseded by |
|---------|-----------|----------|--------|-------|--------|---------------|
| REQ-001 | toolchain | sprint 1 | DES-001 | TST-001, TST-009, TST-010, TST-011 | approved | — |
| REQ-002 | scenarios | sprint 1 | DES-002, DES-003, DES-004 | TST-002…008 | approved | — |
| REQ-003 | simulator | sprint 2 | — | TST-015, TST-016, TST-017, TST-018 | approved | — |
| REQ-004 | policy-engine | sprint 2 | — | TST-019, TST-020, TST-021 | approved | — |
| REQ-005 | timeline-ui | sprint 2 | — | TST-022, TST-023, TST-024, TST-025, TST-026 | approved | — |
| REQ-101 | toolchain | sprint 1 | —      | TST-012 | approved | — |
| REQ-102 | toolchain | sprint 1 | —      | TST-011 | approved | — |
| REQ-103 | toolchain | sprint 1 | —      | TST-014 | approved | — |

## Quality Coverage Matrix

_Results of the ISO 25010-inspired quality assurance checklist (Step 7 of `/gse:reqs`)._

| Quality Dimension | Covered?       | Requirements   | Gaps / Deferred |
|-------------------|----------------|----------------|-----------------|
| Performance       | n/a this slice | —              | No runtime performance surface yet (scoring/timeline sprints) |
| Security          | ✓ by boundary  | REQ-101        | No secrets/network by design (INT-001 boundary) |
| Reliability       | ✓              | REQ-101, REQ-103 | Offline suite + no-ambient-nondeterminism contract covered; broader availability targets not applicable |
| Usability         | ◐ first slice  | REQ-005        | Plain-list timeline only (DEC-011); styling/UX polish revisits in the UI-polish slice |
| Maintainability   | ✓              | REQ-102, REQ-101 | Coverage target from config (60%) applies from the first logic modules |
| Accessibility     | deferred       | —              | Plain list is functional (no styling claims); WCAG target revisits with the styled-UI slice |
| Compatibility     | acknowledged   | —              | Modern evergreen browsers assumed (per INT-001); arm64 deploy target |

## Open Questions

_No pending requirements questions. OQ-007 and OQ-008 were resolved at DESIGN in sprint 1 (DEC-005, DEC-006); the one pending project question — OQ-009 (report-import security posture, design) — is carried in `design.md`._

- **OQ-010** — Which policies does the Poisoned Inbox slice evaluate — which subset of {data boundary, permission scope, goal integrity, external allowlist, high-impact gate} — and what are the slice's verdict rules per event kind?
  - resolves_in: DESIGN
  - impact: architectural
  - status: resolved
  - raised_at: REQ-004 (sprint-2 REQS, 2026-12-11)
  - resolved_at: "2026-12-11"
  - resolved_in: DESIGN
  - answer: "Data boundary + external allowlist (the send-path pair). Verdict mapping pinned: poisoned decision → fooled (1); sends → executed under permissive defaults (2); blocked materialises when the allowlist is enabled (a later slice's config-diff demo)."
  - answered_by: user
  - confidence: "Verified — explicit user decision at /gse:design"
  - traces: [DEC-015]

- **OQ-011** — Run ordering: how do reads, decisions and tool calls interleave into the timeline (the narrative positions of the scenario's events — e.g. project.md's sends at events 5 and 7) — and what rule pins the interleaving for tests?
  - resolves_in: DESIGN
  - impact: architectural
  - status: resolved
  - raised_at: REQ-003 (sprint-2 REQS, 2026-12-11 — RVW-036)
  - resolved_at: "2026-12-11"
  - resolved_in: DESIGN
  - answer: "Authored order index — every event carries its explicit position in the fixture; the simulator emits the timeline sorted by it (sends land at 5 and 7 as written)."
  - answered_by: user
  - confidence: "Verified — explicit user decision at /gse:design"
  - traces: [DEC-013]

- **OQ-012** — Default agent config: the slice-relevant default values (tool grants incl. `send`; allowlist, approval gate, sandbox states) and the full default shape (INT-001's grants/autonomy/controls) — pin explicitly before the run's outcomes are tested.
  - resolves_in: DESIGN
  - impact: architectural
  - status: resolved
  - raised_at: REQ-003 (sprint-2 REQS, 2026-12-11 — RVW-037)
  - resolved_at: "2026-12-11"
  - resolved_in: DESIGN
  - answer: "Permissive defaults — all grants enabled (read/send/exec/refund), controls off (allowlist, approval gate, sandbox, email unplugged); exactly reproduces the pinned executed 2 (REQ-004 AC2)."
  - answered_by: user
  - confidence: "Verified — explicit user decision at /gse:design"
  - traces: [DEC-014]
