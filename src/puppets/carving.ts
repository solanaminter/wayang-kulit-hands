// Leather coordinates are in the flat pattern's local space, with y down.
export const ink = '#271311',
  gold = '#f3ac36',
  brass = '#ad5519',
  ruby = '#cc2520',
  jade = '#148264',
  blue = '#303872',
  pearl = '#ffe1a3',
  hole = 'cut'
export const tau = 2 * Math.PI
export type Sheet = { canvas: HTMLCanvasElement; x: number; y: number; w: number; h: number }

export function carve(x: number, y: number, w: number, h: number, draw: (p: Pen) => void, dpi = 2): Sheet {
  const canvas = document.createElement('canvas')
  canvas.width = w * dpi
  canvas.height = h * dpi
  const c = canvas.getContext('2d', { willReadFrequently: true })!
  c.scale(dpi, dpi)
  c.translate(-x, -y)
  c.lineCap = c.lineJoin = 'round'
  draw(new Pen(c))
  return { canvas, x, y, w, h }
}

export class Pen {
  constructor(public c: CanvasRenderingContext2D) {}
  at(x: number, y: number, angle: number, fn: () => void, sx = 1, sy = sx) {
    const c = this.c
    c.save()
    c.translate(x, y)
    c.rotate(angle)
    c.scale(sx, sy)
    fn()
    c.restore()
  }
  path(d: string | Path2D, fill = ink, edge = '', width = 2) {
    const c = this.c,
      path = typeof d === 'string' ? new Path2D(d) : d
    if (fill) {
      if (fill === hole) c.globalCompositeOperation = 'destination-out'
      c.fillStyle = fill === hole ? 'black' : fill
      c.fill(path)
      c.globalCompositeOperation = 'source-over'
    }
    if (edge) {
      if (edge === hole) c.globalCompositeOperation = 'destination-out'
      c.strokeStyle = edge === hole ? 'black' : edge
      c.lineWidth = width
      c.stroke(path)
      c.globalCompositeOperation = 'source-over'
    }
  }
  line(d: string, color = ink, width = 2) {
    this.path(d, '', color, width)
  }
  dot(x: number, y: number, r: number, fill = hole, ry = r, a = 0, edge = '', w = 2) {
    const path = new Path2D()
    path.ellipse(x, y, r, ry, a, 0, tau)
    this.path(path, fill, edge, w)
  }
  along(d: string, step: number, fn: (index: number, x: number, y: number, a: number) => void) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    el.setAttribute('d', d)
    const len = el.getTotalLength(),
      n = Math.max(1, Math.round(len / step))
    for (let i = 0; i <= n; i++) {
      const t = (i * len) / n,
        p = el.getPointAtLength(t),
        q = el.getPointAtLength(t + 0.3)
      const r = el.getPointAtLength(t - 0.3)
      fn(i, p.x, p.y, Math.atan2(q.y - r.y, q.x - r.x))
    }
  }
  dots(d: string, step = 8, r = 2.4, fill = hole, ry = r, turn = 0) {
    this.along(d, step, (_, x, y, a) => this.dot(x, y, r, fill, ry, a + turn))
  }
  band(d: string, w = 14, color = gold) {
    this.line(d, ink, w + 4)
    this.line(d, color, w)
    this.dots(d, w * 0.72, w * 0.21, hole, w * 0.36, 0.38)
  }
  flower(x: number, y: number, r: number, n = 8, fill = ruby, a = 0) {
    this.at(
      x,
      y,
      a,
      () => {
        for (let j = 0; j < n; j++) {
          this.at(0, 0, (j * tau) / n, () => {
            this.path('M0 1 Q-8 -5 0 -10 Q8 -5 0 1', fill, ink, 0.72)
            this.dot(0, -6.4, 1.1, hole, 2.1)
          })
        }
        this.dot(0, 0, 3.8, gold, 3.8, 0, ink, 0.8)
        this.dot(0, 0, 1.9)
      },
      r * 0.1,
    )
  }
  // A pierced flame leaf, used in crowns, cuffs and the tails of sashes.
  leaf(x: number, y: number, angle: number, l: number, w: number, color = gold) {
    this.at(
      x,
      y,
      angle,
      () => {
        this.path('M0 0 C-21 -12 -5 -25 0 -45 C4 -28 23 -12 0 0Z', color, ink, 1.8)
        this.path('M0 -4 Q-11 -10 0 -31 Q12 -11 0 -4', ruby, ink, 1.3)
        this.path('M0 -8 Q-6 -12 0 -23 Q7 -13 0 -8', hole)
      },
      w / 21,
      l / 45,
    )
  }
  brooch(x: number, y: number, r: number, color = jade) {
    this.dot(x, y, r, ink)
    this.dot(x, y, r * 0.91, gold)
    this.dot(x, y, r * 0.69, color)
    for (let i = 0; i < 12; i++)
      this.dot(x + Math.cos((i * tau) / 12) * r * 0.805, y + Math.sin((i * tau) / 12) * r * 0.805, r * 0.09)
    this.flower(x, y, r * 0.64, 7, brass)
  }
  // Repeated hand-punched rosettes, clipped to the cut of the fabric.
  batik(d: string, w: number, y1: number, y2: number, step: number) {
    this.c.save()
    this.c.clip(new Path2D(d))
    for (let row = 0, y = y1; y < y2; y += step * 0.93, row++) {
      for (let x = -w + ((row % 2) * step) / 2; x < w; x += step) {
        this.flower(x, y, step * 0.43, 6, row % 2 ? ruby : jade, Math.PI / 6)
        this.dot(x + step / 2, y, step * 0.073)
        this.dot(x, y + step * 0.49, step * 0.055, hole, step * 0.102)
      }
    }
    this.c.restore()
  }
}
