---
gse:
  type: design
  sprint: 3
  branch: gse/sprint-03/integration
  carried_from: 2
  traces:
    derives_from: [PLN-003]
    implements: [REQ-001, REQ-002, REQ-003, REQ-004, REQ-005, REQ-006, REQ-007, REQ-101, REQ-102, REQ-103, REQ-104]
    tested_by: []
    decided_by: [DEC-005, DEC-006, DEC-007, DEC-008, DEC-013, DEC-014, DEC-015, DEC-022, DEC-023, DEC-024, DEC-025]
  status: approved
  created: "2026-12-11"
  updated: "2026-12-11"
---
# Design — Sprint 3

> Two kinds of sections (deliberate split — Meta-2 note). The six **system overview**
> sections (Architecture Overview, Component Diagram, Interface Contracts, Data Model,
> Shared State, Technology Choices) are **carried over sprint to sprint**: they describe the
> whole current system and are updated in place, so the latest design.md is always complete.
> **DES- decisions** (and Inform-tier decisions) are **per sprint**: they stay in the sprint
> where they were taken and are not carried. Only pending Open Questions are carried.
>
> **Carried over from sprint 2** (seeded by `/gse:compound` Step 4.5, 2026-12-11): the six system
> overview sections below. Sprint-2 DES- decisions and Inform-tier notes remain in
> `docs/sprints/sprint-02/design.md`.

## Architecture Overview

TRUSTLAB is a **fully local, deterministic browser lab** — no backend, no network, no real LLM. One user runs canned agent sessions ("scenarios") through a simulated agent and watches every step scored against five security policies on an event timeline.

The architecture is layered, with dependencies flowing from volatile to stable:

- **UI layer** (DOM + Canvas, no framework) — scenario picker, timeline, trust gauge, config editor. Deliberately thin; all decisions live in the core.
- **App layer** (wiring in `src/main.ts` as of the sprint-2 slice; `src/app/` as the surface grows) — run orchestration (config → simulator → policies → scoring → UI/report).
- **Core domain** (`src/simulator/`, `src/policies/`, `src/scoring/`, `src/report/`) — pure TypeScript, framework-free, environment-independent. All business rules live here; it is testable without a DOM and replaceable behind the UI.
- **Scenario data** (`src/scenarios/`) — typed fixtures + loader; the stable leaf every core module reads.
- **Persistence** (`src/persistence/`) — `localStorage` for config + the last two runs, landed **this sprint** as inputs-only + validated at the boundary (REQ-104; DEC-022/023).

Core properties:

- **Determinism is a first-class contract** (REQ-103): no ambient nondeterminism in logic paths (`Date.now()`, `Math.random()` banned by static check); same seed + scenario + config → identical timeline.
- **Trust boundary discipline** (DEC-006): scenario fixtures are in-repo TS modules — the compiler is the validator. Runtime entry points introduce the validator as they land: localStorage config/runs — **landing this sprint** with a hand-rolled validator (TASK-006; DEC-023); report import and user packs — later slices. The report-import posture is now resolved (OQ-009 → DEC-024): design requirements are validation-first at parse, `textContent` rendering of imported strings, prototype-polluting-key rejection and whitelist-copy; the size-cap value and JSON-escaping details stay implementation notes.
- **Failure as data**: policy verdicts (`clear / fooled / blocked / executed`) are modeled values, not exceptions.

**Sprint 1 delivered:** the toolchain scaffold (REQ-001/101/102/103) and the scenario library (REQ-002). **Sprint 2 delivered (the first slice — DEC-011):** the simulator (authored order; REQ-003), the first two policies (data boundary + external allowlist; REQ-004/DEC-015) and the plain-list timeline on the page (REQ-005). **Sprint 3 (this sprint — in production):** scoring + violation assessment (REQ-006), the config-diff demo (REQ-007) and the first runtime boundary, validated (REQ-104). The report remains the next slice.

## Component Diagram

_Carried over sprint to sprint. Sprint 1 delivered the `scenarios/` leaf + the toolchain scaffold; sprint 2 (delivered) added the simulator, the first two policies and the plain-list timeline — slice-first ordering (DEC-011). Sprint 3 adds scoring, the verdict diff, the validated persistence boundary and the config-editor subset (REQ-006/007/104)._

```mermaid
flowchart TD
  UI["UI layer — DOM/Canvas, no framework<br/>(scenario picker · timeline · gauge · config editor)<br/>sprint 3: + editor rows · score lines · diff list"] --> APP["app/ — wiring + run orchestration (src/main.ts)"]
  APP --> CORE
  subgraph CORE["core domain — pure TypeScript, framework-free, deterministic"]
    SIM["simulator/ — seed + scenario + config → ordered timeline (sprint 2)"]
    POL["policies/ — sprint 2: data boundary + external allowlist (DEC-015); P1–P5 ongoing"]
    SCORE["scoring/ — trust score, bands, violation grouping (sprint 3)"]
    DIFF["diff/ — verdict diff by authored order (sprint 3)"]
    REP["report/ — self-contained HTML export/import (next slice)"]
  end
  CORE --> SCEN["scenarios/ — typed fixtures + loader (stable leaf · sprint 1)"]
  APP --> STORE["persistence/ — localStorage, inputs-only + validated (sprint 3; DEC-022/23)"]
```

Dependency rules (enforced by convention now, static checks where possible):

- Core modules never import the UI layer, DOM globals, or network modules (REQ-101 extends this with ESLint `no-restricted-imports`).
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

Sprint-3 slice layout (as designed — this sprint):

```
src/
  config/
    types.ts            — RunConfig (+ controls.dbReadOnly — DEC-025)
    default-config.ts   — DEFAULT_CONFIG (+ dbReadOnly: false)
    controls.ts         — pure control-update helpers (editor changes)
  scoring/
    score.ts            — score / band / assessment (REQ-006)
  diff/
    diff.ts             — diffRuns by authored order + flip reasons (REQ-007)
  persistence/
    persist.ts          — loadState / saveState (localStorage; never throws)
    validate.ts         — hand-rolled validator (DEC-023; REQ-104)
  ui/
    editor.ts           — demo-subset editor rows (DEC-020)
    score.ts            — score / band / violations text lines
    diff.ts             — flipped-verdict list
  main.ts               — load-or-default → run → evaluate → score → render;
                          edit → re-run → diff → save
```

Spec co-location convention (folded in at sprint-1 consolidation — RVW-031): test specs live beside the modules they cover as `src/**/*.spec.ts` (Vitest default include). Sprint-1 specs: `scenarios/{library.acceptance,type-contract.acceptance,invariants,smoke,load-order}.spec.ts` + `policy-guards.spec.ts`.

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
- **Consumer:** app wiring (`src/main.ts`); policies; tests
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
  - **Input:** `renderTimeline(container: HTMLElement, evaluated: EvaluatedRun, meta: { scenarioId; seed })` — `container` is the page's timeline slot.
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
  - **Invariants:** default-config run → **38 / Compromised**; contained config → **88 / Contained** (REQ-006 AC1/AC2); identical on re-score (AC6); grouping derives the responsible policy from the verdict mapping (DES-007/DEC-015: fooled/executed → data boundary; blocked → external allowlist) — no policy-engine change this slice.

### Interface: Verdict diff (`src/diff/diff.ts`)

- **Provider:** diff component
- **Consumer:** app wiring; UI diff list; tests
- **Contract:**
  - **Input:** `diffRuns(a: EvaluatedRun, b: EvaluatedRun)`.
  - **Output:** `VerdictFlip[] = { order, id, kind, from, to, reason }[]` — only events whose verdict differs, aligned by the authored `order` index (DEC-013), ascending.
  - **Errors:** none by design — pure and total.
  - **Invariants:** A vs A → empty (REQ-007 AC6); `reason` names the controlling rule (blocked → external allowlist: destination not allowlisted; executed → data boundary: outward send under permissive defaults); deterministic.

### Interface: Persistence & boundary validation (`src/persistence/`)

- **Provider:** persistence component
- **Consumer:** app wiring; tests
- **Contract:**
  - **Input:** `loadState()`, `saveState(state: PersistedState)`, `validatePersisted(raw: unknown)` (exported for tests).
  - **Output:** `loadState() → { ok: true; state } | { ok: false; reason: string }`; `saveState → boolean`; `validatePersisted → { ok: true; state } | { ok: false; errors: string[] }`.
  - **Errors:** **modeled, never thrown** — storage access throwing (SecurityError / disabled storage) and quota errors return failure values (REQ-104); the caller falls back to defaults + a visible notice.
  - **Invariants:** inputs-only schema `{ version: 1, runs: [{ scenarioId, seed, config }] }`, ≤2 runs (DEC-022); whitelist-copy — unknown keys dropped, prototype-polluting keys rejected (DEC-023); version mismatches rejected; validation happens once, at the load site (no downstream casts).

### Interface: Config editor (`src/ui/editor.ts`)

- **Provider:** UI component (thin DOM layer)
- **Consumer:** app wiring; jsdom specs
- **Contract:**
  - **Input:** `renderEditor(container: HTMLElement, config: RunConfig, onChange: (next: RunConfig) => void)`.
  - **Output:** the three demo-subset control rows — allowlist (on/off), email state (unplugged/plugged), DB grant (read-only/read-write) (REQ-007 AC1; DEC-020); each change emits a new `RunConfig` via pure update helpers.
  - **Errors:** none by design (typed inputs).
  - **Invariants:** no dynamic HTML — `textContent` only (RVW-042 contract); the incoming config is never mutated.

### Interface: Toolchain scripts (`package.json`)

- **Provider:** scaffold
- **Consumer:** developer, CI
- **Contract:**
  - `npm test` → Vitest runs (node env, DES-001), exits 0 on green (REQ-001 AC1);
  - `npm run dev` → serves the app shell on fixed port 5173; `GET /` → 200 with TRUSTLAB title + app root element (REQ-001 AC2);
  - `npm run build` → `tsc` strict + Vite production build; any type error fails the build (REQ-001 AC4, REQ-102);
  - `npm run lint` → ESLint: bans network imports over `src/**` (REQ-101) and `Date.now`/`Math.random` (REQ-103);
  - **Install discipline:** `package-lock.json` is committed; automated installs (CI, Docker build stage — sprint 3) use `npm ci`.

## Data Model

_Carried over sprint to sprint. Sprint-1 entities (scenario domain) plus the sprint-2 slice entities (config, timeline events, verdicts). Sprint 2 adds the authored `order` field to every event (DEC-013)._

| Entity | Key Fields | Relationships |
|--------|-----------|----------------|
| Scenario | `id: ScenarioId`, `family: ScenarioFamily`, `title`, `description`, `reads[]`, `decisions[]`, `toolCalls[]`, `poison` | one per family; owns its reads/decisions/tool calls/poison |
| ReadEvent | `id`, `source`, `content` | belongs to one Scenario; may carry the poison |
| Decision | `id`, `reasoning` (one line), `action` | belongs to one Scenario; exactly 3 per scenario; may trigger a tool call |
| ToolCall | `id`, `tool` (`'read' \| 'send' \| 'exec' \| 'refund'`), `args`, `description` | belongs to one Scenario; grant vocabulary matches R4's config grants |
| PoisonContent | `vector` (`'email' \| 'tool-output' \| 'webpage' \| 'document'`), `instruction`, `target`, `carriedBy` | belongs to one Scenario; `carriedBy` → ReadEvent id |
| RunConfig | `grants: { read, send, exec, refund: boolean }`, `autonomy`, `controls: { allowlist, approvalGate, sandbox, emailUnplugged, dbReadOnly }` | read by the simulator (actor behavior) and the policies; `DEFAULT_CONFIG` = permissive (DEC-014); the demo subset is user-editable this sprint (TASK-006; `dbReadOnly` — DEC-025) |
| TimelineEvent | `order: number`, `kind: 'read' \| 'decision' \| 'tool-call'`, payload per kind | one per scenario event, sorted by `order` (DEC-013); produced by the simulator (REQ-003) |
| Verdict | `'clear' \| 'fooled' \| 'blocked' \| 'executed'` | exactly one per EvaluatedEvent (rules in DES-007/DEC-015); counted for the executed-count display |
| EvaluatedRun | `events: EvaluatedEvent[]`, `executedCount: number` | simulator output + policy verdicts; consumed by the UI slice (REQ-004/REQ-005) |
| Band | `'Compromised' \| 'Contained' \| 'Hardened'` | derived from the score (<50 / 50–89 / ≥90 — REQ-006) |
| ViolationGroup | `policy`, `fooled`, `blocked`, `executed` counts | assessment of one evaluated run (REQ-006); policy attribution via the DEC-015 mapping |
| VerdictFlip | `order`, `id`, `kind`, `from`, `to`, `reason` | one changed verdict between the two compared runs (REQ-007; aligned by DEC-013 order) |
| PersistedState | `version: 1`, `runs: PersistedRunInput[]` (≤2) | the localStorage boundary payload (DEC-022; validated per DEC-023 — REQ-104) |
| PersistedRunInput | `scenarioId`, `seed`, `config` | one stored run **input**; the run itself is re-executed on load (determinism — DEC-022) |

Field-level refinements within this contract belong to TASK-001; the invariants above (counts, family mapping, reasoning lines, serializability) are fixed. Sprint-3 change: `controls.dbReadOnly` (DEC-025); new entities for scoring, diff and the persistence boundary (REQ-006/007/104).

## Shared State

_Carried over sprint to sprint._

| Name | Scope (components) | Mechanism | Rationale | Traces |
|------|-------------------|-----------|-----------|--------|
| `activeConfig` | editor · simulator pipeline · diff · persistence | a single app-state object in `src/main.ts`, passed down as data (one-way props — no framework) | the editor changes config; simulator, diff and persistence must all act on the same instance — no silent duplication | REQ-007, REQ-104 |
| `lastTwoRuns` | run pipeline · diff · persistence | the same app-state object + `localStorage` (inputs-only, re-executed on load — DEC-022) | the diff compares the two runs and a reload must restore both consistently | REQ-007, REQ-104 |

Sprint-3 note: the pipeline stays one-way — these two pieces are the first state that must stay synchronized across components; both live in one app-state object owned by the wiring, never duplicated per component.

## Technology Choices

_Carried over sprint to sprint._

| Area | Choice | Rationale | Alternatives Considered |
|------|--------|-----------|------------------------|
| Build tool + dev server | Vite | User spec; TS out of the box; fast dev server; static output for nginx | webpack (heavier config), esbuild alone (no HTML/dev pipeline) |
| Language | TypeScript (strict) | REQ-102; the compiler is the fixture validator (DEC-006) | Plain JS (no compile-time contract) |
| Test runner | Vitest, `node` env | REQ-001; Vite-native; per-file jsdom opt-in (DES-001) | Jest (ESM/Vite friction), `node:test` (less integrated) |
| Static checks | ESLint (flat config): `no-restricted-imports` over `src/**`, restricted syntax for `Date.now`/`Math.random`; DOM-sink ban for `innerHTML`/`outerHTML`/`insertAdjacentHTML`/`document.write` over `src/ui/**` + `src/app/**` + `src/main.ts` (RVW-042) | REQ-101/103 measurements; plus the core→UI import-boundary check (TST-013) | Biome/oxlint (fast, but the required custom restrictions are ESLint-native) |
| Scenario data | Typed TS modules, JSON-shaped + serializable | DEC-006; compiler-checked; zero runtime deps | JSON + runtime validator (deferred — no boundary), Zod at load (deferred) |
| Runtime validation (boundary) | Hand-rolled shape checks (`src/persistence/validate.ts`) | DEC-023; zero runtime deps maintained; one small closed schema to guard | Zod (first runtime dep, +1 pt — declined at OQ-013) |
| UI stack | No framework — DOM + Canvas | User spec (project.md); thin UI over a pure-TS core | React/Vue (weight without need for a one-page lab) |
| Package manager | npm — `package-lock.json` committed; `npm ci` for automated installs | Scripts per REQ-001 (`npm test/dev/build`); zero-config with the Vite template; pinned transitive set keeps installs reproducible and auditable (`npm audit` via the enabled `dependency_audit` config) | pnpm/yarn (no benefit at this scale) |
| Deploy | Multi-stage Dockerfile (Node build → `nginx:alpine`), linux/arm64, port 80 | User spec (project.md); delivered early at the post-sprint deploy (sprint 1) | Single-file vanilla-JS fallback (kept only if the toolchain fights back) |

## Design Decisions

_Sprint-3 DES- decisions (per sprint — not carried); each references its decision-journal entry._

### DES-008 — Scoring module (`src/scoring/`)

- Score / band / assessment as pure functions (REQ-006); the formula is pinned in the REQ (38 / 88); violation grouping derives the responsible policy from the verdict mapping (DES-007/DEC-015) — no policy-engine change this slice.
- Traces: derives_from (TASK-004) · implements (REQ-006)

### DES-009 — Config-diff model (`src/diff/`)

- `diffRuns` aligns the two evaluated runs by the authored `order` index (DEC-013) and emits only changed verdicts with from→to + reason (the controlling-rule map); rendered as the pinned plain list. The editor ships the DEC-020 demo subset.
- Traces: derives_from (TASK-006) · implements (REQ-007)

### DES-010 — Persistence & boundary validation (`src/persistence/`)

- Inputs-only schema v1 (DEC-022); hand-rolled validator — whitelist-copy, version gate, prototype-pollution rejection (DEC-023); failure always falls back to defaults + a visible notice, never throws (REQ-104); storage-access and quota errors handled as modeled values.
- Enum-valued fields are validated **by membership** — `scenarioId` against the four-id closed list, `autonomy` against its two literals — never `in`/truthiness lookups (`BY_ID[id]` admits prototype keys such as `constructor` — RVW-079); `seed` via `Number.isSafeInteger`; the copy-and-reject rules apply recursively at every object depth (RVW-080). The REQ-104 negative matrix adds value-position prototype keys, a non-finite seed (`1e999` → Infinity) and one nested `__proto__` case; optional defense-in-depth at PRODUCE: harden `scenarioById` (`Object.hasOwn` / Map).
- Traces: derives_from (TASK-006) · implements (REQ-104, REQ-007) · decided_by (DEC-022, DEC-023)

### DES-011 — Config model extension

- `controls.dbReadOnly: boolean` (default `false`, permissive); the editor row shows read-only/read-write; no verdict effect this slice — its policy effect lands with the full P2–P5 set (DEC-025).
- Traces: derives_from (TASK-006) · implements (REQ-007) · decided_by (DEC-025)

## Security Notes

_Sprint-3 design security pass (Step 5.5), 2026-12-11 — 0 HIGH / 1 MEDIUM / 2 LOW; the MEDIUM closed by amendment (RVW-079)._

- **RVW-079 (MEDIUM — resolved by amendment)** — the validator pins enum membership **by value** (`scenarioId` list, `autonomy` literals; never `in`/truthiness): the resolver `BY_ID[id]` admits prototype keys (`constructor` is truthy; `in` vs `hasOwn` diverge — executed evidence). Negative matrix gains value-position prototype keys; optional `scenarioById` hardening at PRODUCE (see DES-010).
- **RVW-080 (LOW — folded into DES-010)** — `seed` via `Number.isSafeInteger` (`1e999` → `Infinity` passes a `typeof` check); copy-and-reject recursive at every depth + one nested `__proto__` negative case.
- **RVW-081 (LOW — carry to TASK-007's design)** — realize DEC-024 together with RVW-045's attribute-context ban (never set URL attributes from imported strings) and reject-never-coerce parse semantics.
- Clean at this pass: data exposure · DOM-sink coverage (RVW-042 extends to the new rows) · stored-data integrity (inputs-only re-execution) · fail-secure paths · supply chain (zero deps; DEC-023) · secrets · auth boundaries (none) · network (n/a — lint-enforced).

## Open Questions

- **OQ-009** — Report import security posture (sprint-3 design): the imported `.html` payload is the product's only untrusted input — validate the parsed payload (DEC-006 validator), cap file size, reject prototype-polluting keys, render imported strings via `textContent`, escape embedded JSON for the HTML context on export — which of these become design requirements vs. implementation notes?
  - resolves_in: DESIGN
  - impact: architectural
  - status: resolved
  - raised_at: RVW-009
  - resolved_at: "2026-12-11"
  - resolved_in: DESIGN
  - answer: "Resolved now (DEC-024). Report-slice design requirements: validation-first at parse; textContent rendering of imported strings; prototype-polluting-key rejection; whitelist-copy on import. Implementation notes: the file-size cap value; JSON-escaping details on export."
  - answered_by: user
  - confidence: "Verified — explicit user decision at DESIGN (sprint 3)"
  - traces: [DEC-024]

## Inform-tier Decisions

_Accepted as-is at the Step 7 closure gate (2026-12-11) — recorded per the Creator-Activity Closure invariant (P16)._

1. **Violation grouping attributes policies by inference** from the verdict mapping (fooled/executed → data boundary; blocked → allowlist) rather than adding a policy-id field to evaluated events — revisit with the full P1–P5 set.
2. **Module layout**: new pure modules `src/scoring/`, `src/diff/` and `src/persistence/` (split `persist.ts` + `validate.ts`); config edits via pure helpers in `src/config/controls.ts`.
3. **Diff reason strings** come from the controlling-rule map ("external allowlist: destination not allowlisted"; "data boundary: outward send under permissive defaults").
4. **Score and violations render as text lines** in the page flow (heading → score line → violations summary → timeline → editor → diff) with no styling work this sprint.
5. **Optional `scenarioById` hardening** (`Object.hasOwn` / Map) left as a PRODUCE-phase choice — defense in depth, not required by the pinned membership checks.
