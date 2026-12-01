import test from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"

test("writing opens a known story from the URL hash and listens for hash changes", () => {
  const source = readFileSync(new URL("../src/pages/writing.tsx", import.meta.url), "utf8")
  assert.match(source, /storyFromHash/)
  assert.match(source, /window\.location\.hash/)
  assert.match(source, /addEventListener\("hashchange"/)
  assert.match(source, /removeEventListener\("hashchange"/)
})

test("writing keeps story history, focus, and reduced-motion reading intact", () => {
  const source = readFileSync(new URL("../src/pages/writing.tsx", import.meta.url), "utf8")

  assert.match(source, /window\.history\.pushState/)
  assert.doesNotMatch(source, /window\.history\.replaceState/)
  assert.match(source, /readerTitleRef\.current\?\.focus\(\{ preventScroll: true \}\)/)
  assert.match(source, /data-story-slug=/)
  assert.match(source, /prefers-reduced-motion: reduce/)
})
