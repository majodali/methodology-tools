// Generated from plugin/scripts/lib/cloud-install.ts in majodali/project-orchestrator by vendor_cost_hook.ts (RU-012) - do not edit here; edit the source and re-run.
/**
 * Dependencies for a cloud session (owner, 2026-11-13). A cloud
 * session starts on a fresh clone with nothing installed, so the
 * session start hook could not read the plan there and showed no
 * summary. In a cloud session, and only there, the hook installs this
 * repository's dependencies first when they are missing.
 *
 * Only in a cloud session, on purpose. On the person's own machine an
 * install is theirs to run: it is slow, it changes their checkout, and
 * on Windows `npm` is `npm.cmd`, which a process cannot start without
 * a shell. A cloud container is Linux, is thrown away after the
 * session, and has no person to run the install before the hook.
 *
 * Kept apart from the hook so that the decision is tested without
 * running an install.
 *
 * A package present but older than the pin used to pass `needsInstall`
 * unnoticed (it tested only whether the service's entry file existed),
 * so every script that loaded it ran against a stale copy — not just
 * `check` and `render` (P2-N218, P2-N228). `needsInstall` now compares
 * the exact commit each side resolved to, read from the two lockfiles
 * with no network call; a missing or unreadable record is never
 * assumed to match (criterion 2, docs/plans/p2-n218-copies-current-spec.md).
 */

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

/** The key both lockfiles record the service package under. */
const SERVICE_PACKAGE_KEY = "node_modules/project-orchestrator-service";

/** What the hook needs from the world, replaceable in a test. */
export interface InstallDeps {
  exists: (file: string) => boolean;
  /** Reads a text file; null when it cannot be read (missing or not
   * readable) — never thrown. */
  readFile: (file: string) => string | null;
  /** Runs `npm ci` in `dir`; throws when it fails. */
  install: (dir: string) => void;
}

export type InstallResult =
  /** Nothing to do: not a checkout that can be installed, or the
   * installed package already matches the pin. */
  | { kind: "not-needed" }
  | { kind: "installed" }
  | { kind: "failed"; why: string }
  /** Outside a cloud session: the hook does not install, so this
   * names what it found instead (criterion 1). Either commit is null
   * when its lockfile's record could not be read. */
  | { kind: "mismatched"; installed: string | null; pinned: string | null };

/** Claude Code sets this in a cloud session, and nowhere else. */
export function isCloudSession(env: NodeJS.ProcessEnv): boolean {
  return env.CLAUDE_CODE_REMOTE === "true";
}

/** The commit a lockfile's own record of the service package resolves
 * to, or null when the file is missing, unreadable, not JSON, or
 * carries no such record. Reads only; makes no network call. */
function resolvedCommit(
  file: string,
  readFile: InstallDeps["readFile"],
): string | null {
  const text = readFile(file);
  if (text === null) return null;
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return null;
  }
  const packages = (data as { packages?: Record<string, unknown> }).packages;
  const entry = packages?.[SERVICE_PACKAGE_KEY] as
    { resolved?: unknown } | undefined;
  const resolved = entry?.resolved;
  if (typeof resolved !== "string") return null;
  const hash = resolved.slice(resolved.indexOf("#") + 1);
  return hash === "" ? null : hash;
}

/** The commit `package-lock.json` pins the service package to. */
export function pinnedCommit(
  root: string,
  readFile: InstallDeps["readFile"],
): string | null {
  return resolvedCommit(path.join(root, "package-lock.json"), readFile);
}

/** The commit actually installed at `root`, from
 * `node_modules/.package-lock.json` — what `npm ci` itself last
 * resolved, not `package.json`'s intent. */
export function installedCommit(
  root: string,
  readFile: InstallDeps["readFile"],
): string | null {
  return resolvedCommit(
    path.join(root, "node_modules", ".package-lock.json"),
    readFile,
  );
}

/** Whether `root` is a checkout whose installed service package is
 * not the pinned commit: missing, unreadable, or a different commit
 * from the pin — never assumed to match. */
export function needsInstall(
  root: string,
  deps: Pick<InstallDeps, "exists" | "readFile">,
): boolean {
  if (
    !deps.exists(path.join(root, "package.json")) ||
    !deps.exists(path.join(root, "package-lock.json"))
  )
    return false;
  const pinned = pinnedCommit(root, deps.readFile);
  const installed = installedCommit(root, deps.readFile);
  return pinned === null || installed === null || pinned !== installed;
}

const realDeps: InstallDeps = {
  exists: existsSync,
  readFile: (file) => {
    try {
      return readFileSync(file, "utf8");
    } catch {
      return null;
    }
  },
  install: (dir) => {
    // Output discarded: the hook's stdout carries one JSON object and
    // nothing else. The limit sits under the hook's own timeout in
    // .claude/settings.json, so a slow install ends here, with a
    // message, and not in a cancelled hook.
    execFileSync("npm", ["ci", "--no-audit", "--no-fund"], {
      cwd: dir,
      stdio: ["ignore", "ignore", "pipe"],
      encoding: "utf8",
      timeout: 240_000,
    });
  },
};

/** Installs the dependencies of the checkout at `root` when this is a
 * cloud session and the installed service package is not the pinned
 * commit. Outside a cloud session it never installs (that is the
 * person's own to run); where the package is mismatched there, it
 * answers `mismatched` so the caller can name both commits on screen
 * instead of running a script against a stale copy unnoticed. Never
 * throws. */
export function installForCloud(
  env: NodeJS.ProcessEnv,
  root: string,
  deps: InstallDeps = realDeps,
): InstallResult {
  if (!needsInstall(root, deps)) return { kind: "not-needed" };
  if (!isCloudSession(env)) {
    return {
      kind: "mismatched",
      installed: installedCommit(root, deps.readFile),
      pinned: pinnedCommit(root, deps.readFile),
    };
  }
  try {
    deps.install(root);
  } catch (err: unknown) {
    const text = err instanceof Error ? err.message : String(err);
    return { kind: "failed", why: text.split("\n")[0] ?? text };
  }
  return needsInstall(root, deps)
    ? {
        kind: "failed",
        why: "`npm ci` finished, but the installed commit still does not match the pin",
      }
    : { kind: "installed" };
}
