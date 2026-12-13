import * as T from 'three'
import { figure } from './figures'
import { carve, type Sheet } from './carving'

const sheetCache = new Map<number, ReturnType<typeof figure>>()
const plane = new T.PlaneGeometry()
const materials = new Map<HTMLCanvasElement, T.MeshBasicMaterial>()
const bamboo = carve(
  -6,
  0,
  12,
  128,
  (c) => {
    c.path('M-5 0H5V128H-5Z', '#562c16')
    c.path('M-3 0H3V128H-3Z', '#c4772d')
    c.path('M-3 0H-1V128H-3Z', '#f9c156')
    c.path('M-5 80H5V85H-5Z', '#6c3813')
  },
  3,
)
const cache = (k: number) => {
  if (!sheetCache.has(k)) sheetCache.set(k, figure(k))
  return sheetCache.get(k)!
}
export function portrait(k: number) {
  const portrait = document.createElement('canvas')
  portrait.width = portrait.height = 200
  const c = portrait.getContext('2d', { willReadFrequently: true })!
  const [x, y, w] = [
    [-136, 98, 318],
    [-127, 96, 365],
    [-127, 110, 339],
    [-153, 71, 435],
  ][k]
  const { body, jaw } = cache(k)
  c.scale(200 / w, 200 / w)
  c.translate(-x, -y)
  c.drawImage(body.canvas, body.x, body.y, body.w, body.h)
  if (jaw) c.drawImage(jaw.canvas, (k === 1 ? 70 : 42) + jaw.x, (k === 1 ? 306 : 330) + jaw.y, jaw.w, jaw.h)
  c.globalCompositeOperation = 'source-in'
  c.fillStyle = '#241208'
  c.fillRect(x, y, w, w)
  portrait.setAttribute('aria-hidden', 'true')
  return portrait
}
type Joint = T.Group
const group = () => new T.Group()

export class Puppet {
  root = group()
  private order = 0
  private near: Joint[] = []
  private far: Joint[] = []
  private jaw?: Joint
  private centerRod!: Joint
  private handRod!: Joint
  private k = -1
  constructor(private layer: number) {}
  private attach(s: Sheet, parent: Joint = this.root) {
    if (!materials.has(s.canvas)) {
      const map = new T.CanvasTexture(s.canvas)
      map.flipY = false
      map.anisotropy = 2
      materials.set(
        s.canvas,
        new T.MeshBasicMaterial({
          map,
          side: T.DoubleSide,
          transparent: true,
          depthWrite: false,
          forceSinglePass: true,
        }),
      )
    }
    const obj = group(),
      sheet = new T.Mesh(plane, materials.get(s.canvas))
    sheet.scale.set(s.w, s.h, 1)
    sheet.position.set(s.x + s.w * 0.5, s.y + s.h * 0.5, 0)
    sheet.renderOrder = this.order++
    obj.add(sheet)
    parent.add(obj)
    return obj
  }
  set(k: number) {
    if (k === this.k) return
    this.root.clear()
    this.order = this.layer * 100
    this.k = k
    const s = cache(k)
    this.centerRod = this.attach(bamboo)
    this.handRod = this.attach(bamboo)
    this.jaw = undefined
    const arm = (far: boolean) => {
      const upper = this.attach(s.limb!(false, far))
      const lower = this.attach(s.limb!(true, far), upper)
      lower.position.x = 147
      const wrist = group()
      lower.add(wrist)
      wrist.position.x = 140
      if (far) this.attach(s.prop!, wrist)
      this.attach(s.hand!(far), wrist)
      return [upper, lower, wrist]
    }
    if (k !== 3) this.far = arm(true)
    this.attach(s.body)
    if (s.jaw) {
      this.jaw = this.attach(s.jaw)
      this.jaw.position.set(k === 1 ? 70 : 42, k === 1 ? 306 : 329, 0)
    }
    if (k !== 3) this.near = arm(false)
  }
  wrist(point: T.Vector3) {
    return this.handRod.getWorldPosition(point)
  }
  pose(x: number, y: number, z: number, roll: number, flex: number, time: number) {
    const k = this.k
    const pulse = Math.sin(time * 1.7 + this.layer * 1.8)
    this.root.position.set(x, y, 0)
    this.root.scale.set(z * (this.layer === 0 ? 1 : -1), z, 1)
    this.root.rotation.z = roll
    this.root.translateY((k === 1 ? -457 : -412) * z)
    this.centerRod.position.set(-16, k === 3 ? 300 : 240, 0)
    this.centerRod.scale.set(1.18, 24, 1)
    this.centerRod.rotation.z = 0.012 - roll * 0.35
    this.handRod.scale.set(0.68, 24, 1)
    if (this.jaw) this.jaw.rotation.z = 0.035 + 0.048 * pulse + flex * 0.36
    if (k === 3) {
      this.handRod.position.set(162, 353 + 42 * flex, 0)
    } else {
      const lowerArm = (k === 1 ? -0.72 : k === 2 ? 0.24 : -0.36) - flex * 0.69 + 0.095 * pulse
      const upperArm = (k === 1 ? 0.98 : k === 2 ? 1.12 : 1.02) - flex * 0.62 + 0.052 * Math.sin(time * 2)
      this.near[0].position.set(k === 1 ? 104 : 95, 353, 0)
      this.near[0].rotation.z = upperArm
      this.near[1].rotation.z = lowerArm - upperArm
      this.near[2].rotation.z = 0.19 - lowerArm - 0.32 * flex + 0.12 * pulse
      this.handRod.position.set(
        this.near[0].position.x + 147 * Math.cos(upperArm) + 140 * Math.cos(lowerArm),
        353 + 147 * Math.sin(upperArm) + 140 * Math.sin(lowerArm),
        0,
      )
      const back = 2.72 + 0.14 * flex + 0.025 * pulse
      const fore = 1.22 + 0.36 * flex + 0.03 * pulse
      this.far[0].position.set(-91, 349, 0)
      this.far[0].rotation.z = back
      this.far[1].rotation.z = fore - back
      this.far[2].rotation.z = (k === 0 ? 0.08 : 0.099) - flex * 0.48 - fore
    }
    this.handRod.rotation.z = 0.135 + 0.055 * pulse - roll * 0.7 - 0.13 * flex
  }
}
