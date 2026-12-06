#!/usr/bin/env node
// Generated from plugin/scripts/check_service_owned_files.ts in majodali/project-orchestrator by vendor_cost_hook.ts (RU-012) - do not edit here; edit the source and re-run.
/**
 * The "Service-owned files untouched" check
 * (.github/workflows/checks.yml): fails when any changed path is one
 * the orchestration service writes (P2-N141), by the one path rule
 * in ./lib/service-owned-paths.ts.
 *
 * Usage: git diff --name-only <base> <head> | check_service_owned_files.ts
 * Reads the changed paths from stdin, one per line (so a changed
 * filename with a space in it survives, unlike argv word-splitting).
 */
import { preflightNodeOrExit } from "./lib/node-preflight.ts";
import { isServiceOwnedPath } from "./lib/service-owned-paths.ts";

preflightNodeOrExit("check_service_owned_files");

async function readStdinLines(): Promise<string[]> {
  let text = "";
  for await (const chunk of process.stdin) text += String(chunk);
  return text.split("\n").filter((line) => line.trim() !== "");
}

async function main(): Promise<number> {
  const changed = await readStdinLines();
  const hit = changed.filter(isServiceOwnedPath);
  if (hit.length > 0) {
    console.log(
      "This pull request changes files only the orchestration service writes:",
    );
    for (const path of hit) console.log(path);
    console.log(
      "Change the plan through the service's tools, under a task. See CLAUDE.md.",
    );
    return 1;
  }
  console.log("No service-owned file is changed.");
  return 0;
}

main().then((code) => process.exit(code));
