export interface SceneItem {
  id: string
  label: string
  tint: readonly [readonly [number, number, number], readonly [number, number, number]]
}

export interface AppItem {
  name: string
  medium: string
  status: string
  image: string
  imageAlt: string
  video?: string
  link: string
  github: string
  tech: string[]
  blurb: string
  open?: string
  mark?: string
}

export interface StoryItem {
  title: string
  num: string
  link: string
  content: string
}

export interface EssayItem {
  title: string
  num: string
  meta: string
  link: string
  image: string
  imageAlt: string
  excerpt: string
}

export interface LogItem {
  title: string
  num: string
  kindLabel: string
  meta: string
  link: string
  excerpt: string
}

export interface ChangelogArchiveItem {
  id: string
  title: string
  date: string
  formattedDate: string
  type: string
  project: string
  status: string
  link: string
  cta: string
  paragraphs: string[]
}

export type InlinePart = { kind: "text" | "code" | "link"; text: string; href?: string }
export type LetterBlock =
  | { kind: "heading"; text: string }
  | { kind: "paragraph"; parts: InlinePart[] }
  | { kind: "image"; alt: string; src: string; file?: string }

export interface Letter {
  num: string
  title: string
  date: string
  meta: string
  link: string
  excerpt: string
  blocks: LetterBlock[]
}

export interface ScrollData {
  scenes: SceneItem[]
  bio: [string, string]
  projects: AppItem[]
  tools: AppItem[]
  stories: StoryItem[]
  essays: EssayItem[]
  changelog: LogItem[]
  allChangelog: ChangelogArchiveItem[]
  letters: Letter[]
}
