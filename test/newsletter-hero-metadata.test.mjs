import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { createRequire } from "node:module"
import test from "node:test"

const require = createRequire(import.meta.url)
const { newsletterHeroMetadata, newsletterSocialHero } = require("../src/helpers/newsletterImages.js")

test("newsletter hero metadata keeps the source directory case and authored image description", () => {
  const metadata = newsletterHeroMetadata({
    relativeDirectory: "2026-W29",
    hero: "cerebro-mission-sphere.jpg",
    rawMarkdownBody: "![Cerebro Orchestra presents the fleet as a living system instead of a stack of terminals.](./img/cerebro-mission-sphere.jpg)",
  })

  assert.deepEqual(metadata, {
    path: "2026-W29/img/cerebro-mission-sphere.jpg",
    alt: "Cerebro Orchestra presents the fleet as a living system instead of a stack of terminals.",
  })
})

test("newsletter issues without a usable authored hero keep the site social card", () => {
  assert.equal(newsletterHeroMetadata({
    relativeDirectory: "2026-W42",
    hero: "",
    rawMarkdownBody: "A text-only issue.",
  }), null)

  assert.equal(newsletterHeroMetadata({
    relativeDirectory: "2026-W29",
    hero: "cerebro-mission-sphere.jpg",
    rawMarkdownBody: "No matching authored image description.",
  }), null)
})

test("newsletter hero metadata ignores editorial and code examples before selecting the authored image block", () => {
  const metadata = newsletterHeroMetadata({
    relativeDirectory: "2026-W29",
    hero: "cerebro-mission-sphere.jpg",
    rawMarkdownBody: `<!--
![Hidden editorial example](./img/cerebro-mission-sphere.jpg)
-->

\`\`\`md
![Code sample](./img/cerebro-mission-sphere.jpg)
\`\`\`

    ![Indented code sample](./img/cerebro-mission-sphere.jpg)

![Published image description](./img/cerebro-mission-sphere.jpg)`,
  })

  assert.deepEqual(metadata, {
    path: "2026-W29/img/cerebro-mission-sphere.jpg",
    alt: "Published image description",
  })
})

test("newsletter hero metadata ignores leading indented code and fenced examples across blank lines", () => {
  const leadingIndentedExample = `    ![Indented code sample](./img/cerebro-mission-sphere.jpg)

![Published image description](./img/cerebro-mission-sphere.jpg)`
  const fencedExample = `\`\`\`md

![Code sample](./img/cerebro-mission-sphere.jpg)

\`\`\`

![Published image description](./img/cerebro-mission-sphere.jpg)`

  for (const rawMarkdownBody of [leadingIndentedExample, fencedExample]) {
    assert.equal(newsletterHeroMetadata({
      relativeDirectory: "2026-W29",
      hero: "cerebro-mission-sphere.jpg",
      rawMarkdownBody,
    })?.alt, "Published image description")
  }
})

test("newsletter hero metadata rejects whitespace-only captions and missing resolved assets", () => {
  assert.equal(newsletterHeroMetadata({
    relativeDirectory: "2026-W29",
    hero: "cerebro-mission-sphere.jpg",
    rawMarkdownBody: "![   ](./img/cerebro-mission-sphere.jpg)",
  }), null)
  assert.equal(newsletterSocialHero(undefined, "Published image description"), null)
  assert.equal(newsletterSocialHero({ src: "/static/hero.jpg", width: 1440, height: 810 }, "   "), null)
  assert.deepEqual(
    newsletterSocialHero({ src: "/static/hero.jpg", width: 1440, height: 810 }, "Published image description"),
    { src: "/static/hero.jpg", width: 1440, height: 810, alt: "Published image description" },
  )
})

test("newsletter hero metadata supplies the Sharp dimensions to social metadata", () => {
  const template = readFileSync(new URL("../src/templates/newsletter-issue.tsx", import.meta.url), "utf8")
  const seo = readFileSync(new URL("../src/components/seo.tsx", import.meta.url), "utf8")

  assert.match(template, /imageWidth=\{socialHero\?\.width\}/)
  assert.match(template, /imageHeight=\{socialHero\?\.height\}/)
  assert.match(template, /sourceInstanceName: \{ eq: "newsletter" \}/)
  assert.match(seo, /content: ogImageWidth/)
  assert.match(seo, /content: ogImageHeight/)
})
