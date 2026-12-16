// Headless Chrome checks and screenshots of the Showcase station on the home route.
// Run against: npx gatsby serve -p 9123 -H 127.0.0.1
//   node scripts/showcase-capture.mjs [sizes, e.g. 1440x900,390x844]
// Checks: heading, beacon, actions and rim sit above the bottom legend; focus cannot
// scroll the pin; arrow keys, Home, End and a sideways wheel turn the rim; a vertical
// wheel still scrolls the page. Screenshots go to /tmp/showcase-rim-shots/.
import { spawn } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const OUT = '/tmp/showcase-rim-shots'
mkdirSync(OUT, { recursive: true })
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const port = 9333 + Math.floor(Math.random() * 500)
const profile = mkdtempSync(path.join(os.tmpdir(), 'showcase-rim-'))
const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--no-first-run', '--hide-scrollbars', '--mute-audio', 'about:blank'], { stdio: 'ignore' })
const sleep = ms => new Promise(r => setTimeout(r, ms))
let fails = 0
try {
  let target
  for (let i = 0; i < 50 && !target; i++) { await sleep(200); try { target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page') } catch {} }
  const ws = new WebSocket(target.webSocketDebuggerUrl)
  await new Promise(r => ws.addEventListener('open', r))
  let id = 0; const pending = new Map()
  ws.addEventListener('message', m => { const d = JSON.parse(m.data); if (d.id && pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id) } })
  const send = (method, params = {}) => new Promise(res => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })) })
  const ev = async expr => { const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }); if (r.result.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 400)); return r.result.result.value }
  const until = async (expr, ms = 15000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await ev(expr)) return true; await sleep(100) } return false }
  await send('Page.enable')
  const SIZES = (process.argv[2] || '1440x900,1440x700,1280x600,1024x768,768x1024,390x844,390x664,360x640').split(',').map(s => s.split('x').map(Number))
  const MEASURE = `(() => {
    const q = s => document.querySelector('#showcase ' + s), r = e => e.getBoundingClientRect()
    const pin = q('.pin'), hudB = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hud-bottom')) || 54
    const limit = innerHeight - hudB
    const parts = { h2: q('h2'), beacon: q('.showcase-beacon'), actions: q('.showcase-actions'), rim: q('.showcase-rim'), rimbar: q('.showcase-rimbar'), activeTab: q('.rim-marker.active') }
    const out = {}; let ok = true
    for (const k in parts) { const b = r(parts[k]); out[k] = Math.round(b.top) + '-' + Math.round(b.bottom); if (b.top < 0 || b.bottom > limit + 0.5 || b.left < -0.5 || b.right > innerWidth + 0.5) { ok = false; out[k] += ' OUT' } }
    const hdr = document.querySelector('.ss .hud-top, .ss header, header');
    const visTabs = [...document.querySelectorAll('#showcase .rim-marker')].filter(m => getComputedStyle(m).opacity !== '0').map(m => m.textContent)
    return { vw: innerWidth, vh: innerHeight, hudB, limit, ok, out, overflowY: getComputedStyle(pin).overflowY, pinScroll: pin.scrollTop, pinSH: pin.scrollHeight, pinCH: pin.clientHeight, docSW: document.documentElement.scrollWidth, active: q('h3').textContent, img: !!q('.showcase-visual.shot img'), visTabs, top: hdr ? Math.round(r(hdr).bottom) : null }
  })()`
  for (const [w, h] of SIZES) {
    const mobile = w < 600
    await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: mobile ? 2 : 1, mobile })
    await send('Page.navigate', { url: 'http://127.0.0.1:9123/?ss-debug' })
    if (!await until('(window.__ss ? __ss.frames : -1) > 30')) throw new Error('engine did not start')
    const idx = await ev(`__ss.scenes.findIndex(x => x.id === 'showcase')`)
    await ev(`__ss.goto(${idx})`); await sleep(1200)
    for (const [name, slug] of [['ostra', 'ostra-supply'], ['cbam', 'cbam-workbench'], ['koma', 'motion-site'], ['velaria', 'luxury-stay'], ['steg', 'configurator'], ['vane', 'saas-launch'], ['pipwick', 'wonder-factory']]) {
      if (slug) await ev(`document.getElementById('showcase-tab-${slug}').click()`)
      else await ev(`document.querySelector('#showcase [aria-label="Next demo"]').click()`)
      await sleep(700)
      await ev(`Promise.all([...document.querySelectorAll('#showcase img')].map(i => i.decode().catch(() => 0)))`)
      const m = await ev(MEASURE)
      // focus every control in the pin, then check the pin did not scroll
      const scrolled = await ev(`(() => { const pin = document.querySelector('#showcase .pin'); let max = 0; for (const el of pin.querySelectorAll('a, button')) { el.focus(); max = Math.max(max, pin.scrollTop) } pin.scrollTop = 500; max = Math.max(max, pin.scrollTop); document.activeElement.blur(); return max })()`)
      if (!m.ok || scrolled !== 0) fails++
      console.log(`${w}x${h} ${name}: ${m.ok && scrolled === 0 ? 'PASS' : 'FAIL'} active="${m.active}" img=${m.img} limit=${m.limit} hud=${m.hudB} focusScroll=${scrolled} overflowY=${m.overflowY} docSW=${m.docSW} ${JSON.stringify(m.out)} tabs=${m.visTabs.length}`)
      const shot = await send('Page.captureScreenshot', { format: 'png' })
      writeFileSync(`${OUT}/${w}x${h}-${name}.png`, Buffer.from(shot.result.data, 'base64'))
    }
  }
  // interaction: keys, wheel, at 1440x900
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false })
  await send('Page.navigate', { url: 'http://127.0.0.1:9123/?ss-debug' })
  await until('(window.__ss ? __ss.frames : -1) > 30')
  const idx = await ev(`__ss.scenes.findIndex(x => x.id === 'showcase')`)
  await ev(`__ss.goto(${idx})`); await sleep(1200)
  const active = () => ev(`document.querySelector('#showcase .rim-marker.active .rim-label').textContent + ' @y' + Math.round(scrollY)`)
  const log = async (label, expect) => { const a = await active(); const ok = a.startsWith(expect); if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'} ${label}: ${a}`) }
  const key = async k => { for (const type of ['keyDown', 'keyUp']) await send('Input.dispatchKeyEvent', { type, key: k, code: k, windowsVirtualKeyCode: { ArrowRight: 39, ArrowLeft: 37, Home: 36, End: 35 }[k] }); await sleep(150) }
  const wheel = async (dx, dy, n = 1) => { for (let i = 0; i < n; i++) { await ev(`document.querySelector('#showcase .showcase-inner').dispatchEvent(new WheelEvent('wheel', { deltaX: ${dx}, deltaY: ${dy}, bubbles: true, cancelable: true }))`) } await sleep(200) }
  await log('start', '01')
  await key('ArrowRight'); await log('ArrowRight', '02')
  await key('ArrowLeft'); await key('ArrowLeft'); await log('ArrowLeft x2 wraps', '07')
  await ev(`document.querySelector('#showcase .rim-marker.active').focus()`)
  await key('Home'); await log('Home in tablist', '01')
  await key('End'); await log('End in tablist', '07')
  await key('Home')
  const y0 = await ev('scrollY')
  await wheel(12, 1, 30); await log('one sideways gesture (30 events, 360px)', '02')
  await sleep(900)
  await wheel(-30, 0, 4); await log('sideways back', '01')
  const y1 = await ev('scrollY'); console.log(`${y1 === y0 ? 'PASS' : 'FAIL'} sideways wheel left page scroll alone: ${y0} -> ${y1}`); if (y1 !== y0) fails++
  await sleep(600)
  for (let i = 0; i < 2; i++) await send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: 720, y: 400, deltaX: 0, deltaY: 120 }); await sleep(500)
  const y2 = await ev('scrollY'); console.log(`${y2 > y1 ? 'PASS' : 'FAIL'} vertical wheel scrolls the page: ${y1} -> ${y2}`); if (!(y2 > y1)) fails++
  ws.close()
} finally {
  chrome.kill(); await sleep(500); rmSync(profile, { recursive: true, force: true })
}
console.log(fails ? `FAILS: ${fails}` : 'ALL PASS')
process.exit(fails ? 1 : 0)
