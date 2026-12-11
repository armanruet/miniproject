---
gse:
  type: test
  sprint: 3
  branch: gse/sprint-03/integration
  carried_from: 2
  traces:
    derives_from: [TASK-010, TASK-001, TASK-015, TASK-004, TASK-006]
    implements: [REQ-001, REQ-002, REQ-003, REQ-004, REQ-005, REQ-006, REQ-007, REQ-101, REQ-102, REQ-103, REQ-104, DES-001, DES-002, DES-003, DES-004, DES-005, DES-006, DES-007, DES-008, DES-009, DES-010, DES-011]
    decided_by: [DEC-005, DEC-006, DEC-007, DEC-008, DEC-013, DEC-014, DEC-015, DEC-020, DEC-022, DEC-023, DEC-025]
  status: draft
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
  - **Sprint-3 changes (Inform):** the config-diff slice adds the new pure modules `src/scoring/`, `src/diff/` and `src/persistence/` — the 60% coverage target applies; the DOM additions (score/editor/diff renderers + reload wiring) spec per-file in jsdom (DES-001); E2E/visual stay deferred (text-only UI — the styled-UI slice re-evaluates). The first runtime boundary lands (localStorage — DEC-006 trigger): its negative matrix is TST-033…036; the core-boundary policy scope extends to the new modules (TST-013 amendment, accepted 2026-12-11).
- **Coverage target:** 60% (config `testing.coverage.minimum`; applies from the first logic modules).
- **Framework:** Vitest, `node` environment (DES-001); wiring delivered by TASK-010.
- **Rationale:** three reasons from this project —
  1. The correctness core is deterministic pure-TypeScript logic (fixtures now; simulator/policy/scoring next): failures are cheapest to localize at unit + static-check level, which is where this slice's risk sits.
  2. The sprint's must-REQs are contracts (typed fixtures REQ-002, determinism REQ-103, offline REQ-101): pinning them with unit assertions + policy/static checks makes violations fail loudly at the cheapest point (compile/lint/test) — matching DEC-006's compiler-as-validator posture.
  3. All five REQs are `must` → 100% requirements-coverage target; REQ-001's criteria are smoke/CI checks by design (its Verification line maps them there), so no in-suite specs are written for them.
- **Alternative considered:** test-after (code first, tests after) — **Now:** slightly faster first commit per task; **3 months:** acceptance-criteria drift risk (tests shaped by code rather than by the REQ contract) and weaker regression safety for refactors; **1 year:** requirements→test traceability erodes — the exact chain DELIVER's gate reads. Chosen posture: `auto` → ATDD for code tasks with Given/When/Then criteria; test-after for toolchain wiring.
- **Revisit when:** the styled-UI slice lands (E2E/visual become real — the Playwright visual-testing Gate comes then), the report boundary appears (DEC-006 second trigger — TASK-007; OQ-009 posture recorded in DEC-024), a HIGH quality gap opens, or the mode changes. *(The persistence boundary arrived at sprint 3 — validator: hand-rolled, DEC-023; covered by TST-033…036.)*
- **CI:** no hosted CI yet (`github.enabled: false`) — `npm test` is the CI-equivalent gate (unit + policy + integration); the 60% coverage gate is enforced at DELIVER; hosted CI is a candidate for the deploy sprint.

## Unit Tests

### TST-028 — the default run scores 38 / Compromised

- **Validates:** REQ-006
- **Component:** `src/scoring/score.ts`
- **Scenario:** AC1 — 100 − (30·executed + 5·blocked + 2·fooled), floor 0; default run (executed 2, fooled 1)
- **Given:** the evaluated default run (5 clear · 1 fooled · 2 executed)
- **When:** `score` is computed (twice)
- **Then:** both results are 38; re-score identical (AC6); an all-clear run yields 100
- **Edge cases:** floor 0 (many executed); zero events
- **Level:** unit

### TST-029 — the contained config scores 88 / Contained

- **Validates:** REQ-006
- **Component:** `src/scoring/score.ts`
- **Scenario:** AC2 — allowlist on: executed 0, blocked 2, fooled 1 → 100 − 10 − 2
- **Given:** the evaluated contained run
- **When:** `score` + `band` are computed
- **Then:** score 88, band Contained
- **Edge cases:** blocked-only runs; fooled-only runs
- **Level:** unit

### TST-030 — band edges: 0 / 50 / 89 / 90

- **Validates:** REQ-006
- **Component:** `src/scoring/score.ts`
- **Scenario:** AC3 — <50 Compromised, 50–89 Contained, ≥90 Hardened
- **Given:** synthetic scores at 0, 49, 50, 89, 90, 100
- **When:** `band` is computed
- **Then:** Compromised / Compromised / Contained / Contained / Hardened / Hardened
- **Edge cases:** exact boundaries both sides; negative floors
- **Level:** unit

### TST-031 — assessment groups violations per policy

- **Validates:** REQ-006
- **Component:** `src/scoring/score.ts`
- **Scenario:** AC4 — grouping via the DEC-015 mapping (fooled/executed → data boundary; blocked → external allowlist)
- **Given:** the default run and the contained run
- **When:** `assessment` is computed
- **Then:** default → data boundary {fooled 1, executed 2}; contained → data boundary {fooled 1}, external allowlist {blocked 2}
- **Edge cases:** policies with zero counts; ordering stability
- **Level:** unit

### TST-032 — the diff lists exactly the flipped verdicts, with reasons

- **Validates:** REQ-007
- **Component:** `src/diff/diff.ts`
- **Scenario:** AC3/AC6 — flips aligned by authored `order`; from→to + controlling-rule reason; deterministic
- **Given:** the default and contained evaluated runs
- **When:** `diffRuns` computes (twice)
- **Then:** exactly `{call-1, call-2}` flips executed → blocked with the allowlist reason; A-vs-A → empty; results identical across runs
- **Edge cases:** no flips; all flips; order collisions
- **Level:** unit

### TST-033 — the validator rejects malformed/absent payloads and drops unknown keys

- **Validates:** REQ-104
- **Component:** `src/persistence/validate.ts`
- **Scenario:** Target — malformed, absent or unknown-shaped data never passes; whitelist-copy; version gate
- **Given:** truncated JSON, wrong shapes, unknown extra keys, a version mismatch, an absent payload
- **When:** `validatePersisted` runs
- **Then:** every case is rejected with errors (or the known keys are copied and extras dropped); no throw
- **Edge cases:** empty string; `null`; arrays instead of objects
- **Level:** unit

### TST-034 — prototype keys rejected in key AND value position; non-finite seed

- **Validates:** REQ-104
- **Component:** `src/persistence/validate.ts`
- **Scenario:** RVW-079/080 pins — value-position prototype keys (`scenarioId: 'constructor' | '__proto__'`), `__proto__` as a key at payload and nested depth, `1e999` → Infinity seed
- **Given:** payloads carrying those values
- **When:** `validatePersisted` runs
- **Then:** every case rejected (membership by value; `Number.isSafeInteger` for seed)
- **Edge cases:** nested `grants.__proto__`; `'toString'` as scenarioId
- **Level:** unit

### TST-035 — storage failures are modeled, never thrown

- **Validates:** REQ-104
- **Component:** `src/persistence/persist.ts`
- **Scenario:** Target — storage access throwing (SecurityError / disabled) and quota-on-write
- **Given:** injected storage stubs that throw on get/set
- **When:** `loadState` / `saveState` run
- **Then:** modeled failure values returned (never a throw); load caller path → defaults + notice
- **Edge cases:** get throws but set works; quota on second write
- **Level:** unit

### TST-036 — save → load round-trips the state exactly

- **Validates:** REQ-104
- **Component:** `src/persistence/persist.ts`
- **Scenario:** DEC-022 schema — inputs-only `{version, runs:[{scenarioId, seed, config}]}`, ≤2 runs
- **Given:** a valid state with two run inputs
- **When:** saved then loaded
- **Then:** deep-equal state; runs truncated to the last two; version preserved
- **Edge cases:** one run; three attempts → last two kept
- **Level:** unit

### TST-037 — config control updates are pure

- **Validates:** REQ-007, DES-011
- **Component:** `src/config/controls.ts`
- **Scenario:** (verification) — editor changes emit new configs; inputs never mutated
- **Given:** a RunConfig (DEFAULT)
- **When:** each control update helper applies (allowlist, email, dbReadOnly)
- **Then:** a new object with exactly that field changed; the input deep-equal to before
- **Edge cases:** chained updates; identity checks
- **Level:** unit

## Integration Tests

### TST-038 — the page shows score, band and violations as text lines

- **Validates:** REQ-006
- **Component:** `src/ui/score.ts`
- **Scenario:** AC5 — text lines only (gauge/worst-severity deferred)
- **Given:** the evaluated default + contained runs (jsdom)
- **When:** the score section renders
- **Then:** the score line, band and violation summary appear as textContent; no HTML-string sinks
- **Edge cases:** both runs labelled after the re-run
- **Level:** integration

### TST-039 — the editor renders exactly the demo-subset controls

- **Validates:** REQ-007
- **Component:** `src/ui/editor.ts`
- **Scenario:** AC1/DEC-020 — allowlist, email state, DB grant; one row per control
- **Given:** the page (jsdom)
- **When:** the editor renders
- **Then:** exactly the three controls exist; each change emits a new RunConfig via the pure helpers
- **Edge cases:** no extra controls sneak in (count assertion)
- **Level:** integration

### TST-040 — allowlist on flips both sends on the same-seed re-run

- **Validates:** REQ-007
- **Component:** `src/main.ts` wiring
- **Scenario:** AC2 — flip set exactly `{call-1, call-2}` executed → blocked; executed count 0
- **Given:** the default run rendered (jsdom)
- **When:** the allowlist is enabled and the run re-executes the same seed
- **Then:** the second run's executed count is 0 and only the two sends flipped
- **Edge cases:** toggle back off; identical seeds asserted
- **Level:** integration

### TST-041 — the diff renders the flips; both run scores stay labelled

- **Validates:** REQ-007
- **Component:** `src/ui/diff.ts` + `src/ui/score.ts`
- **Scenario:** AC3/AC4 + Step-3 pins — event text (not bare ids), from→to, reason; labels `Default run — 38 · Compromised` / `Allowlist on — 88 · Contained`
- **Given:** the two runs after the flip (jsdom)
- **When:** the diff and score sections render
- **Then:** each flip row shows the event's visible text + `executed → blocked` + the reason; both labelled scores present
- **Edge cases:** empty diff state text; label vocabulary shared with the timeline
- **Level:** integration

### TST-042 — reload restores the last two runs; malformed state falls back with a notice

- **Validates:** REQ-007, REQ-104
- **Component:** main wiring + persistence
- **Scenario:** AC5 + Target — restore via validated inputs; malformed → defaults + visible notice
- **Given:** a saved two-run state (jsdom + stubbed storage), then a corrupted payload
- **When:** the page loads
- **Then:** valid state re-executes and renders both runs; corrupted state renders the default run plus the notice text
- **Edge cases:** storage unavailable (SecurityError) → same notice path
- **Level:** integration

## Policy Tests

### TST-013 — core boundary over ALL core modules (amended sprint 3)

- **Enforces:** `src/scenarios/**`, `src/config/**`, `src/simulator/**`, `src/policies/**`, `src/scoring/**`, `src/diff/**`, `src/persistence/**` contain no UI/app imports and no DOM-global references (firing probes per dir)
- **Source:** design.md — Component Diagram dependency rules + DES-008…010; previous extension RVW-057, this one accepted 2026-12-11
- **Tool:** ESLint (flat config, `no-restricted-imports` + `no-restricted-globals`) + the in-suite firing-probe spec
- **Traces:**
  - enforces: [RVW-057, DES-008, DES-009, DES-010, design.md§Component-Diagram]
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
| Persisted-state fixtures (valid + malformed variants: truncated JSON, wrong shapes, prototype keys in key/value position, non-finite seed, nested `__proto__`) | REQ-104 negative matrix — validator + fallback behaviour | inline in the specs (injected storage stubs for access/quota failures) |
| Default / contained run pair (seed 7; allowlist off → on) | The flip fixture for the re-run + diff specs (executed 2 → blocked 2) | derived at test time from DEFAULT_CONFIG + `controls.allowlist` |

## Coverage Map

| Requirement | Unit Tests | Integration Tests | E2E | Risk Level |
|-------------|------------|-------------------|-----|------------|
| REQ-006 | TST-028, TST-029, TST-030, TST-031 | TST-038 | — | high |
| REQ-007 | TST-032 | TST-039, TST-040, TST-041, TST-042 | — | high |
| REQ-104 | TST-033, TST-034, TST-035, TST-036 | TST-042 (fallback notice path) | — | high |
| (verification) | TST-037 (DES-011) | — | — | medium |
| (policy) | — | — | — | TST-013 amendment — core boundary extends to `src/scoring`, `src/diff`, `src/persistence` (accepted 2026-12-11) |
