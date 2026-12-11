---
gse:
  type: methodology-feedback
  sprint: 1
  created: "2026-12-10"
  status: exported
---

# Sprint 1 — Methodology Feedback

<!-- Target: docs/sprints/sprint-01/methodology-feedback.md -->
<!-- Created by /gse:compound Axe 2 (Step 2.4, option 1). -->
<!-- This is the AUTHORITATIVE format — compound.md references this template. -->

## Summary

_Thirteen observations, six themes, from the first TRUSTLAB sprint — a healthy first cycle whose one recurring friction was the static-guard layer: verification declared in the test strategy that the delivered code did not yet carry, plus static checks thinner than their probes suggested. The methodology otherwise ran canonically (10 activities, 1 reasoned skip, zero methodology-deviation DECs), with a cluster of runtime incidents (guardrail hook, sub-agent step budget, session-ID truncation) — all recovered and documented in Theme T3. Every observation below was already absorbed by a sprint-1 fix, a consolidation action, or a tracked sprint-2 item. Route chosen: local export only (GitHub routing disabled in this project)._

_Themes are ordered by severity; labels (T1–T6) match `compound.md` Axe 2._

## Observations grouped by theme

### Theme T1: Verification-declaration fidelity (MEDIUM)

**Observation:** Three observations, one theme — the static-guard layer was thinner than declared, and the campaigns certified verification that did not exist. (a) Two verification legs declared in `test-strategy.md` — the import-scan spec (REQ-101 / TST-012) and the module load-order spec (REQ-103 / TST-014) — were absent from the delivered code while both campaigns recorded every TST as passing; REVIEW found it via five-perspective convergence. (b) The ESLint guards had verified evasions: dynamic `import()` and `require()` were never checked (`no-restricted-imports` does not evaluate `ImportExpression`), `globalThis.fetch(...)` passed because the globals config left `checkGlobalObject: false`, and barrel-form boundary imports escaped the subpath patterns. (c) The "stable order" test was tautological — it compared the ESM-cached array to itself, pinning nothing. All four review MEDIUMs sat on this one theme; the FIX pass closed them with firing probes.

**Source:** RVW-014, RVW-015, RVW-016, RVW-017; `docs/sprints/sprint-01/review.md` (Summary + Resolution Plan); status.yaml `quality_trends` ledger entries.

**Proposed improvement:** Add a mechanical declared-TST ↔ delivered-spec existence check at PRODUCE closure — no campaign may record a TST as passing until a delivered artefact implements it. Require negative "firing probes" for every static guard: each restricted form must be shown to trigger the rule (subpath-only probes create false confidence). Optionally a test-strategist checklist item: "no ✅ without an artefact".

---

### Theme T2: Sprint-plan state consistency (MEDIUM)

**Observation:** At the DESIGN closure, `.gse/plan.yaml` listed `tests` in `workflow.pending` while `tests` was the active activity — the documented rule is expected − completed − active. Left as-is, the closure pop step would have re-selected the just-closed TESTS and `/gse:go` would have proposed it again. The coach's workflow_health advise caught it at the TESTS closure; the list was normalized and the fix verified at PRODUCE closure.

**Source:** coach `workflow_health` advise at `activity_close:/gse:tests`; `plan.yaml` workflow notes.

**Proposed improvement:** Compute `pending = expected − completed − active` at every plan write (one formula, every writer), and add a closure-time consistency assertion that the active item is not in `pending`; alternatively make the pop step skip items already in `completed`.

---

### Theme T4: Deploy-activity integration (MEDIUM)

**Observation:** Three loose ends around the deploy module. (a) The stock deploy templates were unfit for a Vite SPA (the static template would serve unbuilt TS; the node template expects a server) — a custom multi-stage Dockerfile was authored and user-approved; the first build was healthy. (b) DEPLOY front-ran TASK-009: commit `bdb0fff` carries `Traces: TASK-009` while the TASK stays open in the pool with no git/evidence fields — reconciliation needed to avoid duplicate work and budget double-counting. (c) DELIVER closed with `origin/main` 17 commits behind and the v0.1.0 tag local-only; the push happened at DEPLOY, and two merged remote sprint branches remain (deletion user-deferred).

**Source:** coach `process_deviation` advise at `activity_close:/gse:deploy`; coach `workflow_health` advises at `activity_close:/gse:deliver` + `/gse:deploy`; `backlog.yaml` TASK-009; git log (`bdb0fff`).

**Proposed improvement:** Add a Vite-SPA (build → nginx) template to the deploy activity's template set. Make DEPLOY flag any pool TASK whose deliverable it front-runs (or add the reconciliation to sprint planning). Make remote publish + branch cleanup explicit DELIVER steps (or prompts), so the sync/cleanup halves do not span activities.

---

### Theme T3: Agent-runtime reliability (LOW)

**Observation:** Three runtime incidents, all fail-safe and recovered. (a) The protect-main guardrail false-positived on cross-worktree commits made as `cd <worktree> && git commit` — the hook resolves the branch from the shell tool's `workdir` parameter (default: project root), so it read `main` while the commit actually targeted a fix branch; it blocked a legitimate commit (never the reverse); the workaround is to pass the shell `workdir` parameter. (b) The devil's-advocate pass hit its step budget at REVIEW and again at the FIX-closure run; both recovered — the truncation was disclosed in `review.md` and the unfinished items were independently covered — but the recurrence in one sprint suggests a scoped pass budget. (c) The app's subagent continuation path truncated session IDs (`ses_…` → `ses`), blocking the in-app resume of the compound sub-agent — continuation required the CLI channel (`opencode run --session <full-id>`); a companion concurrent-writer episode (a stale-read `status.yaml` write reverting the pause fields) was repaired by the orchestrator (`e5cf6a8`) and reinforced the single-writer discipline.

**Source:** coach `workflow_health` advise at `activity_close:/gse:fix`; `review.md` AI Integrity note; `.opencode/plugins/gse-guardrails.ts` (git cwd = tool workdir ?? project root); coach `process_deviation` advise at `session_boundary:/gse:pause`; `checkpoint-2026-12-11-0543.yaml`.

**Proposed improvement:** Resolve the `cd` target in the guardrail hook (or at minimum hint the `workdir` pattern in the block message). Define a scoped/checkpointed step budget for devil-advocate runs so long verification sweeps complete or resume deterministically. Fix the session-ID truncation in the app's subagent tool-call path (the CLI continuation is the documented fallback).

---

### Theme T5: Traceability hygiene (LOW)

**Observation:** Forward trace links were unpopulated while reverse links were written: `reqs.md` showed `tested_by (—)` on all five REQs and empty Design/Tests matrix columns; `produce-TASK-010.md` omitted REQ-002 though the branch's commits trace it; delivered TASKs kept `implements: []` in `backlog.yaml`. Separately, `project-audit.py --check traceability` (run at COMPOUND Step 4.5.2) does not recognise the policy-TST `**Enforces:**` bullet form, so it reports two MEDIUM "Must REQ without TST" findings (REQ-101, REQ-103) that are in fact enforced by TST-012 / TST-014.

**Source:** RVW-026, RVW-027; `backlog.yaml`; `project-audit.py --check traceability` runs 2026-12-10 / 2026-12-11.

**Proposed improvement:** REQS closure checklist: back-fill `tested_by` + the traceability matrix + backlog `implements` before approval (the carried sprint-2 `reqs.md` now does this — seeded at Step 4.5). For the audit tool: teach it the `**Enforces:**` link form (or have policy-TST templates emit a `validates:` alias) so the traceability check stops emitting spurious MEDIUM findings.

---

### Theme T6: Process visibility for sanctioned skips (LOW)

**Observation:** The preview skip (config enables preview; no UI surface this sprint) was recorded only as a reasoned `plan.yaml.workflow.skipped` entry — no DEC-journal entry — while `config.lifecycle.phases.LC02.preview: true`. The devil's advocate flagged the missing journal trail (RVW-035); the review itself left it as a user call ("DEC entry or accept").

**Source:** RVW-035; `plan.yaml.workflow.skipped`; coach `process_deviation` advise at `activity_close:/gse:deploy`.

**Proposed improvement:** Decide the canonical rule at sprint-2 planning: either the skip flow writes a lightweight DEC (journal visibility), or the `plan.yaml` skip entry is documented as the sufficient record (no DEC needed). Currently a user call.

---

## Totals

- **Observations collected:** 13
- **Themes produced:** 6
- **Severity split:** 0 HIGH / 5 MEDIUM / 8 LOW
- **Route chosen:** local export
- **Tickets proposed to upstream** (if applicable): none — GitHub routing is disabled in this project (`github.enabled: false`); no `.gse/compound-tickets-draft.yaml` was produced.

## Next steps

- Share this file manually through any channel (email, chat, manual issue) if you want the observations to reach the GSE-One maintainers.
- Re-run `/gse:compound` Axe 2 after ~3 sprints to check whether T1 (verification-declaration fidelity) and T2 (plan state consistency) recur — recurrence is the trend signal.
- The tracked sprint-2 items (TASK-009 reconciliation, preview-skip DEC decision, stale remote-branch cleanup) are carried in `compound.md` and `alignment.md`.
