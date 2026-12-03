# Classification

The binding declaration for `majodali/methodology-tools`. Field
definitions and omission defaults: the
[methodology vocabulary](https://github.com/majodali/methodology/blob/main/docs/vocabulary.md).

- **C-tier**: C1
- **Pinned methodology version**: 1.6.0 (compliance target; migrated
  from 1.5.0 on 2026-10-28 — v1.6.0 carries one migration note, the
  amended W-008 bootstrap block, which this repo's `CLAUDE.md` now
  carries verbatim)
- **S-level**: S0
- **Type**: component/library
- **Target**: package registry
- **Workflow**: none declared (⇒ `deployed` is false)
- **Family**: methodology (member) — lead:
  [majodali/methodology](https://github.com/majodali/methodology),
  whose corpus and change process this project follows and whose
  Portfolio register carries the family's Families section

## Deviation register

- **K-003 (the Backlog is the single source of progress truth)** —
  recorded 2026-11-18, when majodali/project-orchestrator's node
  P4-N045 imported this project's hand-written Backlog into
  `orchestration/state.json` with `plan-state import`. Amended
  2026-12-03 (majodali/project-orchestrator's node P2-N181) for an
  orchestrated project: this project's work is taken through the
  orchestration service's task loop, so its state file,
  `orchestration/state.json`, is the progress truth, and
  [docs/backlog.md](backlog.md) is a rendering of it, written by the
  orchestration service and never by hand. The hand-written Backlog,
  frozen at the import, is archived at
  [docs/archive/backlog.md](archive/backlog.md). The service is the
  only writer of the state file, the journal under
  `orchestration/journal/`, and the three renderings
  [docs/plan-register.md](plan-register.md),
  [docs/plan.md](plan.md) and [docs/backlog.md](backlog.md).

## Custom definitions

No custom definitions.
