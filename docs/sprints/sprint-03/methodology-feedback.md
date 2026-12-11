---
gse:
  type: methodology-feedback
  sprint: 3
  created: "2026-12-11"
  status: exported
---

# Sprint 3 — Methodology Feedback

<!-- Target: docs/sprints/sprint-03/methodology-feedback.md -->
<!-- Created by /gse:compound Axe 2 (Step 2.4, option 1). -->
<!-- This is the AUTHORITATIVE format — compound.md references this template. -->

## Summary

_Nineteen observations, five themes, from TRUSTLAB's third sprint — the deadline-compressed sprint (5 points in a single ≈92-minute window, v0.3.0 delivered and live) whose quality stack held again (0 CRITICAL/HIGH, all 8 MEDIUMs root-caused in-cycle, DA reproduction of 105/105) while a new systemic theme surfaced: **soft-enforced orchestrator obligations degrade silently under deadline compression** — the P16 counters were inert for two sprints, zero pedagogy dispatches fired, and the phase tracker slipped (T2). Two three-sprint recurrences reached their decision point: the devil's-advocate step-budget truncation (3rd consecutive tail hit — the compound adopted the two-phase checkpointed split, DEC-026, T1) and the deploy preflight's node-flow assumptions on a static-nginx app (recurrence #2, conditional disposition triggered, T3). The coach-ledger condensation received its full disposition (114 of 128 entries were raw — all four folds executed, T4), and the first real ≥3-sprint calibration read found no falsified constant (T5). Route chosen: local export only (GitHub routing disabled in this project — `github.enabled: false`; the sole available option, recorded without a question per rule)._

_Themes are ordered by severity; labels (T1–T5) match `compound.md` Axe 2. Coach feed note: the Axe-2 coach pass was pre-invoked and transcribed verbatim to `.gse/checkpoints/compound-coach-feeds-2026-12-11.md` (the isolated compound context cannot spawn a nested coach sub-agent); the pass returned 3 advises within cap 3 (workflow_health → T1; engagement_pattern → T2; process_deviation → T2), merged below._

## Observations grouped by theme

### Theme T1: Devil's-advocate pass budget — 3rd recurrence, decided (MEDIUM)

**Observation:** The DA step-budget truncation reached its **3rd consecutive sprint** — sprint 1 (REVIEW + FIX close: "step-budget-truncated at its final verification sweep"), sprint 2 (REVIEW: "reached its step budget at the margin while still delivering a complete findings set"), sprint 3 (fix close: the margin recurred; plan-summary `da_escalations` row). All three occurrences truncated **at the tail, after the findings set was complete** — never during findings — and every time the material verifications still landed (sprint 3: 105/105 reproduced, ATDD freeze git-verified, 4 findings RVW-114…117). Sprint 2's export (T4) proposed a scoped/checkpointed budget; sprint 3 staged the decision (raise / split / accept) at the compound. **Resolved at this compound: adopt the two-phase checkpointed DA pass (findings → verification sweep, budget unchanged) as the default — recorded as DEC-026.**

**Source:** `docs/sprints/sprint-01/review.md` (Review execution note); `docs/sprints/sprint-02/review.md`; sprint-2 `methodology-feedback.md` T4; fix-close advise (ledger 2026-12-11T10:36:17Z); `plan-summary.md` da_escalations; DEC-026.

**Proposed improvement:** Upstream the adopted shape — split long DA verification passes into two checkpointed phases at the findings→verification seam; keep the step budget unchanged (the friction is completion, not scope). A narrow cut of the DA's independent-reproduction scope was deliberately excluded (reproduction is the pass's core value — it caught RVW-114).

---

### Theme T2: Instrumentation & state hygiene lapsed under deadline compression (MEDIUM)

**Observation:** Three signals with one common root — soft-enforced orchestrator obligations degrade silently when the sprint compresses (~92 min end-to-end), and the only deterministic guard (the `counters.py` health backstop) fired but was treated as informational. (a) **Pedagogy dispatch gap:** zero activity-start coach checks ran in sprint 3 despite ~12 activity starts (the ledger's `activity_start` moments exist only for sprint 2), and all four learning sessions queued at the sprint-2 compound passed their trigger moments undelivered (B2 boundary at TASK-006; lane drill at delivery; enforcement tiers at TESTS; evidence hygiene at the RVW-115/116 work) — absence of dispatch and absence of record were indistinguishable, exactly the failure mode the sprint-close observation rule was written to prevent. (b) **P16 counter staleness:** no `counters.py` write since 2026-12-10T15:22:40Z across 30+ activity closures spanning sprints 2–3, while both sprints closed acceptance-dense Gate sequences — the mechanism protecting against acceptance drift was inert ("no writes" is indistinguishable from "no acceptances"; the expert-band threshold 8 was unassessable for two sprints). (c) **Phase-tracker slip:** the tracker held LC01 across sprint-3's LC02 activities (corrected to LC03 at delivery) — first occurrence. Related hygiene events recovered in-cycle: the fix-branch cleanup sequencing incident (by-hash recovery; no DEC) and the vitest `.worktrees/**` glob pollution (→ pooled TASK-019). No user signal attaches — no declines, no confusion; the gap is orchestrator-side.

**Source:** coach `process_deviation` + `engagement_pattern` advises (`compound_axe2_feed`); `.gse/status.yaml` (`counters_last_write`, `workflow_observations`, phase field); deliver-close + fix-close observations; DEC-017 lineage.

**Proposed improvement:** (1) Wire `counters.py` incr/reset into the Gate-close path (mechanical, not remembered) — or require a `counters.py health` + explicit reconcile at each sprint close; no retroactive reconstruction (values are unreconstructible). (2) Enforce dispatch visibility: every activity start must produce a coach entry (propose or skip) so `/gse:audit` can see it; add a **sprint-close self-check** counting `activity_start` entries vs activity closures, counter writes vs Gate closes, and phase-transition writes. (3) Re-base queued sessions at planning (done at this compound: 2 delivered, 2 re-queued with named sprint-4 moments); if pedagogy is consciously parked under deadline pressure, record that as a decision rather than a silent skip.

---

### Theme T3: Deploy tooling vs the static-nginx flow — recurrence #2 (MEDIUM)

**Observation:** The deploy preflight's benign false-negative class recurred (the sprint-2 disposition "route to the next export only if it recurs" triggered), and the same node-vs-static root surfaced on two more faces: the **port default** (preflight proposed node's 3000 vs the container's 80 — Dockerfile EXPOSE 80; matches the existing app record; `--port 80` passed on adjudication) and the **version-agnostic health poll** (the first poll served the old container during the build window — index-CB3RY5ze, v0.2.0-era — while the new build ran; the Step-6 version check caught it and re-poll confirmed the swap, index-foENZG4F, sha256-identical to the local v0.3.0 build). Every occurrence was adjudicated benign and accepted at the Gate — self-recovered, no user cost — but the recurrence makes the root explicit: the preflight assumes a node app on a static-nginx deployment.

**Source:** sprint-2 deploy sweep (ledger 2026-12-11T09:18:19Z — first occurrence, conditional disposition); deploy-close advise (12:10:07Z); `docs/sprints/sprint-03/release.md` Notes; deploy Gate adjudications.

**Proposed improvement:** Teach the preflight the static-nginx flow — suppress the node start-script warning when the app record/Dockerfile is static; honor the container EXPOSE / existing app-record port over the 3000 default; make the health poll version-aware, or treat the Step-6 version check as the authoritative post-rebuild verification.

---

### Theme T4: Coach-ledger condensation — full disposition executed (LOW)

**Observation:** 114 of 128 ledger entries were raw: the DEC-017 mandate (31 sprint-1-tagged staged raws from the 2026-12-11 close-out window), the sprint-0 baseline (21 all-skip raws), the sprint-2 tail (27: integrate/deploy/go closes + 5 pedagogy entries + compound feed) and sprint-3 (35, + 10 Axe-2/3 feed blocks). Root cause of the accumulation: condensation historically swept by the sprint field only, so pre-increment tails fall outside every future compound's filter. **Disposition executed at this compound's Step 2.7:** the sprint-1 staged set folded into the 7 existing sprint-1 summaries (DEC-017 satisfied); sprint 0 condensed into 7 one-line baseline summaries; the sprint-2 tail folded into the 7 existing sprint-2 summaries; sprint 3 condensed normally — **124 raws → 28 summaries (0 raw remaining; ledger bounded again at 7 entries per sprint)**.

**Source:** DEC-017; `.gse/status.yaml → workflow_observations` (before/after counts); sprint-2 compound ledger line; T4 feed.

**Proposed improvement:** Teach future condensation to sweep by **moment-window**, not only by the sprint field (a pre-increment tail belongs to the window that produced it) — so staged tails stop accumulating. (Executed here; exported for the upstream condensation logic.)

---

### Theme T5: Calibration falsifiability — first 3-sprint read, no falsified constant (LOW)

**Observation:** The first full ≥3-sprint read against the `## Outcome Metrics` archives: (a) **Budget** — three consecutive exact fills (3/3, 3/3, 5/5) with declining pair effort ≈0.65 → ≈0.39 → ≈0.31 h/pt; zero falsification events; DEC-018 (budget 3→5) is the first deliberate perturbation and its review trigger is set for sprint-4 planning. (b) **P16 pushback thresholds (3/5/8)** — validated once (sprint 1: arc to 8 → checkpoint → 1 dismissal → reset), then **unassessable** for two sprints because counter writes lapsed (T2) — the gap is measurability, not the constants. (c) **Root-cause escalation (2/3/4)** — never exercised (`fix_attempts` 0 across all sprints; no stress event). (d) Density 7.33/7.33/6.0 per point and health 7.5→7.0→7.4 — stable-to-improving. No contradiction to any calibration constant.

**Source:** `plan-summary.md` Outcome Metrics (sprints 1–3); DEC-018; `counters_last_write`; `review.md` summaries; `status.yaml` health.

**Proposed improvement:** Keep thresholds unchanged; restore counter writes (T2) to re-enable pushback measurability; treat the first non-exact budget fill under DEC-018's trigger as the capacity-model probe; no further threshold widening without a probe event.

---

## Totals

- **Observations collected:** 19
- **Themes produced:** 5
- **Severity split:** 0 HIGH / 6 MEDIUM / 13 LOW
- **Route chosen:** local export (option 1 — the sole available option: `github.enabled: false` hides options 2/3 by rule; recorded without a question)
- **Tickets proposed to upstream** (if applicable): none — no `.gse/compound-tickets-draft.yaml` produced (GitHub routing disabled in this project).

## Next steps

- Share this file manually through any channel (email, chat, manual issue) if you want the observations to reach the GSE-One maintainers.
- Re-run `/gse:compound` Axe 2 after ~3 sprints to check the trends: **T1 (DA budget)** should retire if DEC-026's two-phase split completes cleanly at the next DA pass; **T3 (deploy preflight)** is a 2nd recurrence — a 3rd would confirm the static-flow class; **T2 (instrumentation hygiene)** is the sprint-4 watch (dispatch visibility + counter writes + the self-check).
- The carried items this export references (19 sprint-3 LOWs, TASK-019, the DA split adopted as DEC-026, the sprint-4 pedagogy queue with named moments) are carried in `compound.md` and `alignment.md`.
