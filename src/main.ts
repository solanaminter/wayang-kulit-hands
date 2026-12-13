import './style.css'
import {
  createIcons,
  createElement,
  Eye,
  Drama,
  Maximize,
  Minimize,
  Video,
  VolumeX,
  Volume2,
  Camera,
  EyeOff,
  RotateCcw,
  Keyboard,
  Zap,
  X,
} from 'lucide'
import { Theatre, type Quality } from './stage'
import { portrait } from './puppets/rig'
import { names, fullNames } from './puppets/figures'
import { Tracker } from './tracking'
import { Score } from './music'

createIcons({ icons: { Eye, Drama, Maximize, Video, VolumeX, Camera, EyeOff, RotateCcw, Keyboard, Zap, X } })
const $ = <E extends HTMLElement = HTMLButtonElement>(selector: string) =>
  document.querySelector<E>(selector)!
const stage = $<HTMLCanvasElement>('#stage')
const theatre = new Theatre(stage)
const guide = $<HTMLDialogElement>('dialog')
const sound = $('#sound')
const score = new Score((playing) => {
  sound.ariaLabel = playing ? 'Mute sound' : 'Enable sound'
  sound.title = sound.ariaLabel + ' (M)'
  sound.ariaPressed = String(playing)
  sound.replaceChildren(createElement(playing ? Volume2 : VolumeX))
})
sound.onclick = () => score.toggle()

let toastTimer = 0
function notice(message: string, permanent = false) {
  clearTimeout(toastTimer)
  const element = $('#notice')
  element.textContent = message
  if (!permanent) toastTimer = window.setTimeout(() => (element.textContent = ''), message.length > 30 ? 4200 : 1650)
}

let lastThunder = -10000
function thunder() {
  if (performance.now() - lastThunder < 1000) return
  lastThunder = performance.now()
  theatre.thunder()
  score.play()
  score.thunder()
  $('#thunder').classList.add('hit')
  setTimeout(() => $('#thunder').classList.remove('hit'), 410)
}
$('#thunder').onclick = thunder

const tracker = new Tracker(
  theatre.aims,
  thunder,
  (index) => {
    theatre.press(index)
    score.strike(theatre.aims[index].x)
  },
  (on, message, permanent) => {
    $('#webcam').ariaPressed = String(on)
    notice(message, permanent)
  },
)
$('#webcam').onclick = () => {
  if (!tracker.enabled) score.play()
  void tracker.toggle()
}

const cast = names.map((name, k) => {
  const button = document.createElement('button')
  button.className = 'puppet'
  button.innerHTML = `<span class="portrait"><b>${k + 1}</b></span>${name}`
  button.firstChild!.appendChild(portrait(k))
  button.ariaPressed = String(k === 0)
  button.ariaLabel = fullNames[k]
  button.title = fullNames[k]
  button.onclick = () => select(k)
  $('#cast').appendChild(button)
  return button
})
function select(k: number) {
  cast.forEach((el, i) => (el.ariaPressed = String(i === k)))
  theatre.select(k)
  score.play()
  score.strike()
}

function view(back: boolean) {
  $('#audience').ariaPressed = String(!back)
  $('#backstage').ariaPressed = String(back)
  theatre.isBackstage = back
  score.view(back)
}
$('#audience').onclick = () => view(false)
$('#backstage').onclick = () => view(true)
function help(open = !guide.open) {
  if (open === guide.open) return
  if (open) guide.show()
  else guide.close()
  $('#controls').ariaExpanded = String(open)
}
$('#controls').onclick = () => help()
$('#close').onclick = () => help(false)
document.addEventListener('pointerdown', (event) => {
  const el = event.target as Node
  if (guide.open && !guide.contains(el) && !$('#controls').contains(el)) help(false)
})

const restore = $('#restore')
function toggleHUD() {
  help(false)
  const clean = document.body.classList.toggle('clean')
  restore.hidden = !clean
  if (clean) {
    notice('')
    restore.classList.remove('faded')
    setTimeout(() => restore.classList.add('faded'), 2600)
  }
}
$('#hide').onclick = restore.onclick = toggleHUD

function framing(closeup: boolean) {
  theatre.closeup = closeup
  $('#wide').ariaPressed = String(!closeup)
  $('#closeup').ariaPressed = String(closeup)
}
$('#wide').onclick = () => framing(false)
$('#closeup').onclick = () => framing(true)
const graphics = document.querySelectorAll<HTMLButtonElement>('[data-quality]')
graphics.forEach(button => {
  button.onclick = () => {
    theatre.setQuality(button.dataset.quality as Quality)
    graphics.forEach(option => (option.ariaPressed = String(option === button)))
  }
})

const snapshot = $('#snapshot')
async function savePNG() {
  if (snapshot.disabled) return
  snapshot.disabled = true
  try {
    const png = await theatre.snapshot()
    if (!png) throw new Error('PNG unavailable')
    const link = document.createElement('a')
    link.href = URL.createObjectURL(png)
    link.download = `wayang-kulit-${Date.now()}.png`
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(link.href), 30000)
    notice('Snapshot saved')
  } catch {
    notice('Could not save a snapshot on this device.')
  } finally {
    snapshot.disabled = false
  }
}
snapshot.onclick = savePNG

const fullscreen = $('#fullscreen')
fullscreen.hidden = !document.fullscreenEnabled
fullscreen.onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  } catch {
    notice('Fullscreen is unavailable in this browser.')
  }
}
document.onfullscreenchange = () => {
  const active = Boolean(document.fullscreenElement)
  fullscreen.title = fullscreen.ariaLabel = active ? 'Exit fullscreen' : 'Enter fullscreen'
  fullscreen.replaceChildren(createElement(active ? Minimize : Maximize))
}

const pointers = new Map<number, number>()
function move(e: PointerEvent) {
  const index = pointers.get(e.pointerId) ?? (e.pointerType === 'mouse' ? 0 : -1)
  if (index < 0 || guide.open || tracker.enabled) return
  if (
    e.pointerType === 'mouse' &&
    !pointers.size && restore.hidden &&
    (e.clientY < 0.127 * innerHeight || e.clientY > 0.83 * innerHeight)
  ) {
    theatre.aims[index].active = false
    return
  }
  Object.assign(theatre.aims[index], { active: true, x: e.clientX / innerWidth, y: e.clientY / innerHeight })
}
stage.onpointermove = move
stage.onpointerdown = (e) => {
  if (e.button !== 0 || pointers.size >= 2) return
  if (tracker.enabled) tracker.off('Switched to manual controls')
  score.play()
  score.strike(e.clientX / innerWidth)
  const index = Array.from(pointers.values()).includes(0) ? 1 : 0
  pointers.set(e.pointerId, index)
  stage.setPointerCapture(e.pointerId)
  theatre.aims[index].bend = 1
  theatre.press(index)
  move(e)
}
function release(e: PointerEvent) {
  const index = pointers.get(e.pointerId)
  if (index === undefined) return
  theatre.aims[index].bend = 0
  pointers.delete(e.pointerId)
}
stage.onpointerup = stage.onpointercancel = stage.onlostpointercapture = release
window.onblur = () => {
  theatre.aims.forEach((a) => (a.bend = 0))
  pointers.clear()
}
function reset() {
  tracker.off()
  for (const id of pointers.keys()) {
    if (stage.hasPointerCapture(id)) stage.releasePointerCapture(id)
  }
  pointers.clear()
  lastThunder = -10000
  theatre.reset()
  framing(false)
  notice('Stage reset')
}
$('#reset').onclick = reset

window.onkeydown = (e) => {
  if (e.ctrlKey || e.altKey || e.metaKey || e.isComposing) return
  if (e.code === 'Space') e.preventDefault()
  if (e.repeat) return
  if (e.key === '?' || e.code === 'Slash') {
    if (!restore.hidden) toggleHUD()
    help()
    return
  }
  if (e.key === 'Escape') {
    if (guide.open) help(false)
    else if (!restore.hidden) toggleHUD()
    return
  }
  if (/^[1-4]$/.test(e.key)) select(Number(e.key) - 1)
  switch (e.code) {
    case 'Space': thunder(); break
    case 'KeyH': toggleHUD(); break
    case 'KeyP': void savePNG(); break
    case 'KeyR': reset(); break
    case 'KeyM': score.toggle(); break
    case 'KeyC': framing(!theatre.closeup); break
    case 'KeyV': view(!theatre.isBackstage); break
  }
}

let last = performance.now()
function draw(time: number) {
  const dt = Math.max(0, Math.min(0.08, (time - last) * 0.001))
  last = time
  tracker.detect(time)
  theatre.update(dt)
  score.beat(theatre.speed)
  requestAnimationFrame(draw)
}
requestAnimationFrame(draw)
