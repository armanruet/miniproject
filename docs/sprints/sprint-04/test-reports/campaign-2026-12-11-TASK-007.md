---
gse:
  id: TCP-007
  type: test-campaign
  sprint: 4
  branch: gse/sprint-04/feat/report-export
  traces:
    implements: [REQ-008]
    derives_from: [TASK-007]
  created: "2026-12-11"
---

# Test Campaign TCP-007 — Sprint 4 / TASK-007

**Scope:** canonical run for TASK-007 (report export/import — one self-contained `.html` (static render + `#tl-report-data` block), the fail-closed validator v2 with the 256 KB pre-parse cap, the read-only marked import view; TST-043…052 + the TST-013/TST-027 scope amendments over `src/report/**`).
**Environment:** Node v26.7.0 · npm 12.2.0 · vite 8.4.2 · typescript 6.0.3 · vitest 5.1.2 · @vitest/coverage-v8 5.1.2 · eslint 10.16.0 · jsdom 31.2.0 (dev-only).
**Run:** 2026-12-11, ~14:17Z (local 15:17, UTC+1), branch `gse/sprint-04/feat/report-export` (worktree `.worktrees/sprint-04-feat-report-export`, forked from `gse/sprint-04/integration` @ `56cc0db`), code HEAD `1a93c5a` (evidence: this commit).

## Summary

- Executed: **24 files / 162 in-suite specs** — 116 carried (the sprint-1..3 suites incl. the 2 new `policy-guards` probes) + **48 new for TASK-007** (5 new spec files, 46 tests: TST-043…052 + the export-wiring acceptance; + 2 amended TST-013/TST-027 firing probes in `src/policy-guards.spec.ts`).
- Passed: **162/162 (100 %)**; `npm run lint` exit 0; `tsc --noEmit` + `npm run build` exit 0 (`dist/assets/index-*.js` 32.27 kB).
- Failed: 0.
- Coverage (v8 over imported `src/**`): statements **97.59 %** (650/666) · branches **89.53 %** (291/325) — gate 60 % **pass**. New modules: `src/report/export.ts` **100 % stmts / 100 % branches** · `src/report/parse.ts` **96.43 % / 91.67 %** · `src/report/validate.ts` **99.22 % / 97.78 %** · `src/report/types.ts` 100 % · `src/ui/report.ts` **100 % stmts / 72.73 % branches** · `src/app/app.ts` 93.33 % / 76.71 %.
- Firing checks (LRN-006 protocol): the TST-013/TST-027 `src/report/**` scope amendments proven RED→GREEN — with `src/report/**` removed from the ESLint config all 4 report probes escape the lint (4 failed / 17 passed); restored → 21/21 green (`task-007-firing-tst-013-report-{RED,GREEN}.txt`).
- ATDD: acceptance specs (TST-043/045/051 + the export-wiring case) were committed failing first (`3832c75`) — replay transcript `task-007-atdd-failing-transcript.txt` (see Notes for its evidence-hygiene caveat).

## Results per test

| TST | What it checks | Result | Evidence |
|-----|----------------|--------|----------|
| TST-043 | Export builds one self-contained report — static render + exactly one block, no external refs, block parses; edges: identical runs, empty diff | ✅ (5 tests) | `task-007-npm-test.txt` (report.acceptance.spec.ts) |
| TST-044 | Byte-determinism — same pair → identical bytes; large-timeline + unicode edges | ✅ (3 tests) | `task-007-npm-test.txt` (export.spec.ts) |
| TST-045 | Import round-trips both timelines exactly — verdicts, counts, scores, worst severity, event-for-event; single-run pair; all four verdicts across the pair | ✅ (3 tests) | `task-007-npm-test.txt` (report.acceptance.spec.ts) |
| TST-046 | Malformed matrix rejected, modeled — non-objects, truncated shapes, bad enums, `1e999`/`-1`/`1.5`/`NaN`, duplicate id per timeline, whitelist-copy; no coercion | ✅ (6 tests) | `task-007-npm-test.txt` (validate.spec.ts) |
| TST-047 | Prototype keys key+value position — `__proto__`/`constructor` keys at payload+nested depth, value position on every free-string field (incl. event `id`), `toString` as scenarioId; no over-rejection | ✅ (4 tests) | `task-007-npm-test.txt` (validate.spec.ts) |
| TST-048 | Extraction fail-closed, text-only — 0/≥2 blocks, commented-block counting, unterminated, raw-`</script>` tamper, nested-sequence round-trip, no browsing-context surfaces in the modules | ✅ (9 tests) | `task-007-npm-test.txt` (parse.spec.ts) |
| TST-049 | Size cap order — `File.size` pre-read rejection (spy: never read), inclusive byte cap, multi-byte edge, decoded-length re-check before extraction+parse, read failure modeled | ✅ (5 tests) | `task-007-npm-test.txt` (parse.spec.ts) |
| TST-050 | Escaping spec (injection payload) — escaped `&lt;`/`&amp;`/`&quot;` in text + config label, raw sinks absent, block `<`-free with `\u003c`, structure intact | ✅ (3 tests) | `task-007-npm-test.txt` (export.spec.ts) |
| TST-051 | Import read-only + marked — marker adjacent to controls, storage untouched, live surfaces unaffected, hostile-string probe inert, oversize/malformed rejection feedback (plain, names ≤ 256 KB), re-export retains marking | ✅ (5 tests) | `task-007-npm-test.txt` (ui/report.acceptance.spec.ts) |
| TST-052 | Payload carries both runs' inputs — deep-equality + re-execution reproduces the timelines; non-default seed/config edge | ✅ (2 tests) | `task-007-npm-test.txt` (export.spec.ts) |
| (AC1 wiring) | Export control downloads the report of the current pair (stubbed URL API + anchor click) | ✅ (1 test) | `task-007-npm-test.txt` (ui/report.acceptance.spec.ts) |
| TST-013 (amended) | Core boundary over `src/report` — static + dynamic import probes, DOM globals; firing RED→GREEN | ✅ lint exit 0; RED 4 f/17 p → GREEN 21/21 | `task-007-firing-tst-013-report-{RED,GREEN}.txt` |
| TST-027 (amended) | DOM-sink ban over `src/report` — sink probe fires; source scan sees the report modules | ✅ (probes + scan) | `task-007-firing-tst-013-report-{RED,GREEN}.txt`, `task-007-lint.txt` |
| TST-001…042 + TASK-019 (carried) | Sprint-1..3 suites and the worktree-discovery exclusion intact | ✅ | `task-007-npm-test.txt` |

## Failures

_None._

## Evidence

Raw transcripts: [`tests/evidence/sprint-04/`](../../../../tests/evidence/sprint-04/) (11 files).

| File | What it pins |
|------|--------------|
| `task-007-npm-test.txt` | 24 files / 162 tests — all green (canonical run, code HEAD `1a93c5a`) |
| `task-007-coverage.txt` | the v8 console coverage (project-wide 97.59 % stmts) |
| `task-007-coverage-final.json` + `task-007-coverage-per-file.txt` | the authoritative JSON + the computed per-file table for `src/report/*`, `src/ui/report.ts`, `src/app/app.ts` |
| `task-007-suite-per-file.json` | vitest JSON report — per-file test counts (machine-readable) |
| `task-007-lint.txt` · `task-007-build.txt` | exit 0 (eslint · tsc+vite) |
| `task-007-atdd-failing-transcript.txt` | the frozen pre-implementation fail (see caveat below) |
| `task-007-firing-tst-013-report-RED.txt` / `-GREEN.txt` | the scope-amendment firing check (policy-guards spec only, not a full run) |

**Evidence-hygiene (LRN-010) caveats:** (1) the ATDD transcript covers **0 executed tests** — both spec files failed to load ("Failed to resolve import" — the modules did not exist yet); that is the expected ATDD pre-implementation state (§3.1), not a pass rate. (2) The firing transcripts cover the single `policy-guards.spec.ts` spec (21 tests), run against a temporarily modified ESLint config (restored; `git diff` clean afterwards) — they are not full-suite runs. (3) Coverage percentages cover the modules the suite imports under this run; `src/main.ts` (entry shell) and the TASK-005 PREVIEW placeholders are exercised by build/dev, not in-suite (unchanged from sprints 2–3).

## Coverage

| Module | Coverage | Note |
|--------|----------|------|
| `src/report/export.ts` | **100 % stmts / 100 % branches** | ★ the export — escaping helper, render, block serialization, determinism |
| `src/report/validate.ts` | **99.22 % stmts / 97.78 % branches** | ★ the boundary — full negative matrices; uncovered arm: the `runs.b` rejection path (line 247) — REVIEW candidate |
| `src/report/parse.ts` | **96.43 % stmts / 91.67 % branches** | ★ extraction + size order; uncovered arm: the validator-errors relay (line 56) — REVIEW candidate |
| `src/report/types.ts` | 100 % stmts | format/version/block constants |
| `src/ui/report.ts` | **100 % stmts / 72.73 % branches** | the import view; uncovered arms are defensive negatives (no-file change event, pairLabel absent, feedback node missing) — REVIEW candidates |
| `src/app/app.ts` | 93.33 % stmts / 76.71 % branches | wiring; uncovered arms: the `window.localStorage` success path (carried), the read-failure feedback variant, the post-import full re-render path — REVIEW candidates |
| carried modules | 70.6–100 % stmts | unchanged from TCP-005/006 (diff.ts 70.6 % carried) |

Coverage gate: 60 % — **pass**.

## Requirements Coverage

| REQ ID | Test Cases | Status |
|--------|------------|--------|
| REQ-008 | TST-043 (AC1) + wiring · TST-045/TST-051 (AC2) · TST-046…049 + TST-051 (AC3) · TST-052 (AC4) | ✅ full — all four ACs |
| REQ-104 | TST-046…049 (second boundary: report import) + TST-051 rejection path | ✅ full |
| REQ-101/103 | TST-013/TST-027 amendments (`src/report/**`) + lint exit 0 (no network, no ambient nondeterminism — the export stays timestamp-free) | ✅ standing |
| REQ-001/002/005/006/007 (carried) | carried suites re-run green | ✅ standing |

## Risk Coverage

| Risk Area | Test Depth | Confidence |
|-----------|------------|------------|
| Extraction fail-closed (0/≥2 blocks, tampered closer, text-only) | TST-048 | high |
| Size order (pre-read byte cap, decoded re-check, read failures) | TST-049 + TST-051 | high |
| Validator fail-closed (proto key+value, numerics, enums, dup-per-timeline, whitelist) | TST-046/047 | high |
| Export escaping (every interpolated value; block `<`-free) | TST-050 | high |
| Byte-determinism (no timestamps; stable key order) | TST-044 (+ lint static ban) | high |
| Round-trip fidelity (verdicts/counts/scores/inputs; re-execution) | TST-045/052 | high |
| Import view safety (marker, read-only, hostile payload inert, plain rejection) | TST-051 | high |

## Notes

- **ATDD:** acceptance specs were committed failing first (`3832c75`; transcript above). The implementation (`1a93c5a`) turned them green. **One mechanical amendment to the frozen acceptance spec, documented for REVIEW:** `vi.fn(() => 'blob:mock')` → `vi.fn((_blob: Blob) => 'blob:mock')` — the zero-arity mock made the spec's own `mock.calls[0][0]` access a TS tuple error (build would fail); the stub ignores the argument, so observable behaviour is identical (the sprint-3 TASK-006 precedent pattern of a documented, behaviour-identical amendment).
- **Pinned obligations executed:** RVW-128 (escaping helper on every interpolated value), RVW-129 (lint scopes + firing probes over `src/report/**`), RVW-130 (marker, read-only, no live-surface population, re-export marking), RVW-131 (size order), RVW-132 (numeric pins), RVW-133 (exact-one-block, non-backtracking scan, text-only), RVW-134 (dup ids per timeline; value-position proto on every free-string field incl. event `id`), RVW-135/136/141 (inline plain feedback naming ≤ 256 KB; marker rendered adjacent; focus/live-region announce; final copy without "(preview)"), RVW-145 (hostile-string import-view probe).
- **Inform-tier choices (P7, this production):** (1) single-run export self-pairs (a = b = the current run) so the control is always functional — matches TST-043's identical-runs edge; (2) `RunSnapshot.configLabel?` carries the app's run vocabulary into the static render (the pinned payload schema is untouched); (3) the report-local severity mapping mirrors `src/ui/severity.ts` (the core→UI lint boundary forbids importing it — duplication flagged for REVIEW); (4) a final ESLint object re-states the union for `src/report/**` because flat-config last-wins would otherwise drop the core-boundary dynamic-import check.
- **Scope notes:** the full RVW-140 page order (picker before timeline; gauge closing the run block) lands with TASK-005 — TASK-007 keeps the report terminal and the feedback adjacent to its control. The "re-export retains the marking" contract is proven at the `buildReport(..., { imported: true })` level (no UI affordance re-exports imported data in this slice — REVIEW question). The branch was forked at `56cc0db`; the reviewed `preview.md`/`test-strategy.md` (TST-043…052, RVW-142…149) live on `main`'s checkout — this campaign references those reviewed declarations.
- **Deferred:** E2E/visual (still deferred — `testing.visual.enabled: false`); the REVIEW-candidate uncovered arms listed in Coverage (deepening is TASK-008's "report round-trip" suite).
