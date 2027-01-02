import type { AppItem, EssayItem, SceneItem } from "./types.ts"

// Scene order and tint values come from prototype index.html and scenes.js, r14.
export const SCENES: SceneItem[] = [
  { id: "hero", label: "Intro", tint: [[0.39, 0.24, 0.78], [0.31, 0.71, 0.86]] },
  { id: "showcase", label: "Showcase", tint: [[0.18, 0.58, 0.64], [0.24, 0.36, 0.68]] },
  { id: "projects", label: "Projects", tint: [[0.55, 0.31, 0.82], [0.31, 0.20, 0.63]] },
  { id: "about", label: "About", tint: [[0.86, 0.65, 0.31], [0.70, 0.50, 0.30]] },
  { id: "work", label: "Work with me", tint: [[0.24, 0.55, 0.47], [0.27, 0.55, 0.78]] },
  { id: "contact", label: "Contact", tint: [[0.30, 0.28, 0.62], [0.36, 0.34, 0.66]] },
  { id: "tools", label: "Tools and games", tint: [[0.30, 0.50, 0.80], [0.24, 0.31, 0.63]] },
  { id: "changelog", label: "Changelog", tint: [[0.30, 0.44, 0.62], [0.27, 0.36, 0.56]] },
  { id: "essays", label: "Essays", tint: [[0.62, 0.36, 0.52], [0.47, 0.30, 0.50]] },
  { id: "newsletter", label: "Newsletter", tint: [[0.62, 0.46, 0.30], [0.42, 0.34, 0.42]] },
  { id: "creative", label: "Creative", tint: [[0.24, 0.31, 0.47], [0.31, 0.35, 0.47]] },
  { id: "atlas", label: "Atlas", tint: [[0.35, 0.30, 0.50], [0.40, 0.35, 0.55]] },
]

export interface GravityNode {
  sceneId: string
  coord: string
  label: string
  sub: string
  tone: "default" | "accent" | "warm"
  glyph: "dot" | "cross" | "star" | "ring"
  side: "left" | "top" | "right"
  pos: string
}

// A node's number is its station's place in SCENES, so the two cannot disagree.
const station = (id: string) => String(SCENES.findIndex(scene => scene.id === id) + 1).padStart(2, "0")

// One node per station after the intro, in scroll order: phones list them as they come.
export const GRAVITY_NODES: GravityNode[] = [
  { sceneId: "showcase", coord: `${station("showcase")} · CLIENT DEMOS`, label: "Showcase", sub: "Storefronts, dashboards, UI", tone: "accent", glyph: "star", side: "left", pos: "gn-showcase" },
  { sceneId: "projects", coord: `${station("projects")} · SOFTWARE`, label: "Projects", sub: "10 interactive builds", tone: "accent", glyph: "cross", side: "left", pos: "gn-projects" },
  { sceneId: "about", coord: `${station("about")} · BIO`, label: "About", sub: "Software, tools, and worlds", tone: "default", glyph: "dot", side: "left", pos: "gn-about" },
  { sceneId: "work", coord: `${station("work")} · SERVICES`, label: "Work with me", sub: "Product & automation", tone: "default", glyph: "dot", side: "left", pos: "gn-work" },
  { sceneId: "contact", coord: `${station("contact")} · DIRECT`, label: "Contact", sub: "Tell me about your project", tone: "default", glyph: "dot", side: "left", pos: "gn-contact" },
  { sceneId: "tools", coord: `${station("tools")} · EXPERIMENTS`, label: "Tools & Games", sub: "Sector Zero, Regexplain", tone: "default", glyph: "dot", side: "top", pos: "gn-tools" },
  { sceneId: "changelog", coord: `${station("changelog")} · SHIP LOG`, label: "Changelog", sub: "What shipped, and when", tone: "default", glyph: "dot", side: "top", pos: "gn-changelog" },
  { sceneId: "essays", coord: `${station("essays")} · ESSAYS`, label: "Essays", sub: "2 essays on Medium", tone: "warm", glyph: "dot", side: "right", pos: "gn-essays" },
  { sceneId: "newsletter", coord: `${station("newsletter")} · LETTERS`, label: "Newsletter", sub: "Weekly builder's notebook", tone: "default", glyph: "dot", side: "right", pos: "gn-newsletter" },
  { sceneId: "creative", coord: `${station("creative")} · FICTION & SOUND`, label: "Stories & Music", sub: "17 stories · 9 albums", tone: "warm", glyph: "dot", side: "right", pos: "gn-creative" },
  { sceneId: "atlas", coord: `${station("atlas")} · 3D GALAXY`, label: "Explore the Atlas", sub: "Interactive star map", tone: "accent", glyph: "ring", side: "right", pos: "gn-atlas" },
]

export interface ShowcaseDemo {
  slug: string
  num: string
  status: "live" | "upcoming"
  brand: string
  shortLabel: string
  category: string
  title: string
  pitch: string
  link: string
  orbColors: readonly [string, string, string]
  // A real screenshot of the built demo (file in ../images). Only live demos have one.
  image?: string
  imageAlt?: string
}

export const SHOWCASE_DEMOS: ShowcaseDemo[] = [
  {
    slug: "ostra-supply",
    num: "01",
    status: "live",
    brand: "Ostra Supply",
    shortLabel: "Ostra Supply",
    category: "Live storefront",
    title: "Online shop with a full checkout",
    pitch: "Full direct-to-consumer enamel cookware shop: colour swatches, slide-out cart drawer, and three-step checkout.",
    link: "/showcase/ostra-supply/",
    orbColors: ["#f2b4a0", "#8a323b", "#2c1017"],
    image: "showcase-ostra-supply.webp",
    imageAlt: "Ostra Supply product page: a fig enamel Dutch oven on a rose panel with colour swatches, sizes and an add to cart button.",
  },
  {
    slug: "cbam-workbench",
    num: "02",
    status: "live",
    brand: "Gantry CBAM",
    shortLabel: "Gantry CBAM",
    category: "Live data dashboard",
    title: "CBAM emissions workbench",
    pitch: "Carbon border compliance workbench: an overview of the quarter, an emissions to liability waterfall, a scenario simulator, and an anomaly table to check.",
    link: "/showcase/cbam-workbench/",
    orbColors: ["#7bd8e8", "#1d5d7a", "#0c1f33"],
    image: "showcase-gantry-cbam.webp",
    imageAlt: "Gantry CBAM compliance overview: four key figures, an emissions to liability waterfall chart and a breakdown by sector and origin.",
  },
  {
    slug: "motion-site",
    num: "03",
    status: "live",
    brand: "KOMA",
    shortLabel: "KOMA",
    category: "Live launch site",
    title: "Flagship motion site",
    pitch: "Flagship launch site for a motion studio: four live shaders that follow your pointer, a motion lab to tune, and a scope drawer that prices a commission as you build it.",
    link: "/showcase/motion-site/",
    orbColors: ["#c9a4ff", "#4d2f8a", "#18102d"],
    image: "showcase-koma-motion.webp",
    imageAlt: "KOMA launch site hero: the headline Motion engineered to stay over a field of contour lines with one orange ring, and a row of four shader buttons.",
  },
  {
    slug: "luxury-stay",
    num: "04",
    status: "live",
    brand: "Casa Velaria",
    shortLabel: "Casa Velaria",
    category: "Live booking site",
    title: "Boutique stay with a 3D tour",
    pitch: "Booking site for a six suite courtyard house on the Mediterranean: a floor plan and a 3D tour you can orbit, suites to compare side by side, and a calendar that prices each night before you reserve.",
    link: "/showcase/luxury-stay/",
    orbColors: ["#f0d9b8", "#a4553a", "#2b1710"],
    image: "showcase-casa-velaria.webp",
    imageAlt: "Casa Velaria arrival page: a sunlit limestone court with a dark door, a clay jar and a fig tree, above the headline Six rooms around a limestone court.",
  },
  {
    slug: "configurator",
    num: "05",
    status: "live",
    brand: "STEG",
    shortLabel: "STEG",
    category: "Live configurator",
    title: "Configurator and quote builder",
    pitch: "Shelving configurator for an aluminium wall system: set the bays, depth, height and finish, watch the scaled drawing and the price follow each change, and end with a bill of materials.",
    link: "/showcase/configurator/",
    orbColors: ["#bfe3d2", "#1f6b56", "#0d2a23"],
    image: "showcase-steg-configurator.webp",
    imageAlt: "STEG configurator: a scaled front elevation of a three bay shelving wall beside a human figure, with dimension, finish and price panels on the right.",
  },
  {
    slug: "saas-launch",
    num: "06",
    status: "live",
    brand: "Vane",
    shortLabel: "Vane",
    category: "Live SaaS launch site",
    title: "SaaS launch site with a live demo",
    pitch: "Launch site for a progressive release platform: a working release console in the hero, feature cards that each run a small demo, and an ROI calculator that prices the plan for your team.",
    link: "/showcase/saas-launch/",
    orbColors: ["#b9b4ff", "#4f46e5", "#15143a"],
    image: "showcase-vane-saas.webp",
    imageAlt: "Vane launch site hero: the headline Release to 10% first, roll back in 142 ms above a dark release console with a traffic split, live metrics and an audit log.",
  },
  {
    slug: "wonder-factory",
    num: "07",
    status: "live",
    brand: "Pipwick Wonderworks",
    shortLabel: "Pipwick",
    category: "Live 3D brand world",
    title: "Interactive 3D sweet factory",
    pitch: "3D sweet factory for a clockwork confectioner: ride the track through five rooms, pull the levers, build a tin with your own stamp, and fire it from a cannon for a Golden Ticket.",
    link: "/showcase/wonder-factory/",
    orbColors: ["#ffc46b", "#d92b4b", "#2a1433"],
    image: "showcase-pipwick-factory.webp",
    imageAlt: "Pipwick Wonderworks opening room: a round red boiler with a glowing window, candy striped gears and a lever marked Pull me, beside the headline Sweets engineered by clockwork.",
  },
]

export const SCENE_COPY = {
  hero: {
    headline: "Nichalas Barnes",
    tag: "Software engineer and composer.",
    lead: "I build and ship complete products. Job Toast, El Form and Cerebro are live, so you can try my work before you talk to me.",
    cta: "See the work",
    ctaLink: "#showcase",
    secondaryCta: "Contact me",
    secondaryLink: "#contact",
  },
  about: { headline: "Building software, tools, and worlds." },
  projects: { headline: "Software you can explore." },
  showcase: { headline: "Working demos you can test.", lead: "Interactive storefronts, data dashboards, launch sites, and product UI built to show what a finished project feels like.", cta: "Open the Showcase", note: "Opens live client demos", link: "/showcase/" },
  tools: { headline: "Tools, games and experiments." },
  essays: { headline: "Ideas worth sitting with." },
  creative: { headline: "Stories and songs." },
  newsletter: { headline: "A weekly builder's notebook." },
  changelog: { headline: "A running ship log." },
  work: { headline: "Thoughtful software. From idea to working product.", lead: "I help product teams and agencies build features, connect systems, and turn manual workflows into useful software.", cta: "Start the conversation", link: "#contact", secondaryCta: "Browse live demos", secondaryLink: "/showcase/" },
  contact: { headline: "Tell me about your project.", lead: "Share what you want to build or improve, your existing stack, and your target timeline." },
  atlas: { headline: "A living map of every medium.", lead: "A 3D galaxy map of the work. Drag to rotate, dive into a cluster, and explore projects, essays, and fiction.", cta: "Explore the Atlas", note: "The last station opens into it", link: "/atlas/" },
}

// First-person bio rendered on the home About station.
export const ABOUT_BIO: [string, string] = [
  "I'm a software engineer in Madrid building web applications, games, developer tools, and AI agent systems. My work spans client products, interactive demos, and agent harness architecture, from multi-agent orchestration to RAG pipelines and retrieval tooling.",
  "Before software, I spent a decade in Seattle and Berlin as a composer, audio technician, and bandleader, touring the US and Europe with the nine-piece ensemble Alex's Hand. Different medium now, same obsession with how complex pieces move together.",
]

// The About facts under the bio.
export const ABOUT_FACTS: { label: string; text: string }[] = [
  { label: "Lived in", text: "Seattle, Berlin, Madrid" },
  { label: "Builds", text: "Web apps, games, developer tools, AI agent harnesses & RAG" },
  { label: "Also", text: "Composer and bandleader, Alex's Hand" },
]

// The one line each Tools card carries; Projects uses the full description in its panel.
export const CARD_LINE: Record<string, string> = {
  "Sector Zero": "Procedural space survival with drop-in co-op.",
  "Claude Skills": "A personal marketplace of skills for the PR workflow.",
  "Bot Battle": "LLM API testing metrics.",
  Regexplain: "Explain your regex in a way that is easy to understand.",
  "Knicks Knacks": "A browser arcade with profiles and stat tracking.",
}

export const PRODUCTS = ["Job Toast", "El Form", "Cerebro", "Brain Atlas", "Polis Atlas", "GalAtlas", "Infinite Atlas", "Daily 2027", "Encyclopedia of Orun", "Chimera"]
export const TOOLS = ["Sector Zero", "Claude Skills", "Bot Battle", "Regexplain", "Knicks Knacks"]
export const MEDIUM_OVERRIDE: Record<string, string> = {
  "El Form": "Form library", "Sector Zero": "Web game", "Claude Skills": "Claude Code",
  "Bot Battle": "Web app", Regexplain: "Web app", "Knicks Knacks": "Web games",
}
export const BLURB_OVERRIDE: Record<string, string> = {
  "Job Toast": "Replaces scattered job-search tabs and spreadsheets with one workspace for saved roles, application stages, notes and contacts, paired with a browser extension and AI-assisted cover letter drafts.",
  "El Form": "Handles schema-driven validation, nested data and error states through a selector-based, minimal-re-render core, with form-state hooks, themeable AutoForm components and a live docs playground.",
  Cerebro: "A native macOS mission control workspace where a Conductor plans work, delegates to Claude and Codex agents across one surface of workflows and terminals, and asks before it crosses a line you set.",
}

// Chimera is the one product absent from the Gatsby Project nodes in r14.
export const CHIMERA: AppItem = {
  name: "Chimera", medium: "Game", status: "in progress", image: "chimera.jpg", video: "chimera-walk.mp4",
  imageAlt: "A cloaked character standing in a sunlit painted village square.",
  link: "https://projectchimera.dev/",
  github: "https://github.com/colorpulse6/project-chimera",
  tech: ["Unreal Engine 5", "Astro"], open: "Where the game stands",
  blurb: "A JRPG in a painted hill town, with a hero who is drawn rather than modelled. Designed, art-directed and built in Unreal Engine 5; the site is the live status record of the build.",
}

export const TECH_ICON: Record<string, string> = {
  Swift: "swift", SwiftUI: "swiftui", "Multi-agent": "agents", TypeScript: "typescript",
  Canvas: "canvas", "Canvas 2D": "canvas", "Obsidian API": "obsidian", React: "react",
  "Three.js": "threejs", Vite: "vite", Zustand: "zustand", "Claude Code": "claude",
  Python: "python", Bash: "bash", Turborepo: "turborepo", "Unreal Engine 5": "unrealengine", Astro: "astro",
}

export const ESSAYS: EssayItem[] = [
  { num: "01", title: "Agile Anarchy: What’s Left?", meta: "Essay · Medium · 30 March 2026", link: "https://medium.com/@colorpulse_6839/agile-anarchy-whats-left-7679ffe91fa8", image: "essay-agile-anarchy.jpg", imageAlt: "An aerial waterfall and valley overlaid with green source code.", excerpt: "There is a lot of talk about engineers and designers being replaced by AI. Everyone can feel the ground moving, in fact its practically breaking apart under our feet, but very few are willing to follow that logic all the way to its absolute conclusion." },
  { num: "02", title: "Codex & the Human Coder: Why AI Needs Our Wisdom (And Our IDE(A)s)", meta: "Essay · Medium · 9 June 2025", link: "https://medium.com/@colorpulse_6839/codex-the-human-coder-why-ai-needs-our-wisdom-and-our-ide-a-s-140f35f6af16", image: "codex-eye.jpg", imageAlt: "A red mechanical eye with a blue iris.", excerpt: "This article offers a more optimistic take: Codex and its kin are transformative assistants, not replacements. They are the next logical step in the long history of programming abstraction." },
]

export const RELEASES = [
  { title: "Hungarian Spa", date: "October 2019", tracks: 16, description: "A rock-in-opposition album about a spa as a cleanse for regret; the band's final album", link: "https://alexshand.bandcamp.com/album/hungarian-spa", cover: "alexs-hand-hungarian-spa.jpg", coverAlt: "A man in a peaked cap and blue shorts stands in the water below a waterfall." },
  { title: "KaTaTaK", date: "September 2017", tracks: 5, description: "The fourth studio album, with jazz and orchestral elements and story-driven pieces", link: "https://alexshand.bandcamp.com/album/katatak", cover: "alexs-hand-katatak.jpg", coverAlt: "A many-eyed, fanged creature splashes red, blue and gray across a yellow background." },
  { title: "Künstler Scheiße", date: "June 2016", tracks: 8, description: "Avant-rock blending progressive rock, jazz-rock and orchestral textures with a rotating lineup of guests", link: "https://alexshand.bandcamp.com/album/k-nstler-schei-e", cover: "alexs-hand-kunstler-scheisse.jpg", coverAlt: "A dense collage of brightly colored cartoon creatures crowds the sleeve from edge to edge." },
  { title: "Goblinsz...?1!", date: "April 2016", tracks: 12, description: "An improvised session by Nic Barnes and Kellen Mills with guest Adam Meszaros", link: "https://alexshand.bandcamp.com/album/goblinsz-1", cover: "alexs-hand-goblinsz.jpg", coverAlt: "Tiny black letters spell the title across the middle of a nearly blank white sleeve." },
  { title: "Alex's Hand presents: The Roaches", date: "March 2014", tracks: 15, description: "A concept album with shifting styles, spoken-word interludes and a pulpy, cinematic feel", link: "https://alexshand.bandcamp.com/album/alexs-hand-presents-the-roaches", cover: "alexs-hand-the-roaches.jpg", coverAlt: "An orange hand covered in blue eyes rises from yellow rays between rows of red roaches." },
  { title: "Cancumbia", date: "September 2013", tracks: 5, description: "Live at Columbia City Theater for Seattle's Seaprog Festival, June 2013", link: "https://alexshand.bandcamp.com/album/cancumbia", cover: "alexs-hand-cancumbia.jpg", coverAlt: "A black-and-white drawing shows guitarists and a drummer surrounded by staring eyes." },
  { title: "An Albatross Around The Neck", date: "June 2013", tracks: 12, description: "The album that followed the Madame Psychosis EP", link: "https://alexshand.bandcamp.com/album/an-albatross-around-the-neck", cover: "alexs-hand-an-albatross-around-the-neck.jpg", coverAlt: "A white albatross head with a yellow beak sits on a blue-suited body between outstretched wings." },
  { title: "This cat is a genius.", date: "April 2013", tracks: 7, description: "B-sides and off-cuts previewing the debut album", link: "https://alexshand.bandcamp.com/album/this-cat-is-a-genius", cover: "alexs-hand-this-cat-is-a-genius.jpg", coverAlt: "A tabby wears a graduation cap beside a miniature rolled diploma tied with a red ribbon." },
  { title: "Madame Psychosis", date: "October 2012", tracks: 4, description: "The debut EP", link: "https://alexshand.bandcamp.com/album/madame-psychosis", cover: "alexs-hand-madame-psychosis.jpg", coverAlt: "Three masked figures in jackets stand among sunlit trees." },
] as const

export const COLORPULSE_ALBUMS = [
  { title: "Plazma", link: "https://soundcloud.com/colorpulse/sets/plazma-1" },
  { title: "Sorry", link: "https://soundcloud.com/colorpulse/sets/sorry-1" },
  { title: "This Now", link: "https://soundcloud.com/colorpulse/sets/this-now-1" },
] as const

export const SOCIAL = [
  { label: "GitHub", href: "https://github.com/colorpulse6", icon: "github" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/nic-barnes-a3297217/", icon: "linkedin" },
  { label: "Medium", href: "https://medium.com/@colorpulse_6839", icon: "medium" },
  { label: "npm", href: "https://www.npmjs.com/~colorpulse", icon: "npm" },
  { label: "Support", href: "https://buymeacoffee.com/nicbarnes", icon: "buymeacoffee" },
]
