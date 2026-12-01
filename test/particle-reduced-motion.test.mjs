import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"

const source = readFileSync("src/components/nebula/ParticleBackground.tsx", "utf8")

test("reduced motion keeps the particle backdrop on R3F demand rendering", () => {
  const preference = readFileSync("src/helpers/usePrefersReducedMotion.ts", "utf8")
  assert.match(preference, /prefers-reduced-motion: reduce/)
  assert.match(preference, /addEventListener\("change"/)
  assert.match(source, /usePrefersReducedMotion\(\)/)
  assert.match(source, /frameloop=\{reducedMotion \? "demand" : "always"\}/)
})

test("particle demand rendering invalidates for a new theme and canvas size", () => {
  assert.match(source, /invalidate\(\)/)
  assert.match(source, /\[invalidate, theme, size\.width, size\.height\]/)
})

test("Journey capture keeps exclusive control of the particle frame loop", () => {
  assert.match(source, /journey \? "never" : reducedMotion \? "demand" : "always"/)
})
