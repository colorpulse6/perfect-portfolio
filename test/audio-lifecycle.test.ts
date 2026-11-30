import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"
import { AmbientEngine } from "../src/components/audio/AmbientEngine.ts"

class FakeGain {
  gain = {
    value: 0,
    cancelScheduledValues() {},
    setValueAtTime() {},
    linearRampToValueAtTime() {},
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

test("provider disposal is tied to unmount rather than pagePath changes", () => {
  const source = readFileSync("src/components/audio/AmbientAudioProvider.tsx", "utf8")
  assert.match(source, /return \(\) => \{\s*engine\.dispose\(\)/)
  assert.match(source, /\}, \[\]\)/)
  const interactionEffect = source.slice(source.indexOf("const initOnInteraction"), source.indexOf("}, [pagePath])") + "}, [pagePath])".length)
  assert.doesNotMatch(interactionEffect, /dispose\(/)
})
