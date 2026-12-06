import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import test from "node:test"
import { fileURLToPath } from "node:url"
import {
  evaluateReleaseGate,
  isValidIsoDate,
  validateChangelogEntry,
} from "../scripts/check-changelog-gate.mjs"

const VALID_ENTRY = `---
title: "Portfolio: Example Release"
date: "2026-12-06"
type: "update"
link: "/"
cta: "Explore"
status: "live"
featured: false
project: "Web"
---

Added a clear visitor-facing improvement to the portfolio site.
`

test("validateChangelogEntry accepts a well-formed entry", () => {
  const result = validateChangelogEntry("content/changelog/example.md", VALID_ENTRY)
  assert.deepEqual(result.errors, [])
  assert.deepEqual(result.warnings, [])
})

test("validateChangelogEntry rejects em-dashes and invalid dates", () => {
  const bad = VALID_ENTRY.replace("2026-12-06", "2026-13-40").replace("improvement", "improvement — big")
  const result = validateChangelogEntry("content/changelog/bad.md", bad)
  assert.ok(result.errors.some(e => /invalid ISO date/i.test(e)))
  assert.ok(result.errors.some(e => /em-dashes/i.test(e)))
})

test("validateChangelogEntry rejects featured entries without media", () => {
  const bad = VALID_ENTRY.replace("featured: false", "featured: true")
  const result = validateChangelogEntry("content/changelog/bad.md", bad)
  assert.ok(result.errors.some(e => /media/i.test(e)))
})

test("release gate flags visitor-facing feature changes without a changelog entry", () => {
  const result = evaluateReleaseGate({
    changedFiles: ["src/pages/index.tsx", "src/components/music/MusicBar.tsx"],
    addedFiles: ["src/components/music/MusicBar.tsx"],
    commitMessages: ["feat: add persistent music bar"],
  })
  assert.equal(result.status, "fail")
  assert.equal(result.reason, "missing-changelog-entry")
})

test("release gate passes when a valid changelog entry is included", () => {
  const result = evaluateReleaseGate({
    changedFiles: ["src/pages/index.tsx", "content/changelog/example.md"],
    addedFiles: ["content/changelog/example.md"],
    commitMessages: ["feat: add example feature"],
    entryContents: { "content/changelog/example.md": VALID_ENTRY },
  })
  assert.equal(result.status, "pass")
})

test("release gate passes when Changelog: skip trailer is present", () => {
  const result = evaluateReleaseGate({
    changedFiles: ["src/pages/index.tsx"],
    commitMessages: ["fix: tighten padding on mobile\n\nChangelog: skip (minor spacing fix)"],
  })
  assert.equal(result.status, "pass")
  assert.match(result.reason, /skipped/i)
})

test("release gate passes for docs, tests, newsletters, and pure chore/refactor commits", () => {
  assert.equal(
    evaluateReleaseGate({
      changedFiles: ["docs/backlog.md", "content/newsletter/2026-W49/index.md", "test/example.test.mjs"],
      commitMessages: ["newsletter: issue #21"],
    }).status,
    "pass"
  )

  assert.equal(
    evaluateReleaseGate({
      changedFiles: ["src/helpers/routes.ts"],
      commitMessages: ["refactor: extract route matcher"],
    }).status,
    "pass"
  )
})

test("isValidIsoDate and validateChangelogEntry reject impossible rollover dates like 2026-02-30", () => {
  assert.equal(isValidIsoDate("2026-02-28"), true)
  assert.equal(isValidIsoDate("2026-02-30"), false)
  assert.equal(isValidIsoDate("2026-04-31"), false)

  const rollover = VALID_ENTRY.replace("2026-12-06", "2026-02-30")
  const result = validateChangelogEntry("content/changelog/rollover.md", rollover)
  assert.ok(result.errors.some(e => /invalid ISO date/i.test(e)))
})

test("deleting a changelog entry does not satisfy the gate for visitor-facing changes", () => {
  const result = evaluateReleaseGate({
    changedFiles: ["src/pages/index.tsx", "content/changelog/old.md"],
    deletedFiles: ["content/changelog/old.md"],
    commitMessages: ["feat: rework home hero and remove old log"],
    entryContents: {},
  })
  assert.equal(result.status, "fail")
  assert.equal(result.reason, "missing-changelog-entry")
})

test("CLI gate validates committed snapshot rather than unstaged working tree edits", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "changelog-gate-test-"))
  const gateSrc = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "scripts", "check-changelog-gate.mjs")
  try {
    execFileSync("git", ["init", "-b", "master"], { cwd: tmp, stdio: "ignore" })
    execFileSync("git", ["config", "user.email", "test@example.com"], { cwd: tmp })
    execFileSync("git", ["config", "user.name", "Test"], { cwd: tmp })
    fs.mkdirSync(path.join(tmp, "scripts"), { recursive: true })
    fs.mkdirSync(path.join(tmp, "content", "changelog"), { recursive: true })
    fs.mkdirSync(path.join(tmp, "src", "pages"), { recursive: true })
    fs.copyFileSync(gateSrc, path.join(tmp, "scripts", "check-changelog-gate.mjs"))
    fs.writeFileSync(path.join(tmp, "src", "pages", "index.tsx"), "export default () => null\n")
    execFileSync("git", ["add", "."], { cwd: tmp })
    execFileSync("git", ["commit", "-m", "init"], { cwd: tmp, stdio: "ignore" })
    const baseSha = execFileSync("git", ["rev-parse", "HEAD"], { cwd: tmp, encoding: "utf8" }).trim()

    // Commit a bad changelog entry (em-dash), then fix it ONLY in the working tree.
    fs.writeFileSync(path.join(tmp, "src", "pages", "index.tsx"), "export default () => 1\n")
    fs.writeFileSync(path.join(tmp, "content", "changelog", "bad.md"), VALID_ENTRY.replace("improvement", "improvement — bad"))
    execFileSync("git", ["add", "."], { cwd: tmp })
    execFileSync("git", ["commit", "-m", "feat: update page with bad entry"], { cwd: tmp, stdio: "ignore" })
    const headSha = execFileSync("git", ["rev-parse", "HEAD"], { cwd: tmp, encoding: "utf8" }).trim()
    fs.writeFileSync(path.join(tmp, "content", "changelog", "bad.md"), VALID_ENTRY)

    assert.throws(
      () =>
        execFileSync(
          process.execPath,
          [path.join(tmp, "scripts", "check-changelog-gate.mjs"), "--base", baseSha, "--head", headSha],
          { cwd: tmp, stdio: "pipe" }
        ),
      /em-dashes/i
    )
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true })
  }
})

