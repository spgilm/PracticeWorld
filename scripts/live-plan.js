"use strict";
/**
 * Which commit the live site should be on, for the Live site workflow. Writes `sha` and `let_go` for the next step, or
 * nothing when there is nothing to check yet. Read-only.
 */
const fs = require("node:fs");
const { execFileSync } = require("node:child_process");
const PATIENCE = 30 * 60 * 1000;

/**
 * @param {{event:string,run:{sha:string,finished:string}|null,since:string[],now:number}} facts `run` is the newest commit that
 *   passed, and `since` holds the messages of the commits after it.
 * @returns {{sha:string,letGo:boolean}|{why:string}} `letGo` means: say it isn't live yet, but don't fail.
 */
function plan({ event, run, since, now }) {
  if (!run) return { why: "No commit has passed its checks yet." };
  // Saved pictures and voices don't start checks. Any other newer commit is still being checked and will replace this one.
  if (since.some(message => !message.includes("[skip ci]")))
    return { why: "A newer commit is being checked. It will replace " + run.sha + "." };
  return { sha: run.sha, letGo: event === "workflow_run" || now - Date.parse(run.finished) < PATIENCE };
}
/** Finds the newest commit that passed the checks and what came after it, then writes which commit to check. */
function main() {
  /** Runs a command and gives back what it says. */
  const out = (command, args) => execFileSync(command, args, { encoding: "utf8" }).trim(),
    asked = "repos/" + process.env.GITHUB_REPOSITORY + "/actions/workflows/test.yml/runs?branch=main&status=success&event=push&per_page=1",
    [newest] = JSON.parse(out("gh", ["api", asked])).workflow_runs,
    run = newest ? { sha: newest.head_sha, finished: newest.updated_at } : null,
    since = run
      ? out("git", ["log", "--format=%s", run.sha + "..origin/main"])
          .split("\n")
          .filter(Boolean)
      : [],
    found = plan({ event: process.env.GITHUB_EVENT_NAME, run, since, now: Date.now() });
  if (found.why) console.log(found.why);
  else fs.appendFileSync(process.env.GITHUB_OUTPUT, "sha=" + found.sha + "\nlet_go=" + found.letGo + "\n");
}
module.exports = { plan, PATIENCE };
if (require.main === module) main();
