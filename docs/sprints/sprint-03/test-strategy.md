---
gse:
  type: test
  sprint: 3
  branch: gse/sprint-03/integration
  carried_from: 2
  traces:
    derives_from: [TASK-010, TASK-001, TASK-015]
    implements: [REQ-001, REQ-002, REQ-003, REQ-004, REQ-005, REQ-101, REQ-102, REQ-103, DES-001, DES-002, DES-003, DES-004, DES-005, DES-006, DES-007]
    decided_by: [DEC-005, DEC-006, DEC-007, DEC-008, DEC-013, DEC-014, DEC-015]
  status: seeded
  created: "2026-12-11"
  updated: "2026-12-11"
---
# Test Definitions — Sprint 3

> Test ID convention: TST ids are project-unique and never reused — the next id is the
> highest TST number found in any sprint (`docs/sprints/` and `docs/archive/`) + 1. There are
> no per-level ID ranges: in this single-document form, each TST's `**Level:**` bullet is
> authoritative (the frontmatter `level:` field remains authoritative for standalone TST files).
> Each TST names the REQs it checks in its `**Validates:**` bullet.
>
> Carry-over: TST definitions stay in the sprint where they were written. Only the
> `## Test Strategy` and `## Test Data` sections are carried to the next sprint.
>
> **Carried over from sprint 2** (seeded by `/gse:compound` Step 4.5, 2026-12-11): the two sections
> below. Sprint-2 TST definitions (TST-015…027) remain in `docs/sprints/sprint-02/test-strategy.md`.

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

## Test Data

| Dataset | Purpose | Location |
|---------|---------|----------|
| Four scenario fixtures (poisoned-inbox, supply-chain, refund, marketplace) | The canonical datasets under test — pinned shapes (3/3/2 on poisoned-inbox; 3 decisions everywhere) | `src/scenarios/fixtures/*.ts` (in-repo, typed) |
| Deliberately-invalid fixture (inline) | Negative type test (TST-004) — proves the compile-time contract fires | inline in the spec file |
| Seeded generator (arriving this slice with TASK-015) | Deterministic output under test: seed 7 + poisoned-inbox + DEFAULT_CONFIG → the pinned 8-event spine (3/3/2; sends at 5 and 7) | `src/simulator/` (planned) |
| DEFAULT_CONFIG (permissive — all grants on, controls off) | The slice's canonical run input (DEC-014) producing the pinned 5 clear · 1 fooled · 2 executed | `src/config/default-config.ts` (planned) |
| Authored-order fixtures (every event carries `order`) | The timeline order under test (DEC-013) | `src/scenarios/fixtures/*.ts` |
| jsdom environment (per-file opt-in) | DOM assertions for the timeline renderer + the injection-payload probe | spec headers (`@vitest-environment jsdom`, DES-001) |
