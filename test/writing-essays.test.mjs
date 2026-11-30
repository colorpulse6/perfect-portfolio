import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"
import { ESSAYS } from "../src/components/scroll/data/content.ts"

const source = readFileSync(new URL("../src/pages/writing.tsx", import.meta.url), "utf8")

test("writing publishes the shared Medium essays as accessible external collection items", () => {
  assert.ok(ESSAYS.length > 0)
  assert.match(source, /import\s*{\s*ESSAYS\s*}\s*from\s*["']\.\.\/components\/scroll\/data\/content["']/)
  assert.match(source, /<h2[^>]*>Essays on Medium<\/h2>/)
  assert.match(source, /ESSAYS\.map\(essay\s*=>/)
  assert.match(source, /href=\{essay\.link\}/)
  assert.match(source, /"@type":\s*"Article"/)
  assert.match(source, /items:\s*\[\.\.\.writingWorks,\s*\.\.\.essayWorks\]/)
})
