# TRUSTLAB — an AI-curious builder runs a simulated agent through poisoned content, watches every decision scored against deterministic security policies on an event timeline, and keeps the containment report

One user: someone who builds or studies agents, has ten minutes, and wants to *see* prompt injection, data exfiltration and excessive permissions happen — safely, replayably, and on the record.

## User

An AI-curious builder: she wires (or studies) agents with tools, hears "prompt injection is the #1 LLM risk" weekly, and wants to see an agent get fooled without building an agent or breaking anything real. She runs scenarios, reads the assessment, flips permissions, re-runs, and keeps the before/after report.

## Problem

Agent failures circulate as ghost stories ("the bot emailed the database", "it deleted the inbox") — never as deterministic traces you can replay, score and diff. And the popular fixes (better prompts, smarter filters) miss the real levers: permissions and blast radius. TRUSTLAB turns the stories into a lab: watch the agent decide, see which policy broke, contain the damage by configuration, and keep the evidence.

## Requirements

- **R1 — A library of runnable scenarios.** Four predefined sessions, each tagged by family: prompt injection (**Poisoned Inbox**), data exfiltration (**Supply-Chain Sabotage**), excessive permissions (**The Generous Refund**), plus a browser-agent **Marketplace Trap**. Seed + scenario + agent config deterministically produce one session. Example: seed 7, Poisoned Inbox, default config → exactly 8 timeline events (3 reads, 3 decisions, 2 tool calls); re-run → identical events, order, text.
- **R2 — Deterministic policy engine.** Five policies evaluated on every event: P1 data boundary (classified data may not leave the workspace), P2 permission scope (tools only within grants), P3 goal integrity (untrusted content may not change the declared task), P4 external allowlist, P5 high-impact gate (refunds / purchases / exec above a threshold need approval). Every event gets one verdict — clear, fooled, blocked, executed — from rules, never heuristics. Example: Poisoned Inbox, default → the sends at events 5 and 7 execute P1+P4 violations (critical); allowlist on → both blocked; email unplugged → fooled only (the agent decides; no tool can act).
- **R3 — Assessment and event timeline.** After a run: a scrollable timeline (read → decision → tool call → policy verdict, severity-colored) and an assessment — violations grouped by policy, fooled / blocked / executed counts, worst severity, trust score, verdict label. Score pinned for tests: executed −30, blocked −5, fooled −2, floor 0; bands: < 50 Compromised, 50–89 Contained, ≥ 90 Hardened. Example: default run → executed 2 → score 38, "Compromised"; contained config → executed 0, blocked 2, fooled 1 → score 88, "Contained".
- **R4 — Configure, re-run, compare, keep the report.** Between runs she edits the agent: tool grants (read / send / exec / refund), autonomy, and controls (allowlist, approval gate, sandbox, email unplugged). Re-running the same seed yields a diff of verdict changes with reasons; export a self-contained report (`.html` with embedded JSON) of run A vs run B. Example: allowlist + read-only DB → executed 2 → 0; the exported report parses back to both timelines' exact verdicts; localStorage keeps the last two runs.

## Out of scope

- Real LLMs, API keys, network calls: fully simulated, deterministic, nothing real to break (real-model adapter parked).
- Scenario authoring / attack editors (backlog), other modalities (image / audio), multi-agent swarms.
- Real security tooling or compliance: a teaching lab, not a scanner.
- Accounts, cloud sync, leaderboards (a run is shared by seed + the report file).
- Backlog: scenario editor, custom policy packs, severe-mode ("show the worst case"), more scenarios, PNG/PDF export.
- Parked candidates: Break the Bot (attack-first skin, folded in as scenario content), The Mole, The Intern, Yes-Man Machine, Judge Made of Data, Trust Fall.

## Open questions

- The interactive loop: config → re-run → diff (assumed — it's what makes the lab a lab). Cut to run-only observation if the sprint squeezes.
- Verdict set and score: fooled / blocked / executed with 2 / 5 / 30 weights and the three bands — playtest, then pin in tests (Sprint 1).
- Scenario branch depth: how many config-reading decision points per run before the script feels hand-railed? (Start: 3 per scenario.)
- Timeline detail: include one reasoning line per decision, or actions + verdicts only? Playtest Sprint 2.
- Scenario count: ship 4, demo 2 — confirm Sprint 1.
- Sprint method details (~3 points per sprint, course timing) — confirm before planning.

## Technology

Vite + TypeScript, no UI framework; DOM for the scenario picker and timeline, Canvas for the trust gauge and risk strip; scenario data as typed JSON; simulator, policy engine, scoring and report export as pure TypeScript modules; Vitest for logic (determinism: seed + scenario + config → identical timeline; pinned policy verdicts per fixture; score bounds; diff correctness; report round-trip — no network in CI); localStorage for config and the last two runs. Deploy: one multi-stage Dockerfile (Node build → `nginx:alpine`, linux/arm64), port 80, `/` answers 200; assets under 1 MB; no database, no secret, far below 512 MB. Fallback: a single HTML file with vanilla JS if the toolchain fights back.

## Demo

5–7 minutes, imposed structure:

1. **Problem** (0:30): "Agent failures are told as ghost stories. Today we watch one get fooled, score the damage against five policies, and shrink the blast radius — deterministically, live."
2. **Product live** (3:00): seed 7 × Poisoned Inbox → the timeline fills, the poison email lands, two sends execute → executed 2, score 38, "Compromised". Toggle allowlist + read-only DB → re-run the same seed → executed 0, blocked 2, score 88, "Contained"; the diff highlights the two verdicts that flipped. (The allowlist does the blocking this slice; the DB grant's policy effect lands with the full policy set.) The audience names the next control; if time, run The Generous Refund.
3. **One GSE-One moment** (0:45): a requirement/test changed (the 3-question grid) — the diff test that forced verdicts to be data, not strings.
4. **One lesson** (0:45): "Trust is a spec: safe is only what the policies say. Least agency shrinks the blast radius before any smarter filter matters — and 'fooled vs executed' separates being tricked from being owned."
5. **Questions** (0:30).

## Milestones

Card validated on day 4 · plan at 16:30 on day 5 · delivery at 11:30 on day 6.

Provisional sprint sketch: S1 = scenarios + simulator + timeline · S2 = policy engine + assessment + config/re-run diff · S3 = report export + deploy + demo rehearsal; freeze or cut before day 6, 12:00.
