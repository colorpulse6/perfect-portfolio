import assert from "node:assert/strict"
import { createRequire } from "node:module"
import test from "node:test"

const require = createRequire(import.meta.url)
const { sourceNodes } = require("../gatsby-node.js")

function loadProjects() {
  const nodes = []

  sourceNodes({
    actions: {
      createNode: node => nodes.push(node),
    },
    createNodeId: value => value,
    createContentDigest: value => JSON.stringify(value),
  })

  return nodes.filter(node => node.internal.type === "Project")
}

test("GalAtlas is the first portfolio project", () => {
  const projects = loadProjects()
  const galAtlas = projects[0]

  assert.equal(galAtlas.name, "GalAtlas")
  assert.equal(galAtlas.link, "https://galatlas.com/")
  assert.equal(galAtlas.imgSrc, "galatlas.jpg")
})

test("Polis Atlas remains in the portfolio", () => {
  const projects = loadProjects()
  const polisAtlas = projects.find(project => project.name === "Polis Atlas")

  assert.ok(polisAtlas)
  assert.equal(polisAtlas.link, "https://polisatlas.com/")
  assert.equal(polisAtlas.imgSrc, "polis-atlas.jpg")
})

test("Infinite Atlas appears in the portfolio with verified spoiler-free copy and live link", () => {
  const projects = loadProjects()
  const infiniteAtlas = projects.find(project => project.name === "Infinite Atlas")

  assert.ok(infiniteAtlas)
  assert.equal(infiniteAtlas.cluster, "sites")
  assert.equal(infiniteAtlas.status, "live")
  assert.equal(infiniteAtlas.medium, "WEB APP")
  assert.equal(infiniteAtlas.link, "https://infinitejestatlas.com/")
  assert.equal(infiniteAtlas.imgSrc, "infinite-atlas.jpg")
  assert.match(infiniteAtlas.description, /reading[- ]page dial/i)
  assert.match(infiniteAtlas.description, /character dossiers/i)
  assert.match(infiniteAtlas.description, /endnotes/i)
  assert.doesNotMatch(infiniteAtlas.description, /\bfilms?\b|\bfilmography\b|[\u2014\u2013]/i)
})

test("Brain Atlas remains in the portfolio with its plugin + repo links", () => {
  const projects = loadProjects()
  const brainAtlas = projects.find(project => project.name === "Brain Atlas")

  assert.ok(brainAtlas)
  assert.equal(brainAtlas.link, "https://community.obsidian.md/plugins/brain-atlas")
  assert.equal(brainAtlas.github, "https://github.com/colorpulse6/brain-atlas")
  assert.equal(brainAtlas.imgSrc, "brain-atlas-spin.mp4")
})

test("Throttle appears above Job Toast in the portfolio project list", () => {
  const projects = loadProjects()
  const throttleIndex = projects.findIndex(project => project.name === "Throttle")
  const jobToastIndex = projects.findIndex(project => project.name === "Job Toast")
  const throttle = projects[throttleIndex]

  assert.ok(throttleIndex >= 0)
  assert.ok(jobToastIndex >= 0)
  assert.ok(throttleIndex < jobToastIndex)
  assert.equal(throttle.link, "https://github.com/colorpulse6/throttle/releases/tag/v1.0.0")
  assert.equal(throttle.github, "https://github.com/colorpulse6/throttle")
  assert.equal(throttle.imgSrc, "throttle-dashboard.png")
})

test("El Form uses the current docs URL and dark-mode docs clip", () => {
  const projects = loadProjects()
  const elForm = projects.find(project => project.name === "El Form")

  assert.ok(elForm)
  assert.equal(elForm.link, "https://elform.dev/docs/intro")
  assert.equal(elForm.github, "https://github.com/colorpulse6/el-form")
  assert.equal(elForm.imgSrc, "elform-docs-dark.mp4")
})

test("Cerebro appears in the portfolio as a released macOS app with a download link", () => {
  const projects = loadProjects()
  const cerebroIndex = projects.findIndex(project => project.name === "Cerebro")
  const jobToastIndex = projects.findIndex(project => project.name === "Job Toast")
  const cerebro = projects[cerebroIndex]

  assert.ok(cerebroIndex >= 0)
  assert.ok(jobToastIndex >= 0)
  assert.ok(cerebroIndex < jobToastIndex)
  assert.equal(cerebro.status, "released")
  assert.equal(cerebro.link, "https://trycerebro.com/download")
  assert.equal(cerebro.cta, "Download")
  assert.equal(cerebro.secondaryLink, "https://trycerebro.com/")
  assert.equal(cerebro.secondaryCta, "Site")
  assert.equal(cerebro.github, undefined)
  assert.equal(cerebro.imgSrc, "cerebro-mission.jpg")
  assert.match(cerebro.description, /native macOS workspace/i)
  assert.match(cerebro.description, /public beta/i)
})

test("Daily 2027 appears in the portfolio with links to the index and Day 1", () => {
  const projects = loadProjects()
  const daily = projects.find(project => project.name === "Daily 2027")

  assert.ok(daily)
  assert.equal(daily.slug, "daily-2027")
  assert.equal(daily.cluster, "sites")
  assert.equal(daily.status, "live")
  assert.equal(daily.link, "/daily/")
  assert.equal(daily.secondaryLink, "/daily/2027-01-01/")
  assert.equal(daily.imgSrc, "daily-2027.jpg")
  assert.match(daily.description, /every day of 2027/i)
  assert.match(daily.description, /Claude Code, Codex, Grok and Gemini/)
  assert.match(daily.description, /rss\.xml/)
  assert.doesNotMatch(daily.description, /[\u2014\u2013]/)
})

test("Encyclopedia of Orun appears in the portfolio with links to the index and Entry 1", () => {
  const projects = loadProjects()
  const enc = projects.find(project => project.name === "Encyclopedia of Orun")

  assert.ok(enc)
  assert.equal(enc.slug, "encyclopedia-of-orun")
  assert.equal(enc.cluster, "sites")
  assert.equal(enc.status, "live")
  assert.equal(enc.link, "/encyclopedia/")
  assert.equal(enc.secondaryLink, "/encyclopedia/001-the-sallowmere-brine-harp/")
  assert.equal(enc.imgSrc, "encyclopedia-of-orun.jpg")
  assert.match(enc.description, /hourly fictional encyclopedia/i)
  assert.match(enc.description, /rss\.xml/)
  assert.doesNotMatch(enc.description, /[\u2014\u2013]/)
})
