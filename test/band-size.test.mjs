import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import { readFileSync } from "node:fs"
import test from "node:test"

const TEN = /\b(ten|10)[ -](piece|person|people|member|musician|strong|player)/i

test("Alex's Hand is a nine-piece everywhere it is described", () => {
  const files = execFileSync("git", ["ls-files", "src", "static", "content", "netlify", "gatsby-node.js", "gatsby-config.js"], { encoding: "utf8" })
    .split("\n").filter(file => /\.(tsx?|jsx?|mjs|md|txt|json)$/.test(file))
  assert.ok(files.length > 50)
  assert.deepEqual(files.filter(file => TEN.test(readFileSync(file, "utf8").replace(/\s+/g, " "))), [])
  assert.match(readFileSync("static/llms.txt", "utf8"), /nine-piece ensemble/)
})
