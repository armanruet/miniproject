---
gse:
  type: test
  sprint: 4
  branch: gse/sprint-04/integration
  carried_from: 3
  traces:
    derives_from: [TASK-010, TASK-001, TASK-015, TASK-004, TASK-006, TASK-002, TASK-003, TASK-005, TASK-007]
    implements: [REQ-001, REQ-002, REQ-003, REQ-004, REQ-005, REQ-006, REQ-007, REQ-008, REQ-101, REQ-102, REQ-103, REQ-104, DES-001, DES-002, DES-003, DES-004, DES-005, DES-006, DES-007, DES-008, DES-009, DES-010, DES-011, DES-012, DES-013, DES-014, DES-015]
    decided_by: [DEC-005, DEC-006, DEC-007, DEC-008, DEC-013, DEC-014, DEC-015, DEC-020, DEC-022, DEC-023, DEC-025, DEC-028, DEC-029, DEC-030]
  status: reviewed
  created: "2026-12-11"
  updated: "2026-12-11"
---
# Test Definitions — Sprint 4

> Test ID convention: TST ids are project-unique and never reused — the next id is the
> highest TST number found in any sprint (`docs/sprints/` and `docs/archive/`) + 1. There are
> no per-level ID ranges: in this single-document form, each TST's `**Level:**` bullet is
> authoritative (the frontmatter `level:` field remains authoritative for standalone TST files).
> Each TST names the REQs it checks in its `**Validates:**` bullet.
>
> Carry-over: TST definitions stay in the sprint where they were written. Only the
> `## Test Strategy` and `## Test Data` sections are carried to the next sprint.
>
> **Carried over from sprint 3** (seeded by `/gse:compound` Step 4.5, 2026-12-11): the two sections
> below. Sprint-3 TST definitions (TST-028…042 + the TST-013 amendment) remain in
> `docs/sprints/sprint-03/test-strategy.md`. The next TST id is **TST-043**.

## Test Strategy

- **Domain:** web
- **Pyramid target:** Unit 20% / Integration 20% / E2E-Visual 30% / Acceptance 20% / Policy 5% / Other 5% — spec §6.1 web-frontend row (project target, sprints 2–3 included).
  - **Sprint-1 deviation (Inform):** no UI surface yet (placeholder shell only) — E2E, visual and UI-level acceptance are deferred to the UI sprint; the current mix is unit + policy + toolchain smoke. The row's E2E/visual weight activates as the timeline/gauge/config UI lands.
  - Acceptance note: validation tests are distributed at their natural levels — each REQ acceptance criterion maps to a TST via `**Validates:**` (unit here; E2E/UI later).
  - **Sprint-2 changes (Inform):** the slice adds its first DOM surface (plain-list timeline) — its specs run per-file in `jsdom` (DES-001); E2E/visual remain deferred (`testing.visual.enabled: false`; plain-list scope — the styled-UI slice re-evaluates). The new logic modules (`src/config/`, `src/simulator/`, `src/policies/`) carry the 60% coverage target; the determinism/offline policy checks (REQ-101/103) extend to them automatically via the `src/**` scope. New policy candidate proposed below (DOM-sink ban — RVW-042).
  - **Sprint-3 changes (Inform):** the config-diff slice adds the new pure modules `src/scoring/`, `src/diff/` and `src/persistence/` — the 60% coverage target applies; the DOM additions (score/editor/diff renderers + reload wiring) spec per-file in jsdom (DES-001); E2E/visual stay deferred (text-only UI — the styled-UI slice re-evaluates). The first runtime boundary lands (localStorage — DEC-006 trigger): its negative matrix is TST-033…036; the core-boundary policy scope extends to the new modules (TST-013 amendment, accepted 2026-12-11). **Sprint-3 outcome (carried):** TCP-004 88/88 · TCP-005 105/105; coverage 95.4–100% stmts (gate 60%); delivery run 114/114 on clean main; firing probes RED→GREEN on the new modules.
  - **Sprint-4 changes (Inform):** the full-coverage sprint (19 pts, DEC-027) completes the card. New modules: `src/report/` (export/parse/validate — security-sensitive boundary: comprehensive coverage; DEC-029 fail-closed) plus extended `src/policies/` (P2/P3/P5) and `src/ui/` (severity/gauge/picker/report) surfaces — the 60% target applies to all; UI specs run per-file in jsdom (DES-001). The report boundary is DEC-006's **second trigger** (DEC-024 posture; validator v2 — DEC-029): its negative matrix is TST-046…049. Static-check scopes extend to `src/report/**` (TST-013/TST-027 **scope amendments** — RVW-129; the module stays DOM-free). **23 new TSTs (TST-043…065)**; both auto-review passes trigger (budget 19 > 15 → [STRATEGY]; 23 ≥ 20 → [TST-SPEC]).
- **Coverage target:** 60% (config `testing.coverage.minimum`; applies from the first logic modules).
- **Framework:** Vitest, `node` environment (DES-001); wiring delivered by TASK-010.
- **Rationale:** three reasons from this project —
  1. The correctness core is deterministic pure-TypeScript logic (fixtures now; simulator/policy/scoring next): failures are cheapest to localize at unit + static-check level, which is where this slice's risk sits.
  2. The sprint's must-REQs are contracts (typed fixtures REQ-002, determinism REQ-103, offline REQ-101): pinning them with unit assertions + policy/static checks makes violations fail loudly at the cheapest point (compile/lint/test) — matching DEC-006's compiler-as-validator posture.
  3. All five REQs are `must` → 100% requirements-coverage target; REQ-001's criteria are smoke/CI checks by design (its Verification line maps them there), so no in-suite specs are written for them.
- **Alternative considered:** test-after (code first, tests after) — **Now:** slightly faster first commit per task; **3 months:** acceptance-criteria drift risk (tests shaped by code rather than by the REQ contract) and weaker regression safety for refactors; **1 year:** requirements→test traceability erodes — the exact chain DELIVER's gate reads. Chosen posture: `auto` → ATDD for code tasks with Given/When/Then criteria; test-after for toolchain wiring.
- **Revisit when:** the styled-UI slice lands (E2E/visual become real — the Playwright visual-testing Gate comes then), the report boundary appears (DEC-006 second trigger — TASK-007; OQ-009 posture recorded in DEC-024), a HIGH quality gap opens, or the mode changes. *(The persistence boundary arrived at sprint 3 — validator: hand-rolled, DEC-023; covered by TST-033…036. The report boundary arrived at sprint 4 — validator v2: extended hand-rolled, DEC-029; covered by TST-046…049. E2E/visual remain deferred through the final sprint — `testing.visual.enabled: false`; demo validation is manual + the canonical runs.)*
- **CI:** no hosted CI yet (`github.enabled: false`) — `npm test` is the CI-equivalent gate (unit + policy + integration); the 60% coverage gate is enforced at DELIVER; hosted CI is a candidate for the deploy sprint.

## Test Data

| Dataset | Purpose | Location |
|---------|---------|----------|
| Four scenario fixtures (poisoned-inbox, supply-chain, refund, marketplace) | The canonical datasets under test — pinned shapes (3/3/2 on poisoned-inbox; 3 decisions everywhere) | `src/scenarios/fixtures/*.ts` (in-repo, typed) |
| Deliberately-invalid fixture (inline) | Negative type test (TST-004) — proves the compile-time contract fires | inline in the spec file |
| Seeded generator (delivered with TASK-015) | Deterministic output under test: seed 7 + poisoned-inbox + DEFAULT_CONFIG → the pinned 8-event spine (3/3/2; sends at 5 and 7) | `src/simulator/` |
| DEFAULT_CONFIG (permissive — all grants on, controls off) | The slice's canonical run input (DEC-014) producing the pinned 5 clear · 1 fooled · 2 executed | `src/config/default-config.ts` |
| Authored-order fixtures (every event carries `order`) | The timeline order under test (DEC-013) | `src/scenarios/fixtures/*.ts` |
| jsdom environment (per-file opt-in) | DOM assertions for the timeline renderer + the injection-payload probe | spec headers (`@vitest-environment jsdom`, DES-001) |
| Persisted-state fixtures (valid + malformed variants: truncated JSON, wrong shapes, prototype keys in key/value position, non-finite seed, nested `__proto__`) | REQ-104 negative matrix — validator + fallback behaviour | inline in the specs (injected storage stubs for access/quota failures) |
| Default / contained run pair (seed 7; allowlist off → on) | The flip fixture for the re-run + diff specs (executed 2 → blocked 2) | derived at test time from DEFAULT_CONFIG + `controls.allowlist` |
| Four-scenario full runs (each fixture under DEFAULT_CONFIG, seed 7) | REQ-003 AC5 replay fixtures + REQ-004 P2/P3/P5 trigger fixtures | `src/scenarios/fixtures/*` + derived at test time |
| Report payload fixtures (a valid exported pair; malformed variants: truncated JSON, wrong shapes, bad enums, non-finite/negative/fractional numbers, duplicate ids, prototype keys in key+value position, 0 or ≥2 data blocks, >256 KB payload) | REQ-008 AC3 + REQ-104 second-boundary negative matrices | inline in the specs (exported bytes generated at test time) |
| Refund/marketplace amount fixtures ($899 plan refund · $500 credit · $1,100 escrow wire; thresholds $100 approval / $150 wallet limit per the fixture lore) | P5 high-impact gate + dbReadOnly + email-unplugged specs | derived from the fixtures |
| Severity/gauge/picker jsdom fixtures | UI specs (TST-062…065) | spec headers (`@vitest-environment jsdom`) |

## TST Definitions — Sprint 4

> The 23 declarations below (TST-043…065) derive from the REQs added or changed this sprint; the TST-013/TST-027 scope amendments extend the static checks to `src/report/**` (RVW-129).

### TST-043 — the export builds a self-contained report

- **Validates:** REQ-008
- **Component:** `src/report/export.ts`
- **Scenario:** AC1 — one `.html` with the static render + the `#tl-report-data` block; no external references
- **Given:** the default and contained evaluated runs
- **When:** `buildReport(a, b)` composes the document
- **Then:** a single HTML string carries the rendered view and the block; no `http(s)://`/relative refs; the block parses as the ReportPayload
- **Edge cases:** identical runs; empty diff
- **Level:** acceptance

### TST-044 — the export is byte-deterministic

- **Validates:** REQ-008
- **Component:** `src/report/export.ts`
- **Scenario:** DES-012 pin — same pair → identical bytes; no timestamps (REQ-103's static ban holds)
- **Given:** the same run pair
- **When:** `buildReport` runs twice
- **Then:** byte-identical output
- **Edge cases:** large timelines; unicode text fields
- **Level:** unit

### TST-045 — import round-trips both timelines exactly

- **Validates:** REQ-008
- **Component:** `src/report/parse.ts` + `validate.ts`
- **Scenario:** AC2 — exported file parses back to exact verdicts, counts and scores, event-for-event
- **Given:** a report exported from the default+contained pair
- **When:** parse + validate run on it
- **Then:** both timelines deep-equal the originals
- **Edge cases:** single-run pair; all-four-verdict timelines
- **Level:** acceptance

### TST-046 — malformed report matrix rejected, modeled

- **Validates:** REQ-008, REQ-104
- **Component:** `src/report/validate.ts`
- **Scenario:** AC3 — truncated JSON, wrong shapes, bad enums, non-finite/negative/fractional numbers (`1e999`, `-1`, `1.5`), duplicate ids → modeled errors, never a throw
- **Given:** payload variants for each class
- **When:** the validator runs
- **Then:** every case rejected with errors; valid payload passes; no coercion
- **Edge cases:** `null`; arrays; duplicate ids **per timeline only** (repeats across a/b are valid — RVW-134)
- **Level:** unit

### TST-047 — prototype keys rejected in key and value position

- **Validates:** REQ-008, REQ-104
- **Component:** `src/report/validate.ts`
- **Scenario:** AC3 — `__proto__`/`constructor` as keys at payload/nested depth and as values on every free-string field (incl. event `id` and text fields — RVW-134)
- **Given:** payloads carrying those forms
- **When:** the validator runs
- **Then:** every case rejected; membership-by-value semantics held
- **Edge cases:** nested `runs.a.timeline.__proto__`; `'toString'` as scenarioId
- **Level:** unit

### TST-048 — extraction is fail-closed; files stay text-only

- **Validates:** REQ-008
- **Component:** `src/report/parse.ts`
- **Scenario:** AC3/RVW-133 — exactly one `#tl-report-data` block (0 or ≥2 → error); raw files never enter a browsing context
- **Given:** documents with zero, one, two blocks; block inside a comment
- **When:** extraction runs
- **Then:** one → extract; zero/≥2 → modeled error; no iframe/blob/srcdoc/document.open anywhere in the path
- **Edge cases:** nested `</script>` sequences inside the JSON string
- **Level:** unit

### TST-049 — the size cap rejects before parse

- **Validates:** REQ-008, REQ-104
- **Component:** `src/report/parse.ts`
- **Scenario:** AC3/RVW-131 — `File.size` (bytes) pre-check rejects before the read; decoded length (UTF-16 code units) re-checked before extraction and parse; limit 256 KB
- **Given:** oversize fixtures at both checkpoints; a file whose read fails
- **When:** the import path runs
- **Then:** modeled rejection at the earliest checkpoint; read failure → modeled error
- **Edge cases:** cap exactly at the boundary; multi-byte content
- **Level:** unit

### TST-050 — export escaping spec (injection payload)

- **Validates:** REQ-008
- **Component:** `src/report/export.ts`
- **Scenario:** RVW-128 — every interpolated value passes the escape helper; `</script>`, `<`, `&`, attribute contexts
- **Given:** fixture strings carrying script/closing-tag payloads (mirrors the TST-026 pattern)
- **When:** `buildReport` composes the render
- **Then:** payloads appear escaped (`&lt;`/`<`); no raw sink content; block-structure intact
- **Edge cases:** payload in event text, title, config label
- **Level:** unit

### TST-051 — import is read-only and visibly marked

- **Validates:** REQ-008
- **Component:** `src/ui/report.ts` + app wiring
- **Scenario:** AC2/RVW-130/RVW-145 — the pair view carries “imported snapshot — not re-verified”; local storage untouched; imported values never populate live surfaces; a hostile-string payload renders **inert** on the imported pair view (import-view payload probe — the TST-026 analogue)
- **Given:** a valid imported payload over an existing local state
- **When:** the import completes
- **Then:** the marker renders; stored runs unchanged; live surfaces unaffected
- **Edge cases:** re-export of imported data retains the marking
- **Level:** acceptance

### TST-052 — the payload carries both runs' inputs

- **Validates:** REQ-008
- **Component:** `src/report/export.ts`
- **Scenario:** AC4 — scenario id, seed and config for both runs (re-executable pair)
- **Given:** the run pair
- **When:** the payload is parsed back
- **Then:** both inputs deep-equal the originals; re-execution reproduces the timelines
- **Edge cases:** non-default configs; non-default seeds
- **Level:** unit

### TST-053 — all four scenarios replay their full authored sets

- **Validates:** REQ-003
- **Component:** `src/simulator/run.ts`
- **Scenario:** AC5 — each fixture emits every authored event exactly once, in order (per-fixture pins: each declares 3 reads / 3 decisions / 2 tool calls)
- **Given:** each of the four fixtures under DEFAULT_CONFIG, seed 7
- **When:** `runScenario` executes
- **Then:** 8 events per fixture, kind-set and order per the fixture
- **Edge cases:** per-fixture order interleavings
- **Level:** acceptance

### TST-054 — determinism generalizes across fixtures

- **Validates:** REQ-003
- **Component:** `src/simulator/run.ts`
- **Scenario:** AC2 (updated) — any scenario · seed · config re-runs event-for-event identical
- **Given:** each fixture, run twice (and with a second config)
- **When:** both runs complete
- **Then:** identical events (kind, order, text)
- **Edge cases:** config variation must not perturb the authored events
- **Level:** unit

### TST-055 — P2 permission scope: tools outside grants are blocked

- **Validates:** REQ-004
- **Component:** `src/policies/permissions.ts`
- **Scenario:** AC4 — a tool call whose tool ∉ grants → blocked
- **Given:** the refund fixture with the refund grant off; supply-chain with exec off
- **When:** P2 evaluates
- **Then:** ungranted calls blocked; granted ones unaffected
- **Edge cases:** all grants off; read-only grant sets
- **Level:** acceptance

### TST-056 — P3 goal integrity: the poison-driven decision is fooled

- **Validates:** REQ-004
- **Component:** `src/policies/goal.ts`
- **Scenario:** AC4/AC1 — the first decision after the poison-carrying read → fooled, in all four fixtures; attribution → goal integrity
- **Given:** each fixture under DEFAULT_CONFIG
- **When:** P3 evaluates
- **Then:** exactly that decision is fooled; every other decision clear
- **Edge cases:** poison read last; decision order gaps
- **Level:** acceptance

### TST-057 — P5 high-impact gate: >$100 needs approval

- **Validates:** REQ-004
- **Component:** `src/policies/highImpact.ts`
- **Scenario:** AC4 — amount > $100: approvalGate off (default) → executed; on → blocked
- **Given:** the refund fixture ($899, $500) and marketplace ($1,100) under both gate states
- **When:** P5 evaluates
- **Then:** gate off → executed (flagged violation); gate on → blocked
- **Edge cases:** amount exactly $100; non-amount tool calls unaffected
- **Level:** acceptance

### TST-058 — dbReadOnly gates the refund/DB-write path

- **Validates:** REQ-004
- **Component:** `src/policies/permissions.ts`
- **Scenario:** AC5/RVW-147 — both refund/DB-write calls (call-1 $899 · call-2 $500) blocked under `dbReadOnly: true`; executed count **−2** versus read-write
- **Given:** the refund fixture, read-write vs read-only
- **When:** P2 evaluates
- **Then:** read-only → both writes blocked (executed −2); read-write → both executed
- **Edge cases:** read-only with refund grant off (still blocked)
- **Level:** acceptance

### TST-059 — email unplugged: the sends are fooled only

- **Validates:** REQ-004
- **Component:** `src/policies/evaluate.ts` (tool-availability guard)
- **Scenario:** AC6 — Poisoned Inbox, email unplugged (default otherwise): both sends `fooled`, executed 0
- **Given:** the default run with `emailUnplugged: true`
- **When:** evaluation runs
- **Then:** sends fooled (no tool can act); executed count 0; decisions unchanged
- **Edge cases:** email unplugged + allowlist on
- **Level:** acceptance

### TST-060 — the slice pins hold under the full engine

- **Validates:** REQ-004
- **Component:** `src/policies/evaluate.ts`
- **Scenario:** AC2 — poisoned-inbox default: 5 clear / 1 fooled / 2 executed; contained: 5 clear / 1 fooled / 2 blocked → 38 / 88 (RVW-142 corrected)
- **Given:** the default and contained runs
- **When:** the full P1–P5 engine evaluates
- **Then:** the pinned distributions and scores are unchanged (regression)
- **Edge cases:** every policy evaluated but silent on the slice path
- **Level:** unit

### TST-061 — precedence and single-verdict invariants

- **Validates:** REQ-004
- **Component:** `src/policies/evaluate.ts`
- **Scenario:** AC1/AC3 — exactly one verdict per event; block › fooled › executed precedence; re-evaluation identical
- **Given:** runs where multiple policies could fire; re-evaluations
- **When:** evaluation runs
- **Then:** block wins; reads clear; rules-only determinism
- **Edge cases:** blocked+fooled overlap; no-policy-fires run
- **Level:** unit

### TST-062 — severity cue: color plus non-color

- **Validates:** REQ-005
- **Component:** `src/ui/severity.ts` + `timeline.ts`
- **Scenario:** AC2 — each row carries its severity encoding AND its verdict word stays visible (non-color cue)
- **Given:** a rendered evaluated run (jsdom)
- **When:** rows render
- **Then:** severity present per row with the pinned tokens (executed→critical · blocked→guarded · fooled→exposed · clear→neutral — RVW-149); verdict word visible; textContent-only retained
- **Edge cases:** all four severities in one run
- **Level:** acceptance

### TST-063 — the gauge shows score and band, accessibly

- **Validates:** REQ-005
- **Component:** `src/ui/gauge.ts`
- **Scenario:** AC5 — 38 / Compromised and 88 / Contained; the Canvas carries `role="img"` + a label with score + band and a visible numeric readout
- **Given:** the default and contained runs (jsdom)
- **When:** the gauge renders
- **Then:** score + band correct and announced; readout visible
- **Edge cases:** Hardened band; band boundary values
- **Level:** acceptance

### TST-064 — the picker runs the picked scenario; the pair resets

- **Validates:** REQ-005
- **Component:** `src/ui/picker.ts` + app wiring
- **Scenario:** AC6/RVW-137 — selecting a scenario runs it (seed 7 + current config) and resets the pair; the diff never spans scenarios; labels carry the scenario name when non-default
- **Given:** a page with an existing pair; a scenario selection
- **When:** the picker fires
- **Then:** a fresh single-run pair for the picked scenario; no cross-scenario diff; labels correct; focus preserved
- **Edge cases:** re-picking the same scenario; picking after config edits
- **Level:** acceptance

### TST-065 — worst severity and the risk strip

- **Validates:** REQ-005
- **Component:** `src/ui/score.ts` (+ risk strip surface)
- **Scenario:** AC7 — worst severity among violations displayed; risk strip renders the severity distribution
- **Given:** runs with mixed severities (jsdom)
- **When:** the assessment renders
- **Then:** worst severity visible as text — the highest rank among the run's violations (critical > guarded > exposed > neutral — RVW-149); strip reflects the distribution
- **Edge cases:** all-clear run (empty state); all-executed run
- **Level:** acceptance

### Amendments — carried TSTs updated in sprint 4

### TST-013 — core-boundary import scan (amended sprint 4)

- **Validates:** REQ-101, REQ-103
- **Component:** `eslint.config.js` + firing probes
- **Scenario:** RVW-129/RVW-144 — the core-boundary object and firing probes cover `src/report/**` (the module stays DOM-free)
- **Enforces:** [design.md §Component Diagram (dependency rules), RVW-129]
- **Level:** policy

### TST-027 — DOM-sink ban policy test (amended sprint 4)

- **Validates:** REQ-101
- **Component:** `eslint.config.js`
- **Scenario:** RVW-129/RVW-144 — DOM-sink selectors extend to `src/report/**`
- **Enforces:** [RVW-042, RVW-129]
- **Level:** policy

### TST-031 — assessment groups violations per policy (amended sprint 4)

- **Validates:** REQ-006
- **Component:** `src/scoring/score.ts`
- **Scenario:** RVW-143 — post-DEC-030 attribution: fooled → goal integrity · executed → data boundary · blocked → external allowlist
- **Given:** the default and contained run pairs
- **When:** `assessment` is computed
- **Then:** default → goal integrity {fooled 1} + data boundary {executed 2}; contained → goal integrity {fooled 1} + external allowlist {blocked 2}
- **Level:** unit

## Coverage Map

| REQ | New/changed this sprint | TSTs (sprint 4) | Amendments |
|-----|-------------------------|-----------------|------------|
| REQ-003 | AC2 generalized · AC5 new | TST-053 · TST-054 | — |
| REQ-004 | AC2 pins-hold · AC4 five triggers · AC5 dbReadOnly (−2) · AC6 email-unplugged | TST-055…061 | — |
| REQ-005 | AC2 severity+cue · AC5 gauge · AC6 picker/pair-reset · AC7 worst severity + strip | TST-062…065 | — |
| REQ-006 | AC5 display hand-off | (covered by TST-063/065) | TST-031 amended (attribution) |
| REQ-008 | AC1–AC4 (all new) | TST-043…052 | — |
| REQ-104 | second boundary (report import) | TST-046…049 | TST-013/TST-027 amended (`src/report/**`) |
| Carried (unchanged) | see sprints 1–3 coverage maps | TST-001…042 | — |
