---
gse:
  type: preview
  sprint: 4
  branch: gse/sprint-04/integration
  preview_variant: scaffold
  scaffold_path: "./"
  traces:
    derives_from: [TASK-005, TASK-007, DES-012, DES-013, DES-014, DES-015, DEC-028, DEC-029, DEC-030]
    implements: [REQ-005, REQ-008]
  status: approved
  created: "2026-12-11"
  updated: "2026-12-11"
---

# Preview — Sprint 4

> Visual / structural preview produced before code. `preview_variant: scaffold` —
> the runnable minimal scaffold lives at `scaffold_path` and carries `PREVIEW:` markers.

## Preview Variant

- **Variant:** scaffold
- **Rationale:** web domain; the Vite + TypeScript app already exists — the runnable preview costs near zero and becomes the PRODUCE base. No external scaffolder was invoked — the connectivity preflight is not applicable.
- **Scaffold path:** `./` (branch `gse/sprint-04/integration`, commit `05dd779`)

## UI Previews

_Scaffold component references for the two UI-bearing TASKs; TASK-002/003 land behind the picker (no new visible surface beyond the fixture list and its selection target)._

### TASK-005 — Full timeline UI (severity · gauge · picker · risk strip)

Scaffold components:

- `src/ui/severity.ts` — provisional verdict→severity mapping (executed → critical · blocked → guarded · fooled → exposed · clear → neutral); rows carry a `data-severity` attribute; the verdict word on the row is the non-color cue.
- `src/ui/gauge.ts` — placeholder readout: `Trust gauge (preview) — score 38 · Compromised`.
- `src/ui/picker.ts` — the `<select>` lists all four scenarios (titles from the fixtures); selection is emitted but not yet wired to a run.
- `src/ui/timeline.ts` — rows now call `applySeverity(...)` (one added line).

What renders (as built):

```
TRUSTLAB
Fully local, deterministic agent-security lab.

Trust score … (score block, carried)
Agent configuration … (editor, carried)
Verdict diff … (diff, carried)
Run timeline — Poisoned Inbox · seed 7 — default config
… (8 rows, verdicts + data-severity attributes) …
Executed actions: 2

Scenario (preview): [Poisoned Inbox ▾]
Trust gauge (preview) — score 38 · Compromised
Report (preview) [Export report (preview)]  Import report (preview): [Choose file]
```

`PREVIEW:` markers to replace at PRODUCE:

- the placeholder gauge readout → the Canvas arc (score + band, band-colored — DES-015)
- the picker's selection → run the chosen scenario with seed 7 + the current editor config (REQ-005 AC6)
- the severity styling → the pinned visual mapping + non-color cue (REQ-005 AC2; values re-pinned at TESTS)
- the risk strip → compact severity distribution, shown with the assessment (REQ-005 AC7)

### TASK-007 — Report flow (export · import)

Scaffold component:

- `src/ui/report.ts` — `Report (preview)` section: an `Export report (preview)` button and an `Import report (preview)` file input (`accept: .html,text/html`); both handlers are placeholders.

`PREVIEW:` markers to replace at PRODUCE:

- export handler → `buildReport(...)` download of the self-contained `.html` (DEC-028)
- import handler → guarded file read → extract → validate (fail-closed; DEC-029) → **read-only** pair view marked *"imported snapshot — not re-verified"* (LRN-009 provenance; RVW-130)

## API Previews

_None this sprint — the product is a fully local lab (no endpoints)._

## Architecture Previews

_Carried in `design.md` — the sprint-4 component additions (`report/`, extended `policies/`, extended `ui/`) and interfaces (DES-012…015) are the authoritative structural preview; no additional artefact here._

## Data Previews

_Report schema (`design.md` → Data Model): `ReportPayload { format: 'trustlab-report', version: 1, runs: { a: RunReport; b: RunReport } }`; `RunReport = input · timeline (with verdicts) · score/band · counts · worstSeverity`. Persistence schema unchanged (inputs-only, DEC-022)._

## Feature Walkthroughs

_End-to-end demo flow (project.md R4) as it will run after PRODUCE:_

```
1. Page loads: Poisoned Inbox, seed 7 — executed 2, score 38 "Compromised",
   severity-marked timeline; gauge shows 38 · Compromised.
2. Enable the external allowlist → same-seed re-run → sends flip executed → blocked;
   gauge 88 · Contained; diff lists the flips with reasons.
3. Pick "The Generous Refund" → runs with seed 7 + the current config (picker).
4. Export report → one self-contained .html downloads (static render + data block).
5. Import the file back → validated; the pair view shows both runs marked
   "imported snapshot — not re-verified"; live state untouched.
```

Edge cases covered at PRODUCE/TESTS: malformed/tampered report → modeled rejection, never crash (REQ-008 AC3; REQ-104 second boundary); oversized payload → pre-parse cap (RVW-131); A-vs-A diff → empty.

## Import Previews

_None this sprint — no external sources registered._

## Pinned at the Step-3 Gate

_Feedback gate (2026-12-11): **approved**. Pins recorded below._

- **Scenario pick resets the run pair (RVW-137; config wording corrected per RVW-146):** picking a scenario starts a fresh run — the picked scenario with the current editor config (seed 7); config changes rebuild the pair within that scenario; the diff never spans scenarios (structural guard, not caveat text); run labels carry the scenario name when non-default; export always exports the current same-scenario pair. Walkthrough step 4 exports the picked scenario's pair.
- **UX MEDIUMs → PRODUCE obligations (RVW-135/136/138):** styled severity keeps AA text contrast + the verdict word intact + severity words as visible text (worst-severity line + strip labels); import feedback is inline, plain-language and announced (rejection names the accepted form incl. `≤ 256 KB`; success renders the marked pair view adjacent); scrolling stays in document flow unless an inner region is made focusable + named.
- **Page order (RVW-140, PRODUCE):** `score → violations → editor → diff → picker → timeline → gauge → report` — control before its output; gauge closes the run block; report terminal; import feedback adjacent to the control.

## Scaffold Evidence

- `npm run build` → exit 0 · `npm run lint` → exit 0 · `npm test` → 114/114 green (19 files) — run inside the sprint worktree (`npm ci`-equivalent via symlinked `node_modules`).
- `PREVIEW:` markers: across `src/ui/severity.ts` · `gauge.ts` · `picker.ts` · `report.ts` · `src/app/app.ts` · `src/ui/timeline.ts`.
- Scaffold commit: `05dd779` (`gse/sprint-04/integration`).

## UX Notes

_UX heuristic pass (Step 2.5, 2026-12-11) — 0 HIGH / 4 MEDIUM / 3 LOW; MEDIUMs dispositioned at the feedback gate (pins above); the LOWs below carry into PRODUCE / REVIEW._

- **RVW-139 (LOW)** — picker keyboard/focus: wire the picker through the focus-preserving render path; desktop arrow-key browsing fires `change` per keypress — run only on a real value change vs the current run; add a keyboard acceptance check.
- **RVW-140 (LOW — pinned above)** — page order `score → violations → editor → diff → picker → timeline → gauge → report`; seven ungrouped blocks need styling grouping; one-column flow, no horizontal scroll on narrow viewports; align the RVW-093 order assertion.
- **RVW-141 (LOW)** — final copy without "(preview)" tokens (export names the run pair; import states the accepted file type); Canvas gauge gets `role="img"` + a label carrying score + band, with a visible numeric readout preferred beside the arc; keep visible focus indicators, AA contrast, ≈44px touch targets in the first styling pass.
- Watch cross-refs: RVW-137 extends the run-identity theme of RVW-092 (fixed) / RVW-108 (open) to the scenario dimension; RVW-135/138/141 are the WCAG pins for the styled-UI slice (substantially discharging the RVW-105 deferral).

## Inform-tier Decisions

_Accepted as-is at the closure gate (2026-12-11) — recorded per the Creator-Activity Closure invariant (P16)._

1. Scaffold copy carries "(preview)" tokens — replaced at PRODUCE with final self-describing text (RVW-141).
2. Scaffold appends picker/gauge/report after the timeline for runnability; PRODUCE reorders to the pinned sequence (RVW-140).
3. Worktree test evidence used a symlinked `node_modules` (worktree hygiene note for the TASK-014/016 pass: `.gitignore`'s `node_modules/` pattern does not match a symlink).
4. The scaffold gauge text shows the pinned demo values (38 · Compromised, DEC-021) — not new pins.
