import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"

const projectTemplate = readFileSync(new URL("../src/templates/project.tsx", import.meta.url), "utf8")

test("project detail shares only the existing local still without changing displayed media", () => {
  assert.match(projectTemplate, /LOCAL_PRIMARY_IMAGES/)
  assert.match(projectTemplate, /const shareImage = LOCAL_PRIMARY_IMAGES\[p\.name\]/)
  assert.match(projectTemplate, /image=\{shareImage\}/)
  assert.match(projectTemplate, /imageAlt=\{shareImageAlt\}/)
  assert.match(projectTemplate, /screenshot: shareImage \? `\$\{SITE_URL\}\$\{shareImage\}` : undefined/)
  assert.match(projectTemplate, /const media = resolveProjectMedia\(p\.name, p\.imgSrc\)/)
})
