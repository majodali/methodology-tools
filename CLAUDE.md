# CLAUDE.md

## Methodology — binding

This project follows majodali/methodology v1.5.0 as declared in
docs/classification.md. That file strictly defines this project's
document lifecycles and workflows. Read it before any work; nothing
in this file or under .claude/ overrides it.

Classification: C1 / S0 / component-library / package-registry
Deviations: K-003 (the Backlog is the single source of progress
truth), recorded in docs/classification.md for the state-file import

## Reporting and writing — cached from W-008; do not edit here

Reports to the human owner carry four parts, in this order:

1. **Asks** — the decisions and actions requested of the reader.
2. **What is already covered** — the parts of the deliverable that
   encode decisions the conversation already settled.
3. **What changed** — the parts that are new, each with a named
   pointer into the deliverable and what to review there.
4. **Terms introduced** — each term the report or its deliverable
   uses with a meaning that neither the methodology vocabulary nor
   the project's vocabulary defines, with one sentence giving its
   meaning. The asks request its ratification or striking.

State an empty part; never drop it. In the parts' order: "No asks",
"We already covered everything in the document", "The content is all
new", "No terms introduced".

Lead with the outcome or the decision needed, never with the process
that produced it. Write short, direct sentences, one idea each. Cut
clauses that add tone but not content: dramatic accumulation,
aphorism, suspense. Name every identifier you cite.

Authority: majodali/methodology W-008 (reports map their
deliverables), the P- rules, and its style guide. This block is a
cache — amend it upstream, never here.

## How work is taken here — the task loop

This project's plan is `orchestration/state.json`, the state file,
and it is the progress truth (the K-003 deviation,
docs/classification.md). The orchestration service
(majodali/project-orchestrator-service, enlisted in `.mcp.json`) is
its only writer. Work on a plan node goes through the service's task
loop: `task_next`, `task_open`, `task_close`. The one page on it is
[how we work](https://github.com/majodali/project-orchestrator/blob/main/docs/process/how-we-work.md)
in majodali/project-orchestrator, which coordinates this project.

- Claim with `task_open` before any write. The service refuses a
  change to a node or a decision that is not under an open task.
- Work on a branch and open a pull request. Never merge it: the
  service merges a task's pull request when the result is accepted.
- These files are the service's alone. Never edit them, by hand or
  in a pull request:
  - `orchestration/state.json`
  - the journal, `orchestration/journal/YYYY-MM.jsonl`, and
    `orchestration/journal.jsonl` as the frozen record
  - `docs/plan-register.md`, `docs/plan.md` and `docs/backlog.md`,
    which are renderings of the state file
- There is no git-only fallback. When the service cannot be reached,
  stop and tell the person. Never edit the state file by hand.

`npm ci` then `npm run check` runs `plan-state check` over the state
file. `npm run render` rewrites the three renderings from it, to see
what the service would write; never commit its result.
