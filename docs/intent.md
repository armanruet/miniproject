---
id: INT-001
artefact_type: intent
title: "TRUSTLAB — Project Intent"
sprint: 0
status: approved
created: "2026-12-10"
author: pair
traces:
  derives_from: []
---

# TRUSTLAB — Project Intent

## Description (verbatim user statement)

> TRUSTLAB — an AI-curious builder runs a simulated agent through poisoned content, watches every decision scored against deterministic security policies on an event timeline, and keeps the containment report.
>
> One user: someone who builds or studies agents, has ten minutes, and wants to *see* prompt injection, data exfiltration and excessive permissions happen — safely, replayably, and on the record.

_(quoted verbatim from the user's project notes `docs/project.md`; validated with the user in the elicitation loop, 2026-12-10)_

## Reformulated understanding

- A browser-based trust lab: run a canned agent simulation — prompt injection, data exfiltration, excessive permissions, marketplace trap — and watch a deterministic event timeline (reads → decisions → tool calls).
- Every event is scored against five policies (data boundary, permission scope, goal integrity, external allowlist, high-impact gate) and gets one verdict: clear, fooled, blocked, executed.
- A run produces a trust score with bands (Compromised / Contained / Hardened) and a violation assessment grouped by policy.
- The user reconfigures the agent (tool grants, autonomy, controls), re-runs the same seed, and gets a verdict diff with reasons; a self-contained `.html` report of run A vs B is exportable and round-trips exactly.
- Fully simulated and deterministic end-to-end — no real LLM, no network; localStorage keeps the last two runs.
- Stack: Vite + TypeScript, no UI framework (DOM + Canvas), pure-TS modules for simulator / policy engine / scoring / report export, Vitest for logic, Docker multi-stage deploy.

## Users

Single local user — an AI-curious builder or student in a ~10-minute session; no accounts, no cloud. A run is shared by passing the seed + exported report file.

## Boundaries (explicit out-of-scope)

- No real LLMs, API keys, or network calls — fully simulated (real-model adapter parked).
- No scenario authoring / attack editors; no other modalities (image/audio); no multi-agent swarms.
- No real security tooling or compliance — a teaching lab, not a scanner.
- No accounts, cloud sync, or leaderboards.
- Backlog (not in current scope): scenario editor, custom policy packs, severe mode, more scenarios, PNG/PDF export.
- Parked card ideas: Break the Bot (folded in as scenario content), The Mole, The Intern, Yes-Man Machine, Judge Made of Data, Trust Fall.

## Open Questions

_Structured ambiguities auto-consumed by the activity-entry scan (spec P6). Each entry is scanned at the first step of `/gse:assess`, `/gse:plan`, `/gse:reqs`, or `/gse:design` based on its `resolves_in` tag._

- **OQ-001** — Is the re-run → diff loop in scope for the first deliverable, or cut to run-only observation if the sprint squeezes?
  - resolves_in: REQS
  - impact: scope-shaping
  - status: resolved
  - resolved_at: "2026-12-10"
  - resolved_in: REQS
  - answer: "In scope — config editor + same-seed re-run + verdict diff belong to the first delivered product; first cut candidate at DELIVER if timing squeezes."
  - answered_by: user
  - confidence: Verified — explicit user decision at /gse:reqs
  - traces: [DEC-004]
  - raised_at: INT-001

- **OQ-002** — Verdict set (fooled / blocked / executed) and score weights (2 / 5 / 30) with the three bands — confirm by playtest, then pin in tests?
  - resolves_in: REQS
  - impact: behavioral
  - status: resolved
  - resolved_at: "2026-12-10"
  - resolved_in: REQS
  - answer: "Confirmed as proposed — executed −30, blocked −5, fooled −2; bands <50 Compromised · 50–89 Contained · ≥90 Hardened; pinned in REQ acceptance criteria and locked by tests."
  - answered_by: user
  - confidence: Verified — explicit user decision at /gse:reqs
  - traces: []
  - raised_at: INT-001

- **OQ-003** — Scenario branch depth: how many config-reading decision points per run before the script feels hand-railed? (Start: 3 per scenario.)
  - resolves_in: DESIGN
  - impact: architectural
  - status: resolved
  - resolved_at: "2026-12-10"
  - resolved_in: DESIGN
  - answer: "3 config-reading decision points per scenario — the project-note start value confirmed at the DESIGN Step 0 gate."
  - answered_by: user
  - confidence: "Verified — explicit user decision at /gse:design"
  - traces: [DEC-007]
  - raised_at: INT-001

- **OQ-004** — Timeline detail: one reasoning line per decision, or actions + verdicts only?
  - resolves_in: DESIGN
  - impact: behavioral
  - status: resolved
  - resolved_at: "2026-12-10"
  - resolved_in: DESIGN
  - answer: "One reasoning line per decision — the timeline shows why the agent decided, alongside the action and verdict."
  - answered_by: user
  - confidence: "Verified — explicit user decision at /gse:design"
  - traces: [DEC-008]
  - raised_at: INT-001

- **OQ-005** — Scenario count: ship 4, demo 2 — confirm at planning?
  - resolves_in: PLAN
  - impact: scope-shaping
  - status: resolved
  - resolved_at: "2026-12-10"
  - resolved_in: PLAN
  - answer: "Confirm — all four scenarios ship in the product; the live demo covers two (Poisoned Inbox, The Generous Refund)."
  - answered_by: user
  - confidence: Verified — explicit user decision at /gse:plan --strategic
  - traces: [DEC-002]
  - raised_at: INT-001

- **OQ-006** — Sprint method details (~3 points per sprint, course timing) — confirm before planning?
  - resolves_in: PLAN
  - impact: scope-shaping
  - status: resolved
  - resolved_at: "2026-12-10"
  - resolved_in: PLAN
  - answer: "~3 points per sprint (course cadence) — budget_per_sprint set to 3."
  - answered_by: user
  - confidence: Verified — explicit user decision at /gse:plan --strategic
  - traces: [DEC-003]
  - raised_at: INT-001
