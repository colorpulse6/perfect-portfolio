import assert from "node:assert/strict"
import test from "node:test"
import { buildScrollData } from "../src/components/scroll/data/buildScrollData.ts"
import { PRODUCTS, TOOLS } from "../src/components/scroll/data/content.ts"

const projectNodes = [...PRODUCTS, ...TOOLS]
  .filter(name => name !== "Chimera")
  .map(name => ({
    name,
    slug: name.toLowerCase(),
    medium: "WEB APP",
    status: "released",
    link: `https://example.com/${name.toLowerCase()}`,
    github: null,
    tech: [],
    description: `${name} description`,
  }))

test("scroll project and tool images keep image-specific descriptions in their data", () => {
  const data = buildScrollData({
    allProject: { nodes: projectNodes },
    allWriting: { nodes: [] },
    changelog: { nodes: [] },
    newsletter: { nodes: [] },
    allFile: { nodes: [] },
  })

  for (const item of [...data.projects, ...data.tools]) {
    assert.ok(item.imageAlt.length > 20, `${item.name} needs a useful image description`)
    assert.notEqual(item.imageAlt, `${item.name} project preview`)
    assert.notEqual(item.imageAlt, `${item.name} project screenshot`)
  }
  for (const essay of data.essays) {
    assert.ok(essay.imageAlt.length > 20, `${essay.title} needs a useful image description`)
    assert.notEqual(essay.imageAlt, `Illustration for ${essay.title}`)
  }
})
