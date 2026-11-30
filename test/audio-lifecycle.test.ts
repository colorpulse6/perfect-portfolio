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

test("provider disposal is tied to unmount rather than pagePath changes", () => {
  const source = readFileSync("src/components/audio/AmbientAudioProvider.tsx", "utf8")
  assert.match(source, /return \(\) => \{\s*engine\.dispose\(\)/)
  assert.match(source, /\}, \[\]\)/)
  const interactionEffect = source.slice(source.indexOf("const initOnInteraction"), source.indexOf("}, [pagePath])") + "}, [pagePath])".length)
  assert.doesNotMatch(interactionEffect, /dispose\(/)
})
