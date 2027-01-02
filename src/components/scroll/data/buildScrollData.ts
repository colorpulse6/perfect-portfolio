import { storySlug } from "../../../helpers/storySlug.ts"
import { allChangelogItems, changelogItems, type ChangelogNode } from "./changelogItems.ts"
import { ABOUT_BIO, CHIMERA, ESSAYS, MEDIUM_OVERRIDE, BLURB_OVERRIDE, PRODUCTS, SCENES, TOOLS } from "./content.ts"
import { formatDate } from "./formatDate.ts"
import { letterBlocks } from "./letterBlocks.ts"
import type { AppItem, LetterBlock, ScrollData } from "./types.ts"

interface ProjectNode {
  name: string
  slug: string | null
  medium: string
  status: string
  link: string
  github: string | null
  tech: string[] | null
  description: string
}

interface NewsletterNode {
  fields: { slug: string }
  frontmatter: { title: string; date: string; issue: number; deck: string }
  publicMarkdownBody: string
}

interface ImageNode {
  relativePath: string
  childImageSharp: { resize: { src: string; width: number; height: number } } | null
}

export interface ScrollQueryData {
  allProject: { nodes: ProjectNode[] }
  allWriting: { nodes: { title: string; content: string }[] }
  changelog: { nodes: (Omit<ChangelogNode, "name"> & { name?: string; parent?: { name: string } })[] }
  newsletter: { nodes: NewsletterNode[] }
  allFile: { nodes: ImageNode[] }
}

const APP_IMAGES: Record<string, string> = {
  Cerebro: "cerebro.jpg", "Brain Atlas": "brain-atlas.jpg", GalAtlas: "galatlas.jpg",
  "Polis Atlas": "polis-atlas.jpg", "Infinite Atlas": "infinite-atlas.jpg", "Daily 2027": "daily-2027.jpg", "Encyclopedia of Orun": "encyclopedia-of-orun.jpg", "Job Toast": "job-toast.jpg", "El Form": "el-form.jpg",
  "Sector Zero": "sector-zero.jpg", "Claude Skills": "claude-skills.jpg",
  "Bot Battle": "bot-battle.jpg", Regexplain: "regexplain.jpg", "Knicks Knacks": "knicks-knacks.jpg",
}
const APP_IMAGE_ALTS: Record<string, string> = {
  Cerebro: "Cerebro workspace showing a circular agent map with connected task panels.",
  "Brain Atlas": "An anatomical brain-shaped map of connected notes on a dark background.",
  GalAtlas: "GalAtlas starfield with a panel about planetary systems.",
  "Polis Atlas": "A political atlas globe shaded by country with an explanatory panel.",
  "Infinite Atlas": "Infinite Atlas reading companion with a reading-page dial, a Sierpinski gasket diagram, and cards for Timeline, Characters, Endnotes, and Subsidized Time.",
  "Daily 2027": "Day 1 of Daily 2027, 2027 in Light: an annual daylight curve and a grid of 365 day squares shaded by daylight length.",
  "Encyclopedia of Orun": "The Encyclopedia of Orun index page showing recent hourly entries, a 24-hour grid, and browse filters by type, era, and A to Z.",
  "Job Toast": "Job Toast landing page with a job-search workflow diagram.",
  "El Form": "El Form landing page with a code sample and a contact form showing a validation error.",
  "Sector Zero": "A sci-fi game cockpit with glowing controls and a central viewport.",
  "Claude Skills": "GitHub repository page for Claude Skills showing the project README.",
  "Bot Battle": "Bot Battle page for comparing AI models with prompt and model settings.",
  Regexplain: "Regexplain workbench with a regular expression input and explanation panel.",
  "Knicks Knacks": "Knicks Knacks arcade portal with game cards on a dark gradient.",
}
const APP_VIDEOS: Record<string, string> = {
  "Brain Atlas": "brain-atlas-spin.mp4",
  GalAtlas: "galatlas.mp4", "Polis Atlas": "polis-atlas.mp4", "El Form": "elform-docs-dark.mp4",
}

function mediumLabel(value: string): string {
  if (value.toUpperCase() === "WEB APP") return "Web app"
  if (value.toUpperCase() === "OBSIDIAN PLUGIN") return "Obsidian plugin"
  if (value.toUpperCase() === "MACOS APP") return "macOS app"
  return value
}

export function buildScrollData(query: ScrollQueryData, imageUrls: Record<string, string> = {}): ScrollData {
  const nodes = new Map(query.allProject.nodes.map(node => [node.name, node]))
  const app = (name: string): AppItem | null => {
    if (name === "Chimera") return { ...CHIMERA, image: imageUrls[CHIMERA.image] ?? CHIMERA.image, video: CHIMERA.video ? (imageUrls[CHIMERA.video] ?? CHIMERA.video) : undefined }
    const node = nodes.get(name)
    if (!node || node.status === "disabled") throw new Error(`Missing active project: ${name}`)
    return {
      name, medium: MEDIUM_OVERRIDE[name] ?? mediumLabel(node.medium), status: node.status,
      image: imageUrls[APP_IMAGES[name]] ?? APP_IMAGES[name], imageAlt: APP_IMAGE_ALTS[name], video: APP_VIDEOS[name] ? (imageUrls[APP_VIDEOS[name]] ?? APP_VIDEOS[name]) : undefined, link: node.link,
      github: node.github ?? "", tech: node.tech ?? [],
      blurb: BLURB_OVERRIDE[name] ?? node.description,
    }
  }
  // Public issue slugs are lowercase; preserve the source filename for provenance.
  const imageKey = (path: string) => path.replace(/^[^/]+/, week => week.toLowerCase())
  const files = new Map(query.allFile.nodes.map(node => [imageKey(node.relativePath), node]))
  const letters = [...query.newsletter.nodes]
    .sort((a, b) => b.frontmatter.date.localeCompare(a.frontmatter.date) || b.frontmatter.issue - a.frontmatter.issue)
    .map(node => {
      const { title, date, issue, deck } = node.frontmatter
      const week = node.fields.slug
      const blocks: LetterBlock[] = letterBlocks(node.publicMarkdownBody).map(block => {
        if (block.kind !== "image") return block
        const path = `${week}/${block.src.replace(/^\.\//, "")}`
        const file = files.get(imageKey(path))
        const src = file?.childImageSharp?.resize.src
        if (!file || !src) throw new Error(`Missing newsletter image: ${path}`)
        return { ...block, src, file: file.relativePath }
      })
      const formatted = formatDate(date)
      return { num: String(issue), title, date: formatted,
        meta: `The weekly letter · No. ${issue} · ${formatted}`,
        link: `#newsletter-${week}`, excerpt: deck, blocks }
    })
  const normalizedChangelog = query.changelog.nodes.map(node => ({
    ...node,
    name: node.parent?.name ?? node.name ?? "",
  }))
  return {
    scenes: SCENES,
    bio: ABOUT_BIO,
    projects: PRODUCTS.map(app).filter((item): item is AppItem => item !== null),
    tools: TOOLS.map(app).filter((item): item is AppItem => item !== null),
    stories: query.allWriting.nodes.map((node, index) => ({
      title: node.title, content: node.content, num: String(index + 1).padStart(2, "0"),
      link: `#creative-${storySlug(node.title)}`,
    })),
    essays: ESSAYS.map(essay => ({ ...essay, image: imageUrls[essay.image] ?? essay.image })),
    changelog: changelogItems(normalizedChangelog),
    allChangelog: allChangelogItems(normalizedChangelog),
    letters,
  }
}
