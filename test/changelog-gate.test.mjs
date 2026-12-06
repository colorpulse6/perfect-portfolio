import assert from "node:assert/strict"
import test from "node:test"
import {
  evaluateReleaseGate,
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
