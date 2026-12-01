import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"

test("the conventional sitemap URL permanently redirects to the index", () => {
  const config = readFileSync(new URL("../netlify.toml", import.meta.url), "utf8")
  const rules = config.split("[[redirects]]").slice(1)
  const rule = rules.find(rule => /^\s*from = "\/sitemap\.xml"$/m.test(rule))

  assert.ok(rule, "Missing redirect for /sitemap.xml")
  assert.match(rule, /^\s*to = "\/sitemap-index\.xml"$/m)
  assert.match(rule, /^\s*status = 301$/m)
})
