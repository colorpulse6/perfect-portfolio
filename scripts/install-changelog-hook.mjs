#!/usr/bin/env node
import { execFileSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const HOOK_MARKER = "# portfolio-changelog-gate-v1"

const HOOK_BODY = `#!/bin/sh
${HOOK_MARKER}
# Blocks pushing master when visitor-facing site updates lack a changelog entry.
# Bypass explicitly with SKIP_CHANGELOG_GATE=1 or a "Changelog: skip (<reason>)" commit trailer.

if [ "\${SKIP_CHANGELOG_GATE:-0}" = "1" ]; then
  exit 0
fi

REPO_ROOT="$(git rev-parse --show-toplevel)"
GATE_SCRIPT="$REPO_ROOT/scripts/check-changelog-gate.mjs"

if [ ! -f "$GATE_SCRIPT" ]; then
  exit 0
fi

while read -r local_ref local_sha remote_ref remote_sha; do
  if [ "$remote_ref" = "refs/heads/master" ] && [ "$local_sha" != "0000000000000000000000000000000000000000" ]; then
    node "$GATE_SCRIPT" --base "$remote_sha" --head "$local_sha" --warn-cross-project || exit 1
  fi
done

exit 0
`

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const commonGitDir = execFileSync("git", ["-C", rootDir, "rev-parse", "--git-common-dir"], { encoding: "utf8" }).trim()
const resolvedGitDir = path.isAbsolute(commonGitDir) ? commonGitDir : path.resolve(rootDir, commonGitDir)
const hookPath = path.join(resolvedGitDir, "hooks", "pre-push")

if (fs.existsSync(hookPath)) {
  const existing = fs.readFileSync(hookPath, "utf8")
  if (!existing.includes(HOOK_MARKER)) {
    console.error(`Existing pre-push hook at ${hookPath} was not created by install-changelog-hook.mjs; leaving it untouched.`)
    process.exit(1)
  }
}

fs.mkdirSync(path.dirname(hookPath), { recursive: true })
fs.writeFileSync(hookPath, HOOK_BODY, { mode: 0o755 })
fs.chmodSync(hookPath, 0o755)
console.log(`Installed pre-push changelog gate hook at ${hookPath}`)
