// Generated from plugin/scripts/lib/service-owned-paths.ts in majodali/project-orchestrator by vendor_cost_hook.ts (RU-012) - do not edit here; edit the source and re-run.
/**
 * Whether checks.yml's "Service-owned files untouched" guard must
 * fail on a path (P2-N141): a hand edit to a file the orchestration
 * service writes.
 *
 * The path rule is taken from one place, the service's own allowlist
 * (project-orchestrator-service, src/model/store.ts: `isWritablePath`,
 * `STATE_PATH`, `REGISTER_PATH`, `PLAN_PATH`, `BACKLOG_PATH` and the
 * monthly `JOURNAL_FILE_PATTERN`) at this repository's pin
 * (package.json) — readable here since `isWritablePath` is exported
 * and this repository already depends on the package. It is widened
 * by exactly one path the allowlist itself does not carry:
 * `FROZEN_JOURNAL_PATH` (orchestration/journal.jsonl), the
 * pre-P2-N133 journal the service no longer writes but still owns as
 * a frozen record — `isWritablePath` excludes it on purpose
 * (store.js: "never written again"), so using it alone would let a
 * hand edit to the frozen journal through.
 */
import {
  FROZEN_JOURNAL_PATH,
  isWritablePath,
} from "project-orchestrator-service/dist/model/store.js";

export function isServiceOwnedPath(path: string): boolean {
  return path === FROZEN_JOURNAL_PATH || isWritablePath(path);
}
