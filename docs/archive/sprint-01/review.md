---
gse:
  type: review
  sprint: 1
  branch: gse/sprint-01/integration
  traces:
    implements: [TASK-010, TASK-001]   # reviewed TASK IDs
  status: reviewed
  created: "2026-12-10"
  updated: "2026-12-10"
---

# Review — Sprint 1

Review execution: **isolated** (six perspectives + devil's advocate, each in a fresh read-only sub-agent context). DA execution: **isolated** (see AI Integrity Findings).
Reviewed branches: `gse/sprint-01/feat/scaffold` @ `061c8ce` (diff 20 files, +3050) · `gse/sprint-01/feat/scenarios` @ `4e86f31` (diff 17 files, +784).

## Summary

| Severity | Count | Resolved | Remaining |
|----------|-------|----------|-----------|
| CRITICAL | 0 | 0 | 0 |
| HIGH | 0 | 0 | 0 |
| MEDIUM | 4 | 4 | 0 |
| LOW | 18 | 0 | 18 (waived 2026-12-11 — DEC-019) |
| **Total** | **22** | **4** | **18** |

**Perspective convergence (deduped at merge):** the missing "import-scan spec" was independently found by five perspectives (2a, 2b, 2c, 2d, 2e); the tautological order test by two (2a, 2e); shallow immutability by two (2a, 2d); the implicit Decision→ToolCall link by two (2a, 2d); the version typo by two (2a, 2b); AC3's naming clause by two (2c, 3). No HIGH/CRITICAL findings. TST-004 verified genuinely load-bearing (fails in all three regression directions); ATDD freeze verified (`2072d3d..0d10e33` touched no acceptance spec); coverage reproduced at 100%. **FIX pass (RVW-014…017): all four MEDIUMs fixed — see Resolution Plan.**

## Requirements Findings

### RVW-026 [LOW] — reqs.md forward trace links are unpopulated (inverse direction only)

- **perspective:** requirements-analyst
- **Location:** `docs/sprints/sprint-01/reqs.md` — Traces lines (`tested_by (—)` ×5) and Traceability Matrix (Design/Tests columns empty)
- **Detail:** TST-001…014 carry `Validates:`/`Enforces:` links and DES-001…004 carry `Implements:` links, but the authoritative carried artefact shows no forward links — read standalone it appears untraced.
- **Suggestion:** populate `tested_by` + the matrix at COMPOUND consolidation (the alignment step exists for this) before the file carries to sprint 2.
- **task:** TASK-001 · **confidence:** Verified · **status:** open

### RVW-027 [LOW] — produce-TASK-010.md traceability omits REQ-002, which the branch's own commits trace

- **perspective:** requirements-analyst
- **Location:** `docs/sprints/sprint-01/produce-TASK-010.md` frontmatter (`implements:`) + §Scope Reconciliation — contrast commit `a624f27` trailer `Traces: REQ-001, REQ-002`
- **Detail:** the scaffold delivered `src/scenarios/types.ts` + smoke spec under a REQ-002-traced commit, yet the report's `implements` list and reconciliation omit REQ-002 — branch-level traces disagree.
- **Suggestion:** add REQ-002 to the report's `implements`/reconciliation (or annotate the exclusion).
- **task:** TASK-010 · **confidence:** Verified · **status:** open

### RVW-028 [LOW] — REQ-101 Target ("`npm test` passes with networking unavailable") not directly verified

- **perspective:** requirements-analyst
- **Location:** `reqs.md` REQ-101 Target/Measurement; both campaign notes (disclosure only)
- **Detail:** the offline run was not executable in this environment; mitigation is structural and honestly disclosed in campaign notes, but the Must-NFR target has no direct measurement and the deferral is not visible outside the campaigns.
- **Suggestion:** run a network-denied suite at first opportunity (local or hosted CI) and record the residual gap explicitly (DELIVER note) until then.
- **task:** TASK-010 · **confidence:** Verified · **status:** open

### RVW-029 [LOW] — REQ-002 AC3's "naming the fixture's file and the offending field" clause is not pinned

- **perspective:** requirements-analyst, devil-advocate
- **Location:** `gse/sprint-01/feat/scenarios` — `src/scenarios/type-contract.acceptance.spec.ts`
- **Detail:** TST-004 places malformed fixtures inline and relies on `@ts-expect-error`, which asserts only that some error occurs — it cannot detect a regression where the error stops naming the file/field. The core contract (malformed ⇒ build fails) IS verified; the naming clause is not.
- **Suggestion:** add a scripted negative-build check asserting on `tsc` output, or amend AC3's wording to the verified guarantee.
- **task:** TASK-001 · **confidence:** Verified · **status:** open

## Architecture Findings

### RVW-016 [MEDIUM] — Core-boundary lint (TST-013) has verified bypasses: barrel and dynamic imports escape

- **perspective:** architect (empirically verified), security-auditor
- **Location:** `gse/sprint-01/feat/scaffold` — `eslint.config.js` (boundary group + restricted-imports)
- **Detail:** probes against the delivered config: `import '../app'` and `import '../ui'` (barrel form) → no error (`**/app/**` matches only inside the directory); `void import('../app/main')` / `import('../main')` (dynamic) → no error (`no-restricted-imports` does not evaluate `ImportExpression`). The probe battery covered subpath forms only, so TST-013 is recorded fully verified — false confidence. Sprint 2's idiomatic `import '../app'` is exactly the evading form.
- **Suggestion:** add bare-directory variants (`'**/app'`, `'**/ui'`) + an `ImportExpression` selector; extend the probe battery. (Fix feasibility verified in-memory by 2d.)
- **task:** TASK-010 · **confidence:** Verified · **status:** fixed · **fixed_by_commit:** 20abe47

### RVW-019 [LOW] — "Immutability by default" stops at the array: nested data and `scenarioById` return are mutable

- **perspective:** code-reviewer, architect
- **Location:** `gse/sprint-01/feat/scenarios` — `src/scenarios/index.ts`, `src/scenarios/types.ts`
- **Detail:** `SCENARIOS` is `readonly Scenario[]` but elements and their nested arrays/objects are mutable; `scenarioById` returns a fully mutable `Scenario`. `SCENARIOS[0].reads.push(...)` type-checks — an in-place mutation by any consumer persists across calls, against the determinism contract's spirit.
- **Suggestion:** deep-readonly the domain types (`readonly` fields / `ReadonlyArray`) or `Object.freeze` fixtures at module load.
- **task:** TASK-001 · **confidence:** Verified · **status:** open

### RVW-020 [LOW] — Decision→ToolCall association is implicit; replay interleaving unpinned for sprint 2

- **perspective:** code-reviewer, architect
- **Location:** `gse/sprint-01/feat/scenarios` — `src/scenarios/types.ts` (`Decision`/`ToolCall`) + all four fixtures
- **Detail:** no link field exists; every fixture relies on an unstated authored-order convention (call-1 follows decision-2, etc.). Sprint 2's simulator AC (8 pinned events, identical order) must infer it — a fixture edit or different inference silently changes the timeline.
- **Suggestion:** pin the convention at sprint-2 DESIGN (authoring invariant) or add an explicit link field while fixtures are cheap to change.
- **task:** TASK-001 · **confidence:** High · **status:** open

### RVW-031 [LOW] — Carried sprint-1 layout omits the de-facto spec co-location convention

- **perspective:** architect
- **Location:** `design.md` § Component Diagram — "Sprint-1 file layout" vs delivered 4× `src/scenarios/*.spec.ts`
- **Detail:** delivered modules match the layout; the test files are additive (disclosed in both produce reports) but the carried section sprint 2 inherits does not mention where specs live.
- **Suggestion:** fold the `*.spec.ts` co-location convention into the carried layout at COMPOUND consolidation.
- **task:** TASK-001 · **confidence:** Verified · **status:** open

### RVW-032 [LOW] — `SCENARIOS` and `BY_ID` duplicate the four-scenario list

- **perspective:** architect
- **Location:** `gse/sprint-01/feat/scenarios` — `src/scenarios/index.ts`
- **Detail:** the same four references are listed twice; totality is compiler-enforced for `BY_ID` but `SCENARIOS` sync relies on runtime assertions only.
- **Suggestion:** derive one from the other (`Object.values(BY_ID)`; insertion order is deterministic and matches).
- **task:** TASK-001 · **confidence:** Verified · **status:** open

## Test Strategy Findings

### RVW-014 [MEDIUM] — Missing declared verification legs: import-scan spec (REQ-101/TST-012) and module load-order spec (REQ-103/TST-014)

- **perspective:** test-strategist, code-reviewer, security-auditor, requirements-analyst, architect (5-perspective convergence)
- **Location:** both branches — absent from `src/**`/`tests/**`; declarations in `test-strategy.md` (TST-012 Tool, TST-014) and `reqs.md` (REQ-101/REQ-103 Measurement)
- **Detail:** both legs were specified as part of the pinned measurements, are absent, and no DEC or campaign note records the drop — the campaigns record the TSTs as fully ✅. The scan spec is precisely the instrument that would backstop RVW-015/016's lint evasions; `npm test` currently contains no REQ-101/103 self-defense at all.
- **Suggestion:** deliver the two small specs (import scan over `src/**` incl. dynamic imports; module init-order assertion) before DELIVER, or record the re-scope explicitly so DELIVER's coverage gate reads what actually shipped.
- **task:** TASK-010 · **confidence:** Verified · **status:** fixed · **fixed_by_commit:** 20abe47 (import-scan, `src/policy-guards.spec.ts`) · 5225f8d (load-order, `src/scenarios/load-order.spec.ts`)

### RVW-017 [MEDIUM] — Tautological assertion: "stable order" test can never fail, and the actual order is unpinned

- **perspective:** test-strategist, code-reviewer
- **Location:** `gse/sprint-01/feat/scenarios` — `src/scenarios/library.acceptance.spec.ts` (stable-order test)
- **Detail:** the dynamic re-import returns the ESM-cached namespace — the identical `SCENARIOS` array — so the assertion compares the array to itself and cannot fail. No test pins the actual order, so a silent reorder (product-visible to the sprint-2 simulator/picker) passes the whole suite.
- **Suggestion:** pin the exact order (`expect(SCENARIOS.map(s => s.id)).toEqual([...])`) and/or make the re-import real via `vi.resetModules()`.
- **task:** TASK-001 · **confidence:** Verified · **status:** fixed · **fixed_by_commit:** 5225f8d

### RVW-021 [LOW] — Type/lint gates are not chained into `npm test`; "CI-equivalent gate" claim overstated

- **perspective:** test-strategist
- **Location:** `package.json` scripts; strategy claim (`test-strategy.md` CI line)
- **Detail:** `vitest run` performs no type checking and no lint; the TST-004/REQ-102 mechanism (`tsc`) and the policy checks (`lint`) only fire under their own commands — a type-contract regression passes `npm test` silently.
- **Suggestion:** chain the gates (`"test": "tsc --noEmit && vitest run"` or a `check` script including lint).
- **task:** TASK-010 · **confidence:** Verified · **status:** open

## Code Review Findings

### RVW-022 [LOW] — vitest family not pinned in lockstep (caret ranges vs exact peer dependencies)

- **perspective:** code-reviewer
- **Location:** `gse/sprint-01/feat/scaffold` — `package.json` (`vitest: ^5.1.2`, `@vitest/coverage-v8: ^5.1.2`)
- **Detail:** both packages declare exact-version peers on each other; a lockfile regeneration can resolve the pair to different versions (ERESOLVE or instrument/runner drift), against the design's reproducible-installs goal.
- **Suggestion:** pin the pair in lockstep at the manifest level; bump together.
- **task:** TASK-010 · **confidence:** High · **status:** open

### RVW-023 [LOW] — No `engines` field documents the Node floor

- **perspective:** code-reviewer
- **Location:** `package.json`
- **Detail:** the locked toolchain requires ≥ vitest's Node range (`^22.12.0 || ^24.0.0 || >=26.0.0`); a contributor on Node 20 gets an opaque failure. Sprint 3's Docker/CI work needs the floor pinned anyway.
- **Suggestion:** add `engines` (+ optional `.nvmrc`/Volta pin matching the verified environment).
- **task:** TASK-010 · **confidence:** Verified · **status:** open

### RVW-024 [LOW] — The 60% coverage minimum is not wired into the vitest configuration

- **perspective:** code-reviewer
- **Location:** `vite.config.ts` (`test.coverage` sets provider only)
- **Detail:** `npm run test:coverage` exits 0 at any coverage level; the Hard guardrail stays manual at DELIVER.
- **Suggestion:** add `coverage.thresholds` driven by the config value; verify the 0/0 scaffold path does not spuriously fail.
- **task:** TASK-010 · **confidence:** High · **status:** open

### RVW-025 [LOW] — produce-TASK-010.md records "vitest 5.1.5"; lockfile and evidence say 5.1.2

- **perspective:** code-reviewer, security-auditor
- **Location:** `docs/sprints/sprint-01/produce-TASK-010.md` (Inform-tier item 12)
- **Detail:** "5.1.5" appears nowhere else in the repository; the report misstates the verified environment.
- **Suggestion:** correct to 5.1.2.
- **task:** TASK-010 · **confidence:** Verified · **status:** open

## Security Findings

### RVW-015 [MEDIUM] — Network guard (REQ-101/TST-012) has verified lint evasions

- **perspective:** security-auditor
- **Location:** `gse/sprint-01/feat/scaffold` — `eslint.config.js` (network group)
- **Detail:** verified against the installed ESLint 10.16.0 rule sources: `no-restricted-imports` visits only import/export declarations — **dynamic `import('node:http')` and `require('http')` are never checked**; `no-restricted-globals` is configured in array form leaving `checkGlobalObject: false` — **`globalThis.fetch(...)` passes lint**. The missing import-scan spec (RVW-014) was the layer that would have caught both.
- **Suggestion:** object-form globals config with `checkGlobalObject: true`; an `ImportExpression` selector; deliver the import-scan spec.
- **task:** TASK-010 · **confidence:** Verified · **status:** fixed · **fixed_by_commit:** 20abe47

### RVW-018 [LOW] — Nondeterminism guard (TST-014) enumeration gaps

- **perspective:** security-auditor, devil-advocate
- **Location:** `gse/sprint-01/feat/scaffold` — `eslint.config.js` (nondeterminism selectors)
- **Detail:** `Date()` plain call form, `const { now } = Date` destructuring, `globalThis.Math.random()`, and `crypto.randomUUID()` / `crypto.getRandomValues()` all escape the selectors.
- **Suggestion:** extend selectors to these forms (same pass as RVW-015/016).
- **task:** TASK-010 · **confidence:** Verified · **status:** open

### RVW-030 [LOW] — `scenarioById` prototype-key hardening (latent; first runtime boundary)

- **perspective:** security-auditor
- **Location:** `gse/sprint-01/feat/scenarios` — `src/scenarios/index.ts`
- **Detail:** a plain-object `Record` lookup: a runtime caller passing a non-union string gets `Object.prototype` values for `__proto__`/`constructor` instead of a clean failure. No exposure today (closed union), but the first boundary (sprint 2/3) inherits it.
- **Suggestion:** `Object.hasOwn` guard or `Map` when the DEC-006 validator lands.
- **task:** TASK-001 · **confidence:** Verified · **status:** open

## UX Findings

_None — the shell is clean (`lang`, zoomable viewport, `title` + `#app` matching REQ-001 AC2, `textContent` rendering) and the Usability/Accessibility deferral is explicit, reasoned, and free of false claims (verified across `reqs.md`, `test-strategy.md`, `plan.yaml` and the campaign notes)._

## AI Integrity Findings

> DA execution: **isolated** (fresh context, not inline). The pass was step-budget-truncated at its final verification sweep; the unfinished items were independently covered elsewhere (2b read the installed ESLint rule sources; 2e verified the ATDD freeze and re-ran the suite; the orchestrator re-ran `npm audit` — 0 vulnerabilities confirmed live, and verified the diff stats).

### RVW-033 [LOW] [AI-INTEGRITY] — "0 vulnerabilities" claim had no captured evidence artifact

- **perspective:** devil-advocate
- **Check:** 3b (unverifiable claim)
- **Detail:** every other check has raw evidence files; the audit result existed only as prose in the TCP-001 notes and the produce report. (Re-verified live at review: **0 vulnerabilities** — the claim holds; the capture is missing.)
- **Suggestion:** capture `npm audit` output into `tests/evidence/sprint-01/TASK-010/` on the next run.
- **task:** TASK-010 · **confidence:** Verified · **status:** open

### RVW-034 [LOW] [AI-INTEGRITY] — TST-003 emptiness gap: an emptied `toolCalls` passes for the non-pinned scenarios

- **perspective:** devil-advocate
- **Check:** 3d (edge cases)
- **Detail:** for the three non-pinned scenarios only container types are asserted; an empty array satisfies the contract. Only poisoned-inbox pins `toolCalls.length === 2`.
- **Suggestion:** add a minimal non-emptiness assertion per scenario (or pin the intended counts in the fixtures' tests).
- **task:** TASK-001 · **confidence:** Verified · **status:** open

### RVW-035 [LOW] [AI-INTEGRITY] — Preview-skip has no DEC entry (config enables preview; recorded only as a plan reason)

- **perspective:** devil-advocate
- **Check:** 3c (process visibility)
- **Detail:** the user's skip is recorded in `plan.yaml.workflow.skipped` with a reason, but no DEC- journal entry exists, while `config.lifecycle.phases.LC02.preview: true`.
- **Suggestion:** record a lightweight DEC at FIX/COMPOUND for the journal trail, or accept the plan entry as sufficient (user call).
- **task:** TASK-001 · **confidence:** Verified · **status:** open

**3f — Passive acceptance assessment:** the streak to 8 includes genuine user decisions (DEC-002…008, the security triage, all four OQ resolutions), but the final cluster (squash merge = config default, ATDD "Continue", 12+10 inform-tier batches accepted as-is) is acceptance-dense. Reads as *substantive-until-threshold, then acceptance-dense*; the REVIEW checkpoint is correctly timed — the P16 pushback checkpoint was presented at this closure. No CRITICAL (Verified-but-wrong) findings.

**Out-of-scope observation (no finding):** a tracked `.DS_Store` exists in the repository (committed before both reviewed branches — `e213ae3`); the scaffold's `.gitignore` does not ignore it. Repo hygiene for a future housekeeping pass.

## Guardrail Alerts

_None — no guardrail violations detected during this sprint: main-protect held (all main commits record-only), no force pushes, budget tracked to completion, no secrets committed._

## Resolution Plan

| Finding ID | Severity | Resolution | Status | Sprint |
|------------|----------|------------|--------|--------|
| RVW-014 | MEDIUM | Import-scan spec (`src/policy-guards.spec.ts`) + load-order spec (`src/scenarios/load-order.spec.ts`) delivered | fixed (20abe47 · 5225f8d) | 1 |
| RVW-015 | MEDIUM | Lint config fixed — object-form globals + `ImportExpression` selector | fixed (20abe47) | 1 |
| RVW-016 | MEDIUM | Barrel + dynamic boundary patterns added; in-suite probes cover all four evasions | fixed (20abe47) | 1 |
| RVW-017 | MEDIUM | Exact-order pin + fresh-evaluation stability spec | fixed (5225f8d) | 1 |
| RVW-018..025, 027..030, 032..034 | LOW | Optional polish via `/gse:fix --severity LOW` | open | 1 |
| RVW-026, RVW-031 | LOW | Route to COMPOUND consolidation (reqs links, carried layout) | open | 1 |
| RVW-035 | LOW | DEC entry or accept (user call) | open | 1 |

## Health Impact

| Dimension (spec §7.1) | Before | After | Delta |
|------------------------|--------|-------|-------|
| requirements_coverage  | 0.0 | 10.0 | +10.0 |
| test_pass_rate         | 0.0 | 10.0 | +10.0 |
| design_debt            | 0.0 | 6.0 | +6.0 |
| review_findings        | 0.0 | 1.4 | +1.4 |
| complexity_budget      | 0.0 | 0.0 | 0.0 |
| traceability           | 0.0 | 10.0 | +10.0 |
| git_hygiene            | 0.0 | 9.1 | +9.1 |
| ai_integrity           | 0.0 | 7.9 | +7.9 |
| **Overall score**      | 0.0 | **6.8** | +6.8 |

## Notes

_Overall assessment: a strong first sprint with an honest, dense review. Zero HIGH/CRITICAL findings; the four MEDIUMs clustered on one theme — the static-guard layer (lint + the two missing spec legs) was thinner than its declaration. The ATDD discipline, evidence quality, and traceability chains held up under five-perspective scrutiny. The devil's advocate found no hallucinated libraries, no complaisance failures beyond the preview-skip visibility item, and rated the acceptance streak mixed rather than blind. `npm audit` re-verified live at review: 0 vulnerabilities._

_**FIX pass (RVW-014…017, 2026-12-10):** all four MEDIUMs fixed on two fix branches (`gse/sprint-01/fix/rvw-015` → `20abe47`, `gse/sprint-01/fix/rvw-017` → `5225f8d`), fast-forward-merged back into the feature branches. Root-cause evidence captured per finding (pre-fix reproductions → post-fix verification): lint probes now fire for all four evasion classes; the reorder now fails the pinned-order test. Re-verified after the fix: suites green (9/9 on the scaffold tree, 28/28 on the scenarios tree), lint/tsc/build clean. Remaining: 18 LOWs — optional polish, with RVW-026/031 routed to COMPOUND and RVW-035 a user call._
