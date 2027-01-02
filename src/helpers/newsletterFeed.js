// RSS 2.0 feed generated during the Gatsby build.
const SITE = "https://nichalasbarnes.com"

function escapeXml(value) {
  return String(value ?? "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, "")
    .replace(
      /[&<>"']/g,
      char =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&apos;",
        })[char],
    )
}

function publicationDate(date) {
  const value = new Date(
    /^\d{4}-\d{2}-\d{2}$/.test(date) ? `${date}T00:00:00Z` : date,
  )
  if (Number.isNaN(value.getTime()))
    throw new Error(`Invalid newsletter date: ${date}`)
  return value
}

function buildNewsletterFeed(nodes) {
  const letters = nodes
    .filter(node => node.fields?.slug)
    .slice()
    .sort(
      (a, b) =>
        publicationDate(b.frontmatter.date) -
          publicationDate(a.frontmatter.date) ||
        (b.frontmatter.issue || 0) - (a.frontmatter.issue || 0),
    )
  const items = letters.map(node => {
    const { title, date, deck } = node.frontmatter
    const link = `${SITE}/newsletter/${node.fields.slug}/`
    return [
      "    <item>",
      `      <title>${escapeXml(title)}</title>`,
      `      <link>${escapeXml(link)}</link>`,
      `      <guid isPermaLink="true">${escapeXml(link)}</guid>`,
      `      <pubDate>${publicationDate(date).toUTCString()}</pubDate>`,
      `      <description>${escapeXml(deck)}</description>`,
      "    </item>",
    ].join("\n")
  })
  const updated = letters.length
    ? `    <lastBuildDate>${publicationDate(letters[0].frontmatter.date).toUTCString()}</lastBuildDate>\n`
    : ""
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Nichalas Barnes: Weekly Letters</title>
    <link>${SITE}/newsletter/</link>
    <description>A weekly builder's notebook by Nichalas Barnes covering AI tools, web apps, creative engineering, and shipped project notes.</description>
    <language>en</language>
${updated}    <atom:link href="${SITE}/newsletter/rss.xml" rel="self" type="application/rss+xml" />
${items.join("\n")}
  </channel>
</rss>
`
}

module.exports = { buildNewsletterFeed }
