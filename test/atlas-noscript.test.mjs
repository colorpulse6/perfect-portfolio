import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"

const page = readFileSync(new URL("../src/pages/atlas.tsx", import.meta.url), "utf8")
const css = readFileSync(new URL("../src/pages/atlas.css", import.meta.url), "utf8")

test("Atlas provides only current content destinations when scripts are unavailable", () => {
  const fallback = page.match(/<noscript>([\s\S]*?)<\/noscript>/)?.[1] || ""

  assert.match(fallback, /className="atlas-static"/)
  assert.match(fallback, /href="\/#projects"/)
  assert.match(fallback, /href="\/#essays"/)
  assert.match(fallback, /href="\/writing\/"/)
  assert.doesNotMatch(fallback, /<h1/)
  assert.doesNotMatch(fallback, /<button/)
  assert.doesNotMatch(fallback, /atlas-static__eyebrow/)
})

test("Atlas static fallback overrides the hidden fixed stage without JavaScript", () => {
  assert.match(css, /html:not\(\.js\) \.atlas-page \{[\s\S]*opacity: 1 !important/)
  assert.match(css, /html:not\(\.js\) \.atlas-page > :not\(noscript\):not\(#atlas-title\)/)
  assert.match(css, /html:not\(\.js\) #atlas-title \{[\s\S]*position: static/)
  assert.match(css, /\.atlas-static a:focus-visible/)
})
