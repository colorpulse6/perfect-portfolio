import { formatDate } from "./formatDate.ts"
import type { ChangelogArchiveItem, LogItem } from "./types.ts"

export interface ChangelogNode {
  name: string
  frontmatter: {
    title: string
    date: string
    type: string
    project: string | null
    status?: string | null
    link?: string | null
    cta?: string | null
  }
  rawMarkdownBody: string
}

const RETIRED_ROOT_SEGMENTS = new Set([
  "about",
  "projects",
  "writing",
  "changelog",
  "contact",
  "newsletter",
  "work-with-me",
])

function safeArchiveLink(raw: string | null | undefined): string {
  if (!raw) return ""
  const trimmed = raw.trim()
  if (!trimmed) return ""
  const withoutOrigin = trimmed.replace(/^https?:\/\/(?:www\.)?nichalasbarnes\.com/i, "")
  if (withoutOrigin.startsWith("/")) {
    const firstSegment = withoutOrigin.slice(1).split(/[/?#]/, 1)[0].toLowerCase()
    if (RETIRED_ROOT_SEGMENTS.has(firstSegment)) return ""
  }
  return trimmed
}

function sortNodes(nodes: readonly ChangelogNode[]): ChangelogNode[] {
  return [...nodes].sort(
    (a, b) => b.frontmatter.date.localeCompare(a.frontmatter.date) || a.name.localeCompare(b.name)
  )
}

export function changelogItems(nodes: readonly ChangelogNode[]): LogItem[] {
  return sortNodes(nodes)
    .slice(0, 6)
    .map(node => {
      const { title, date, type, project } = node.frontmatter
      const formatted = formatDate(date)
      const month = formatted.split(" ")[1].slice(0, 3)
      const first = node.rawMarkdownBody.trim().split(/\n\s*\n/, 1)[0].replace(/\s*\n\s*/g, " ")
      return {
        title,
        num: String(Number(date.slice(8, 10))),
        kindLabel: `${month} ${date.slice(0, 4)}`,
        meta: `${type[0].toUpperCase()}${type.slice(1)} · ${project ?? ""} · ${formatted}`,
        link: "#changelog",
        excerpt: first,
      }
    })
}

export function allChangelogItems(nodes: readonly ChangelogNode[]): ChangelogArchiveItem[] {
  return sortNodes(nodes).map(node => {
    const { title, date, type, project, status, link, cta } = node.frontmatter
    const paragraphs = node.rawMarkdownBody
      .trim()
      .split(/\n\s*\n/)
      .map(p => p.replace(/\s*\n\s*/g, " ").trim())
      .filter(Boolean)
    const safeLink = safeArchiveLink(link)
    return {
      id: node.name,
      title,
      date,
      formattedDate: formatDate(date),
      type,
      project: project ?? "",
      status: status ?? "",
      link: safeLink,
      cta: safeLink ? (cta ?? "Open") : "",
      paragraphs,
    }
  })
}

export function countByType(items: readonly ChangelogArchiveItem[]): {
  all: number
  project: number
  update: number
  writing: number
} {
  let project = 0
  let update = 0
  let writing = 0
  for (const item of items) {
    if (item.type === "project") project += 1
    else if (item.type === "update") update += 1
    else if (item.type === "writing") writing += 1
  }
  return { all: items.length, project, update, writing }
}

export function filterChangelogEntries(
  items: readonly ChangelogArchiveItem[],
  { type, query }: { type: string; query: string }
): ChangelogArchiveItem[] {
  const needle = query.trim().toLowerCase()
  return items.filter(item => {
    if (type !== "all" && item.type !== type) return false
    if (!needle) return true
    const haystack = `${item.title} ${item.project} ${item.date} ${item.formattedDate} ${item.paragraphs.join(" ")}`.toLowerCase()
    return haystack.includes(needle)
  })
}
