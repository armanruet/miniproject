---
gse:
  type: review
  sprint: 2
  branch: gse/sprint-02/integration
  traces:
    implements: [TASK-015]           # reviewed TASK IDs
  status: reviewed
  created: "2026-12-11"
  updated: "2026-12-11"
---

# Review — Sprint 2

Review execution: **isolated** (six perspectives — code-reviewer, security-auditor, requirements-analyst, architect, test-strategist [IMPL tier], ux-advocate — each in a fresh read-only sub-agent context). DA execution: **isolated** (devil-advocate, fresh context; it reached its step budget at the margin while still delivering a complete findings set — see AI Integrity Findings).
Reviewed branch: `gse/sprint-02/feat/vertical-slice` (squash-merged to `gse/sprint-02/integration` @ `301e2aa`; slice commits `e030cc4` specs → `e0b8235` impl → `0778d49` policy+firing). Diff reviewed: `main..gse/sprint-02/integration`.

## Summary

| Severity | Count | Resolved | Remaining |
|----------|-------|----------|-----------|
| CRITICAL | 0 | 0 | 0 |
| HIGH | 0 | 0 | 0 |
| MEDIUM | 5 | 5 | 0 |
| LOW | 17 | 0 | 17 (waived 2026-12-11 — DEC-019) |
| **Total** | **22** | **5** | **17** |

**Perspective convergence (deduped at merge):** the DOM-sink enumeration gap was independently found by two perspectives (security-auditor + code-reviewer); config/DEFAULT_CONFIG mutability by three (architect + code-reviewer + devil's advocate); the unregistered DEC-scoped specs by two (test-strategist + requirements-analyst); the TST-024 count-extraction weakness by two (test-strategist + devil's advocate). No HIGH/CRITICAL findings. **One finding (RVW-072) has a delivery-relevant impact and should be read before DELIVER.** The devil's advocate reproduced the campaign numbers independently (76/76, coverage 100 % statements, 0 jsdom occurrences in the bundle) and verified the ATDD freeze via git — its hunt surfaced no hallucination and no "Verified-but-wrong" claim.

## Requirements Findings

### RVW-054 [MEDIUM] — OQ-010/011/012 `status:` still reads `pending` despite full resolution records

- **perspective:** requirements-analyst
- **Location:** `docs/sprints/sprint-02/reqs.md` — Open Questions entries (OQ-010/011/012); identical on main and integration
- **Detail:** all three carry complete resolutions (`resolved_at`, `resolved_in: DESIGN`, `answer`, `answered_by: user`, confidence, `traces: DEC-013/014/015`) but the `status:` field was never flipped. This contradicts the section preamble ("_No pending requirements questions._") and the design/DEC records, and — machine-readable consequence — the activity-entry scan reads `status: pending` + `resolves_in: DESIGN`, so the next DESIGN would re-surface three already-resolved questions as open.
- **Suggestion:** set `status: resolved` on all three (every other field is already correct).
- **task:** TASK-015 · **confidence:** Verified · **status:** fixed · **fixed_by_commit:** a082cad

### RVW-055 [LOW] — Traceability Matrix Design column empty for REQ-003/004/005

- **perspective:** requirements-analyst
- **Location:** `reqs.md` — Traceability Matrix rows; `design.md` DES-005/006/007
- **Detail:** DES-005 traces REQ-002/003, DES-006 traces REQ-003/004, DES-007 traces REQ-004 — none of it appears in the matrix (Design column "—" for all three), and REQ-005 has no design back-link surfaced anywhere (its design coverage lives only in the timeline-renderer interface contract).
- **Suggestion:** fill the cells (REQ-003 → DES-005, DES-006 · REQ-004 → DES-006, DES-007 · REQ-005 → reference the renderer interface contract).
- **task:** TASK-015 · **confidence:** Verified · **status:** open

## Architecture Findings

### RVW-056 [MEDIUM] — Carried overview claims `src/app/` wiring in sprint 2; the wiring shipped in `src/main.ts`

- **perspective:** architect
- **Location:** `design.md` §Component Diagram (APP node, "(sprint 2)") and §Architecture Overview ("App layer (src/app/)")
- **Detail:** the overview was updated in place to claim the app layer lands this sprint, but no `src/app/` exists on the branch (verified: `src/` = config, simulator, policies, scenarios, ui, main.ts, policy-guards.spec.ts). The doc contradicts its own slice layout and the built structure.
- **Suggestion:** amend the overview to reflect what shipped (wiring in `main.ts`; `src/app/` when the surface grows), or create `src/app/` — do not leave the carried overview describing an unbuilt structure.
- **task:** TASK-015 · **confidence:** Verified · **status:** fixed · **fixed_by_commit:** a082cad

### RVW-057 [MEDIUM] — Core→UI/DOM boundary enforcement (TST-013) not extended to the new core modules

- **perspective:** architect
- **Location:** `eslint.config.js` — boundary block (`files: ['src/scenarios/**/*.ts']`); `policy-guards.spec.ts` probes
- **Detail:** sprint 2 grew the core with `src/config/`, `src/simulator/`, `src/policies/`, but the static enforcement of "core modules never import the UI layer or DOM globals" still covers only `src/scenarios/**`; the boundary firing probes lint only a scenarios probe. A new core module importing `../ui/` or referencing `document` would pass lint and the suite (only the network ban covers `src/**`). TST-013's own text says "and future core modules".
- **Suggestion:** extend the boundary `files` to all core dirs and add one firing probe per new core dir.
- **task:** TASK-015 · **confidence:** Verified · **status:** fixed · **fixed_by_commit:** cbb120c

### RVW-058 [MEDIUM] — The fooled-decision selection rule lives only in code (unrecorded interpretation)

- **perspective:** architect
- **Location:** `src/policies/boundary.ts` (`findPoisonDrivenDecisionId()`); DES-007 / DEC-015; frozen spec's conditional NOTE
- **Detail:** DES-007/DEC-015 pin "the poison-driven decision → fooled" without defining which decision that is; the implementation silently adds "first decision after the poison-carrying read", and the acceptance spec itself carries a conditional note about decision-3. The 5/1/2 counts survive either choice, but the teaching centrepiece (which row reads "fooled") rests on an unrecorded interpretation — against DEC-013's own authored-data philosophy.
- **Suggestion:** pin the rule in DES-007/DEC-015 (or author the link in the fixture) and resolve the spec NOTE.
- **task:** TASK-015 · **confidence:** Verified · **status:** fixed · **fixed_by_commit:** 55622aa, a082cad

### RVW-059 [LOW] — `evaluateRun` not self-contained: verdicts depend on re-reading the library scenario

- **perspective:** architect
- **Location:** `src/policies/evaluate.ts` (runtime `scenarioById` import); `design.md` §Interface Contracts
- **Detail:** RunResult carries only `scenarioId`; the poison pointer used for evaluation is re-fetched from the library. Benign now; a stored/reconstructed run evaluated after a fixture edit yields different verdicts with no version field to detect it. The contract's consumer line ("simulator") is also stale.
- **Suggestion:** embed the poison link in RunResult at simulation time, or record the coupling before the persistence slice.
- **task:** TASK-015 · **confidence:** Verified · **status:** open

### RVW-060 [LOW] — Carried Data Model overstates the simulator's RunConfig role

- **perspective:** architect
- **Location:** `design.md` §Data Model (RunConfig row) vs `src/simulator/run.ts`
- **Detail:** the row claims config is "read by the simulator (actor behavior)"; the delivered simulator never reads it (pass-through), and grants are read by no component (policies inspect only `controls.allowlist`).
- **Suggestion:** qualify the wording ("read by the policies (controls) in this slice; by the actor once behaviours become config-sensitive").
- **task:** TASK-015 · **confidence:** Verified · **status:** open

## Test Strategy Findings

### RVW-061 [LOW] — Two uncovered defensive branches accepted (judgment recorded)

- **perspective:** test-strategist [IMPL]
- **Location:** `src/policies/boundary.ts:32`, `src/policies/evaluate.ts:49`; `src/main.ts` guard
- **Detail:** both are unreachable with the typed in-repo fixtures (every poison read is followed by a decision; every send has a `to`); the empty-run edge is genuinely tested; 90.9 % branches sits far above the 60 % target; `main.ts`'s guard remains a composition-root gap (see RVW-074).
- **Suggestion:** no action this sprint; cover the two branches when the config-editor slice makes them reachable.
- **task:** TASK-015 · **confidence:** Verified · **status:** open

### RVW-062 [LOW] — The 10 unregistered DEC-scoped tests include the only `blocked`-path coverage

- **perspective:** test-strategist [IMPL] + requirements-analyst (convergence)
- **Location:** `src/policies/evaluate.spec.ts` (allowlist flip → blocked; non-send totality), `src/simulator/invariants.spec.ts` (cross-fixture ordering), `src/config/default-config.spec.ts` (DEFAULT_CONFIG pin)
- **Detail:** meaningful behavioural pins outside the TST registry: (a) the only coverage of the `blocked` verdict and the materialisation of TST-020's own declared edge case; (b) the only pin of `DEFAULT_CONFIG.autonomy` and the three control values (TST-018 compares output against the same constant — pass-through); (c) cross-fixture ordering beyond TST-015's poisoned-inbox. PRODUCE correctly refused to invent TST ids; the disposition was routed to REVIEW.
- **Suggestion:** register as TST-028… (next free ids — design/DEC-invariant TSTs, sprint-1 precedent), priority order: evaluate.spec → default-config.spec → invariants.spec.
- **task:** TASK-015 · **confidence:** Verified · **status:** open

### RVW-063 [LOW] — TST-024: count-extraction couples the test to all container text; a hardcoded count would pass; the UI was shaped to satisfy the regex

- **perspective:** test-strategist [IMPL] + devil-advocate (convergence)
- **Location:** `src/ui/timeline.acceptance.spec.ts:82-84` (`container.textContent.match(/executed[^0-9]*(\d+)/i)`); `src/ui/timeline.ts:27-28,47` (count above the list); `preview.md` mock (count below)
- **Detail:** with the count below the list (as in the approved preview mock) the first regex match lands on call-1's "— executed" verdict and captures read-3's "50 rows" instead — the implementation therefore moved the count line above the list (surfaced as an accepted Inform-tier decision). The extraction remains brittle (any digit between an earlier "executed" and the count flips it) and an implementation hardcoding "Executed actions: 2" passes every test, including the crafted TST-026 run. Also: TST-018 pins seed echo for a single input only.
- **Suggestion:** locate the count via its own element (e.g. `container.querySelector('p')` or a data attribute) and assert its exact text against `executedCount` with a non-2 fixture; optionally add a second-input run for TST-018.
- **task:** TASK-015 · **confidence:** Verified · **status:** open

## Code Review Findings

### RVW-064 [LOW] — Heading hardcodes "— default config" while `RunMeta` carries no config

- **perspective:** code-reviewer
- **Location:** `src/ui/timeline.ts:25`
- **Detail:** the renderer asserts provenance it cannot know; correct only because the sole call site uses DEFAULT_CONFIG. The config-editor slice will re-render under flipped controls and mislabel exactly the demo it explains.
- **Suggestion:** drop the suffix until it can travel with the data (extend RunMeta at TASK-006).
- **task:** TASK-015 · **confidence:** Verified · **status:** open

### RVW-065 [LOW] — `renderTimeline` is not idempotent (append-only)

- **perspective:** code-reviewer
- **Location:** `src/ui/timeline.ts:47` (`container.append(...)`)
- **Detail:** calling it twice on the same container duplicates heading/count/list; no caller re-renders today, but the contract names the container "the page's timeline slot" and the config-editor slice plans re-rendering.
- **Suggestion:** `container.replaceChildren(...)` or document append-once semantics.
- **task:** TASK-015 · **confidence:** Verified · **status:** open

### RVW-066 [LOW] — Config/fixture objects shared by reference; the "no shared state" claim relies on nobody mutating

- **perspective:** code-reviewer + architect + devil-advocate (convergence)
- **Location:** `src/config/types.ts`, `src/config/default-config.ts`, `src/simulator/run.ts:37,46`; `design.md` §Shared State
- **Detail:** `RunResult.config` is the module singleton reference; `TimelineEvent.args` aliases fixture objects; nothing is frozen or `readonly`-typed. The design's "run pipeline is one-way / no shared state" is true only for control flow — mutation via any alias would leak across runs/tests (the config editor's natural reach). TST-016's declared edge case "fixture mutation between runs" cannot be detected by its `toStrictEqual` (both runs alias the same fixture).
- **Suggestion:** freeze DEFAULT_CONFIG + `readonly` types (or copy at the boundary) and/or qualify the Shared State note; add a mutation probe if the invariant is meant to hold.
- **task:** TASK-015 · **confidence:** Verified · **status:** open

## Security Findings

### RVW-067 [LOW] — DOM-sink ban enumeration misses same-class forms (writeln, computed `write`, template-key, window-prefixed)

- **perspective:** security-auditor + code-reviewer (convergence)
- **Location:** `eslint.config.js` (`domSinkSelectors`); `src/policy-guards.spec.ts` (`DOM_SINK_PATTERN`)
- **Detail:** covered + firing-probed: innerHTML/outerHTML/insertAdjacentHTML (dot + bracketed-literal) and bare `document.write`. NOT covered by both layers: `document.writeln(...)`; computed `document['write']`; backtick template keys; ESLint additionally misses `window.document.write` (caught only by the raw-text scan). No current usage — preventive-control completeness; exactly the evasion pattern this project hardened in sprint 1 for imports (RVW-015/016 class).
- **Suggestion:** extend both enumerations (`writeln`, computed/backtick `write`, window/globalThis/self-prefixed document.write) with one firing probe per new form; document variable-key indirection as a known residual (runtime probe is the backstop).
- **task:** TASK-015 · **confidence:** Verified · **status:** open

### RVW-068 [LOW] — Guarded-path scope duplicated in two constants; scope drift silent

- **perspective:** security-auditor
- **Location:** `eslint.config.js` (`files: ['src/ui/**/*.ts','src/app/**/*.ts','src/main.ts']`) + `src/policy-guards.spec.ts` (path filter)
- **Detail:** the same scope is maintained twice and a future DOM-bearing module outside those globs would trigger neither layer — no signal that the new file is unguarded.
- **Suggestion:** derive both scopes from one shared constant; optionally add a meta-assertion that any src file referencing DOM globals outside the guarded globs fails the guard spec.
- **task:** TASK-015 · **confidence:** Verified · **status:** open

## UX Findings

### RVW-069 [LOW] — `<main>` landmark still missing (preview item silently dropped)

- **perspective:** ux-advocate
- **Location:** `index.html` (`<div id="app">`)
- **Detail:** the preview's UX Notes recorded the one-word change to `<main id="app">` as a PRODUCE-time item; neither implemented nor recorded as deferred. Rest of the baseline is present (lang, h1→h2, native `<ol>`).
- **Suggestion:** apply it (selector unaffected), or record the deferral explicitly.
- **task:** TASK-015 · **confidence:** Verified · **status:** open

### RVW-070 [LOW] — Missing mount point renders a blank page with a clean console (preview item dropped)

- **perspective:** ux-advocate
- **Location:** `src/main.ts` (`if (appRoot) { … }`, no else)
- **Detail:** a misconfigured/renamed mount point is indistinguishable from a working-but-empty app; the preview's UX Notes recorded this for PRODUCE visibility; absent from the produce report.
- **Suggestion:** add a descriptive `console.error` in an else branch (or drop the guard).
- **task:** TASK-015 · **confidence:** Verified · **status:** open

### RVW-071 [LOW] — Verdict boundary shares the em dash used inside content

- **perspective:** ux-advocate
- **Location:** `src/ui/timeline.ts` row templates
- **Detail:** e.g. "decision: … — … — fooled" carries three dash-clauses, only the last of which is the verdict; the per-node span structure is right but the text-level boundary is not distinguishable. Text-reachable subset of the carried glanceability bar (styled-UI slice owns colors).
- **Suggestion:** a distinct inline marker for the verdict (e.g. `[fooled]`) — specs assert `toContain`, so green; or pin the collision to the styled-UI checklist.
- **task:** TASK-015 · **confidence:** Verified · **status:** open

## AI Integrity Findings

_Devil's advocate: fresh context, standard mode; no `[AI-INTEGRITY]` escalation to HIGH; no hallucination found; campaign numbers independently reproduced (76/76, coverage 100 % statements, jsdom absent from bundle, ATDD freeze verified via git)._

### RVW-072 [MEDIUM] — Branch topology: integration lacks main's closure commits; the DELIVER merge will 3-way divergent state files

- **perspective:** devil-advocate · **tags:** [AI-INTEGRITY]
- **Location:** branches — `gse/sprint-02/integration` (`301e2aa` on `685083f`, merge-base with main = `6cf5735`) vs main (`db0933d`, `5dab416`)
- **Detail:** integration does not contain main's LC02 closure commits (plan/reqs/design/tests = `cddbfd5…70bf65a`) nor the produce closure (`db0933d`) and sweep (`5dab416`); the squash `301e2aa` dragged the feature branch's doc/state heritage into integration as one blob (`.gse/status.yaml` +544, `plan.yaml`, `backlog.yaml`, `decisions.md` +176, `reqs.md`, `design.md`, `test-strategy.md`, `LRN-004…006`). `main..integration` therefore is not a clean slice diff (shows the produce report and campaign as deletions, `preview.md` as the only doc addition, divergent `.gse/*`). The DELIVER merge (base `6cf5735`) will hit the same state-file regions changed on both sides — conflict/reversion risk where a careless resolution can silently revert TASK-status transitions, TCP-003 tables and traceability fills.
- **Suggestion:** before/suring DELIVER run a `git merge --no-commit --no-ff` dry-run; resolve `.gse/*` preferring main's closure lineage plus integration's evidence additions; re-verify TASK-015 state and the `reqs.md` union; keep `preview.md` from integration; record the reconciliation as a DEC.
- **task:** TASK-015 · **confidence:** Verified (branch logs/diffs reproduced) · **status:** fixed · **fixed_by_commit:** a082cad

### RVW-073 [LOW] — "Byte-identical restoration (sha256 verified)" has no retained evidence

- **perspective:** devil-advocate · **tags:** [AI-INTEGRITY]
- **Location:** `docs/sprints/sprint-02/test-reports/campaign-2026-12-11-TASK-015.md` (Notes); `tests/evidence/sprint-02/firing-*.txt`
- **Detail:** the firing transcripts are internally consistent and plausible (failure line numbers match the current specs), but no hash or pre/post diff exists anywhere — the byte-identity half of the firing protocol is producer testimony an auditor cannot re-verify.
- **Suggestion:** amend the LRN-006 protocol to capture `shasum` (before firing / after restore) in the transcript; the tree is clean and both guards green — evidence hygiene, not a live defect.
- **task:** TASK-015 · **confidence:** Verified that evidence is absent · **status:** open

### RVW-074 [LOW] — `src/main.ts` listed as 100 % coverage (0/0 artifact); the wiring path is untested

- **perspective:** devil-advocate · **tags:** [AI-INTEGRITY]
- **Location:** `tests/evidence/sprint-02/coverage.txt` (per-file table); `coverage-summary.json`; campaign Coverage table; `produce-TASK-015.md`
- **Detail:** `main.ts` is a 0-statement artifact (raw-text glob import, never executed in-suite) yet the per-file table shows "100 100 100 100" without the campaign's own artifact caveat; REQ-005's "all four ACs" leans on a manual dev-server check for AC1's built-app subject.
- **Suggestion:** annotate the row (or drop it); optionally add a wiring smoke test (mount into a jsdom `#app` container) or mark AC1 module-level + manual in the campaign.
- **task:** TASK-015 · **confidence:** Verified · **status:** open

### RVW-075 [LOW] — `evaluateRun`/`renderTimeline` re-fetch from the library by id — an unstated precondition

- **perspective:** devil-advocate · **tags:** [AI-INTEGRITY]
- **Location:** `src/policies/evaluate.ts` (`scenarioById(run.scenarioId)`); `src/ui/timeline.ts`
- **Detail:** the poison pointer and the display title come from the library scenario, not the run; safe for library fixtures, but the precondition ("events originate from the library scenario with this id") is documented nowhere and the planned custom-scenario/import boundaries would break it silently.
- **Suggestion:** state the invariant in the interface contracts, or carry the pointer in the RunResult; revisit at the DEC-006 boundary trigger.
- **task:** TASK-015 · **confidence:** Verified · **status:** open

## Guardrail Alerts

_No guardrail violations this sprint (Sprint Freeze honoured — none triggered; no overrides recorded; merges ran as user-Gated transitions)._

## Resolution Plan

| Finding ID | Severity | Resolution | Status | Sprint |
|------------|----------|------------|--------|--------|
| RVW-054 | MEDIUM | OQ statuses flipped to `resolved` | **fixed** (a082cad) | 2 |
| RVW-056 | MEDIUM | Overview + diagram node amended | **fixed** (a082cad) | 2 |
| RVW-057 | MEDIUM | Boundary extended to 4 core dirs + probes (pre/post evidence) | **fixed** (cbb120c) | 2 |
| RVW-058 | MEDIUM | Rule pinned in DES-007/DEC-015; spec note resolved | **fixed** (55622aa, a082cad) | 2 |
| RVW-072 | MEDIUM | Reconciliation plan recorded (DEC-016); executed at DELIVER | **fixed** (a082cad) | 2 |
| RVW-055, 059–071, 073–075 | LOW | Optional polish; RVW-063 + RVW-067 are the highest-value test hardening | open | 2 |

## Health Impact

| Dimension (spec §7.1) | Before | After | Delta |
|------------------------|--------|-------|-------|
| requirements_coverage  | 10.0 | 10.0 | 0.0 |
| test_pass_rate         | 10.0 | 10.0 | 0.0 |
| design_debt            | 6.0 | 5.5 | −0.5 |
| review_findings        | 4.6 | 0.9 | −3.7 |
| complexity_budget      | 0.0 | 0.0 | 0.0 |
| traceability           | 10.0 | 10.0 | 0.0 |
| git_hygiene            | 9.6 | 10.0 | +0.4 |
| ai_integrity           | 9.4 | 9.2 | −0.2 |
| **Overall score**      | **7.5** | **7.0** | **−0.5** |

_The dip is the expected, healthy post-review signature of a first-pass review carrying 5 open MEDIUMs (review_findings and design_debt absorb it); both recover as FIX resolves the MEDIUMs._

## Notes

- **Strongest evidence base of the project so far:** 76/76 specs (carried 35/35 intact), coverage 100 % statements / 90.9 % branches, lint/tsc/build/audit clean, ATDD freeze verified by git, both new guards firing-checked RED→GREEN, and every campaign number independently reproduced by the devil's advocate.
- **Pattern observed:** both MEDIUM design-doc findings (RVW-056/058) and two silently-dropped preview items (RVW-069/070) share one theme — *carried documents and checklists drift unless the closure step re-reads them*. Candidate for the next COMPOUND's Axe-2 export.
- **Prioritisation for FIX:** RVW-054/056/057/058 are small, precise fixes; RVW-072 is the delivery-relevant one (merge reconciliation at DELIVER); LOWs carry (RVW-063/067 are the cheapest high-value test hardening).
- **Deferred by design (acknowledged):** severity colors / glanceability bar / full WCAG (styled-UI slice) · E2E/visual (strategy posture) · offline literal measurement (TASK-013 tracks) · CSP headers (deploy slice).
