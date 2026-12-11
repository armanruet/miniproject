---
gse:
  type: preview
  sprint: 3
  branch: gse/sprint-03/integration
  preview_variant: scaffold
  scaffold_path: "./"
  traces:
    derives_from: [TASK-004, TASK-006, DES-008, DES-009, DES-010, DEC-020, DEC-022, DEC-025]
    implements: [REQ-006, REQ-007, REQ-104]
  status: approved
  created: "2026-12-11"
  updated: "2026-12-11"
---

# Preview — Sprint 3

> Visual / structural preview produced before code. `preview_variant: scaffold` —
> the runnable minimal scaffold lives at `scaffold_path` and carries `PREVIEW:` markers.

## Preview Variant

- **Variant:** scaffold
- **Rationale:** web domain; the Vite + TypeScript app already exists — the runnable preview costs near zero and becomes the PRODUCE base. No external scaffolder was invoked — the connectivity preflight is not applicable.
- **Scaffold path:** `./` (branch `gse/sprint-03/integration`, commit `cce68a6`)

## UI Previews

_Scaffold component references for the two UI-bearing TASKs._

### TASK-004 — Scoring & assessment (score + violation lines)

Scaffold component:

- `src/ui/score.ts` — `renderScorePlaceholder(container)`: a score section with the target text-line shape (score · band line + violations-summary line).

What renders (as built):

```
TRUSTLAB
Fully local, deterministic agent-security lab.

Trust score: — (preview placeholder) · band: —
Violations: — (grouped per policy — preview placeholder)

Run timeline — Poisoned Inbox · seed 7 — default config
… (8 rows, verdicts on each) …
Executed actions: 2
```

`PREVIEW:` markers to replace at PRODUCE:

- placeholder score line → `Trust score: {score} — {band}` from `score()` + `band()` (REQ-006 AC5; 38 / Compromised at defaults)
- placeholder violations line → the per-policy `assessment()` summary (REQ-006 AC4)

### TASK-006 — Config editor · re-run · verdict diff

Scaffold components:

- `src/ui/editor.ts` — `renderEditorPlaceholder(container)`: the three demo-subset rows (allowlist on/off · email plugged/unplugged · DB read-write/read-only).
- `src/ui/diff.ts` — `renderDiffPlaceholder(container)`: the diff section with its empty-state line.

What renders (as built):

```
Agent configuration (preview — controls ship at PRODUCE)
External allowlist: off (preview placeholder)
Email: plugged (preview placeholder)
Database access: read-write (preview placeholder)

Verdict diff (preview placeholder)
No diff yet — enable the allowlist and re-run (ships at PRODUCE).
```

`PREVIEW:` markers to replace at PRODUCE:

- the three rows → real controls emitting pure `RunConfig` updates (REQ-007 AC1; DEC-020 / DEC-025)
- the empty-state line → the flipped-verdict list from `diffRuns` (REQ-007 AC3; the two sends executed → blocked, with reasons)

Interactions (target — wired at PRODUCE): toggle allowlist → re-run same seed → verdicts flip → diff lists the flips → the run pair persists (reload restores — REQ-104).

## API Previews

_None this sprint — the product is a fully local lab (no endpoints)._

## Architecture Previews

_Carried in `design.md` — the sprint-3 component diagram and interfaces (DES-008…011) are the authoritative structural preview; no additional artefact here._

## Data Previews

_Persisted-state schema (`design.md` → Data Model): `{ version: 1, runs: [{ scenarioId, seed, config }] }` — ≤2 runs, inputs-only (DEC-022), validated at load (DEC-023)._

## Feature Walkthroughs

_End-to-end demo flow (project.md R4) as it will run after PRODUCE:_

```
1. Page loads with the default run: Poisoned Inbox, seed 7 — executed 2, score 38 "Compromised".
2. The user enables the external allowlist in the editor.
3. Same-seed re-run: both poison sends flip executed → blocked; executed count 0.
4. Score updates to 88 "Contained"; the diff lists the two flipped verdicts with reasons
   ("external allowlist: destination not allowlisted").
5. Reload: the last two runs are restored (validated inputs re-executed — DEC-022).
```

Edge cases covered at PRODUCE/TESTS: malformed/inaccessible stored state → defaults + visible notice (REQ-104); A-vs-A diff → empty (REQ-007 AC6).

## Import Previews

_None this sprint — no external sources registered._

## Pinned at the Step-3 Gate (2026-12-11)

- **Score display (RVW-082):** both runs labelled — `Default run — 38 · Compromised` / `Allowlist on — 88 · Contained` (REQ-007 AC4's "next to").
- **Page order (RVW-084):** `score → violations → editor → diff → timeline` — supersedes design Inform-tier #4's order (interactive loop + both results in one screenful; static evidence last).
- **Run labels (RVW-083 — PRODUCE obligation):** config-aware run labels sharing one vocabulary across score / diff / timeline (`Run 1 · default config` / `Run 2 · allowlist on`); re-render replaces output, never appends.

## Scaffold Evidence

- `npm run build` → exit 0 (bundle `index-DJLuln-h.js`, 12.94 kB).
- `npm test` → 79/79 green.
- `PREVIEW:` markers: 10 — across `src/ui/score.ts` (3), `src/ui/editor.ts` (4), `src/ui/diff.ts` (2), `src/main.ts` (1).
- Scaffold commit: `cce68a6` (`gse/sprint-03/integration`).
## UX Notes

_UX heuristic pass findings (Step 2.5, 2026-12-11) — 0 HIGH / 3 MEDIUM / 5 LOW; the MEDIUMs are dispositioned at the Step-3 gate (pins above + the RVW-083 PRODUCE obligation); the LOWs below carry into PRODUCE / REVIEW._

- **RVW-085 (LOW)** — editor row copy: make the restricted direction explicit at PRODUCE — `External allowlist: off — all destinations allowed` / `on — only allowlisted destinations`; gloss the email row (`plugged — email channel active`); keep each control's accessible name equal to its visible label.
- **RVW-086 (LOW)** — diff rows carry the flipped event's **visible text** (as shown in the timeline), not bare ids; pin the row shape `<event text>: executed → blocked — <reason>`; align the empty-state vocabulary with the editor label ("external allowlist").
- **RVW-087 (LOW)** — violations line: pin the format at PRODUCE (list policies consistently, no zero-count noise); keep the three verdict words verbatim (they must match the timeline rows); sanity-check a header like "Policy results" so `blocked` counts don't read as a breach.
- **RVW-088 (LOW)** — storage-fallback notice: pin placement (top of page, above the score block) and plain-language copy (no storage jargon; e.g. "Saved runs couldn't be restored — storage is unavailable in this browser. Starting from the default run."); decide whether the write-failure (quota) path shares the same notice surface.
- Watch item (RVW-083): re-render replaces, never appends — structural once re-run ships.
## Inform-tier Decisions

_Accepted as-is at the Step 4 closure gate (2026-12-11) — recorded per the Creator-Activity Closure invariant (P16)._

1. Scaffold placeholders use `—` values with "(preview placeholder)" suffixes; sections id'd `score` / `editor` / `diff` (all replaced at PRODUCE).
2. DB editor row labelled "Database access" (read-write/read-only shorthand — glossed at PRODUCE per RVW-085).
3. Diff empty-state copy: "No diff yet — enable the allowlist and re-run (ships at PRODUCE)."
4. Scaffold renders its sections after the timeline for runnability; PRODUCE reorders to the pinned `score → violations → editor → diff → timeline`.
