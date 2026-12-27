import test from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { BLURB_OVERRIDE, GRAVITY_NODES, PRODUCTS, SCENES, SCENE_COPY, SOCIAL } from "../src/components/scroll/data/content.ts"
import { MOTION_STORAGE_KEY, getBrowserStorage, readStoredMotion, resolveInitialReducedMotion, writeStoredMotion } from "../src/components/scroll/engine/motionPreference.ts"

test("part 2 section order, products order, hero copy and CTA wiring match decisions", () => {
  assert.deepEqual(
    SCENES.map(scene => scene.id),
    ["hero", "showcase", "projects", "about", "work", "contact", "tools", "changelog", "essays", "newsletter", "creative", "atlas"]
  )
  assert.deepEqual(
    PRODUCTS,
    ["Job Toast", "El Form", "Cerebro", "Brain Atlas", "Polis Atlas", "GalAtlas", "Infinite Atlas", "Chimera"]
  )
  assert.equal(
    SCENE_COPY.hero.lead,
    "I build and ship complete products. Job Toast, El Form and Cerebro are live, so you can try my work before you talk to me."
  )
  assert.equal(SCENE_COPY.hero.cta, "See the work")
  assert.equal(SCENE_COPY.hero.ctaLink, "#showcase")
  assert.equal(SCENE_COPY.hero.secondaryCta, "Contact me")
  assert.equal(SCENE_COPY.hero.secondaryLink, "#contact")

  for (const name of ["Job Toast", "El Form", "Cerebro"]) {
    const blurb = BLURB_OVERRIDE[name]
    assert.ok(blurb && blurb.length > 40, `${name} has a factual one-liner`)
    assert.doesNotMatch(blurb, /[\u2014\u2013]/, `${name} blurb has no em/en dash`)
    assert.doesNotMatch(blurb, /\bReact\b|\bTypeScript\b|\bNode(\.js)?\b/, `${name} blurb avoids banned tech names`)
  }

  assert.deepEqual(GRAVITY_NODES.map(node => node.sceneId), SCENES.slice(1).map(scene => scene.id))
  assert.ok(SOCIAL.some(item => item.label === "Support" && item.href === "https://buymeacoffee.com/nicbarnes"))
})

test("header keeps Support and adds always-visible Contact link and Reduce motion switch", () => {
  const hud = readFileSync(new URL("../src/components/scroll/markup/Hud.tsx", import.meta.url), "utf8")
  const scenes = readFileSync(new URL("../src/components/scroll/markup/scenes/Scenes.tsx", import.meta.url), "utf8")
  const css = readFileSync(new URL("../src/components/scroll/scroll.css", import.meta.url), "utf8")

  assert.match(hud, /className="hud-contact" href="#contact" data-fly-scene="contact">Contact<\/a>/)
  assert.match(hud, /data-motion-toggle role="switch" aria-checked="false"/)
  assert.match(hud, /Reduce motion/)
  assert.match(hud, /item\.label === "Support"/)
  assert.match(scenes, /className="hero-actions"/)
  assert.match(scenes, /data-fly-scene="showcase"/)
  assert.match(scenes, /data-fly-scene="contact"/)
  assert.match(scenes, /Demo · \$\{demo\.category\}/)
  assert.match(css, /html\.ss-on\.ss-plain \.ss \.pin \{[^}]*position: relative/)
})

test("motionPreference resolves query, stored choice, and prefers-reduced-motion cleanly", () => {
  const store = new Map<string, string>()
  const storage = {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => { store.set(key, value) },
  }

  assert.equal(readStoredMotion(storage), null)
  assert.equal(resolveInitialReducedMotion({ queryRm: false, stored: null, prefersReduced: false }), false)
  assert.equal(resolveInitialReducedMotion({ queryRm: false, stored: null, prefersReduced: true }), true)

  writeStoredMotion(storage, true)
  assert.equal(store.get(MOTION_STORAGE_KEY), "1")
  assert.equal(readStoredMotion(storage), true)
  assert.equal(resolveInitialReducedMotion({ queryRm: false, stored: readStoredMotion(storage), prefersReduced: false }), true)

  writeStoredMotion(storage, false)
  assert.equal(store.get(MOTION_STORAGE_KEY), "0")
  assert.equal(readStoredMotion(storage), false)
  assert.equal(resolveInitialReducedMotion({ queryRm: false, stored: readStoredMotion(storage), prefersReduced: true }), false)

  assert.equal(resolveInitialReducedMotion({ queryRm: true, stored: false, prefersReduced: false }), true)

  const throwingStorage = {
    getItem() { throw new Error("blocked") },
    setItem() { throw new Error("blocked") },
  }
  assert.equal(readStoredMotion(throwingStorage), null)
  assert.doesNotThrow(() => writeStoredMotion(throwingStorage, true))

  const blockedHost = {} as { readonly localStorage?: never }
  Object.defineProperty(blockedHost, "localStorage", {
    get() { throw new Error("SecurityError: storage blocked") },
  })
  assert.equal(getBrowserStorage(blockedHost), null)
  assert.equal(readStoredMotion(getBrowserStorage(blockedHost)), null)
  assert.doesNotThrow(() => writeStoredMotion(getBrowserStorage(blockedHost), true))
})

test("Bugbot PR 42 safeguards: safe storage access, post-init hash selection, card coordinate reset, and plain collection reveal", () => {
  const engine = readFileSync(new URL("../src/components/scroll/engine/createScrollScenes.ts", import.meta.url), "utf8")
  const creative = readFileSync(new URL("../src/components/scroll/engine/creativeCarousel.ts", import.meta.url), "utf8")

  // #2: never read window.localStorage unguarded in createScrollScenes
  assert.doesNotMatch(engine, /window\.localStorage/)
  assert.match(engine, /getBrowserStorage\(\)/)

  // #1: initial selectNewsletterFragment runs after readerArts and letterRows are initialized
  const readerDecl = engine.indexOf("const readerEl = $('#newsletter .reader')")
  const letterRowsDecl = engine.indexOf("const letterRows = $$('#newsletter .pieces li')")
  const initSelectCall = engine.indexOf("if (selectNewsletterFragment() && S.plain) pendingPlainHashAlign = true;")
  assert.ok(readerDecl > 0 && letterRowsDecl > 0 && initSelectCall > readerDecl && initSelectCall > letterRowsDecl)
  assert.match(engine, /const shouldRealign = pendingPlainHashAlign && Math\.abs\(scrollY - plainHashAlignedY\) <= 2/)
  assert.match(engine, /if \(shouldRealign\) selectNewsletterFragment\(\)/)
  assert.match(engine, /shouldSettleSwipe\(swipe, scrollY\)/)

  // #3: clearPinnedStyles clears inline left/top/width/height on stagger children
  assert.match(engine, /kid\.style\.left = ''/)
  assert.match(engine, /kid\.style\.top = ''/)
  assert.match(engine, /kid\.style\.width = ''/)

  // #4: creativeCarousel and newsletter expose plain-mode reveal and restore
  assert.match(creative, /function setPlain\(on: boolean\)/)
  assert.match(engine, /function setNewsletterPlain\(on: boolean\)/)
  assert.match(engine, /creativeCarousel\.setPlain\(on\)/)
})
