---
gse:
  type: requirement
  sprint: 3
  branch: gse/sprint-03/integration
  carried_from: 2
  elicitation_summary: "Sprint-3 elicitation (2026-12-11): diff = plain list of flips + reasons; editor = demo subset (allowlist, email state, DB read-only; full set pooled — DEC-020); score = text lines on the page (gauge later); score pinned 38/88 by formula (DEC-021). Standing intent INT-001."
  traces:
    derives_from: [PLN-003]
    decided_by: [DEC-004, DEC-011, DEC-020, DEC-021]
  status: approved
  created: "2026-12-11"
  updated: "2026-12-11"
---

# Requirements — Sprint 3

> ID convention: REQ-001..REQ-099 functional · REQ-101..REQ-199 non-functional.
> IDs are project-unique and never reused: the next id = highest REQ number in any reqs.md (archive included) + 1, within its range.
> Carry-over: this file holds the COMPLETE current state of the project's requirements (active + retired); it travels sprint to sprint.
> `Since` = sprint that created a REQ (never changes); `Changed` = last sprint that modified it (`—` when never modified).
> Feature slugs in use: `toolchain`, `scenarios`, `simulator`, `policy-engine`, `timeline-ui` (introduced at sprint-2 approval); new this sprint: `scoring`, `config-diff`.
> Carried by `/gse:compound` Step 4.5 — Sprint Consolidation (2026-12-11); opened at `/gse:reqs` sprint 3 — `status: draft`.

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

### REQ-006 — Trust score, bands and violation assessment

- **Feature:** scoring
- **Status:** approved
- **Since:** sprint 3
- **Changed:** —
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
  5. Given the built app, when the run renders, then the page shows the score, the band and the violation summary as text lines (gauge and worst-severity display deferred — TASK-005, the styled-UI slice) (RVW-077 resolution).
  6. Given the same run, when scored twice, then identical score and grouping (rules only).
- **Verification:** score/band/grouping pinned by unit tests, boundary cases at 0/50/89/90.
- **Traces:** derives_from (TASK-004) | tested_by (TST-028, TST-029, TST-030, TST-031, TST-038) | supersedes (—) | superseded_by (—)

### REQ-007 — Config editor, same-seed re-run and verdict diff

- **Feature:** config-diff
- **Status:** approved
- **Since:** sprint 3
- **Changed:** —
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
  7. Given the editor's other two controls (email state, DB grant), when changed, then they are editable and persisted but carry no verdict effect this slice — their policy effects land with the full P2–P5 policy work (TASK-003) (RVW-076 resolution).
- **Verification:** rerun/diff pinned by tests (flip-cause pinned to the allowlist — RVW-076); the persisted-state path covered by REQ-104's negative tests.
- **Traces:** derives_from (TASK-006) | tested_by (TST-032, TST-037, TST-039, TST-040, TST-041, TST-042) | supersedes (—) | superseded_by (—)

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

### REQ-104 — Persisted state at the first runtime boundary is validated

- **Feature:** config-diff
- **Status:** approved
- **Since:** sprint 3
- **Changed:** —
- **Type:** non-functional
- **Category:** reliability
- **Metric:** behaviour on malformed persisted input (localStorage: config + last two runs)
- **Target:** malformed, absent or inaccessible persisted state never crashes the app — fall back to defaults with a visible notice when storage access throws (disabled storage / SecurityError; QuotaExceededError on write); validation happens once at the load site (no downstream casts, no re-checks) (RVW-078 resolution)
- **Measurement:** negative tests (truncated JSON, wrong shapes, prototype-polluting keys in key **and value position** — e.g., `scenarioId: "constructor"` — a non-finite seed, one nested `__proto__` case, storage access throwing) against the load-site validator; DEC-006 re-opened at this boundary (approach decided at DESIGN — OQ-013; membership pins per RVW-079)
- **Priority:** Must
- **Traces:** derives_from (TASK-006, DEC-006) | tested_by (TST-033, TST-034, TST-035, TST-036, TST-042) | supersedes (—) | superseded_by (—)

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
| REQ-101 | toolchain | sprint 1 | —      | TST-012 | approved | — |
| REQ-102 | toolchain | sprint 1 | —      | TST-011 | approved | — |
| REQ-103 | toolchain | sprint 1 | —      | TST-014 | approved | — |
| REQ-104 | config-diff | sprint 3 | DES-010 | TST-033, TST-034, TST-035, TST-036, TST-042 | approved | — |

## Quality Coverage Matrix

_Results of the ISO 25010-inspired quality assurance checklist (Step 7 of `/gse:reqs`)._

| Quality Dimension | Covered?       | Requirements   | Gaps / Deferred |
|-------------------|----------------|----------------|-----------------|
| Performance       | n/a this slice | —              | No runtime performance surface yet (scoring/timeline sprints) |
| Security          | ✓ by boundary  | REQ-101        | No secrets/network by design (INT-001 boundary) |
| Reliability       | ✓              | REQ-101, REQ-103, REQ-104 | Offline suite + no-ambient-nondeterminism contract covered; broader availability targets not applicable |
| Usability         | ◐ this slice   | REQ-005, REQ-006, REQ-007 | Plain-list timeline + score/diff as text lines (DEC-011); styling/UX polish revisits in the UI-polish slice |
| Maintainability   | ✓              | REQ-102, REQ-101 | Coverage target from config (60%) applies from the first logic modules |
| Accessibility     | deferred       | —              | Plain list is functional (no styling claims); WCAG target revisits with the styled-UI slice |
| Compatibility     | acknowledged   | —              | Modern evergreen browsers assumed (per INT-001); arm64 deploy target |

## Open Questions

_No pending requirements questions from earlier sprints. OQ-007/OQ-008 resolved at DESIGN sprint 1 (DEC-005, DEC-006); OQ-010/011/012 resolved at DESIGN sprint 2 (DEC-013/014/015). OQ-009 (report-import security posture) stays carried in `design.md`. New this sprint:_

- **OQ-013** — Validator approach at the first runtime boundary (localStorage config + last two runs): hand-rolled shape checks, or a small dependency (e.g., zod)?
  - resolves_in: DESIGN
  - impact: architectural
  - status: resolved
  - raised_at: REQ-104
  - resolved_at: "2026-12-11"
  - resolved_in: DESIGN
  - answer: "Hand-rolled shape checks — no dependency (zero-dep posture; one small closed schema; budget fully allocated)."
  - answered_by: user
  - confidence: "Verified — explicit user decision at DESIGN (sprint 3)"
  - traces: [DEC-023]
