import test from "node:test"
import assert from "node:assert/strict"
import { buildScrollData } from "../src/components/scroll/data/buildScrollData.ts"
import { ABOUT_FACTS, GRAVITY_NODES, SCENE_COPY, TECH_ICON, PRODUCTS, TOOLS } from "../src/components/scroll/data/content.ts"
import { createRequire } from "node:module"

test("query nodes become ordered scroll data with a curated Chimera override", () => {
  const result = buildScrollData({
    allProject: { nodes: [...PRODUCTS.filter(name => name !== "Chimera"), ...TOOLS].map(name => ({ name, slug: name.toLowerCase(), medium: "APP", status: "released", link: "https://example.com", github: null, tech: ["Swift"], description: "Native workspace." })) },
    allWriting: { nodes: [{ title: "Jerks", content: "Full story." }] },
    changelog: { nodes: [] },
    newsletter: { nodes: [{ fields: { slug: "2026-w42" }, frontmatter: { title: "Issue", date: "2026-10-16", issue: 14, deck: "A note." }, publicMarkdownBody: "Hello.\n\n![A picture](./img/x.jpg)" }] },
    allFile: { nodes: [{ relativePath: "2026-W42/img/x.jpg", childImageSharp: { resize: { src: "/static/x.jpg", width: 720, height: 450 } } }] },
  })
  assert.deepEqual(result.projects.map(item => item.name), PRODUCTS)
  assert.ok(result.projects.some(item => item.name === "Infinite Atlas"))
  assert.equal(result.projects.find(item => item.name === "Infinite Atlas")?.video, undefined)
  assert.equal(GRAVITY_NODES.find(node => node.sceneId === "projects")?.sub, "10 interactive builds")
  assert.equal(result.projects.find(item => item.name === "Cerebro")?.video, undefined)
  assert.equal(result.projects.find(item => item.name === "Job Toast")?.video, undefined)
  assert.deepEqual(result.projects.filter(item => item.video).map(item => item.name), ["El Form", "Brain Atlas", "Polis Atlas", "GalAtlas", "Chimera"])
  assert.equal(result.projects.find(item => item.name === "Chimera")?.open, "Where the game stands")
  assert.equal(result.stories[0].link, "#creative-jerks")
  assert.equal(result.stories[0].content, "Full story.")
  assert.equal(SCENE_COPY.about.headline, "Building software, tools, and worlds.")
  assert.match(result.bio[0], /^I'm a software engineer/)
  assert.match(result.bio[0], /RAG/i)
  assert.match(result.bio[0], /agent harness/i)
  const bioCombined = `${SCENE_COPY.about.headline} ${result.bio.join(" ")} ${ABOUT_FACTS.map(f => `${f.label} ${f.text}`).join(" ")}`
  assert.doesNotMatch(bioCombined, /browser games|unreal engine|cerebro|chimera|brain atlas|el form|[\u2014\u2013]/i)
  assert.equal(ABOUT_FACTS.length, 3)
  assert.ok(Array.isArray(result.allChangelog))
  assert.equal(result.letters[0].link, "#newsletter-2026-w42")
  assert.equal(result.letters[0].blocks[1].kind, "image")
  // the source path stays with the picture, so a check can name the file behind a hashed src
  assert.deepEqual(result.letters[0].blocks[1], { kind: "image", alt: "A picture", src: "/static/x.jpg", file: "2026-W42/img/x.jpg" })
})

test("selected apps and all seventeen stories resolve from Gatsby nodes", () => {
  const require = createRequire(import.meta.url)
  const nodes: Array<{ internal: { type: string }; name?: string; status?: string; tech?: string[]; title?: string }> = []
  require("../gatsby-node.js").sourceNodes({
    actions: { createNode: (node: typeof nodes[number]) => nodes.push(node) },
    createNodeId: (value: string) => value,
    createContentDigest: () => "digest",
  })
  const projects = nodes.filter(node => node.internal.type === "Project")
  const stories = nodes.filter(node => node.internal.type === "Writing")
  assert.equal(stories.length, 17)
  for (const name of [...PRODUCTS.filter(item => item !== "Chimera"), ...TOOLS]) {
    const project = projects.find(node => node.name === name)
    assert.ok(project && project.status !== "disabled", `Missing active project: ${name}`)
    for (const technology of project.tech ?? []) assert.ok(TECH_ICON[technology], `${name}: ${technology}`)
  }
})

test("letters that share a date are ordered by issue number, whatever order the query returns", () => {
  const letter = (week: number, issue: number, date: string) => ({ fields: { slug: `2026-w${week}` }, frontmatter: { title: `Issue ${issue}`, date, issue, deck: "A note." }, publicMarkdownBody: "Hello." })
  const letters = [letter(43, 15, "2026-11-07"), letter(45, 17, "2026-11-07"), letter(46, 18, "2026-11-15"), letter(44, 16, "2026-11-07")]
  for (const nodes of [letters, [...letters].reverse()]) {
    const result = buildScrollData({
      allProject: { nodes: [...PRODUCTS.filter(item => item !== "Chimera"), ...TOOLS].map(name => ({ name, slug: name.toLowerCase(), medium: "APP", status: "released", link: "https://example.com", github: null, tech: ["Swift"], description: "Native workspace." })) },
      allWriting: { nodes: [] }, changelog: { nodes: [] }, newsletter: { nodes }, allFile: { nodes: [] },
    })
    assert.deepEqual(result.letters.map(item => item.num), ["18", "17", "16", "15"])
  }
})
