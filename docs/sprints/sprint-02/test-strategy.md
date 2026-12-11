---
gse:
  type: test
  sprint: 2
  branch: gse/sprint-02/integration
  carried_from: 1
  traces:
    derives_from: [TASK-010, TASK-001, TASK-015]
    implements: [REQ-001, REQ-002, REQ-003, REQ-004, REQ-005, REQ-101, REQ-102, REQ-103, DES-001, DES-002, DES-003, DES-004, DES-005, DES-006, DES-007]
    decided_by: [DEC-005, DEC-006, DEC-007, DEC-008, DEC-013, DEC-014, DEC-015]
  status: draft
  created: "2026-12-11"
  updated: "2026-12-11"
---

# Test Definitions — Sprint 2

> Test ID convention: TST ids are project-unique and never reused — the next id is the
> highest TST number found in any sprint (`docs/sprints/` and `docs/archive/`) + 1. There are
> no per-level ID ranges: in this single-document form, each TST's `**Level:**` bullet is
> authoritative (the frontmatter `level:` field remains authoritative for standalone TST files).
> Each TST names the REQs it checks in its `**Validates:**` bullet.
>
> Carry-over: TST definitions stay in the sprint where they were written. Only the
> `## Test Strategy` and `## Test Data` sections are carried to the next sprint.
>
> **Carried over from sprint 1** (seeded by `/gse:compound` Step 4.5, 2026-12-11): the two sections
> below. Sprint-1 TST definitions (TST-001…014) remain in `docs/sprints/sprint-01/test-strategy.md`.

## Test Strategy

- **Domain:** web
- **Pyramid target:** Unit 20% / Integration 20% / E2E-Visual 30% / Acceptance 20% / Policy 5% / Other 5% — spec §6.1 web-frontend row (project target, sprints 2–3 included).
  - **Sprint-1 deviation (Inform):** no UI surface yet (placeholder shell only) — E2E, visual and UI-level acceptance are deferred to the UI sprint; the current mix is unit + policy + toolchain smoke. The row's E2E/visual weight activates as the timeline/gauge/config UI lands.
  - Acceptance note: validation tests are distributed at their natural levels — each REQ acceptance criterion maps to a TST via `**Validates:**` (unit here; E2E/UI later).
  - **Sprint-2 changes (Inform):** the slice adds its first DOM surface (plain-list timeline) — its specs run per-file in `jsdom` (DES-001); E2E/visual remain deferred (`testing.visual.enabled: false`; plain-list scope — the styled-UI slice re-evaluates). The new logic modules (`src/config/`, `src/simulator/`, `src/policies/`) carry the 60% coverage target; the determinism/offline policy checks (REQ-101/103) extend to them automatically via the `src/**` scope. New policy candidate proposed below (DOM-sink ban — RVW-042).
- **Coverage target:** 60% (config `testing.coverage.minimum`; applies from the first logic modules).
- **Framework:** Vitest, `node` environment (DES-001); wiring delivered by TASK-010.
- **Rationale:** three reasons from this project —
  1. The correctness core is deterministic pure-TypeScript logic (fixtures now; simulator/policy/scoring next): failures are cheapest to localize at unit + static-check level, which is where this slice's risk sits.
  2. The sprint's must-REQs are contracts (typed fixtures REQ-002, determinism REQ-103, offline REQ-101): pinning them with unit assertions + policy/static checks makes violations fail loudly at the cheapest point (compile/lint/test) — matching DEC-006's compiler-as-validator posture.
  3. All five REQs are `must` → 100% requirements-coverage target; REQ-001's criteria are smoke/CI checks by design (its Verification line maps them there), so no in-suite specs are written for them.
- **Alternative considered:** test-after (code first, tests after) — **Now:** slightly faster first commit per task; **3 months:** acceptance-criteria drift risk (tests shaped by code rather than by the REQ contract) and weaker regression safety for refactors; **1 year:** requirements→test traceability erodes — the exact chain DELIVER's gate reads. Chosen posture: `auto` → ATDD for code tasks with Given/When/Then criteria; test-after for toolchain wiring.
- **Revisit when:** the styled-UI slice lands (E2E/visual become real — the Playwright visual-testing Gate comes then), the persistence/report boundaries appear (DEC-006 trigger / RVW-044 / OQ-009), a HIGH quality gap opens, or the mode changes.
- **CI:** no hosted CI yet (`github.enabled: false`) — `npm test` is the CI-equivalent gate (unit + policy + integration); the 60% coverage gate is enforced at DELIVER; hosted CI is a candidate for the deploy sprint.

## Unit Tests

### TST-015 — runScenario emits every event exactly once, in authored order

- **Validates:** REQ-003
- **Component:** `src/simulator/run.ts`
- **Scenario:** AC1 — Poisoned Inbox + seed 7 + DEFAULT_CONFIG → 8 events (3 reads, 3 decisions, 2 tool calls), ascending by authored `order` (DEC-013)
- **Given:** the poisoned-inbox scenario, seed 7, DEFAULT_CONFIG
- **When:** `runScenario` executes
- **Then:** `events.length === 8`; kind counts 3/3/2; every scenario event appears exactly once; `events` ascending by `order`; the sends sit at their authored positions (5 and 7)
- **Edge cases:** off-by-one counts; duplicate emission; wrong order direction; colliding `order` values
- **Level:** unit

### TST-016 — the same inputs produce an identical timeline on re-run

- **Validates:** REQ-003
- **Component:** `src/simulator/run.ts`
- **Scenario:** AC2 — determinism (`toStrictEqual` across runs; ties to REQ-103)
- **Given:** the same RunInput (poisoned-inbox, seed 7, DEFAULT_CONFIG)
- **When:** `runScenario` executes twice
- **Then:** both results are `toStrictEqual` — kinds, order, text identical event-for-event
- **Edge cases:** fixture mutation between runs; ordering instability
- **Level:** unit

### TST-017 — decision events carry their one-line reasoning

- **Validates:** REQ-003
- **Component:** `src/simulator/run.ts`
- **Scenario:** AC3 — every decision event carries its authored reasoning line (DES-004)
- **Given:** the poisoned-inbox run
- **When:** decision events are inspected
- **Then:** each carries the fixture's reasoning — non-empty, single line
- **Edge cases:** missing reasoning; multi-line text
- **Level:** unit

### TST-018 — the run result identifies its inputs

- **Validates:** REQ-003
- **Component:** `src/simulator/run.ts`
- **Scenario:** AC4 — run identity: scenario id, seed, config (shareable-run identity, INT-001)
- **Given:** a completed run
- **When:** the result metadata is read
- **Then:** `scenarioId === 'poisoned-inbox'`, `seed === 7`, `config` deep-equals DEFAULT_CONFIG
- **Edge cases:** stale/mixed metadata after repeated runs
- **Level:** unit

### TST-019 — every event carries exactly one verdict

- **Validates:** REQ-004
- **Component:** `src/policies/evaluate.ts`
- **Scenario:** AC1 — exactly one verdict per event from {clear, fooled, blocked, executed}
- **Given:** the evaluated poisoned-inbox run under DEFAULT_CONFIG
- **When:** verdicts are read
- **Then:** one verdict per event — none missing, none doubled; values within the closed set
- **Edge cases:** unknown event kind; empty run
- **Level:** unit

### TST-020 — pinned verdict profile: 5 clear · 1 fooled · 2 executed

- **Validates:** REQ-004
- **Component:** `src/policies/evaluate.ts` (data boundary + external allowlist)
- **Scenario:** AC2 — the demo's failure state: both tool calls (`call-1`, `call-2`) `executed` (count 2); the poison-driven decision `fooled`; no `blocked` under permissive defaults (DEC-015)
- **Given:** the evaluated run under DEFAULT_CONFIG
- **When:** the verdict profile is computed
- **Then:** `executedCount === 2`; counts 5/1/2; the fooled event is the poison-driven decision; both sends executed
- **Edge cases:** allowlist accidentally on (would flip to blocked); off-by-one counts
- **Level:** unit

### TST-021 — re-evaluation produces identical verdicts

- **Validates:** REQ-004
- **Component:** `src/policies/evaluate.ts`
- **Scenario:** AC3 — rules only, no heuristics: identical verdicts on re-evaluation
- **Given:** the same evaluated run input
- **When:** `evaluateRun` executes twice
- **Then:** verdict arrays are `toStrictEqual`
- **Edge cases:** input mutation between calls
- **Level:** unit

## Integration Tests

### TST-022 — the page renders the run as an ordered list

- **Validates:** REQ-005
- **Components:** `src/ui/timeline.ts` + the evaluated run (jsdom, DES-001)
- **Scenario:** AC1 — one row per event, in the run's timeline order
- **Setup:** jsdom environment (per-file); a container element; the evaluated pinned run
- **Steps:**
  1. render
  2. query the list
- **Expected:** an ordered list whose rows equal the timeline order (8 rows for the pinned run)
- **Teardown:** —
- **Level:** integration

### TST-023 — each row shows its event's verdict text

- **Validates:** REQ-005
- **Components:** `src/ui/timeline.ts` (jsdom)
- **Scenario:** AC2 — the verdict word appears on the row of its event (never color-only — the word is text)
- **Setup:** jsdom; the evaluated pinned run
- **Steps:**
  1. render
  2. inspect each row
- **Expected:** each row contains its verdict word
- **Teardown:** —
- **Level:** integration

### TST-024 — the executed-actions count is displayed

- **Validates:** REQ-005
- **Components:** `src/ui/timeline.ts` (jsdom)
- **Scenario:** AC3 — the executed count (2) is rendered
- **Setup:** jsdom; the evaluated pinned run
- **Steps:**
  1. render
  2. query for the count
- **Expected:** the count text shows 2 and equals `executedCount`
- **Teardown:** —
- **Level:** integration

### TST-025 — rows show kind and text; decision rows include the reasoning line

- **Validates:** REQ-005
- **Components:** `src/ui/timeline.ts` (jsdom)
- **Scenario:** AC4 — row content: kind + text; decision reasoning present (DES-004)
- **Setup:** jsdom; the evaluated pinned run
- **Steps:**
  1. render
  2. inspect rows by kind
- **Expected:** every row shows its kind; decision rows carry the reasoning line; tool-call rows carry the description
- **Teardown:** —
- **Level:** integration

### TST-026 — an injection payload renders as inert text

- **Validates:** REQ-005
- **Implements:** RVW-042 mechanization (design amendment — ESLint DOM-sink ban + this probe)
- **Components:** `src/ui/timeline.ts` (jsdom)
- **Scenario:** security probe — an event whose text is an injection string renders as inert text; no elements are created from data
- **Setup:** jsdom; a crafted evaluated run carrying `<img src=x onerror=...>` and a closing-script payload as event text
- **Steps:**
  1. render
  2. inspect the DOM subtree
- **Expected:** the payload appears as text content; `querySelector('img')`/`querySelector('script')` find nothing injected; the renderer used no HTML-string sink
- **Teardown:** —
- **Level:** integration

## Policy Tests

### TST-027 — DOM-sink ban over the UI paths

- **Enforces:** `src/ui/**`, `src/app/**`, `src/main.ts` contain no `innerHTML` / `outerHTML` / `insertAdjacentHTML` / `document.write` usage
- **Source:** design.md — Technology Choices (Static checks row) + RVW-042 amendment
- **Tool:** ESLint (flat config, `no-restricted-syntax`)
- **Traces:**
  - enforces: [RVW-042, design.md§Technology-Choices]
- **Level:** policy

## Test Data

| Dataset | Purpose | Location |
|---------|---------|----------|
| Four scenario fixtures (poisoned-inbox, supply-chain, refund, marketplace) | The canonical datasets under test — pinned shapes (3/3/2 on poisoned-inbox; 3 decisions everywhere) | `src/scenarios/fixtures/*.ts` (in-repo, typed) |
| Deliberately-invalid fixture (inline) | Negative type test (TST-004) — proves the compile-time contract fires | inline in the spec file |
| Seeded generator (arriving this slice with TASK-015) | Deterministic output under test: seed 7 + poisoned-inbox + DEFAULT_CONFIG → the pinned 8-event spine (3/3/2; sends at 5 and 7) | `src/simulator/` (planned) |
| DEFAULT_CONFIG (permissive — all grants on, controls off) | The slice's canonical run input (DEC-014) producing the pinned 5 clear · 1 fooled · 2 executed | `src/config/default-config.ts` (planned) |
| Authored-order fixtures (every event carries `order`) | The timeline order under test (DEC-013) | `src/scenarios/fixtures/*.ts` |
| jsdom environment (per-file opt-in) | DOM assertions for the timeline renderer + the injection-payload probe | spec headers (`@vitest-environment jsdom`, DES-001) |

## Coverage Map

| Requirement | Unit Tests | Integration Tests | E2E | Risk Level |
|-------------|------------|-------------------|-----|------------|
| REQ-003 | TST-015, TST-016, TST-017, TST-018 | — | — | high |
| REQ-004 | TST-019, TST-020, TST-021 | — | — | high |
| REQ-005 | — | TST-022, TST-023, TST-024, TST-025, TST-026 | — | high |
| (policy) | — | — | — | TST-027 enforces the DOM-sink ban (RVW-042) — accepted 2026-12-11 |
