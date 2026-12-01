const { stripEditorialComments } = require("./editorialComments")

function standaloneNewsletterImage(chunk) {
  if (/^(?: {4}|\t)/.test(chunk)) return null
  const value = chunk.trim().replace(/\s*\n\s*/g, " ")
  if (/^ {0,3}(?:`{3,}|~{3,})/.test(value)) return null
  const image = /^!\[([^\]]+)\]\((\.\/img\/[^)]+)\)$/.exec(value)
  const alt = image?.[1].trim()
  return alt ? { alt, src: image[2] } : null
}

function newsletterImageBlocks(rawMarkdownBody) {
  const prose = stripEditorialComments(rawMarkdownBody, { omitCode: true })
  return prose.split(/\n\s*\n/).map(standaloneNewsletterImage).filter(Boolean)
}

function newsletterHeroMetadata({ relativeDirectory, hero, rawMarkdownBody }) {
  if (!relativeDirectory || !hero || !rawMarkdownBody) return null
  const image = newsletterImageBlocks(rawMarkdownBody).find(block => block.src === `./img/${hero}`)
  return image ? { path: `${relativeDirectory}/img/${hero}`, alt: image.alt } : null
}

function newsletterSocialHero(image, alt) {
  const description = alt?.trim()
  if (!image?.src || !description) return null
  return { src: image.src, width: image.width, height: image.height, alt: description }
}

module.exports = { standaloneNewsletterImage, newsletterHeroMetadata, newsletterSocialHero }
