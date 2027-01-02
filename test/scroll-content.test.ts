import test from "node:test"
import assert from "node:assert/strict"
import { SCENES, PRODUCTS, TOOLS, ESSAYS, TECH_ICON, CHIMERA } from "../src/components/scroll/data/content.ts"
import { formatDate } from "../src/components/scroll/data/formatDate.ts"

test("curated content follows the approved scenes and product selection", () => {
  assert.equal(SCENES.length, 12)
  assert.equal(PRODUCTS.length, 10)
  assert.deepEqual(PRODUCTS, ["Job Toast", "El Form", "Cerebro", "Brain Atlas", "Polis Atlas", "GalAtlas", "Infinite Atlas", "Daily 2027", "Encyclopedia of Orun", "Chimera"])
  assert.equal(TOOLS.length, 5)
  assert.equal(ESSAYS.length, 2)
  assert.deepEqual(CHIMERA.tech, ["Unreal Engine 5", "Astro"])
  assert.equal(TECH_ICON["Unreal Engine 5"], "unrealengine")
  assert.equal(formatDate("2026-10-16"), "16 October 2026")
})
