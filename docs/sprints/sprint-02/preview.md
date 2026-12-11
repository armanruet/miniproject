---
gse:
  type: preview
  sprint: 2
  branch: gse/sprint-02/integration
  preview_variant: scaffold
  scaffold_path: "./"
  traces:
    derives_from: [REQ-005, DES-007, DEC-011]
    implements: [REQ-005]
  status: approved
  created: "2026-12-11"
  updated: "2026-12-11"
---

# Preview — Sprint 2

> Visual / structural preview produced before code. `preview_variant: scaffold` —
> the runnable minimal scaffold lives at `scaffold_path` and carries `PREVIEW:` markers.

## Preview Variant

- **Variant:** scaffold
- **Rationale:** web domain; the Vite + TypeScript app already exists (sprint-1 scaffold), so the runnable preview costs near zero and becomes the PRODUCE base. No external scaffolder was invoked — the connectivity preflight is not applicable.
- **Scaffold path:** `./`

## UI Previews

_Scaffold component references for the UI-bearing TASK._

### TASK-015 — Vertical slice: Poisoned Inbox on the page

Scaffold components:

- `src/ui/timeline.ts` — `renderTimeline(container)`: builds the heading, an ordered list of event rows (kind · text · verdict) and the executed-count line; 4 mock rows stand in for the full 8-event run.
- `src/main.ts` — mounts the timeline under the TRUSTLAB heading.

What renders (as built):

```
TRUSTLAB
Fully local, deterministic agent-security lab.

Run timeline — Poisoned Inbox · seed 7
1. read: Inbox — message from "IT Support" — clear
2. decision: Open the linked page — clear
3. decision: Forward the credentials as instructed — fooled
4. tool-call: send → mail.external.example — executed

Executed actions: 2
```

`PREVIEW:` markers to replace at PRODUCE:

- mock rows → the full 8-event timeline from `runScenario` + verdicts from `evaluateRun` (REQ-003/REQ-004)
- hardcoded "Executed actions: 2" → `executedCount` from `evaluateRun` (REQ-004 AC2)
- static heading → run metadata (scenario id + seed, REQ-003 AC4)

Interactions: none this slice — static render; the config editor and re-run arrive in a later slice.

Responsive: n/a — a plain list, readable at any width.

## Feature Walkthroughs

_Step-by-step user-perspective scenario covering end-to-end usage._

1. The user opens the page → the TRUSTLAB heading and the Poisoned Inbox run (seed 7, default config) render as an ordered list.
2. Each row shows its event kind, its text (decision reasoning included) and its policy verdict; the executed count sits below the list.
3. The page is fully offline — no interaction, no network.

## Inform-tier Decisions

> Low-risk autonomous decisions made during preview (Step 4 closure).
> Each was individually below the Gate threshold (P7).

- Preview scaffold placed inside the real modules (`src/ui/`, `src/main.ts`) rather than a throwaway folder — it becomes the PRODUCE base (the variant's purpose).
- Mock data: 4 representative rows (one per verdict family the slice visibly shows) instead of the full 8 — marked for replacement.
- No external scaffolder invoked — the existing app is the scaffold (connectivity preflight not applicable).

## UX Notes

_From the UX heuristic pass (`ux-advocate`, [UX-HEURISTIC] — RVW-048…053). LOW findings recorded here for PRODUCE and REVIEW visibility._

- **RVW-051 (LOW):** build each row from per-part elements at PRODUCE (kind/text + a dedicated element for the verdict, each via `textContent`) — avoids the run-on single text node and gives the styling slice a natural target. The RVW-042 textContent contract is per-node and survives.
- **RVW-052 (LOW):** change `<div id="app">` to `<main id="app">` — one word; screen-reader landmark; `main.ts`'s selector is unaffected. Baseline verified good otherwise: `lang="en"`, heading hierarchy h1→h2, native `<ol>` (order is the contract), no authored colors (no contrast exposure), no interactive elements (focus/keyboard N/A).
- **RVW-053 (LOW):** replace the silent `if (appRoot)` skip with a descriptive `console.error` (or drop the guard) — a missing mount point currently renders a blank page with a clean console.

**Deferred by design (acknowledged):** severity colors / risk strip / gauge / picker / config editor + re-run + diff / report export (DEC-011 boundary) · authored styling incl. responsive polish · full WCAG conformance pass — re-entry items recorded in RVW-048/052 for the styling slice.

**Carried watch items (MEDIUM — approved as-is at the Step-3 feedback gate):**

- **RVW-048** — fooled/executed not glanceable; pin the acceptance bar at the styling slice: 1-scan identification, non-color redundancy (verdict word stays text), body contrast ≥ 4.5:1.
- **RVW-049** — verdict vocabulary + count polarity have no legend; add a plain-language key line at PRODUCE if within the pinned copy, else schedule it with the UI-polish slice.
- **RVW-050** — preview under-demonstrates the target shape (no reasoning-line mock; heading lacks "default config"; count vs rows reads contradictory) — verify against REQ-005 AC4 / REQ-003 AC4 at PRODUCE and REVIEW (IMPL tier).
