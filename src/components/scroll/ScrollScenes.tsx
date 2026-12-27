import React, { useCallback, useEffect, useRef, useState } from "react"
import type { ScrollData } from "./data/types"
import { Hud } from "./markup/Hud"
import { TechSprite } from "./markup/TechSprite"
import { DetailDialog } from "./markup/DetailDialog"
import { StoryReaderDialog } from "./markup/StoryReaderDialog"
import { ChangelogArchiveDialog } from "./markup/ChangelogArchiveDialog"
import { HeroScene, AboutScene, ProjectsScene, ShowcaseScene, ToolsScene, CreativeScene, EssaysScene, NewsletterScene, ChangelogScene, WorkScene, ContactScene, AtlasScene } from "./markup/scenes/Scenes"

// Without JavaScript the scenes stack as a plain page: every heading, card and letter
// in flow. Inside <noscript>, so with scripts on it never applies and the scenes keep
// the prototype's fixed layering from the first paint.
const NO_SCRIPT_CSS = `
.ss .scene { height: auto; min-height: 100vh; }
.ss .pin { position: relative; opacity: 1; visibility: visible; pointer-events: auto; min-height: 100vh; }
.ss .ring, .ss .pieces { position: relative; display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 16px; max-width: 980px; }
.ss .ring li, .ss .pieces li { position: relative; left: auto; top: auto; margin: 0; width: auto; visibility: visible; }
.ss #sky { display: none; }
.ss #newsletter .inner { max-height: none; }
.ss .reader { pointer-events: auto; max-height: none; }
.ss .issue[hidden] { display: flex; }
.ss .issue { margin-bottom: 32px; }
.ss .issue-body { max-height: none; overflow: visible; mask-image: none; -webkit-mask-image: none; }
.ss #projects .project-stage { height: auto; padding: 0; overflow: visible; margin: 20px auto; width: min(100%, 980px); }
.ss #projects .project-globe, .ss #projects .project-track, .ss #projects .project-moon, .ss #projects .project-controls { display: none; }
.ss #projects .project-panel { position: relative; inset: auto; transform: none; width: 100%; max-height: none; overflow: visible; margin: 0; }
.ss #projects .project-leaf[hidden] { display: block; }
.ss #projects .project-leaf { margin-bottom: 28px; }
.ss #creative .creative-world[hidden] { display: block; }
.ss #creative .creative-switch, .ss #creative .creative-controls, .ss #creative .music-tabs, .ss #creative .story-index { display: none; }
.ss #creative .story-workspace { display: block; }
.ss #creative .story-leaf[hidden], .ss #creative .record-leaf[hidden], .ss #creative .tape-leaf[hidden] { display: flex; }
.ss #creative .story-panel { display: block; overflow: visible; }
.ss #creative .story-leaf { margin-bottom: 28px; }
.ss #creative .story-text { max-height: none; overflow: visible; }
.ss #creative .story-progress { display: none; }
.ss #creative .record-panel, .ss #creative .tape-panel { display: block; }
.ss #creative .music-project[hidden] { display: block; }
.ss #creative .record-leaf { margin: 0 0 20px; }
.ss #essays .essays-inner, .ss #creative .creative-inner { height: auto; max-height: none; }
.ss #essays .essay-spread { position: relative; overflow: visible; max-height: none; }
.ss .gravity-field { position: relative; inset: auto; display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px 18px; max-width: 860px; margin: 28px auto 0; pointer-events: auto; }
.ss .gravity-lines { display: none; }
.ss .gnode { position: relative; left: auto; top: auto; right: auto; bottom: auto; transform: none; }
.ss #showcase .showcase-horizon, .ss #showcase .showcase-rim { display: none; }
.ss .changelog-actions { display: none; }
.ss .hud { z-index: 5; }
.ss { font-size: max(11px, 1rem); background: #111; color: rgba(232, 236, 255, 0.96); }
`
const SCENE_COMPONENTS: Record<string, React.ComponentType<{ data: ScrollData; scene: ScrollData["scenes"][number]; onOpenChangelog?: () => void }>> = {
  hero: HeroScene,
  showcase: ShowcaseScene,
  projects: ProjectsScene,
  about: AboutScene,
  work: WorkScene,
  contact: ContactScene,
  tools: ToolsScene,
  changelog: ChangelogScene,
  essays: EssaysScene,
  newsletter: NewsletterScene,
  creative: CreativeScene,
  atlas: AtlasScene,
}
const ScrollScenes = React.memo(function ScrollScenes({ data }: { data: ScrollData }) {
  const root = useRef<HTMLDivElement>(null)
  const [changelogOpen, setChangelogOpen] = useState(false)
  const openChangelog = useCallback(() => setChangelogOpen(true), [])
  const closeChangelog = useCallback(() => setChangelogOpen(false), [])
  useEffect(() => {
    let cancelled = false
    let dispose: (() => void) | undefined
    import("./engine/createScrollScenes").then(({ createScrollScenes }) => {
      if (cancelled) return
      document.documentElement.classList.add("ss-on")
      try {
        dispose = createScrollScenes(root.current!, { data }).dispose
      } catch (error) {
        document.documentElement.classList.remove("ss-on")
        throw error
      }
    })
    return () => { cancelled = true; dispose?.() }
  }, [data])
  return <div ref={root} className="ss" data-ss-version="r14">
    <noscript dangerouslySetInnerHTML={{ __html: `<style>${NO_SCRIPT_CSS}</style>` }} />
    <canvas id="sky" className="ph-no-capture" aria-hidden="true" />
    <TechSprite />
    <Hud scenes={data.scenes} />
    <p className="vh" id="orbit-announce" aria-live="polite" aria-atomic="true" />
    <main id="scenes">{data.scenes.map(scene => {
      const Component = SCENE_COMPONENTS[scene.id]
      return <Component key={scene.id} data={data} scene={scene} onOpenChangelog={openChangelog} />
    })}</main>
    <DetailDialog />
    <StoryReaderDialog />
    <ChangelogArchiveDialog items={data.allChangelog} open={changelogOpen} onClose={closeChangelog} rootRef={root} />
    <p id="fallback" hidden />
  </div>
})
export default ScrollScenes
