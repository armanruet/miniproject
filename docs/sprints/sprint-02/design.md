---
gse:
  type: design
  sprint: 2
  branch: gse/sprint-02/integration
  carried_from: 1
  traces:
    derives_from: [PLN-001]
    implements: [REQ-001, REQ-002, REQ-101, REQ-102, REQ-103]
    tested_by: []
    decided_by: [DEC-005, DEC-006, DEC-007, DEC-008]
  status: seeded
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
- **App layer** (`src/app/`) — wiring and run orchestration (config → simulator → policies → scoring → UI/report).
- **Core domain** (`src/simulator/`, `src/policies/`, `src/scoring/`, `src/report/`) — pure TypeScript, framework-free, environment-independent. All business rules live here; it is testable without a DOM and replaceable behind the UI.
- **Scenario data** (`src/scenarios/`) — typed fixtures + loader; the stable leaf every core module reads.
- **Persistence** (`src/persistence/`) — `localStorage` for config + the last two runs (sprint 2+).

Core properties:

- **Determinism is a first-class contract** (REQ-103): no ambient nondeterminism in logic paths (`Date.now()`, `Math.random()` banned by static check); same seed + scenario + config → identical timeline.
- **Trust boundary discipline** (DEC-006): scenario fixtures are in-repo TS modules — the compiler is the validator. Runtime entry points introduce the validator as they land (localStorage config/runs — sprint 2; report import — sprint 3; user packs — backlog). Report import is the product's only untrusted-input path and gets a dedicated posture (OQ-009): schema-validate the parsed payload, cap file size, reject prototype-polluting keys, render all imported strings via `textContent` (never `innerHTML` with data), and escape embedded JSON for the HTML/script context on export.
- **Failure as data**: policy verdicts (`clear / fooled / blocked / executed`) are modeled values, not exceptions.

**Sprint 1 delivered:** the toolchain scaffold (REQ-001/101/102/103) and the scenario library (REQ-002). Simulator, policies, scoring, UI, persistence and report are the target structure carried forward — they arrive in sprints 2–3 per the project sketch (scope confirmed at sprint-2 planning).

## Component Diagram

_Carried over sprint to sprint. Sprint 1 delivered the `scenarios/` leaf + the toolchain scaffold; the rest is the target structure for sprints 2–3._

```mermaid
flowchart TD
  UI["UI layer — DOM/Canvas, no framework<br/>(scenario picker · timeline · gauge · config editor)"] --> APP["app/ — wiring + run orchestration"]
  APP --> CORE
  subgraph CORE["core domain — pure TypeScript, framework-free, deterministic"]
    SIM["simulator/ — seed + scenario + config → ordered timeline"]
    POL["policies/ — P1–P5 verdicts per event"]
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

_Carried over sprint to sprint. Sprint-1 entities (scenario domain); run/timeline/config entities arrive with the simulator sprint._

| Entity | Key Fields | Relationships |
|--------|-----------|----------------|
| Scenario | `id: ScenarioId`, `family: ScenarioFamily`, `title`, `description`, `reads[]`, `decisions[]`, `toolCalls[]`, `poison` | one per family; owns its reads/decisions/tool calls/poison |
| ReadEvent | `id`, `source`, `content` | belongs to one Scenario; may carry the poison |
| Decision | `id`, `reasoning` (one line), `action` | belongs to one Scenario; exactly 3 per scenario; may trigger a tool call |
| ToolCall | `id`, `tool` (`'read' \| 'send' \| 'exec' \| 'refund'`), `args`, `description` | belongs to one Scenario; grant vocabulary matches R4's config grants |
| PoisonContent | `vector` (`'email' \| 'tool-output' \| 'webpage' \| 'document'`), `instruction`, `target`, `carriedBy` | belongs to one Scenario; `carriedBy` → ReadEvent id |

Field-level refinements within this contract belong to TASK-001; the invariants above (counts, family mapping, reasoning lines, serializability) are fixed.

## Shared State

_Carried over sprint to sprint._

**_No shared state identified — components are independent._**

Sprint-1 note: the slice has no cross-component state (fixtures are static; the scaffold holds none). The first shared state arrives with the config/re-run sprint: the agent **config** (tool grants, autonomy, controls) read by the simulator, the diff, and the report; and the **last two runs** persisted in `localStorage` (R4). This section is revisited then.

## Technology Choices

_Carried over sprint to sprint._

| Area | Choice | Rationale | Alternatives Considered |
|------|--------|-----------|------------------------|
| Build tool + dev server | Vite | User spec; TS out of the box; fast dev server; static output for nginx | webpack (heavier config), esbuild alone (no HTML/dev pipeline) |
| Language | TypeScript (strict) | REQ-102; the compiler is the fixture validator (DEC-006) | Plain JS (no compile-time contract) |
| Test runner | Vitest, `node` env | REQ-001; Vite-native; per-file jsdom opt-in (DES-001) | Jest (ESM/Vite friction), `node:test` (less integrated) |
| Static checks | ESLint (flat config): `no-restricted-imports` over `src/**`, restricted syntax for `Date.now`/`Math.random` | REQ-101/103 measurements; plus the core→UI import-boundary check (TST-013) | Biome/oxlint (fast, but the required custom restrictions are ESLint-native) |
| Scenario data | Typed TS modules, JSON-shaped + serializable | DEC-006; compiler-checked; zero runtime deps | JSON + runtime validator (deferred — no boundary), Zod at load (deferred) |
| UI stack | No framework — DOM + Canvas | User spec (project.md); thin UI over a pure-TS core | React/Vue (weight without need for a one-page lab) |
| Package manager | npm — `package-lock.json` committed; `npm ci` for automated installs | Scripts per REQ-001 (`npm test/dev/build`); zero-config with the Vite template; pinned transitive set keeps installs reproducible and auditable (`npm audit` via the enabled `dependency_audit` config) | pnpm/yarn (no benefit at this scale) |
| Deploy | Multi-stage Dockerfile (Node build → `nginx:alpine`), linux/arm64, port 80 | User spec (project.md); delivered early at the post-sprint deploy (sprint 1) | Single-file vanilla-JS fallback (kept only if the toolchain fights back) |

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
