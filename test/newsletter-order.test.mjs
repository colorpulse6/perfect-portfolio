import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"

test("the newsletter page breaks date ties by issue number", () => {
  const page = readFileSync(new URL("../src/pages/newsletter.tsx", import.meta.url), "utf8")
  assert.match(page, /sort: \[\{ frontmatter: \{ date: DESC \} \}, \{ frontmatter: \{ issue: DESC \} \}\]/)
})
