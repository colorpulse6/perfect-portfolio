import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"

const collapsedSidebar = readFileSync(
  new URL("../src/components/SideBarCollapsed.tsx", import.meta.url),
  "utf8"
)
const header = readFileSync(
  new URL("../src/components/header.tsx", import.meta.url),
  "utf8"
)

test("collapsed navigation links have names and hide their decorative icons", () => {
  assert.match(collapsedSidebar, /<TransitionLink[\s\S]*aria-label=\{item\.name\}/)
  assert.match(collapsedSidebar, /<item\.icon[\s\S]*aria-hidden="true"/)
})

test("the named support link hides its decorative SVG icon", () => {
  assert.match(header, /<SiBuymeacoffee[\s\S]*aria-hidden="true"/)
})
