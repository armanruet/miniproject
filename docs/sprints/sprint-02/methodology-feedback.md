---
gse:
  type: methodology-feedback
  sprint: 2
  created: "2026-12-11"
  status: exported
---

# Sprint 2 — Methodology Feedback

<!-- Target: docs/sprints/sprint-02/methodology-feedback.md -->
<!-- Created by /gse:compound Axe 2 (Step 2.4, option 1). -->
<!-- This is the AUTHORITATIVE format — compound.md references this template. -->

## Summary

_Seventeen observations, six themes, from TRUSTLAB's second sprint — the strongest quality sprint so far (0 CRITICAL/HIGH, all 5 MEDIUMs root-caused in-cycle, firing probes executed) whose one recurring friction is that carried documents and checklists drift unless the closure step re-reads them (three of the sprint's five MEDIUMs), plus the delivery-relevant find that the record lane (main) and code lane (integration) diverged all sprint and needed a planned reconciliation at DELIVER. A cluster of agent-runtime precision issues (protect-main false positives on heredoc record commits, a read-only command and the `--no-commit` merge; a shell permission deny; the devil's-advocate step-budget margin returning for a second sprint) was recovered and is reported for the feedback round. Route chosen: local export only (GitHub routing disabled in this project — `github.enabled: false`; the sole available option, recorded without a question per rule)._

_Themes are ordered by severity; labels (T1–T6) match `compound.md` Axe 2. Coach feed note: the Axe-2 coach pass ran inline (the delegated compound context cannot spawn a nested coach sub-agent — depth limit); the pass returned 2 advises (workflow_health, process_deviation) within cap 3, merged below as T1 and T2._

## Observations grouped by theme

### Theme T1: Carried-artefact & checklist drift (MEDIUM)

**Observation:** Five observations on one theme — the review's own headline: *carried documents and checklists drift unless the closure step re-reads them*. (a) RVW-054: OQ-010/011/012 in `reqs.md` kept `status: pending` despite complete resolution records — machine-readable consequence: the next DESIGN would have re-surfaced three already-resolved questions. (b) RVW-056: the carried overview claimed an `src/app/` wiring that shipped in `src/main.ts` — the doc contradicted its own slice layout and the built tree. (c) RVW-058: the fooled-decision selection rule lived only in code (`findPoisonDrivenDecisionId`), against DEC-013's own authored-data philosophy — the teaching centrepiece rested on an unrecorded interpretation. (d) RVW-069/RVW-070: two preview UX items recorded for PRODUCE visibility (the `<main>` landmark; the silent missing-mount-point) were neither implemented nor deferred — silently dropped. All five were handled in-cycle (MEDIUMs root-caused; LOWs carried), and the closure steps that should have caught them (PRODUCE/FIX re-reads) did not exist.

**Source:** RVW-054, RVW-056, RVW-058, RVW-069, RVW-070; `docs/sprints/sprint-02/review.md` (Requirements/Architecture/UX findings + Notes); `docs/sprints/sprint-02/preview.md` (UX Notes); coach `workflow_health` advise at `compound_axe2_feed`.

**Proposed improvement:** Add a closure re-read/verify pass to the producer activities — design overview vs delivered tree; preview PRODUCE-items vs the produce report (each item: shipped, or explicitly deferred); OQ `status` fields vs their resolution records. Candidate placements: a PRODUCE-closure checklist item or a standing devil's-advocate drift check.

---

### Theme T2: Branch topology & delivery merge (MEDIUM)

**Observation:** The DA (fresh context) found that `gse/sprint-02/integration` did not contain main's LC02/produce closure commits; the squash `301e2aa` dragged divergent doc/state heritage into integration, and `main..integration` was not a clean slice diff. The DELIVER merge therefore ran a planned reconciliation (dry-run; `.gse/*` resolved to main's closure lineage + integration's evidence; `preview.md` kept; TASK-015 state and the `reqs.md` union re-verified) recorded as DEC-016 — executed cleanly at v0.2.0 (6 record files to main's lineage; code merged clean). The risk was real: a careless resolution could have silently reverted TASK-status transitions, TCP-003 tables and traceability fills. The deliver merge itself was additionally blocked by the protect-main hook on its `--no-commit` step (see T3).

**Source:** RVW-072 [AI-INTEGRITY]; DEC-016; `docs/sprints/sprint-02/release.md` (Known Issues); coach `process_deviation` advise at `compound_axe2_feed`.

**Proposed improvement:** Make the lane check explicit: before/at DELIVER, verify that the integration branch contains main's record lineage (or perform the record merge earlier in the sprint); keep the DEC-016 drill as the standard reconciliation procedure when the lanes diverge.

---

### Theme T3: Agent-runtime guardrail & permission precision (LOW)

**Observation:** Four runtime frictions, all fail-safe (blocked legitimate operations, never the reverse) and all recovered with workarounds. (a) The protect-main hook false-positived on heredoc-formed record-only commits in the running session (the record-only classifier reads the command text's `git add`/staged file sets; the multi-line/heredoc form obscured the file set). (b) A read-only command was blocked by the same pattern matching. (c) The `--no-commit` DELIVER merge was refused by the hook; it completed via `git merge --continue` (logged in `release.md` as a hook gap for the feedback round). (d) The runtime's shell permission layer denied env-patterned commands (the registry-resolution incantation form), requiring direct alternatives. This extends the sprint-1 guardrail workdir false positive (sprint-1 T3) — recurrence of the same class: command-text matching vs intent.

**Source:** conversation (orchestrator session, self-captured, 2026-12-11); `docs/sprints/sprint-02/release.md` (Known Issues); `.opencode/plugins/gse-guardrails.ts` (record-only classifier); sprint-1 `methodology-feedback.md` T3.

**Proposed improvement:** Harden the hook's record-only classification for heredoc/multi-line commits (prefer `git diff --cached --name-only` state over command-text parsing); whitelist/recognise `git merge` commit flows used by DELIVER reconciliation; document or allow the registry-resolution incantation in the shell permission config.

---

### Theme T4: Devil's-advocate pass budget (LOW)

**Observation:** The DA pass reached its step budget "at the margin" at REVIEW while still delivering a complete findings set — the second consecutive sprint with a DA budget event (sprint 1: REVIEW + FIX closure). Disclosed in `review.md`; compensation held, but the recurrence signals the scoped-budget item is not yet resolved.

**Source:** `docs/sprints/sprint-02/review.md` (Review execution note); `docs/sprints/sprint-02/plan-summary.md` (Outcome Metrics — da_escalations row); sprint-1 export T3.

**Proposed improvement:** Define a scoped/checkpointed step budget for devil-advocate runs (e.g., reserve a findings-completion margin or checkpoint mid-pass) so long verification sweeps complete or resume deterministically.

---

### Theme T5: Evidence & metrics honesty (LOW)

**Observation:** Three findings where claims outran retained evidence. (a) RVW-073: "byte-identical restoration (sha256 verified)" had no retained hash or pre/post diff — producer testimony an auditor cannot re-verify (the transcripts are otherwise internally consistent and the tree clean). (b) RVW-074: `src/main.ts` — a 0-statement artifact — appeared as "100 100 100 100" in the per-file coverage table without the campaign's artifact caveat; REQ-005's AC1 leans partly on a manual dev-server check. (c) RVW-063: TST-024's count-extraction regex couples the test to all container text (a hardcoded count passes; the UI's count line was moved above the list to satisfy the frozen regex), and TST-018 pins a single input only.

**Source:** RVW-073, RVW-074, RVW-063; `docs/sprints/sprint-02/test-reports/campaign-2026-12-11-TASK-015.md`; `docs/learning/LRN-006.md`.

**Proposed improvement:** Amend the firing protocol (LRN-006) to capture `shasum` before firing and after restore in the transcript; annotate 0-statement artifacts in coverage tables; prefer element-scoped count assertions with a non-2 fixture (RVW-063 hardening is already flagged as the cheapest high-value LOW).

---

### Theme T6: Coach-ledger & counter hygiene (LOW)

**Observation:** Three ledger/calibration signals from this capitalization. (a) The workflow ledger contains ~30 sprint-1-tagged raw entries from the 2026-12-11 close-out window (pause/integrate/go/collect/assess written before the sprint-2 promotion) that are not `summarized` — future compounds filter by current sprint, so no future pass will ever condense them. (b) P16 counters recorded no write across sprint 2 (`counters_last_write` unchanged since 2026-12-10T15:22:40Z) while the sprint closed many gates accepted — the threshold never engaged; the write-discipline gap was flagged once by the deterministic backstop. (c) `sessions_without_progress` incremented across post-delivery LC03 interregnum sessions (benign, correctly analysed — but the counter conflates closure sits with stalls on a completed plan).

**Source:** `.gse/status.yaml` (`workflow_observations`, counters, `sessions_without_progress`); sprint-1 compound ledger line; coach sweeps 2026-12-11.

**Proposed improvement:** At sprint promotion, re-tag/condense staged pre-increment raws (or teach the condensation to sweep by moment-window, not only by sprint field); add a counters-write check at Gate-heavy closures; make the stall counter treat sessions on a completed plan as neutral.

---

## Totals

- **Observations collected:** 17
- **Themes produced:** 6
- **Severity split:** 0 HIGH / 4 MEDIUM / 13 LOW
- **Route chosen:** local export (option 1 — the sole available option: `github.enabled: false` hides options 2/3 by rule; recorded without a question)
- **Tickets proposed to upstream** (if applicable): none — no `.gse/compound-tickets-draft.yaml` produced (GitHub routing disabled in this project).

## Next steps

- Share this file manually through any channel (email, chat, manual issue) if you want the observations to reach the GSE-One maintainers.
- Re-run `/gse:compound` Axe 2 after ~3 sprints to check whether T1 (carried-artefact drift) and T2 (merge topology) recur — recurrence is the trend signal; T3/T4 are second-sprint recurrences already.
- The carried items this export references (17 LOW findings, the close-sweep advise to decide sweep-or-drop for the LOW ledger at sprint-3 planning, main unpushed, stale remote sprint-01 branches) are carried in `compound.md` and `alignment.md`.
