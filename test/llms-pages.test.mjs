import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"

test("llms.txt lists the freelance, contact and newsletter pages at their canonical URLs", () => {
  const guide = readFileSync(new URL("../static/llms.txt", import.meta.url), "utf8")
  const links = [...guide.matchAll(/^- \[[^\]]+\]\(([^)]+)\)/gm)].map(match => match[1])

  for (const path of ["work-with-me", "contact", "newsletter"]) {
    const url = `https://nichalasbarnes.com/${path}/`
    assert.ok(links.includes(url), `Missing page link: ${url}`)
  }
})

test("llms.txt describes the current work in the same words as the About copy", () => {
  const guide = readFileSync(new URL("../static/llms.txt", import.meta.url), "utf8")
  assert.doesNotMatch(guide, /browser games|[\u2013\u2014]/i)
  assert.match(guide, /agent harnesses and RAG pipelines/)
})
