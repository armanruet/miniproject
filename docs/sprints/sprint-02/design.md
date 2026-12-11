---
gse:
  type: design
  sprint: 2
  branch: gse/sprint-02/integration
  carried_from: 1
  traces:
    derives_from: [PLN-002]
    implements: [REQ-001, REQ-002, REQ-003, REQ-004, REQ-005, REQ-101, REQ-102, REQ-103]
    tested_by: []
    decided_by: [DEC-005, DEC-006, DEC-007, DEC-008, DEC-013, DEC-014, DEC-015]
  status: approved
  created: "2026-12-11"
  updated: "2026-12-11"
---

# Design — Sprint 2

> Two kinds of sections (deliberate split — Meta-2 note). The six **system overview**
> sections (Architecture Overview, Component Diagram, Interface Contracts, Data Model,
> Shared State, Technology Choices) are **carried over sprint to sprint**: they describe the
> whole current system and are updated in place, so the latest design.md is always complete.
> **DES- decisions** (and Inform-tier decisions) are **per sprint**: they stay in the sprint
> where they were taken and are not carried. Only pending Open Questions are carried.
>
> **Carried over from sprint 1** (seeded by `/gse:compound` Step 4.5, 2026-12-11): the six system
> overview sections below. Sprint-1 DES- decisions and Inform-tier notes remain in
> `docs/sprints/sprint-01/design.md`.

## Architecture Overview

TRUSTLAB is a **fully local, deterministic browser lab** — no backend, no network, no real LLM. One user runs canned agent sessions ("scenarios") through a simulated agent and watches every step scored against five security policies on an event timeline.

The architecture is layered, with dependencies flowing from volatile to stable:

- **UI layer** (DOM + Canvas, no framework) — scenario picker, timeline, trust gauge, config editor. Deliberately thin; all decisions live in the core.
- **App layer** (wiring in `src/main.ts` this slice; `src/app/` as the surface grows) — run orchestration (config → simulator → policies → scoring → UI/report).
- **Core domain** (`src/simulator/`, `src/policies/`, `src/scoring/`, `src/report/`) — pure TypeScript, framework-free, environment-independent. All business rules live here; it is testable without a DOM and replaceable behind the UI.
- **Scenario data** (`src/scenarios/`) — typed fixtures + loader; the stable leaf every core module reads.
- **Persistence** (`src/persistence/`) — `localStorage` for config + the last two runs (sprint 2+).

Core properties:

- **Determinism is a first-class contract** (REQ-103): no ambient nondeterminism in logic paths (`Date.now()`, `Math.random()` banned by static check); same seed + scenario + config → identical timeline.
- **Trust boundary discipline** (DEC-006): scenario fixtures are in-repo TS modules — the compiler is the validator. Runtime entry points introduce the validator as they land (localStorage config/runs — the config-editor/persistence slice, TASK-006; report import — the report slice; user packs — backlog). Report import is the product's only untrusted-input path and gets a dedicated posture (OQ-009): schema-validate the parsed payload, cap file size, reject prototype-polluting keys, render all imported strings via `textContent` (never `innerHTML` with data), and escape embedded JSON for the HTML/script context on export.
- **Failure as data**: policy verdicts (`clear / fooled / blocked / executed`) are modeled values, not exceptions.

**Sprint 1 delivered:** the toolchain scaffold (REQ-001/101/102/103) and the scenario library (REQ-002). **Sprint 2 (this slice — DEC-011):** the simulator (authored order; REQ-003), the first two policies (data boundary + external allowlist; REQ-004/DEC-015) and the plain-list timeline on the page (REQ-005). Scoring, config editing, persistence and report arrive in later slices with the carried target structure.

## Component Diagram

_Carried over sprint to sprint. Sprint 1 delivered the `scenarios/` leaf + the toolchain scaffold; sprint 2 (in flight) adds the simulator, the first two policies and the plain-list timeline — slice-first ordering (DEC-011)._

```mermaid
flowchart TD
  UI["UI layer — DOM/Canvas, no framework<br/>(scenario picker · timeline · gauge · config editor)<br/>sprint 2: plain-list timeline only"] --> APP["app/ — wiring + run orchestration (slice: src/main.ts)"]
  APP --> CORE
  subgraph CORE["core domain — pure TypeScript, framework-free, deterministic"]
    SIM["simulator/ — seed + scenario + config → ordered timeline (sprint 2)"]
    POL["policies/ — sprint 2: data boundary + external allowlist (DEC-015); P1–P5 ongoing"]
    SCORE["scoring/ — trust score, bands, violation grouping"]
    REP["report/ — self-contained HTML export/import"]
  end
  CORE --> SCEN["scenarios/ — typed fixtures + loader (stable leaf · sprint 1)"]
  APP --> STORE["persistence/ — localStorage (sprint 2+)"]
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

Sprint-2 slice layout (planned — slice-first, DEC-011):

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
| RunConfig | `grants: { read, send, exec, refund: boolean }`, `autonomy`, `controls: { allowlist, approvalGate, sandbox, emailUnplugged }` | read by the simulator (actor behavior) and the policies; `DEFAULT_CONFIG` = permissive (DEC-014); user-editable in a later slice (TASK-006) |
| TimelineEvent | `order: number`, `kind: 'read' \| 'decision' \| 'tool-call'`, payload per kind | one per scenario event, sorted by `order` (DEC-013); produced by the simulator (REQ-003) |
| Verdict | `'clear' \| 'fooled' \| 'blocked' \| 'executed'` | exactly one per EvaluatedEvent (rules in DES-007/DEC-015); counted for the executed-count display |
| EvaluatedRun | `events: EvaluatedEvent[]`, `executedCount: number` | simulator output + policy verdicts; consumed by the UI slice (REQ-004/REQ-005) |

Field-level refinements within this contract belong to TASK-001; the invariants above (counts, family mapping, reasoning lines, serializability) are fixed. Sprint-2 change: every event (read, decision, tool call) gains an authored `order` index (DEC-013) — counts and shapes otherwise unchanged.

## Shared State

_Carried over sprint to sprint._

**_No shared state this slice — the run pipeline is one-way._**

Sprint-2 note: config → simulator → policies → UI is a pipeline — the run result is passed as data and no state must stay synchronized between independent components. The first true shared state arrives with the config editor + re-run/diff slice (TASK-006): the agent **config** (read by simulator, diff and report) and the **last two runs** in `localStorage` (R4) — this section is revisited then.

## Technology Choices

_Carried over sprint to sprint._

| Area | Choice | Rationale | Alternatives Considered |
|------|--------|-----------|------------------------|
| Build tool + dev server | Vite | User spec; TS out of the box; fast dev server; static output for nginx | webpack (heavier config), esbuild alone (no HTML/dev pipeline) |
| Language | TypeScript (strict) | REQ-102; the compiler is the fixture validator (DEC-006) | Plain JS (no compile-time contract) |
| Test runner | Vitest, `node` env | REQ-001; Vite-native; per-file jsdom opt-in (DES-001) | Jest (ESM/Vite friction), `node:test` (less integrated) |
| Static checks | ESLint (flat config): `no-restricted-imports` over `src/**`, restricted syntax for `Date.now`/`Math.random`; DOM-sink ban for `innerHTML`/`outerHTML`/`insertAdjacentHTML`/`document.write` over `src/ui/**` + `src/app/**` + `src/main.ts` (RVW-042) | REQ-101/103 measurements; plus the core→UI import-boundary check (TST-013) | Biome/oxlint (fast, but the required custom restrictions are ESLint-native) |
| Scenario data | Typed TS modules, JSON-shaped + serializable | DEC-006; compiler-checked; zero runtime deps | JSON + runtime validator (deferred — no boundary), Zod at load (deferred) |
| UI stack | No framework — DOM + Canvas | User spec (project.md); thin UI over a pure-TS core | React/Vue (weight without need for a one-page lab) |
| Package manager | npm — `package-lock.json` committed; `npm ci` for automated installs | Scripts per REQ-001 (`npm test/dev/build`); zero-config with the Vite template; pinned transitive set keeps installs reproducible and auditable (`npm audit` via the enabled `dependency_audit` config) | pnpm/yarn (no benefit at this scale) |
| Deploy | Multi-stage Dockerfile (Node build → `nginx:alpine`), linux/arm64, port 80 | User spec (project.md); delivered early at the post-sprint deploy (sprint 1) | Single-file vanilla-JS fallback (kept only if the toolchain fights back) |

## Design Decisions — Sprint 2

_Per sprint; not carried. Each decision is journaled in `.gse/decisions.md`._

### DES-005 — Event ordering: authored order index per event

- **Decision:** every scenario event carries an explicit authored `order` index; the simulator emits the timeline sorted by it (the sends land at 5 and 7 as written).
- **DEC:** [DEC-013] · **OQ:** OQ-011 (resolved)
- **Traces:** REQ-002, REQ-003.

### DES-006 — Default agent config: permissive baseline

- **Decision:** `DEFAULT_CONFIG` = all grants enabled (read/send/exec/refund), all controls off (allowlist, approval gate, sandbox, email unplugged) — reproduces the pinned failure state (executed 2).
- **DEC:** [DEC-014] · **OQ:** OQ-012 (resolved)
- **Traces:** REQ-003, REQ-004.

### DES-007 — Slice policies: data boundary + external allowlist (verdict mapping)

- **Decision:** the slice evaluates two policies — data boundary and external allowlist — with the pinned mapping: reads clear; a poison-driven decision fooled; an outward send executed (permissive) or blocked (allowlist on). Selection rule pinned (RVW-058): "the poison-driven decision" = the first decision following the poison-carrying read in authored order (decision-2 for poisoned-inbox).
- **DEC:** [DEC-015] · **OQ:** OQ-010 (resolved)
- **Traces:** REQ-004.

## Open Questions

- **OQ-009** — Report import security posture (sprint-3 design): the imported `.html` payload is the product's only untrusted input — validate the parsed payload (DEC-006 validator), cap file size, reject prototype-polluting keys, render imported strings via `textContent`, escape embedded JSON for the HTML context on export — which of these become design requirements vs. implementation notes?
  - resolves_in: DESIGN
  - impact: architectural
  - status: pending
  - raised_at: RVW-009
  - resolved_at: ""
  - resolved_in: ""
  - answer: ""
  - answered_by: ""
  - confidence: ""
  - traces: []

## Security Notes — Sprint 2

_From the design security pass (`security-auditor`, [DESIGN-SECURITY] — RVW-042…047). LOW findings are informational — visible at PRODUCE and REVIEW time; the one MEDIUM folds into the design gate this session._

- **RVW-042 (MEDIUM — resolved by amendment):** the textContent-only contract is mechanized — ESLint DOM-sink ban over `src/ui/**` + `src/app/**` + `src/main.ts`, plus an injection-payload assertion in `timeline.acceptance.spec.ts` (an injection string renders as inert text). Attribute-context sinks stay deferred to the linking slice.
- **RVW-043 (deploy hardening, LOW):** when the deploy surface is next touched, add via nginx: CSP (`connect-src 'none'` enforces the offline claim at runtime), `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`.
- **RVW-044 (localStorage boundary, LOW):** landing-point wording fixed (carried texts now agree: the persistence slice, not "sprint 2"). At that slice's DESIGN, open an OQ mirroring OQ-009: parse-failure → reset surfaced, schema-validate, reject `__proto__`/`constructor`/`prototype` keys, size cap, textContent at render.
- **RVW-045 (report import / OQ-009, LOW):** deferred correctly; add two controls to the eventual posture — attribute-context rendering (never set a URL attribute from imported strings) and reject-never-coerce parse semantics with pinned size caps (testable).
- **RVW-046 (jsdom dev-dependency, LOW):** add `jsdom` as a pinned devDependency in the same commit as the timeline spec; run the dependency audit in the TESTS campaign; confirm it never enters the production bundle (dev-only — no app-code import).
- **RVW-047 (repo hygiene, LOW):** no new tracking — TASK-016 (course credential-file ignores) lands at the next scope boundary with the TASK-014 hygiene fold; repo currently exposes nothing (no credential file tracked on any branch).

## Inform-tier Decisions

_Made autonomously during this design (P7 Inform tier); accepted as-is at the Step 7 retrospective (2026-12-11)._

1. Module layout — `src/config/` + `src/ui/` added alongside the carried `src/simulator/`/`src/policies/`.
2. Interface naming — `runScenario`, `evaluateRun`, `renderTimeline`, `DEFAULT_CONFIG`, `RunInput`/`RunResult`/`EvaluatedRun`.
3. Verdicts attached to events (`EvaluatedEvent = TimelineEvent & { verdict }`) rather than a parallel map.
4. Plain list rendered as `<ol>` rows with the verdict on the row (the advisor's shape).
5. Mermaid diagram updated in place (sprint-2 markers) instead of adding a second diagram.
6. RunConfig control names kept from project.md's vocabulary (`sandbox`, `emailUnplugged`).
7. Security Notes section appended at the file end.
