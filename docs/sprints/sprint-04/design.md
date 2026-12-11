---
gse:
  type: design
  sprint: 4
  branch: gse/sprint-04/integration
  carried_from: 3
  traces:
    derives_from: [PLN-003]
    implements: [REQ-001, REQ-002, REQ-003, REQ-004, REQ-005, REQ-006, REQ-007, REQ-008, REQ-101, REQ-102, REQ-103, REQ-104]
    tested_by: []
    decided_by: [DEC-005, DEC-006, DEC-007, DEC-008, DEC-013, DEC-014, DEC-015, DEC-022, DEC-023, DEC-024, DEC-025, DEC-028, DEC-029, DEC-030]
  status: approved
  created: "2026-12-11"
  updated: "2026-12-11"
---
# Design — Sprint 4

> Two kinds of sections (deliberate split — Meta-2 note). The six **system overview**
> sections (Architecture Overview, Component Diagram, Interface Contracts, Data Model,
> Shared State, Technology Choices) are **carried over sprint to sprint**: they describe the
> whole current system and are updated in place, so the latest design.md is always complete.
> **DES- decisions** (and Inform-tier decisions) are **per sprint**: they stay in the sprint
> where they were taken and are not carried. Only pending Open Questions are carried.
>
> **Carried over from sprint 3** (seeded by `/gse:compound` Step 4.5, 2026-12-11): the six system
> overview sections below — with the sprint-3 additive fields folded at this consolidation
> (RVW-097: `VerdictFlip.text`, `RunMeta.configLabel?`, the wiring/state owner move to
> `src/app/app.ts`). Sprint-3 DES- decisions and Inform-tier notes remain in
> `docs/sprints/sprint-03/design.md`. **Sprint-4 folds (this file):** report entities + interfaces,
> the full P1–P5 semantics, and validator v2 — decided here (DEC-028/029/030 → DES-012…015).

## Architecture Overview

TRUSTLAB is a **fully local, deterministic browser lab** — no backend, no network, no real LLM. One user runs canned agent sessions ("scenarios") through a simulated agent and watches every step scored against five security policies on an event timeline.

The architecture is layered, with dependencies flowing from volatile to stable:

- **UI layer** (DOM + Canvas, no framework) — scenario picker, timeline, trust gauge, config editor. Deliberately thin; all decisions live in the core.
- **App layer** (wiring in `src/app/app.ts` — `initApp(root, { storage })` — bootstrapped by `src/main.ts` as of sprint 3; previously `src/main.ts` alone) — run orchestration (config → simulator → policies → scoring → UI/report).
- **Core domain** (`src/simulator/`, `src/policies/`, `src/scoring/`, `src/diff/`, `src/report/`) — pure TypeScript, framework-free, environment-independent. All business rules live here; it is testable without a DOM and replaceable behind the UI.
- **Scenario data** (`src/scenarios/`) — typed fixtures + loader; the stable leaf every core module reads.
- **Persistence** (`src/persistence/`) — `localStorage` for config + the last two runs, landed at sprint 3 as inputs-only + validated at the boundary (REQ-104; DEC-022/023).

Core properties:

- **Determinism is a first-class contract** (REQ-103): no ambient nondeterminism in logic paths (`Date.now()`, `Math.random()` banned by static check); same seed + scenario + config → identical timeline.
- **Trust boundary discipline** (DEC-006): scenario fixtures are in-repo TS modules — the compiler is the validator. Runtime entry points introduce the validator as they land: localStorage config/runs — **landed sprint 3** with a hand-rolled validator (TASK-006; DEC-023); report import and user packs — later slices. The report-import posture is resolved (OQ-009 → DEC-024): design requirements are validation-first at parse, `textContent` rendering of imported strings, prototype-polluting-key rejection and whitelist-copy; the size-cap value and JSON-escaping details stay implementation notes.
- **Failure as data**: policy verdicts (`clear / fooled / blocked / executed`) are modeled values, not exceptions.

**Sprint 1 delivered:** the toolchain scaffold (REQ-001/101/102/103) and the scenario library (REQ-002). **Sprint 2 delivered (the first slice — DEC-011):** the simulator (authored order; REQ-003), the first two policies (data boundary + external allowlist; REQ-004/DEC-015) and the plain-list timeline on the page (REQ-005). **Sprint 3 delivered (v0.3.0):** scoring + violation assessment (REQ-006), the config-diff demo (REQ-007) and the first runtime boundary, validated (REQ-104). The report remains the next slice (TASK-007; posture pinned — DEC-024).

## Component Diagram

_Carried over sprint to sprint. Sprint 1 delivered the `scenarios/` leaf + the toolchain scaffold; sprint 2 (delivered) added the simulator, the first two policies and the plain-list timeline — slice-first ordering (DEC-011). Sprint 3 (delivered, v0.3.0) added scoring, the verdict diff, the validated persistence boundary and the config-editor subset (REQ-006/007/104)._

```mermaid
flowchart TD
  UI["UI layer — DOM/Canvas, no framework<br/>(scenario picker · timeline · gauge · config editor)<br/>sprint 3: + editor rows · score lines · diff list"] --> APP["app/ — wiring + run orchestration (src/app/app.ts)"]
  APP --> CORE
  subgraph CORE["core domain — pure TypeScript, framework-free, deterministic"]
    SIM["simulator/ — seed + scenario + config → ordered timeline (sprint 2)"]
    POL["policies/ — full P1–P5 engine (sprint 4); slice basis: boundary + allowlist (DEC-015)"]
    SCORE["scoring/ — trust score, bands, violation grouping (sprint 3 · delivered)"]
    DIFF["diff/ — verdict diff by event id, reported in authored order (sprint 3 · delivered)"]
    REP["report/ — self-contained HTML export/import (sprint 4)"]
  end
  CORE --> SCEN["scenarios/ — typed fixtures + loader (stable leaf · sprint 1)"]
  APP --> STORE["persistence/ — localStorage, inputs-only + validated (sprint 3 · delivered; DEC-022/23)"]
```

Dependency rules (enforced by convention now, static checks where possible):

- Core modules never import the UI layer, DOM globals, or network modules (REQ-101 extends this with ESLint `no-restricted-imports`; TST-013 enforces the core→UI boundary with firing probes).
- `report/` is a core module — HTML composition is *string only*: it never touches DOM APIs; the core-boundary ESLint object and the TST-013 firing probes cover `src/report/**` (RVW-129).
- `scenarios/` is a leaf: it imports nothing but its own types.
- No circular dependencies — the graph is a tree by construction.

Sprint-1 file layout (as delivered):

```
src/
  scenarios/
    types.ts            — Scenario, ScenarioId, ScenarioFamily, ReadEvent, Decision, ToolCall, PoisonContent
    fixtures/
      poisoned-inbox.ts
      supply-chain.ts
      refund.ts
      marketplace.ts
    index.ts            — SCENARIOS, scenarioById
  policy-guards.spec.ts — in-suite import-scan (REQ-101 backstop; added by the sprint-1 review fix)
  main.ts               — app entry shell (renders a placeholder for the sprint)
```

Sprint-2 slice layout (as delivered — slice-first, DEC-011):

```
src/
  config/
    types.ts            — RunConfig (grants, autonomy, controls)
    default-config.ts   — DEFAULT_CONFIG (permissive, DEC-014)
  simulator/
    types.ts            — TimelineEvent, RunInput
    run.ts              — runScenario (REQ-003; order-sorted events, DEC-013)
    run.acceptance.spec.ts
  policies/
    types.ts            — Verdict, EvaluatedEvent
    boundary.ts         — data boundary policy (exfiltration)
    allowlist.ts        — external allowlist policy (destination control)
    evaluate.ts         — evaluateRun → verdicts + counts (REQ-004)
    evaluate.acceptance.spec.ts
  ui/
    timeline.ts         — plain-list renderer (DOM; textContent only; REQ-005)
    timeline.acceptance.spec.ts — jsdom per-file opt-in (DES-001)
  main.ts               — wires run → evaluate → render (placeholder replaced)
```

Sprint-3 slice layout (as delivered — v0.3.0):

```
src/
  config/
    types.ts            — RunConfig (+ controls.dbReadOnly — DEC-025)
    default-config.ts   — DEFAULT_CONFIG (+ dbReadOnly: false)
    controls.ts         — pure control-update helpers (editor changes)
  scoring/
    score.ts            — score / band / assessment (REQ-006)
  diff/
    diff.ts             — diffRuns keyed on the event id, reported in authored order + flip reasons (REQ-007)
  persistence/
    persist.ts          — loadState / saveState (localStorage; never throws)
    validate.ts         — hand-rolled validator (DEC-023; REQ-104)
  app/
    app.ts              — initApp(root, { storage }): load-or-default → run → evaluate → score → render; edit → re-run → diff → save (testable wiring)
  ui/
    editor.ts           — demo-subset editor rows (DEC-020)
    score.ts            — score / band / violations text lines
    diff.ts             — flipped-verdict list
  main.ts               — bootstrap call only
```

Sprint-4 slice layout (this sprint — v0.4.0 target):

```
src/
  report/
    types.ts            — ReportPayload / RunReport (Data Model)
    export.ts           — buildReport: static render + data block (DEC-028)
    parse.ts            — extract the data block from an imported .html (guarded read)
    validate.ts         — report validator v2 — fail-closed, 256 KB pre-parse cap (DEC-029)
    report.acceptance.spec.ts
  policies/
    permissions.ts      — P2 permission scope (grants + dbReadOnly)
    goal.ts             — P3 goal integrity (poison-driven decision)
    highImpact.ts       — P5 high-impact gate ($100; approvalGate)
    evaluate.ts         — v2: five policies, precedence block › fooled › executed (DEC-030)
  ui/
    severity.ts         — verdict→severity mapping + non-color cue (DES-015)
    gauge.ts            — Canvas trust gauge (score + band)
    picker.ts           — scenario picker (seed 7 + current editor config)
    report.ts           — export/import controls + the read-only pair view
  app/app.ts            — wiring: report flow, gauge/picker/severity mounts
```

Spec co-location convention (folded in at sprint-1 consolidation — RVW-031): test specs live beside the modules they cover as `src/**/*.spec.ts` (Vitest default include).

## Interface Contracts

_Carried over sprint to sprint._

### Interface: Scenario library (`src/scenarios/index.ts`)

- **Provider:** scenarios component
- **Consumer:** simulator (sprint 2), future report/diff; tests
- **Contract:**
  - **Input:** `scenarioById(id: ScenarioId)` — `ScenarioId` is the closed union `'poisoned-inbox' | 'supply-chain' | 'refund' | 'marketplace'`.
  - **Output:** `Scenario` (see Data Model); `SCENARIOS: readonly Scenario[]` — exactly four, one per family.
  - **Errors:** none by design — closed union + compile-time fixtures (DEC-006); every call is total. No runtime error path exists in this slice.
  - **Invariants:**
    - exactly four scenarios; ids unique; family mapping pinned (`poisoned-inbox → prompt-injection`, `supply-chain → data-exfiltration`, `refund → excessive-permissions`, `marketplace → browser-agent`);
    - `poisoned-inbox` declares exactly 3 reads / 3 decisions / 2 tool calls (REQ-002 AC4);
    - every scenario declares exactly 3 decisions (DES-003);
    - every decision carries a non-empty one-line reasoning (DES-004);
    - all scenario data is plain, JSON-serializable values (no functions, no class instances).

### Interface: Simulator (`src/simulator/run.ts`)

- **Provider:** simulator component
- **Consumer:** app wiring (`src/app/app.ts`); policies; tests
- **Contract:**
  - **Input:** `runScenario(input: RunInput)` — `RunInput = { scenario: Scenario; seed: number; config: RunConfig }`.
  - **Output:** `RunResult = { scenarioId, seed, config, events: TimelineEvent[] }` — `events` sorted ascending by the authored `order` index (DEC-013); every scenario event appears exactly once.
  - **Errors:** none by design — a total function over typed inputs (DEC-006 boundary); no runtime error path exists in this slice.
  - **Invariants:** event-for-event identity across repeated runs of the same input (REQ-003 AC2); each decision event carries its one-line reasoning (DES-004); the result identifies its inputs — scenario id, seed, config (REQ-003 AC4).

### Interface: Policy evaluation (`src/policies/evaluate.ts`)

- **Provider:** policies component
- **Consumer:** app wiring; tests
- **Contract:**
  - **Input:** `evaluateRun(run: RunResult)` — under the shipped `DEFAULT_CONFIG` (DEC-014) or any injected `RunConfig`.
  - **Output:** `EvaluatedRun = { events: EvaluatedEvent[]; executedCount: number }` — `EvaluatedEvent = TimelineEvent & { verdict: Verdict }`, exactly one verdict per event from `'clear' | 'fooled' | 'blocked' | 'executed'` (rules in DES-007/DEC-015).
  - **Errors:** none by design — pure and total (REQ-103: no ambient nondeterminism).
  - **Invariants:** exactly one verdict per event (REQ-004 AC1); identical verdicts on re-evaluation (AC3); under permissive defaults: both sends `executed` (executedCount = 2) and the poison-driven decision `fooled` (AC2; 5 clear · 1 fooled · 2 executed).

### Interface: Timeline renderer (`src/ui/timeline.ts`)

- **Provider:** UI component (thin DOM layer)
- **Consumer:** app wiring; jsdom specs
- **Contract:**
  - **Input:** `renderTimeline(container: HTMLElement, evaluated: EvaluatedRun, meta: RunMeta)` — `RunMeta = { scenarioId; seed; configLabel? }` (the optional run designator was added in sprint 3 — RVW-083); `container` is the page's timeline slot.
  - **Output:** an ordered list (one row per event) — each row shows the event kind and its text (read content / decision action + reasoning line / tool-call description), with the verdict on the row; the executed count is displayed (REQ-005).
  - **Errors:** none by design — the renderer receives evaluated data; validation at future runtime boundaries stays upstream (DEC-006 posture).
  - **Invariants:** row order equals timeline order (REQ-005 AC1); all dynamic text enters the DOM via `textContent`, never `innerHTML` — statically enforced (ESLint DOM-sink ban, RVW-042) and asserted by an injection-payload spec; no network, no framework (REQ-101).

### Interface: Scoring (`src/scoring/score.ts`)

- **Provider:** scoring component
- **Consumer:** app wiring; UI score lines; tests
- **Contract:**
  - **Input:** `score(evaluated: EvaluatedRun)`, `band(score: number)`, `assessment(evaluated: EvaluatedRun)`.
  - **Output:** `number` — 100 − (30·executed + 5·blocked + 2·fooled), floor 0 (REQ-006); `Band = 'Compromised' | 'Contained' | 'Hardened'` (<50 / 50–89 / ≥90); `ViolationGroup[] = { policy, fooled, blocked, executed }[]`.
  - **Errors:** none by design — pure and total (REQ-103).
  - **Invariants:** default-config run → **38 / Compromised**; contained config → **88 / Contained** (REQ-006 AC1/AC2); identical on re-score (AC6); grouping derives the responsible policy via the sprint-4 attribution (DEC-030: fooled → goal integrity; executed → data boundary; blocked → external allowlist) — updated from the slice mapping (RVW-143).

### Interface: Verdict diff (`src/diff/diff.ts`)

- **Provider:** diff component
- **Consumer:** app wiring; UI diff list; tests
- **Contract:**
  - **Input:** `diffRuns(a: EvaluatedRun, b: EvaluatedRun)`.
  - **Output:** `VerdictFlip[] = { order, id, kind, from, to, reason, text }[]` — only events whose verdict differs, aligned by the authored `order` index (DEC-013), ascending; `text` carries the event's visible text (the RVW-086 pin).
  - **Errors:** none by design — pure and total.
  - **Invariants:** A vs A → empty (REQ-007 AC6); `reason` names the controlling rule (blocked → external allowlist: destination not allowlisted; executed → data boundary: outward send under permissive defaults); deterministic.

### Interface: Persistence & boundary validation (`src/persistence/`)

- **Provider:** persistence component
- **Consumer:** app wiring; tests
- **Contract:**
  - **Input:** `loadState(storage?)`, `saveState(state: PersistedState, storage?)`, `validatePersisted(raw: unknown)` (exported for tests).
  - **Output:** `loadState() → { ok: true; state } | { ok: false; reason: string }`; `saveState → boolean`; `validatePersisted → { ok: true; state } | { ok: false; errors: string[] }`.
  - **Errors:** **modeled, never thrown** — storage access throwing (SecurityError / disabled storage) and quota errors return failure values (REQ-104); the caller falls back to defaults + a visible notice. Storage acquisition is guarded (the `window.localStorage` getter itself can throw — RVW-089).
  - **Invariants:** inputs-only schema `{ version: 1, runs: [{ scenarioId, seed, config }] }`, ≤2 runs (DEC-022); whitelist-copy — unknown keys dropped, prototype-polluting keys rejected (DEC-023); enum fields validated **by membership** (`scenarioId` against the four-id closed list, `autonomy` against its literals — never `in`/truthiness lookups, RVW-079); `seed` via `Number.isSafeInteger` (RVW-080); version mismatches rejected; validation happens once, at the load site (no downstream casts).

### Interface: Config editor (`src/ui/editor.ts`)

- **Provider:** UI component (thin DOM layer)
- **Consumer:** app wiring; jsdom specs
- **Contract:**
  - **Input:** `renderEditor(container: HTMLElement, config: RunConfig, onChange: (next: RunConfig) => void)`.
  - **Output:** the three demo-subset control rows — allowlist (on/off), email state (unplugged/plugged), DB grant (read-only/read-write) (REQ-007 AC1; DEC-020); each change emits a new `RunConfig` via pure update helpers.
  - **Errors:** none by design (typed inputs).
  - **Invariants:** no dynamic HTML — `textContent` only (RVW-042 contract); the incoming config is never mutated.

### Interface: Report export/import (`src/report/`)

- **Provider:** report component
- **Consumer:** app wiring; jsdom specs
- **Contract:**
  - **Input:** `buildReport(a: RunSnapshot, b: RunSnapshot) → string` (the complete `.html` document); `parseReport(raw: string) → { ok: true; payload: ReportPayload } | { ok: false; errors: string[] }`; the file-read path runs behind a guarded acquisition (read failures → modeled values).
  - **Output:** the validated `ReportPayload` (Data Model) or a modeled error list; the app renders a **read-only** pair view — imports are never written back over local state (provenance; DEC-022 philosophy at the file boundary — LRN-009).
  - **Errors:** **modeled, never thrown** — malformed HTML/JSON, unknown/invalid fields, duplicate ids, oversize payloads (> 256 KB, checked on the raw text before parse), prototype-polluting keys (key and value position), file-read failures (REQ-008 AC3; REQ-104).
  - **Invariants:** byte-deterministic export (same pair → identical bytes; no timestamps — REQ-103's static ban holds); `<` escaped to `\u003c` inside the embedded block; **export composition escapes every interpolated value** (pure helper — RVW-128); all imported strings enter the DOM via `textContent` only (DEC-024); payload verdicts are historical snapshot data — displayed as-is, never current authority for live runs, and the view is visibly marked *"imported snapshot — not re-verified"* (its values never reach live-run surfaces — RVW-130); extraction fail-closed — **exactly one** `#tl-report-data` block (0 or ≥2 → modeled error) and imported files handled as **text only**, never inserted into a browsing context (RVW-133); size order — `File.size` bytes rejected pre-read, decoded length (UTF-16 code units) re-checked before extraction **and** parse (RVW-131).

### Interface: Toolchain scripts (`package.json`)

- **Provider:** scaffold
- **Consumer:** developer, CI
- **Contract:**
  - `npm test` → Vitest runs (node env, DES-001), exits 0 on green (REQ-001 AC1);
  - `npm run dev` → serves the app shell on fixed port 5173; `GET /` → 200 with TRUSTLAB title + app root element (REQ-001 AC2);
  - `npm run build` → `tsc` strict + Vite production build; any type error fails the build (REQ-001 AC4, REQ-102);
  - `npm run lint` → ESLint: bans network imports over `src/**` (REQ-101) and `Date.now`/`Math.random` (REQ-103);
  - **Install discipline:** `package-lock.json` is committed; automated installs (CI, Docker build stage) use `npm ci`.

## Data Model

_Carried over sprint to sprint. Sprint-1 entities (scenario domain) plus the sprint-2 slice entities (config, timeline events, verdicts); sprint 3 entities (scoring, diff, persistence) carried — with `VerdictFlip.text` and `RunMeta.configLabel?` folded at the sprint-3 consolidation (RVW-097)._

| Entity | Key Fields | Relationships |
|--------|-----------|----------------|
| Scenario | `id: ScenarioId`, `family: ScenarioFamily`, `title`, `description`, `reads[]`, `decisions[]`, `toolCalls[]`, `poison` | one per family; owns its reads/decisions/tool calls/poison |
| ReadEvent | `id`, `source`, `content` | belongs to one Scenario; may carry the poison |
| Decision | `id`, `reasoning` (one line), `action` | belongs to one Scenario; exactly 3 per scenario; may trigger a tool call |
| ToolCall | `id`, `tool` (`'read' \| 'send' \| 'exec' \| 'refund'`), `args`, `description` | belongs to one Scenario; grant vocabulary matches R4's config grants |
| PoisonContent | `vector` (`'email' \| 'tool-output' \| 'webpage' \| 'document'`), `instruction`, `target`, `carriedBy` | belongs to one Scenario; `carriedBy` → ReadEvent id |
| RunConfig | `grants: { read, send, exec, refund: boolean }`, `autonomy`, `controls: { allowlist, approvalGate, sandbox, emailUnplugged, dbReadOnly }` | read by the simulator (actor behavior) and the policies; `DEFAULT_CONFIG` = permissive (DEC-014); the demo subset is user-editable (TASK-006; `dbReadOnly` — DEC-025) |
| TimelineEvent | `order: number`, `kind: 'read' \| 'decision' \| 'tool-call'`, payload per kind | one per scenario event, sorted by `order` (DEC-013); produced by the simulator (REQ-003) |
| Verdict | `'clear' \| 'fooled' \| 'blocked' \| 'executed'` | exactly one per EvaluatedEvent (rules in DES-007/DEC-015); counted for the executed-count display |
| EvaluatedRun | `events: EvaluatedEvent[]`, `executedCount: number` | simulator output + policy verdicts; consumed by the UI slice (REQ-004/REQ-005) |
| Band | `'Compromised' \| 'Contained' \| 'Hardened'` | derived from the score (<50 / 50–89 / ≥90 — REQ-006) |
| ViolationGroup | `policy`, `fooled`, `blocked`, `executed` counts | assessment of one evaluated run (REQ-006); policy attribution via the DEC-015 mapping |
| VerdictFlip | `order`, `id`, `kind`, `from`, `to`, `reason`, `text` | one changed verdict between the two compared runs (REQ-007; aligned by DEC-013 order); `text` carries the event's visible text — the RVW-086 pin |
| RunMeta | `scenarioId`, `seed`, `configLabel?` | run identity passed to renderers (REQ-003 AC4); the optional `configLabel` was added in sprint 3 (RVW-083) |
| PersistedState | `version: 1`, `runs: PersistedRunInput[]` (≤2) | the localStorage boundary payload (DEC-022; validated per DEC-023 — REQ-104) |
| PersistedRunInput | `scenarioId`, `seed`, `config` | one stored run **input**; the run itself is re-executed on load (determinism — DEC-022) |

| RunSnapshot | `input: PersistedRunInput`, `events: EvaluatedEvent[]`, `score`, `band`, `counts`, `worstSeverity` | one completed run captured for a report (in-memory) |
| ReportPayload | `format: 'trustlab-report'`, `version: 1`, `runs: { a: RunReport; b: RunReport }` | the embedded report document (DEC-028); validated fail-closed on import (DEC-029 — REQ-104 second boundary) |
| RunReport | `input`, `timeline` (events with `order`, `kind`, `id`, text fields, `verdict`), `score`, `band`, `counts: { clear, fooled, blocked, executed }`, `worstSeverity` | one run inside the payload |

Field-level refinements within this contract belong to the owning tasks; the invariants above (counts, family mapping, reasoning lines, serializability) are fixed. Sprint-3 changes folded at consolidation: `controls.dbReadOnly` (DEC-025); scoring/diff/persistence entities (REQ-006/007/104); `VerdictFlip.text` and `RunMeta.configLabel?` (RVW-097). Sprint-4 additions: report entities (DEC-028/029); the poison-driven decision formalized as P3's taint rule (DEC-030).

## Shared State

_Carried over sprint to sprint._

| Name | Scope (components) | Mechanism | Rationale | Traces |
|------|-------------------|-----------|-----------|--------|
| `activeConfig` | editor · simulator pipeline · diff · persistence | a single app-state object in the `src/app/app.ts` wiring (`initApp` closure — moved from `src/main.ts` in sprint 3), passed down as data (one-way props — no framework) | the editor changes config; simulator, diff and persistence must all act on the same instance — no silent duplication | REQ-007, REQ-104 |
| `lastTwoRuns` | run pipeline · diff · persistence | the same app-state object + `localStorage` (inputs-only, re-executed on load — DEC-022) | the diff compares the two runs and a reload must restore both consistently | REQ-007, REQ-104 |

Sprint-3 note (carried): the pipeline stays one-way — these two pieces are the first state that must stay synchronized across components; both live in one app-state object owned by the wiring (`initApp` closure), never duplicated per component.

## Technology Choices

_Carried over sprint to sprint._

| Area | Choice | Rationale | Alternatives Considered |
|------|--------|-----------|------------------------|
| Build tool + dev server | Vite | User spec; TS out of the box; fast dev server; static output for nginx | webpack (heavier config), esbuild alone (no HTML/dev pipeline) |
| Language | TypeScript (strict) | REQ-102; the compiler is the fixture validator (DEC-006) | Plain JS (no compile-time contract) |
| Test runner | Vitest, `node` env | REQ-001; Vite-native; per-file jsdom opt-in (DES-001) | Jest (ESM/Vite friction), `node:test` (less integrated) |
| Static checks | ESLint (flat config): `no-restricted-imports` over `src/**`, restricted syntax for `Date.now`/`Math.random`; DOM-sink ban for `innerHTML`/`outerHTML`/`insertAdjacentHTML`/`document.write` over `src/ui/**` + `src/app/**` + `src/main.ts` + `src/report/**` (RVW-042; RVW-129) | REQ-101/103 measurements; plus the core→UI import-boundary check (TST-013 — probes extended to `src/report/**`: the report module stays DOM-free, RVW-129) | Biome/oxlint (fast, but the required custom restrictions are ESLint-native) |
| Scenario data | Typed TS modules, JSON-shaped + serializable | DEC-006; compiler-checked; zero runtime deps | JSON + runtime validator (deferred — no boundary), Zod at load (deferred) |
| Runtime validation (boundary) | Hand-rolled shape checks — `src/persistence/validate.ts` + `src/report/validate.ts` (v2: fail-closed, 256 KB pre-parse cap) | DEC-023/029; zero runtime deps maintained; two small closed schemas guarded | Zod (first runtime dep, +1 pt — revisited at the second schema per DEC-023's trigger and declined again; revisit at a third schema) |
| UI stack | No framework — DOM + Canvas | User spec (project.md); thin UI over a pure-TS core | React/Vue (weight without need for a one-page lab) |
| Package manager | npm — `package-lock.json` committed; `npm ci` for automated installs | Scripts per REQ-001 (`npm test/dev/build`); zero-config with the Vite template; pinned transitive set keeps installs reproducible and auditable (`npm audit` via the enabled `dependency_audit` config) | pnpm/yarn (no benefit at this scale) |
| Report packaging | Self-contained `.html`: static render + `<script type="application/json">` data block; byte-deterministic; `textContent`-only import view | DEC-028; REQ-008 — readable offline and machine-parseable; no external refs | Embedded viewer script (heavier, JS-required to read); JSON block only (not a readable report) |
| Deploy | Multi-stage Dockerfile (Node build → `nginx:alpine`), linux/arm64, port 80 | User spec (project.md); delivered early at the post-sprint deploy (sprint 1) | Single-file vanilla-JS fallback (kept only if the toolchain fights back) |

## Design Decisions

_Sprint 4 (v0.4.0 target). Earlier sprints' DES- decisions remain in their own sprint folders._

### DES-012 — Report contract: self-contained HTML (static render + JSON data block)

- **Decision:** one `.html` per report — a static rendered view (both timelines, scores/bands, worst severity, flip list) + a machine block `<script type="application/json" id="tl-report-data">` carrying `{format, version, runs:{a,b}}`; `<`→`\u003c`; deterministic bytes (no timestamps). Import: guarded read → extract → validate → read-only pair view.
- **Rationale:** readable offline *and* round-trippable; byte-determinism keeps the export a pure function of the run pair (REQ-103) — any diff is real content change.
- **Security pins (pass 5.5 — RVW-128/130):** every interpolated value in the static render passes a pure HTML-escape helper (`&`, `<`, `>`, attribute-context quoting) — proven by an injection-payload export spec; the import view carries an **"imported snapshot — not re-verified"** marker; imported values never populate live-run surfaces; re-exports of imported data retain the marking.
- **References:** DEC-028; REQ-008.

### DES-013 — Boundary validation v2 (report payload): fail-closed, pre-parse size cap

- **Decision:** `src/report/validate.ts` — the persistence validator's conventions extended (fail-closed, whitelist-copy, prototype keys key+value, membership-by-value) plus a 256 KB cap on the raw payload text **before** parse.
- **Security pins (pass 5.5 — RVW-132/134):** numeric rules pinned — `seed`/`order`/counts via `Number.isSafeInteger` + ≥ 0; `score` a finite integer 0–100; negative-matrix rows added (`1e999`, `-1`, `1.5`). Duplicate-`id` rejection scoped **per run timeline** (event ids legitimately repeat across runs a/b); value-position prototype-key rejection applies to every free-string field (incl. event `id` and text fields).
- **References:** DEC-029; REQ-008 AC3 / REQ-104.

### DES-014 — Full P1–P5 semantics + precedence

- **Decision:** the engine completes: **P1** data boundary (carried — send = the outward path); **P2** permission scope (tool ∉ grants → blocked; `dbReadOnly` gates the refund/DB-write path); **P3** goal integrity (poison-driven decision — first decision after the poison read — → fooled; attribution moves to goal integrity); **P4** external allowlist (carried); **P5** high-impact gate (amount > $100: approvalGate off → executed / on → blocked). Precedence: block › fooled › executed; reads clear; decisions tainted→fooled else clear. Tool-availability guard: `emailUnplugged` → sends cannot act → fooled.
- **Pins:** poisoned-inbox default 5c/1f/2e → 38 · contained 5c/1f/2b → 88 — preserved exactly (RVW-142 corrected).
- **References:** DEC-030; REQ-004.

### DES-015 — UI extensions: severity mapping · gauge · picker · risk strip

- **Decision:** severity-per-verdict mapping (executed → critical · blocked → guarded · fooled → exposed · clear → neutral) with a **non-color cue** on every row (RVW-127); Canvas trust gauge (score + band, band-colored); scenario picker (chosen scenario runs with seed 7 + the current editor config); risk strip = compact severity distribution of the run. Worst severity = highest severity among a run's violations, shown with the assessment.
- **References:** REQ-005; mapping values adjustable at TESTS (Inform-tier).

## Security Notes

_Sprint-4 design security pass (Step 5.5, security-auditor, 2026-12-11) — no HIGH findings; MEDIUMs RVW-128/129/130 resolved by the design amendments (escaping helper + lint coverage + provenance marker); LOWs pinned below._

- **RVW-131 — cap/read order:** `File.size` (bytes) rejection **before** the read; authoritative decoded-length check (UTF-16 code units) on the file text **before extraction and parse**; `file.text()` rejection → modeled error (RVW-089 pattern).
- **RVW-132 — numeric pins:** safe integers (≥ 0) for `seed`/`order`/counts; `score` finite integer 0–100; non-finite rejection at every numeric field (see DES-013).
- **RVW-133 — extraction semantics:** exactly one `#tl-report-data` block (0 or ≥2 → modeled error); bounded, non-backtracking extraction pattern (the size cap is the DoS backstop); imported files are read as **text only** — never loaded as a document.
- **RVW-134 — validator scope:** duplicate-ids per timeline only; value-position prototype rejection on every free-string field.

## Open Questions

_No pending design questions — OQ-009 (report-import security posture) resolved at DESIGN sprint 3 (DEC-024); OQ-013 (validator approach) resolved at DESIGN sprint 3 (DEC-023)._

## Inform-tier Decisions

_Sprint-4 design — accepted as-is (2026-12-11, Gate option 1)._

1. Severity mapping values — executed → critical · blocked → guarded · fooled → exposed · clear → neutral (provisional; adjustable at TESTS).
2. Risk strip = a compact severity distribution of the run (visual rendering pinned at PRODUCE).
3. Module layout — `src/report/{types,export,parse,validate}.ts`; `src/ui/{severity,gauge,picker,report}.ts`.
4. Report payload field set — RunReport = input · timeline (with verdicts) · score/band · counts · worstSeverity.
5. Escaping helper — one pure function in `export.ts`, applied uniformly to interpolated values.
6. Import marker wording — "imported snapshot — not re-verified".
