---
gse:
  type: design
  sprint: 1
  branch: gse/sprint-01/integration
  traces:
    derives_from: [PLN-001]            # sprint plan that scheduled this design work
    implements: [REQ-001, REQ-002, REQ-101, REQ-102, REQ-103]
    tested_by: []
    decided_by: [DEC-005, DEC-006, DEC-007, DEC-008]
  status: approved
  created: "2026-12-10"
  updated: "2026-12-10"
---

# Design — Sprint 1

> Two kinds of sections (deliberate split — Meta-2 note). The six **system overview**
> sections (Architecture Overview, Component Diagram, Interface Contracts, Data Model,
> Shared State, Technology Choices) are **carried over sprint to sprint**: they describe the
> whole current system and are updated in place, so the latest design.md is always complete.
> **DES- decisions** (and Inform-tier decisions) are **per sprint**: they stay in the sprint
> where they were taken and are not carried. Only pending Open Questions are carried.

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

**Sprint 1 scope:** the toolchain scaffold (REQ-001/101/102/103) and the scenario library (REQ-002). Simulator, policies, scoring, UI, persistence and report are the target structure carried forward — they arrive in later sprints (2–3 per the project sketch).

## Design Decisions

_Per sprint — the DES- decisions taken in this sprint (not carried to the next sprint)._

### DES-001 — Vitest environment: node default, jsdom opt-in per file

- **Context:** REQ-001's test path; sprint-1 logic modules are pure TypeScript with no DOM. DOM/Canvas tests arrive with the UI sprint. Resolved from OQ-007 at the Step 0 gate.
- **Options Considered:**
  1. `node` default with per-file jsdom opt-in — fast, dependency-light; future DOM specs declare `@vitest-environment jsdom` per file.
  2. `jsdom` as the global default — browser globals everywhere; heavier dependency, slower suite for pure logic.
- **Decision:** `node` default; jsdom opt-in per file.
- **Rationale:** The sprint's test targets are environment-independent pure modules; the per-file override covers future UI specs without a config migration.
- **Trade-offs:** DOM specs must declare their environment explicitly; no jsdom available implicitly — an intentional nudge to keep core specs DOM-free.
- **Implements:** REQ-001
- **Decision record:** DEC-005
- **Status:** accepted

### DES-002 — Scenario data: compile-time types only (no runtime validator)

- **Context:** REQ-002 AC2/AC3; OQ-008 resolved at the Step 0 gate — fixtures are in-repo TS modules, so no data crosses a runtime trust boundary in this slice.
- **Options Considered:**
  1. Compile-time TS types only — compiler enforces fixture shape; zero runtime code/deps.
  2. Hand-rolled runtime validator at load — satisfies a load-time error contract literally; adds validation code for data that cannot arrive at runtime.
  3. Library runtime validator (e.g., Zod) — powerful and familiar; adds an external dependency before a boundary exists.
- **Decision:** Compile-time TS types only. AC3 re-scoped to a build-time contract: an invalid fixture fails `tsc` naming the fixture's file and the offending field.
- **Rationale:** The compiler already guarantees the shape for in-repo fixtures; a runtime validator only earns its place where data crosses a boundary (localStorage, report import, user packs).
- **Trade-offs:** No runtime guard today — the first boundary moment must add validation (DEC-006 review trigger). AC3's guarantee moved from load time to build time.
- **Implements:** REQ-002
- **Decision record:** DEC-006
- **Status:** accepted

### DES-003 — Scenario branch depth: 3 config-reading decisions per scenario

- **Context:** OQ-003 resolved at the Step 0 gate; sets authoring depth and config sensitivity for all four fixtures.
- **Options Considered:**
  1. 3 per scenario (project-note start value) — matches the poisoned-inbox pinned shape; enough surface for config flips to change outcomes.
  2. Fewer (1–2) — leaner authoring; less config sensitivity.
  3. More (4+) — richer branching; more authored content and scripting risk.
- **Decision:** 3 config-reading decision points per scenario.
- **Rationale:** Matches REQ-002 AC4's pinned 3 decisions; gives the demo's "flip a switch → verdicts change" moment enough surface; bounds authoring for four fixtures.
- **Trade-offs:** Uniform depth may under/over-fit an individual scenario; revisited after playtests (DEC-007 review trigger).
- **Implements:** REQ-002
- **Decision record:** DEC-007
- **Status:** accepted

### DES-004 — Timeline detail: one reasoning line per decision

- **Context:** OQ-004 resolved at the Step 0 gate; shapes the decision data model, simulator event emission, and timeline rendering.
- **Options Considered:**
  1. One reasoning line per decision — richer teaching ("watch it decide"); one authored line per decision.
  2. Actions + verdicts only — terser timeline; leaner fixtures; reasoning implicit.
- **Decision:** Every decision carries a one-line authored reasoning string.
- **Rationale:** The lab's core teaching moment is watching the agent decide; reasoning text makes fooled-vs-executed legible and feeds the future diff/report.
- **Trade-offs:** Extra authored content per fixture (~3 lines per scenario); timeline density managed at UI design time.
- **Implements:** REQ-002
- **Decision record:** DEC-008
- **Status:** accepted

## Component Diagram

_Carried over sprint to sprint. Sprint 1 delivers the highlighted leaf (`scenarios/`) + the toolchain scaffold; the rest is the target structure for sprints 2–3._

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

Sprint-1 file layout:

```
src/
  scenarios/
    types.ts          — Scenario, ScenarioId, ScenarioFamily, ReadEvent, Decision, ToolCall, PoisonContent
    fixtures/
      poisoned-inbox.ts
      supply-chain.ts
      refund.ts
      marketplace.ts
    index.ts          — SCENARIOS, scenarioById
  main.ts             — app entry shell (renders a placeholder for the sprint)
```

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
| Static checks | ESLint (flat config): `no-restricted-imports` over `src/**`, restricted syntax for `Date.now`/`Math.random` | REQ-101/103 measurements; plus a planned core→UI import-boundary check (flagged for /gse:tests) | Biome/oxlint (fast, but the required custom restrictions are ESLint-native) |
| Scenario data | Typed TS modules, JSON-shaped + serializable | DEC-006; compiler-checked; zero runtime deps | JSON + runtime validator (deferred — no boundary), Zod at load (deferred) |
| UI stack | No framework — DOM + Canvas | User spec (project.md); thin UI over a pure-TS core | React/Vue (weight without need for a one-page lab) |
| Package manager | npm — `package-lock.json` committed; `npm ci` for automated installs | Scripts per REQ-001 (`npm test/dev/build`); zero-config with the Vite template; pinned transitive set keeps installs reproducible and auditable (`npm audit` via the enabled `dependency_audit` config) | pnpm/yarn (no benefit at this scale) |
| Deploy | Multi-stage Dockerfile (Node build → `nginx:alpine`), linux/arm64, port 80 | User spec (project.md); sprint 3 task | Single-file vanilla-JS fallback (kept only if the toolchain fights back) |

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

## Inform-tier Decisions

> Low-risk autonomous decisions made during design (Step 7 closure).
> Each was individually below the Gate threshold (P7). Reviewed as a batch
> at activity closure — the user can promote any to a Gate decision.

- Module layout `src/scenarios/{types.ts, fixtures/, index.ts}` + `src/main.ts` shell — follows project.md's module list.
- Fixtures as plain, JSON-shaped data (no functions/class instances) — keeps export/report paths open.
- Public API: `SCENARIOS` + total `scenarioById` — no error path (closed union; DEC-006).
- Data-model field names (`ReadEvent.source/content` · `Decision.reasoning/action` · `ToolCall.tool/args/description` · `PoisonContent.vector/instruction/target/carriedBy`) — contract baseline; TASK-001 may refine within it.
- `readonly` on the public `SCENARIOS` export — immutability by default.
- Mermaid for the component diagram (vs ASCII).
- No `configSensitive` flag on `Decision` — the 3 decisions per scenario ARE the config-reading points (authoring invariant, not a data field).

## Security Notes

_Appended by the Step 5.5 security design pass (2026-12-10). 0 HIGH / 3 MEDIUM / 3 LOW — the three MEDIUM findings were applied as amendments before approval (DEC-006 trigger extension, OQ-009, dependency-integrity discipline). LOW findings below are informational, for visibility at PRODUCE and REVIEW._

- **RVW-011 [LOW]** — Deploy (sprint 3, TASK-009): pin base images (digest or exact version), prefer the unprivileged nginx variant (or set `USER`), keep the runtime stage asset-only. *(OWASP A06/A05)*
- **RVW-012 [LOW]** — The "JSON-serializable" fixture invariant is unenforced: add a per-fixture round-trip assertion in TASK-008 scope — `expect(JSON.parse(JSON.stringify(fixture))).toStrictEqual(fixture)` (also catches class instances / `undefined`-valued fields). *(OWASP A08)*
- **RVW-013 [LOW]** — The network-import ban (`no-restricted-imports`) misses bare globals: extend the lint (TASK-010) with `no-restricted-globals`/`no-restricted-syntax` for `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource` — the same pass can close REQ-103's `new Date()`/`performance.now()` blind spots. *(OWASP A04)*
