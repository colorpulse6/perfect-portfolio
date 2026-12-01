import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"
import { AmbientEngine } from "../src/components/audio/AmbientEngine.ts"

class FakeGain {
  ramps: number[] = []
  gain = {
    value: 0,
    cancelScheduledValues() {},
    setValueAtTime() {},
    linearRampToValueAtTime: (value: number) => { this.ramps.push(value) },
  }
  disconnectCalls = 0
  connect() {}
  disconnect() { this.disconnectCalls += 1 }
}

class FakeMediaSource {
  disconnectCalls = 0
  connect() {}
  disconnect() { this.disconnectCalls += 1 }
}

class FakeAudioContext {
  currentTime = 0
  destination = {}
  state = "running"
  gain = new FakeGain()
  source = new FakeMediaSource()
  closeCalls = 0
  createGain() { return this.gain }
  createMediaElementSource() { return this.source }
  resume() { return Promise.resolve() }
  close() { this.closeCalls += 1; return Promise.resolve() }
}

class FakeAudio {
  paused = true
  loop = false
  crossOrigin = ""
  pauseCalls = 0
  play() { this.paused = false; return Promise.resolve() }
  pause() { this.pauseCalls += 1; this.paused = true }
}

test("disposing initialized ambient audio releases browser resources without playback", () => {
  const original = {
    window: globalThis.window,
    localStorage: globalThis.localStorage,
    AudioContext: globalThis.AudioContext,
    Audio: globalThis.Audio,
  }
  const context = new FakeAudioContext()
  const audio = new FakeAudio()

  Object.assign(globalThis, {
    window: {},
    localStorage: { getItem: () => null, setItem() {} },
    AudioContext: class { constructor() { return context } },
    Audio: class { constructor() { return audio } },
  })

  try {
    const engine = new AmbientEngine()
    assert.equal(engine.muted, true)
    assert.equal(engine.initialized, false)

    engine.init()
    assert.equal(audio.paused, false)
    assert.equal(context.gain.gain.value, 0)

    engine.dispose()
    engine.resume()

    assert.equal(audio.pauseCalls, 1)
    assert.equal(context.source.disconnectCalls, 1)
    assert.equal(context.gain.disconnectCalls, 1)
    assert.equal(context.closeCalls, 1)
    assert.equal(engine.initialized, false)
  } finally {
    Object.assign(globalThis, original)
  }
})

test("ambient audio stays muted and toggles in memory when browser storage is denied", () => {
  const original = {
    window: globalThis.window,
    localStorage: globalThis.localStorage,
  }
  let writeAttempts = 0

  Object.assign(globalThis, {
    window: {},
    localStorage: {
      getItem() { throw new Error("Storage access denied") },
      setItem() {
        writeAttempts += 1
        throw new Error("Storage access denied")
      },
    },
  })

  try {
    const engine = new AmbientEngine()
    assert.equal(engine.muted, true)
    assert.doesNotThrow(() => engine.setMuted(false))
    assert.equal(engine.muted, false)
    assert.doesNotThrow(() => engine.setMuted(true))
    assert.equal(engine.muted, true)
    assert.equal(writeAttempts, 2)
  } finally {
    Object.assign(globalThis, original)
  }
})

test("ambient audio continues to use saved preferences when browser storage is available", () => {
  const original = {
    window: globalThis.window,
    localStorage: globalThis.localStorage,
  }
  const saved: string[] = []

  Object.assign(globalThis, {
    window: {},
    localStorage: {
      getItem: () => "false",
      setItem: (_key: string, value: string) => saved.push(value),
    },
  })

  try {
    const engine = new AmbientEngine()
    assert.equal(engine.muted, false)
    engine.setMuted(true)
    assert.deepEqual(saved, ["true"])
  } finally {
    Object.assign(globalThis, original)
  }
})

test("music suppression restores the listener preference without persisting a temporary mute", () => {
  const original = {
    window: globalThis.window,
    localStorage: globalThis.localStorage,
    AudioContext: globalThis.AudioContext,
    Audio: globalThis.Audio,
  }
  const context = new FakeAudioContext()
  const audio = new FakeAudio()
  const saved: string[] = []

  Object.assign(globalThis, {
    window: {},
    localStorage: { getItem: () => "false", setItem: (_key: string, value: string) => saved.push(value) },
    AudioContext: class { constructor() { return context } },
    Audio: class { constructor() { return audio } },
  })

  try {
    const engine = new AmbientEngine()
    engine.init()
    assert.equal(engine.muted, false)
    assert.equal(context.gain.gain.value, 0.45)

    engine.setSuppressed(true)
    assert.equal(engine.muted, false, "music must not replace the listener preference")
    assert.deepEqual(saved, [], "temporary music ducking must not be stored")
    assert.equal(context.gain.ramps.at(-1), 0)

    engine.setMuted(true)
    engine.setMuted(false)
    assert.deepEqual(saved, ["true", "false"], "explicit changes still persist during playback")
    assert.equal(context.gain.ramps.at(-1), 0, "explicit unmute stays suppressed until music stops")

    engine.setSuppressed(false)
    assert.equal(context.gain.ramps.at(-1), 0.45, "pause or close restores an unmuted listener")

    engine.setMuted(true)
    engine.setSuppressed(true)
    engine.setSuppressed(false)
    assert.equal(context.gain.ramps.at(-1), 0, "stored mute remains in force after music stops")
  } finally {
    Object.assign(globalThis, original)
  }
})

test("suppression requested before provider initialization reaches the new engine", () => {
  const original = {
    window: globalThis.window,
    localStorage: globalThis.localStorage,
    AudioContext: globalThis.AudioContext,
    Audio: globalThis.Audio,
  }
  const context = new FakeAudioContext()
  const audio = new FakeAudio()

  Object.assign(globalThis, {
    window: {},
    localStorage: { getItem: () => "false", setItem() {} },
    AudioContext: class { constructor() { return context } },
    Audio: class { constructor() { return audio } },
  })

  try {
    const engine = new AmbientEngine()
    engine.setSuppressed(true)
    engine.init()
    assert.equal(engine.muted, false)
    assert.equal(context.gain.gain.value, 0, "engine starts silent when music was already active")
    engine.setSuppressed(false)
    assert.equal(context.gain.ramps.at(-1), 0.45)
  } finally {
    Object.assign(globalThis, original)
  }
})

test("provider disposal is tied to unmount rather than pagePath changes", () => {
  const source = readFileSync("src/components/audio/AmbientAudioProvider.tsx", "utf8")
  assert.match(source, /return \(\) => \{\s*engine\.dispose\(\)/)
  assert.match(source, /\}, \[\]\)/)
  const interactionEffect = source.slice(source.indexOf("const initOnInteraction"), source.indexOf("}, [pagePath])") + "}, [pagePath])".length)
  assert.doesNotMatch(interactionEffect, /dispose\(/)
})

test("music ducks ambient output without changing its stored mute preference", () => {
  const source = readFileSync("src/components/music/MusicBar.tsx", "utf8")
  assert.match(source, /setAmbientSuppressed\?\.\(player\.playing\)/)
  assert.doesNotMatch(source, /ambient\.toggle\(\)/)
})

test("provider retains early music suppression and interaction sounds honor it", () => {
  const provider = readFileSync("src/components/audio/AmbientAudioProvider.tsx", "utf8")
  const interactions = readFileSync("src/components/audio/useInteractionSounds.ts", "utf8")
  assert.match(provider, /const suppressionRef = useRef\(false\)/)
  assert.match(provider, /engine\.setSuppressed\(suppressionRef\.current\)/)
  assert.match(interactions, /audio\.muted \|\| audio\.suppressed/)
})
