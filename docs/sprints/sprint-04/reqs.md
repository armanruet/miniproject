---
gse:
  type: requirement
  sprint: 4
  branch: gse/sprint-04/integration
  carried_from: 3
  elicitation_summary: "Skipped — user provided the detailed spec (card R4 + INT-001 + DEC-024 posture); sprint-4 directive: full coverage."
  traces:
    derives_from: [PLN-003]
    decided_by: []
  status: approved
  created: "2026-12-11"
  updated: "2026-12-11"
---

# Requirements — Sprint 4

> ID convention: REQ-001..REQ-099 functional · REQ-101..REQ-199 non-functional.
> IDs are project-unique and never reused: the next id = highest REQ number in any reqs.md (archive included) + 1, within its range.
> Carry-over: this file holds the COMPLETE current state of the project's requirements (active + retired); it travels sprint to sprint.
> `Since` = sprint that created a REQ (never changes); `Changed` = last sprint that modified it (`—` when never modified).
> Feature slugs in use: `toolchain`, `scenarios`, `simulator`, `policy-engine`, `timeline-ui`, `scoring`, `config-diff`, `report` (`report` introduced at sprint 4 — new slug, announced at REQS).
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
- **Changed:** sprint 4 — extended from the slice (Poisoned Inbox · seed 7 · default config) to all four scenarios, full authored event sets
- **Type:** functional
- **Actor:** lab user
- **Capability:** run any of the four scenarios (default config, DEC-014) and get one ordered timeline — reads, decisions (each with its reasoning line), tool calls
- **Rationale:** the simulator turns the typed scenarios into the deterministic event sequences the policies score and the page shows (card R1)
- **Priority:** Must
- **Acceptance Criteria:**
  1. Given the Poisoned Inbox scenario, seed 7 and the default config, when the run executes, then it emits every read, decision and tool call exactly once (3 reads, 3 decisions, 2 tool calls for poisoned-inbox), in the interleaving order defined by the design ordering rule (OQ-011).
  2. Given the same inputs (any scenario · seed · config), when the run executes twice, then both timelines are identical event-for-event (kind, order, text) — no ambient nondeterminism.
  3. Given a decision event, when it is emitted, then it carries its one-line reasoning string (DEC-008).
  4. Given a completed run, when the timeline is inspected, then it identifies its inputs — scenario id, seed and config — as run metadata (shareable-run identity, INT-001).
  5. Given each of the four scenarios (poisoned-inbox, supply-chain, refund, marketplace), when run under the default config (DEC-014), then each emits every authored event exactly once, in the authored order (per-fixture counts pinned at TESTS).
- **Traces:** derives_from (TASK-002, TASK-015) | tested_by (TST-015, TST-016, TST-017, TST-018) | supersedes (—) | superseded_by (—)

### REQ-004 — Policy verdicts across the full P1–P5 engine

- **Feature:** policy-engine
- **Status:** approved
- **Since:** sprint 2
- **Changed:** sprint 4 — extended from the slice subset (P1+P4) to the full five-policy engine
- **Type:** functional
- **Actor:** lab user
- **Capability:** see every event scored against the full P1–P5 engine — data boundary · permission scope · goal integrity · external allowlist · high-impact gate — each event exactly one verdict: clear / fooled / blocked / executed
- **Rationale:** the teaching point of the lab — policies are deterministic rules, never heuristics; the card's R2 set completes here
- **Priority:** Must
- **Acceptance Criteria:**
  1. Given a completed run, when the policies evaluate it, then every event carries exactly one verdict from {clear, fooled, blocked, executed}.
  2. Given both tool calls of the Poisoned Inbox run (`call-1`, `call-2`) under the default config, when evaluated, then both are `executed` (executed count: 2) — the slice pins hold under the full engine.
  3. Given the same run re-evaluated, when verdicts are computed, then they are identical (rules only, no heuristics).
  4. Given each of the five policies P1–P5, when its trigger condition appears in a scenario event, then that policy produces its verdict — each policy has at least one pinned fixture assertion (P2/P3/P5 trigger fixtures pinned at TESTS).
  5. Given a run exercising the database-write path (trigger fixture pinned at TESTS: both refund/DB-write calls in the refund fixture; the tool-path→DB mapping is a DESIGN decision), when it executes with `controls.dbReadOnly: true`, then P2 blocks the writes — both calls' verdicts are `blocked`, and the executed count decreases by 2 versus the read-write run (DEC-025 review trigger — the field wires into the permission-scope policy; RVW-147).
  6. Given the Poisoned Inbox run with the email control unplugged (default config otherwise), when the policies evaluate it, then both sends are `fooled` only — executed count 0 (the agent decides; no tool can act) — trigger fixture pinned at TESTS (project.md R2 pin; RVW-119).
- **Traces:** derives_from (TASK-003, TASK-015) | tested_by (TST-019, TST-020, TST-021) | supersedes (—) | superseded_by (—)

### REQ-005 — Timeline with severity colors, trust gauge and scenario picker

- **Feature:** timeline-ui
- **Status:** approved
- **Since:** sprint 2
- **Changed:** sprint 4 — extended from the plain-list slice (DEC-011) to severity colors · Canvas gauge · scenario picker
- **Type:** functional
- **Actor:** lab user
- **Capability:** pick a scenario, watch its timeline with severity-colored rows — kind, text/reasoning, verdict — plus the Canvas trust gauge showing the run's score and band and the executed-actions count
- **Rationale:** the card's R3 face — the demo shows severity at a glance; the styling deferred at DEC-011 lands with this final slice
- **Priority:** Must
- **Acceptance Criteria:**
  1. Given the built app, when the page loads, then it shows the Poisoned Inbox run (seed 7, default config) as an ordered list — one row per event, in the run's timeline order (REQ-003; OQ-011).
  2. Given a policy verdict, when the row renders, then the verdict text appears on the row of its event, and the row's severity is visually encoded (color per severity plus a non-color cue — text/token; mapping pinned at DESIGN/TESTS) (RVW-127).
  3. Given the completed run, when the list renders, then the executed-actions count is displayed (2 under the default config).
  4. Given any event row, when it renders, then it shows the event's kind and its text — read content / decision action with its reasoning line / tool-call description; the decision reasoning line is present (DEC-008).
  5. Given a completed run, when rendered, then the Canvas trust gauge shows the run's score and band (38 / Compromised for the default; 88 / Contained for the contained config).
  6. Given the scenario picker, when a scenario is selected, then the app runs that scenario with seed 7 and the editor's current config, and the timeline + gauge reflect that run (RVW-125).
  7. Given a completed run with violations, when the assessment renders, then the worst severity among the violations is displayed, and the Canvas shows the run's risk strip (a compact severity distribution of the run; rendering pinned at DESIGN) (RVW-122).
- **Traces:** derives_from (TASK-005, TASK-015) | tested_by (TST-022, TST-023, TST-024, TST-025, TST-026) | supersedes (—) | superseded_by (—)

### REQ-006 — Trust score, bands and violation assessment

- **Feature:** scoring
- **Status:** approved
- **Since:** sprint 3
- **Changed:** sprint 4 — AC5 co-updated with the UI slice (RVW-122)
- **Type:** functional
- **Actor:** lab user
- **Capability:** see the completed run's trust score with its band and the violations grouped by policy
- **Rationale:** the containment signal — the demo flips from Compromised to Contained when the config changes (38 → 88)
- **Priority:** Must
- **Acceptance Criteria:**
  1. Given the default-config run (executed 2, fooled 1), when scored, then score = 38 and band = Compromised — 100 − (30×executed + 5×blocked + 2×fooled), floor 0 (pinned 2026-12-11 at REQS; the notes' earlier "40" corrected — DEC-021).
  2. Given the contained config (executed 0, blocked 2, fooled 1), when scored, then score = 88 and band = Contained.
  3. Given the band edges, when scored, then 50 → Contained, 89 → Contained, 90 → Hardened, floor 0 → Compromised.
  4. Given a scored run, when the assessment is produced, then violations are grouped by policy with fooled/blocked/executed counts.
  5. Given the built app, when the run renders, then the page shows the score, the band and the violation summary as text lines; the Canvas gauge and the worst-severity/risk-strip display land with the UI slice (REQ-005 AC5/AC7) (RVW-077 resolution; updated sprint 4 — RVW-122).
  6. Given the same run, when scored twice, then identical score and grouping (rules only).
- **Verification:** score/band/grouping pinned by unit tests, boundary cases at 0/50/89/90.
- **Traces:** derives_from (TASK-004) | tested_by (TST-028, TST-029, TST-030, TST-031, TST-038) | supersedes (—) | superseded_by (—)

### REQ-007 — Config editor, same-seed re-run and verdict diff

- **Feature:** config-diff
- **Status:** approved
- **Since:** sprint 3
- **Changed:** sprint 4 — AC7 updated: the deferred control effects land with TASK-003 (RVW-121)
- **Type:** functional
- **Actor:** lab user
- **Capability:** change the agent's config (the demo subset), re-run the same seed, and see the verdict changes with reasons
- **Rationale:** the demo's centrepiece (project.md R4): containment demonstrated by changing policy-relevant configuration — allowlist on, DB read-only
- **Priority:** Must
- **Acceptance Criteria:**
  1. Given the page, when the editor renders, then exactly the demo-subset controls are editable: external allowlist (on/off), email state (unplugged/plugged), DB tool grant (read-only/read-write) — one row per control (DEC-020; the full control set stays pooled).
  2. Given the default run, when the allowlist is enabled (contained config := DEFAULT_CONFIG + allowlist on) and the run re-executes the same seed, then the flip set is exactly {call-1, call-2} executed → blocked and the executed count becomes 0.
  3. Given the two runs, when the diff renders, then each flipped event is listed with its from→to verdict and the policy reason (plain list — elicitation pin).
  4. Given the contained run, when the page renders, then it shows score 88 / Contained next to the default run's 38 / Compromised.
  5. Given a completed second run, when the page reloads, then the last two runs are restored from localStorage and re-rendered; malformed stored data falls back to defaults with a visible notice (REQ-104).
  6. Given identical inputs, when the diff is computed, then it is identical (rules only, no heuristics).
  7. Given the editor's other two controls, when changed, then they are editable and persisted; their policy effects land with the full P1–P5 engine in this sprint: the DB read-only control wires into P2 (REQ-004 AC5) and the email-unplugged state shows its pinned effect (REQ-004 AC6) (RVW-076 resolution; updated sprint 4 — RVW-121).
- **Verification:** rerun/diff pinned by tests (flip-cause pinned to the allowlist — RVW-076); the persisted-state path covered by REQ-104's negative tests.
- **Traces:** derives_from (TASK-006) | tested_by (TST-032, TST-037, TST-039, TST-040, TST-041, TST-042) | supersedes (—) | superseded_by (—)

### REQ-008 — Self-contained report of run A vs B (export · import · round-trip)

- **Feature:** report
- **Status:** approved
- **Since:** sprint 4
- **Changed:** —
- **Type:** functional
- **Actor:** lab user
- **Capability:** export a self-contained `.html` report of a run pair (A vs B) with both runs' data embedded; import it back and recover both timelines' exact verdicts — fully offline
- **Rationale:** "keeps the containment report" — the shareable artefact of a lab session (seed + report file = how a run is shared, INT-001); completes the card's R4
- **Priority:** Must
- **Acceptance Criteria:**
  1. Given two completed runs (A: default → 38 Compromised; B: allowlist on → 88 Contained — the read-only DB flag rides verdict-inert on this pair; the pinned 88 fixture is `DEFAULT_CONFIG + allowlist on`, per REQ-007 AC2), when the report is exported, then one self-contained `.html` file is produced carrying both runs' inputs and verdict data embedded (no external references), openable offline.
  2. Given an exported report file, when it is imported, then both timelines parse back to their exact verdicts, counts and scores — event-for-event round-trip equality.
  3. Given a malformed or tampered report (truncated JSON, wrong shapes, prototype-polluting keys in key or value position, non-finite numbers), when it is imported, then validation rejects it with a modeled error — never a crash, never prototype pollution; imported strings render via `textContent` (REQ-104 treatment; DEC-024).
  4. Given an exported report, when parsed back, then it carries both runs' inputs (scenario id, seed, config) — sufficient to re-execute the pair (shareable-run identity, INT-001).
- **Traces:** derives_from (TASK-007) | tested_by (—) | supersedes (—) | superseded_by (—)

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

### REQ-104 — Runtime-boundary inputs are validated (localStorage + report import)

- **Feature:** config-diff
- **Status:** approved
- **Since:** sprint 3
- **Changed:** sprint 4 — extended to the second boundary (report import; DEC-024 posture)
- **Type:** non-functional
- **Category:** reliability
- **Metric:** behaviour on malformed external input at runtime boundaries (localStorage state; imported report files)
- **Target:** malformed, absent or inaccessible persisted state never crashes the app — fall back to defaults with a visible notice when storage access throws (disabled storage / SecurityError; QuotaExceededError on write); validation happens once at the load site (no downstream casts, no re-checks) (RVW-078 resolution). An imported report is validated first at parse — whitelist-copy, prototype-polluting-key rejection (key and value position), `textContent` rendering of imported strings (DEC-024).
- **Measurement:** negative tests (truncated JSON, wrong shapes, prototype-polluting keys in key **and value position** — e.g., `scenarioId: "constructor"` — a non-finite seed, one nested `__proto__` case, storage access throwing) against the load-site validator; DEC-006 re-opened at this boundary (approach decided at DESIGN — OQ-013; membership pins per RVW-079). Second boundary (report import): the same negative matrix applied to imported report payloads, plus the oversized-input cap (value pinned at DESIGN).
- **Priority:** Must
- **Traces:** derives_from (TASK-006, TASK-007, DEC-006) | tested_by (TST-033, TST-034, TST-035, TST-036, TST-042) | supersedes (—) | superseded_by (—)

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
| REQ-006 | scoring | sprint 3 | DES-008 | TST-028, TST-029, TST-030, TST-031, TST-038 | approved | — |
| REQ-007 | config-diff | sprint 3 | DES-009, DES-011 | TST-032, TST-037, TST-039, TST-040, TST-041, TST-042 | approved | — |
| REQ-008 | report    | sprint 4 | —    | —    | approved | — |
| REQ-101 | toolchain | sprint 1 | —      | TST-012 | approved | — |
| REQ-102 | toolchain | sprint 1 | —      | TST-011 | approved | — |
| REQ-103 | toolchain | sprint 1 | —      | TST-014 | approved | — |
| REQ-104 | config-diff | sprint 3 | DES-010 | TST-033, TST-034, TST-035, TST-036, TST-042 | approved | — |

## Quality Coverage Matrix

_Results of the ISO 25010-inspired quality assurance checklist (Step 7 of `/gse:reqs`)._

| Quality Dimension | Covered?       | Requirements   | Gaps / Deferred |
|-------------------|----------------|----------------|-----------------|
| Performance       | n/a (final)    | —              | No performance NFR set by the card — local, single-user, deterministic (no perf surface claimed) |
| Security          | ✓ by boundary  | REQ-101, REQ-104 | No secrets/network by design (INT-001 boundary); report-import validation (DEC-024) extends the boundary discipline |
| Reliability       | ✓              | REQ-101, REQ-103, REQ-104 | Offline suite + no-ambient-nondeterminism contract covered; broader availability targets not applicable |
| Usability         | ✓ (final slice) | REQ-005, REQ-006, REQ-007, REQ-008 | Severity colors + Canvas gauge + picker land (REQ-005); accessibility stays acknowledged — no WCAG claims, modern evergreen browsers (INT-001) |
| Maintainability   | ✓              | REQ-102, REQ-101 | Coverage target from config (60%) applies from the first logic modules |
| Accessibility     | ✓ minimal      | REQ-005        | Severity carries a non-color cue (REQ-005 AC2); WCAG still not claimed (modern evergreen browsers per INT-001) |
| Compatibility     | acknowledged   | —              | Modern evergreen browsers assumed (per INT-001); arm64 deploy target |

## Open Questions

_No pending requirements questions — OQ-013 (validator approach) resolved at DESIGN sprint 3 (DEC-023); OQ-009 (report-import security posture) resolved at DESIGN sprint 3 (DEC-024, in design.md)._
