import assert from "node:assert/strict"
import test from "node:test"
import { blogPosting, blogPostingId, collectionPage, creativeWork, serializeJsonLd, softwareApplication } from "../src/helpers/structuredData.ts"

test("collection pages identify their canonical URL and listed content", () => {
  const page = collectionPage({
    url: "https://nichalasbarnes.com/newsletter/",
    name: "Newsletter",
    description: "A weekly builder's notebook.",
    items: [creativeWork({ title: "Issue 20" })],
  })

  assert.equal(page["@type"], "CollectionPage")
  assert.equal(page.url, "https://nichalasbarnes.com/newsletter/")
  const mainEntity = page.mainEntity as { itemListElement: Array<{ item: Record<string, unknown> }> }
  assert.equal(mainEntity.itemListElement[0].item["@type"], "CreativeWork")
  assert.equal(mainEntity.itemListElement[0].item.name, "Issue 20")
  assert.equal(mainEntity.itemListElement[0].item.genre, "Fiction")
})

test("newsletter issues publish a complete BlogPosting identity", () => {
  const post = blogPosting({
    title: "The Useful Part Is Somewhere in Here",
    description: "A weekly builder's notebook.",
    url: "https://nichalasbarnes.com/newsletter/2026-w48/",
    datePublished: "2026-11-29",
  })

  assert.equal(post["@type"], "BlogPosting")
  assert.equal(post.headline, "The Useful Part Is Somewhere in Here")
  assert.equal(post.mainEntityOfPage, "https://nichalasbarnes.com/newsletter/2026-w48/")
  assert.equal(post.datePublished, "2026-11-29")
  assert.equal(post["@id"], blogPostingId("https://nichalasbarnes.com/newsletter/2026-w48/"))
  assert.equal("image" in post, false)
})

test("newsletter BlogPosting includes an authored hero when one is available", () => {
  const post = blogPosting({
    title: "The Useful Part Is Somewhere in Here",
    description: "A weekly builder's notebook.",
    url: "https://nichalasbarnes.com/newsletter/2026-w48/",
    datePublished: "2026-11-29",
    image: "https://nichalasbarnes.com/static/chimera-movement-shop.jpg",
  })

  assert.equal(post.image, "https://nichalasbarnes.com/static/chimera-movement-shop.jpg")
})

test("SoftwareApplication includes required offer, platform, and optional screenshot", () => {
  const app = softwareApplication({
    name: "Cerebro",
    description: "An agent workspace.",
    link: "https://trycerebro.com",
    medium: "macOS APP",
    screenshot: "https://nichalasbarnes.com/static/cerebro-mission.jpg",
  })

  assert.equal(app.screenshot, "https://nichalasbarnes.com/static/cerebro-mission.jpg")
  assert.equal(app.operatingSystem, "macOS")
  assert.deepEqual(app.offers, { "@type": "Offer", price: "0", priceCurrency: "USD" })

  const webApp = softwareApplication({
    name: "Infinite Atlas",
    description: "A reading companion.",
    link: "https://infinitejestatlas.com/",
    cluster: "sites",
    medium: "WEB APP",
  })
  assert.equal(webApp.applicationCategory, "ReferenceApplication")
  assert.equal(webApp.operatingSystem, "Web")
  assert.deepEqual(webApp.offers, { "@type": "Offer", price: "0", priceCurrency: "USD" })
})

test("newsletter collection entries reference the issue BlogPosting identity", () => {
  const url = "https://nichalasbarnes.com/newsletter/2026-w48/"
  const page = collectionPage({
    url: "https://nichalasbarnes.com/newsletter/",
    name: "Newsletter",
    description: "A weekly builder's notebook.",
    items: [{ "@id": blogPostingId(url), "@type": "BlogPosting", name: "Issue 20", url }],
  })
  const mainEntity = page.mainEntity as { itemListElement: Array<{ item: Record<string, string> }> }

  assert.equal(mainEntity.itemListElement[0].item["@id"], blogPostingId(url))
})

test("JSON-LD escapes HTML-significant characters before Helmet inserts it", () => {
  const serialized = serializeJsonLd({ description: "Closing </script><script>alert(1)</script>" })

  assert.equal(serialized.includes("</script>"), false)
  assert.equal(serialized.includes("\\u003c/"), true)
  assert.deepEqual(JSON.parse(serialized), { description: "Closing </script><script>alert(1)</script>" })
})
