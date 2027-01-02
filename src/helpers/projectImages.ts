// Shared project-media resolution.
//
// Animated previews ship as small MP4 clips (converted from the original GIFs);
// static screenshots ship locally or come from Cloudinary (imgSrc). The maps +
// resolvers live here and are shared by the projects page and the atlas.

import ThrottleDashboard from "../images/throttle-dashboard.png"
import CerebroMission from "../images/cerebro-mission.jpg"
import ElFormLanding from "../images/elform-landing.png"
import ClaudeSkillsImg from "../images/claude-skills.png"
import PolisAtlasImg from "../images/polis-atlas.jpg"
import InfiniteAtlasImg from "../images/infinite-atlas.jpg"
import Daily2027Img from "../images/daily-2027.jpg"
import EncyclopediaImg from "../images/encyclopedia-of-orun.jpg"
import SectorZeroImg from "../images/sector-zero.jpg"
import GalatlasImg from "../images/galatlas.jpg"
import PolisAtlasVid from "../images/polis-atlas.mp4"
import GalatlasVid from "../images/galatlas.mp4"
import BrainAtlasVid from "../images/brain-atlas-spin.mp4"
import ElFormVid from "../images/elform-docs-dark.mp4"
import CerebroMyceliumVid from "../images/cerebro-mycelium.mp4"
import FireStoreVid from "../images/fire-store.mp4"
import MadScienceVid from "../images/mad-science.mp4"

/** Static local primary screenshots (rendered as <img>). */
export const LOCAL_PRIMARY_IMAGES: Record<string, string> = {
  Throttle: ThrottleDashboard,
  Cerebro: CerebroMission,
  "El Form": ElFormLanding,
  "Claude Skills": ClaudeSkillsImg,
  "Polis Atlas": PolisAtlasImg,
  "Infinite Atlas": InfiniteAtlasImg,
  "Daily 2027": Daily2027Img,
  "Encyclopedia of Orun": EncyclopediaImg,
  "Sector Zero": SectorZeroImg,
  "GalAtlas": GalatlasImg,
}

/** Always-animated primary clips (rendered as an autoplaying muted <video>). */
export const PRIMARY_VIDEOS: Record<string, string> = {
  "Brain Atlas": BrainAtlasVid,
  "Cerebro Mycelium": CerebroMyceliumVid,
  "Polis Atlas": PolisAtlasVid,
  "GalAtlas": GalatlasVid,
}

/** Animated clips shown on hover (poster = the project's static screenshot). */
export const HOVER_VIDEOS: Record<string, string> = {
  "El Form": ElFormVid,
  "Fire Store": FireStoreVid,
  "Mad Science": MadScienceVid,
}

/** True if a media URL is a video clip rather than an image. */
export const isVideo = (src: string): boolean => /\.(mp4|webm)$/i.test(src)

/**
 * Resolve a project's primary display media: an animated clip or local image
 * when one ships with the site, otherwise a local hover preview, otherwise the
 * (Cloudinary) imgSrc URL. Consumers should render <video> when isVideo() is
 * true.
 */
export function resolveProjectMedia(name: string, imgSrc: string): string {
  return PRIMARY_VIDEOS[name] || LOCAL_PRIMARY_IMAGES[name] || HOVER_VIDEOS[name] || imgSrc
}

// A project's overview card and detail page can select different assets.
const MEDIA_ALTS: Record<string, string> = {
  [BrainAtlasVid]: "An animated anatomical brain map of connected vault notes.",
  [CerebroMyceliumVid]: "A branching map of clustered notes in a dark workspace.",
  [PolisAtlasVid]: "A 3D globe colored by political system on a dark background.",
  [GalatlasVid]: "GalAtlas interface showing a starfield and planetary-system information panel.",
  [ThrottleDashboard]: "Throttle dashboard with Claude Max and Codex Pro usage gauges.",
  [CerebroMission]: "Cerebro workspace with a central glowing agent map and connected panels.",
  [ElFormLanding]: "El Form landing page with a code sample and a contact form showing a validation error.",
  [ClaudeSkillsImg]: "GitHub repository page with the Claude Skills README and file list.",
  [PolisAtlasImg]: "A political atlas globe shaded by country with an explanatory panel.",
  [InfiniteAtlasImg]: "Infinite Atlas editorial overview showing the reading-page dial, a Sierpinski gasket diagram, and cards for Timeline, Characters, Endnotes, and Subsidized Time.",
  [Daily2027Img]: "Day 1 of Daily 2027, 2027 in Light: an annual daylight curve and a grid of 365 day squares shaded by daylight length.",
  [EncyclopediaImg]: "The Encyclopedia of Orun index page showing recent hourly entries, a 24-hour grid, and browse filters by type, era, and A to Z.",
  [SectorZeroImg]: "Sector Zero spaceship cockpit interface.",
  [GalatlasImg]: "GalAtlas interface showing a starfield and planetary-system information panel.",
  [ElFormVid]: "El Form documentation beside a live sign-in form preview.",
  [FireStoreVid]: "Fire Store bookshelf with book covers and a search field.",
  [MadScienceVid]: "Mad Science game start screen with a cartoon scientist and Continue button.",
}

const FALLBACK_IMAGE_ALTS: Record<string, string> = {
  "Job Toast": "Job Toast dashboard showing job-search totals and an application history grid.",
  "Bot Battle": "Bot Battle benchmarking form with prompt and LLM provider selectors.",
  "Knicks Knacks": "Knicks Knacks arcade welcome screen on a dark gradient.",
  Regexplain: "Regexplain form with a regular expression field and plain-language output.",
  "Swash Flag": "Swash App landing page with a Control Your Features message.",
}

export function projectMediaAlt(name: string, src: string): string {
  return MEDIA_ALTS[src] || FALLBACK_IMAGE_ALTS[name] || `${name} preview`
}
