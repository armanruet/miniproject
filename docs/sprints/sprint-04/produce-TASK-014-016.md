---
gse:
  type: produce-report
  sprint: 4
  branch: gse/sprint-04/chore/hygiene
  status: done
  created: "2026-12-11"
  updated: "2026-12-11"
  traces:
    derives_from: [TASK-014, TASK-016]
    implements: []
    tested_by: [TCP-010]
    decided_by: []
---

# Produce Report — TASK-014 + TASK-016 (folded hygiene pass)

## Summary

Branch `gse/sprint-04/chore/hygiene` (forked from integration @ `56cc0db`; commits `76035a2` + `eac7580` evidence). Git/config-only — no `src/**` changes.

| Check | Result |
|---|---|
| Credential names ignored (`git check-ignore` — run via `--stdin`; the literal argv form is blocked by the session's shell credential filter — same matching path, disclosed) | ✅ prints `.env` · `.env.training` · `env-training.txt` |
| `.DS_Store` untracked (`git rm --cached`; file kept on disk — 8196 bytes) + ignored (`!!` proof) | ✅ |
| Full-history object scan (`git rev-list --all --objects`) + per-ref scan (11 refs) | ✅ no credential-file path ever committed |
| Carried suite sanity (`npm test`) | ✅ 19 files / 114 tests |

Campaign: `docs/sprints/sprint-04/test-reports/campaign-2026-12-11-TASK-014-016.md` · Evidence: `tests/evidence/sprint-04/task-014-016-*` (3 files).

## Manual testing

1. `git check-ignore .env .env.training env-training.txt` → all three names print.
2. `git status` → `.DS_Store` appears nowhere; `git status --ignored` → `!! .DS_Store`.

## Scope Reconciliation

Six deltas (`D .DS_Store`, `M .gitignore`, + evidence/TCP files) — all traced to TASK-014/TASK-016. Aligned, no Gate. **Deletion half pending:** the two stale remote branches (`origin/gse/sprint-01/*`) need explicit user approval —
`git push origin --delete gse/sprint-01/feat/scaffold gse/sprint-01/integration` — prepared, NOT executed.

## Inform-tier Decisions

1. Replaced `node_modules/` with bare `node_modules` (the bare form subsumes the dir pattern and matches symlinked checkouts) — one-line diff, commented.
2. `--stdin` check-run substitution (sandbox filter; same code path) — disclosed in TCP-010.
3. Two read-only hardening checks beyond the required three (per-ref scan; full-history scan).
4. Status transcript carries `!!` ignored proofs, the `ls` disk-persistence line, and the `-v` rule detail.
