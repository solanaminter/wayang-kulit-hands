import { CanvasTexture, DataTexture, LinearFilter, RepeatWrapping, RGBAFormat } from 'three'
import { Pen, tau } from './puppets/carving'

function rng(seed: number) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}

// Cotton fibres and dye irregularities. Red stores smooth tileable noise for rays and smoke.
export function clothTexture() {
  const rnd = rng(633),
    n = 512,
    bytes = new Uint8Array(n * n * 4)
  const noise = Float32Array.from({ length: n * n }, rnd)
  const sample = (x: number, y: number) => noise[(x & 511) + (y & 511) * 512]
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const i = (x + n * y) * 4
      bytes[i] = sample(x, y) * 255
      bytes[i + 1] = (sample(x, y) + sample(x >> 3, y) + sample(x, y >> 3) + sample(x, 1) + sample(1, y)) * 51
      bytes[i + 2] = 255 * (0.35 * sample(x >> 5, y) + 0.45 * sample(x, y >> 5) + 0.2 * sample(x, y))
      bytes[i + 3] = 255
    }
  }
  const t = new DataTexture(bytes, n, n, RGBAFormat)
  t.magFilter = t.minFilter = LinearFilter
  t.wrapS = t.wrapT = RepeatWrapping
  t.needsUpdate = true
  return t
}

type Random = () => number
function palm(p: Pen, x: number, y: number, h: number, bend: number, rnd: Random) {
  p.at(
    x,
    y,
    0,
    () => {
      p.path(
        `M-18 12 Q${bend * 0.18} -245 ${bend - 7} -507 L${bend + 7} -507 Q${bend * 0.18 + 16} -245 21 12`,
        'black',
      )
      p.at(bend, -494, 0, () => {
        for (let i = 0; i < 15; i++) {
          const angle = (tau * i) / 15 + rnd() * 0.17
          const dx = Math.sin(angle) * (134 + rnd() * 142)
          const dy = Math.cos(angle) * (90 + rnd() * 100) + 61
          const cx = dx * 0.69 + (rnd() - 0.5) * 150
          const cy = dy * 0.35 - 80 - rnd() * 82
          const d = `M0 0 Q${cx} ${cy} ${dx} ${dy}`
          p.line(d, 'black', 4)
          for (let j = 1; j < 44; j++) {
            const t = j / 44,
              b = 1 - t
            const xx = 2 * b * t * cx + t * t * dx,
              yy = 2 * b * t * cy + t * t * dy
            for (const side of [-1, 1]) {
              if (rnd() < 0.13) continue
              const l = (0.3 + 0.7 * Math.sin(Math.PI * t)) * (34 + rnd() * 42)
              const vx = (dx * t + (1 - 2 * t) * cx) * 0.09
              p.at(xx, yy, 0, () => {
                const move = vx + Math.sign(dx) * l * 0.25
                const rise = side * l * 0.68 + 20
                p.path(
                  `M-3 -1 Q${move} ${rise * 0.33 - 9} ${move * 1.33} ${rise} Q${move * 0.9} ${rise * 0.43} 4 1`,
                  'black',
                )
              })
            }
          }
        }
        for (let i = 0; i < 8; i++) p.dot(rnd() * 38 - 20, rnd() * 22, 12, 'black', 19, 0.4 - rnd())
      })
    },
    h / 500,
  )
}
// Timber houses on stilts and a tiered, pyramidal roof on the riverbank.
// Green above the grey value acts as an emission mask for the windows.
function house(p: Pen, x: number, y: number, s: number, tiers: number) {
  p.at(x, y, 0, () => {
    const c = p.c
    c.fillStyle = 'black'
    c.fillRect(-65, -61, 130, 48)
    c.fillRect(-73, -18, 146, 9)
    for (let i = 0; i < 7; i++) c.fillRect(-63 + 20 * i, -17, 6, 30)
    for (let i = 0; i < 5; i++) {
      const xx = -56 + 24 * i
      c.fillStyle = i === 2 ? '#00ff00' : '#008c00'
      c.fillRect(xx, -43, 13, 21)
      c.fillStyle = 'black'
      c.fillRect(xx + 5, -43, 2, 21)
      p.path(`M${xx - 2} -43 l8 -6 9 6Z`, '#00bb00')
    }
    p.line('M-70 -31H72 M-69 -20H72', 'black', 3)
    for (let i = -10; i < 11; i++) p.line(`M${i * 7} -33v16`, 'black', 2)
    for (let i = 0; i < tiers; i++) {
      const last = i === tiers - 1
      p.at(0, -53 - i * 35, 0, () => {
        c.fillStyle = 'black'
        if (!last) c.fillRect(-50, -48, 100, 32)
        p.path(last && tiers > 1
          ? 'M-100 0 Q-34 -36 0 -96 Q39 -33 100 0Z'
          : 'M-104 0 L-79 -14 L-46 -54 H46 L79 -14 L104 0Z', 'black')
        for (const side of [-1, 1]) {
          p.at(0, 0, 0, () => {
            p.path('M67 -7 Q99 0 108 -15 L101 1 L77 4Z', 'black')
            if (last && tiers === 1) p.path('M35 -50 L58 -70 L49 -50Z', 'black')
          }, side, 1)
        }
        p.line('M-97 5 H97', 'black', 4)
        if (!last) {
          for (let j = -4; j <= 4; j++) {
            c.fillStyle = '#009000'
            c.fillRect(10 * j - 3, -35, 6, 8)
          }
        } else if (tiers > 1) {
          p.line('M0 -88 V-138', 'black', 4)
          for (let j = 0; j < 4; j++) p.dot(0, -93 - j * 10, 9 - j * 2, 'black', 5)
        }
      }, 1 - i * 0.211)
    }
  }, s)
}

function trees(p: Pen, w: number, y: number, amount: number, rnd: Random) {
  p.c.fillStyle = 'black'
  for (let i = 0; i < w; i += 4) {
    const k = 2 * Math.abs(i / w - 0.5)
    const level = y - (0.3 + 0.7 * k * k) * amount * (0.86 + 0.14 * Math.sin(i / 109)) + (rnd() - 0.5) * 6
    p.c.fillRect(i, level, 4.1, 920)
    p.dot(i + 5 * rnd(), level - rnd() * 8, 2 + rnd() * 5, 'black')
  }
}

// Layered scenic flats fade into the screen at different densities.
export function scenery(width: number, height: number) {
  const canvas = document.createElement('canvas')
  const w = (1000 * width) / height
  canvas.height = Math.min(2200, Math.ceil(height * 1.7), Math.floor((4096 * height) / width))
  canvas.width = Math.ceil((canvas.height * w) / 1000)
  const c = canvas.getContext('2d', { willReadFrequently: true })!
  c.scale(canvas.height / 1000, canvas.height / 1000)
  const p = new Pen(c),
    rnd = rng(347)
  const layer = document.createElement('canvas')
  layer.width = canvas.width
  layer.height = canvas.height
  const buffer = layer.getContext('2d', { willReadFrequently: true })!
  buffer.setTransform(c.getTransform())
  const soft = new Pen(buffer)
  function expose(opacity: number) {
    c.save()
    c.resetTransform()
    c.globalAlpha = opacity
    c.drawImage(layer, 0, 0)
    c.restore()
    buffer.clearRect(0, 0, w, 1000)
  }
  c.fillStyle = 'white'
  c.fillRect(0, 0, w, 1000)
  for (let level = 0; level < 4; level++) {
    c.globalAlpha = 0.098 + level * 0.03
    let d = 'M0 1000'
    let noise = 0
    for (let i = 0; i < w + 6; i += 4) {
      noise = noise * 0.9 + (rnd() - 0.5) * 8
      const x = i / w,
        a = level * 1.81
      const y =
        566 +
        level * 43 +
        Math.sin(x * 10 + a) * 28 +
        Math.cos(x * 23 - a) * 17 +
        Math.sin(x * 47 + a) * 5 +
        noise -
        135 * Math.pow(x * 2 - 1, 2)
      d += ` L${i} ${y}`
    }
    p.path(d + ` V1000Z`, 'black')
  }
  for (let i = 0; i < 12; i++) house(soft, w * rnd(), 722 + rnd() * 12, 0.16 + rnd() * 0.2, 1)
  const village = Math.min(1, w / 580)
  house(soft, w * 0.5, 727, 0.62 * village, 3)
  for (const side of [-1, 1]) {
    house(soft, w * 0.5 + side * 72 * village, 730, 0.31 * village, 1)
    house(soft, w * 0.5 + side * 117 * village, 734, 0.4 * village, 1)
    for (let j = 0; j < 2; j++)
      palm(soft, w * 0.5 + side * (58 + j * 35) * village, 735,
        (72 - j * 20 - side * 12) * village, side * (j === 0 ? 96 : -51), rnd)
  }
  trees(soft, w, 756, 60, rnd)
  expose(0.45)
  for (let j = 0; j < 10; j++) {
    const side = j % 2
    palm(
      soft,
      side ? w - rnd() * w * 0.21 : rnd() * w * 0.21,
      772,
      (150 + rnd() * 190) * Math.min(1, w / 1180),
      (side ? 1 : -1) * 90,
      rnd,
    )
  }
  trees(soft, w, 812, 134, rnd)
  expose(0.32)

  // The centre of the flat is mirrored into water. Leave it soft for animated ripples.
  c.save()
  c.globalAlpha = 0.74
  c.translate(0, 1480)
  c.scale(1, -1)
  c.drawImage(canvas, 0, 0, canvas.width, 0.74 * canvas.height, 0, 0, w, 740)
  c.restore()
  c.globalAlpha = 0.29
  for (let i = 0; i < 360; i++) {
    const y = 740 + rnd() * 130
    c.fillStyle = i % 4 ? 'black' : 'white'
    c.fillRect(w * 0.5 + (rnd() - 0.5) * w * 0.63, y, (rnd() * 41 + 4), 0.6 + rnd() * 1.3)
  }
  for (const side of [0, 1]) {
    p.at(
      side ? w : 0,
      0,
      0,
      () => {
        const f = Math.min(1, w / 1600)
        soft.c.save()
        soft.c.setTransform(c.getTransform())
        buffer.scale(Math.min(1, w / 1390), 1)
        palm(soft, 6, 822, (side ? 489 : 548) * (0.41 + 0.59 * f), side ? 119 : 93, rnd)
        palm(soft, 91 * f, 813, (side ? 396 : 326) * (0.4 + 0.6 * f), 127 * f, rnd)
        soft.c.restore()
        expose(0.17 + 0.36 * f)
        c.globalAlpha = 0.76
        for (let i = 0; i < 26; i++) {
          const endX = (rnd() * 0.17 + 0.02) * w
          const endY = 500 + rnd() * 284
          p.at(0, 815, Math.atan2(endX, 815 - endY), () => {
            const len = Math.hypot(endX, 815 - endY)
            p.path(
              `M0 13 Q-32 ${-len * 0.8} 0 ${-len} Q-7 ${-len * 0.8} 8 ${-len * 0.72} L2 ${-len * 0.63} L10 ${-len * 0.68} L9 ${-len * 0.53} L15 ${-len * 0.56} Q23 ${-len * 0.36} 0 13`,
              'black',
            )
          })
        }
      },
      side ? -1 : 1,
      1,
    )
  }
  c.globalAlpha = 0.88
  trees(soft, w, 895, 90, rnd)
  expose(0.99)
  for (let i = 0; i < w; i += 3) {
    const y = 867 - 64 * ((2 * i) / w - 1) ** 2
    p.at(i, y, rnd() - 0.5, () => {
      p.path(`M-4 0 Q-4 -28 ${rnd() * 28 - 14} ${-rnd() * 47 - 11} L4 0`, 'black')
    })
  }
  return new CanvasTexture(canvas)
}

const wood = '#3a1511',
  edge = '#ad5a26',
  shade = '#190a0b'
function bough(p: Pen, s: number, n: number) {
  const length = 125
  p.at(
    0,
    0,
    0,
    () => {
      p.path(
        'M-2 3 C-3 -78 91 -41 83 -8 Q99 -17 94 -36 C117 -27 118 -65 108 -66 Q137 -69 142 -108 C114 -79 91 -132 50 -78 L71 -110 C8 -108 -18 -34 -2 3Z',
        shade,
        edge,
        2,
      )
      p.path(
        'M-5 3 C-14 -57 59 -80 91 -47 C117 -5 64 16 48 -13 C32 -45 74 -57 74 -27 Q69 -36 60 -28 Q69 -4 84 -29 C83 -70 8 -66 -5 3Z',
        wood,
        edge,
        2,
      )
      p.line('M0 -17 Q10 -71 77 -70 Q117 -67 132 -91', edge, 3)
      p.line('M2 -19 Q10 -75 48 -92 Q29 -81 34 -70', edge, 1)
      p.dots('M17 -55 Q54 -95 101 -83', 9, 2.1, '#f6aa44', 4, 0.4)
      p.path('M27 -58 Q44 -73 72 -59 Q40 -62 27 -58', '#ffd277')
      if (n > 0) {
        p.at(length * 0.84, -69, 0.41, () => bough(p, 0.77, n - 1))
        p.at(62, -82, -0.32, () => bough(p, 0.43, 0))
      }
    },
    s,
  )
}
function carvedCorner(p: Pen) {
  p.path('M0 0 H617 C267 99 82 204 0 578Z', shade)
  const rail = 'M1 498 Q83 113 565 12'
  p.line(rail, shade, 38)
  p.line(rail, edge, 27)
  p.line(rail, wood, 24)
  p.dots(rail, 18, 5, '#7a3813', 8, 0.56)
  p.dots(rail, 18, 3, shade, 6, 0.56)
  for (let i = 0; i < 4; i++) {
    p.at(34, 60 + i * 70, -0.38, () => bough(p, 1.47 - i * 0.18, 2), 1, -1)
    p.at(31 + i * 89, 52, 0.65, () => bough(p, 1.32 - i * 0.12, 2), 1, -1)
  }
  p.at(88, 293, 0.06, () => bough(p, 0.84, 3))
  p.at(314, 103, -0.01, () => bough(p, 0.72, 2), -1, -1)
  p.at(2, 472, -0.34, () => bough(p, 0.8, 2))
  p.at(544, 7, -1.32, () => bough(p, 0.78, 2), -1, 1)
  for (let i = 0; i < 14; i++) {
    p.at(104, 111, (i * tau) / 14, () => {
      p.path('M0 0 Q-62 -53 0 -111 Q62 -53 0 0Z', shade, edge, 2)
      p.path('M0 -14 Q-43 -66 0 -102 Q41 -63 0 -14Z', wood, edge, 2)
      p.line('M0 -40 Q-12 -75 0 -97', edge, 3)
    })
  }
  p.dot(104, 111, 50, wood, 50, 0, edge, 4)
  p.dot(104, 111, 39, shade, 39, 0, edge)
  p.at(104, 111, 0, () => {
    for (let i = 0; i < 10; i++) p.at(0, 0, (i * tau) / 10, () => p.dot(0, -21, 7, wood, 19, 0.18, edge))
    p.dot(0, 0, 12, edge)
  })
}
export function teak(width: number, height: number) {
  const canvas = document.createElement('canvas')
  const scale = Math.min(width / 1980, height / 1570)
  const w = width / scale,
    h = height / scale
  const dpi = Math.min(1.7, 4096 / width, 4096 / height, Math.sqrt(8300000 / (width * height)))
  canvas.width = Math.ceil(width * dpi)
  canvas.height = Math.ceil(height * dpi)
  const c = canvas.getContext('2d', { willReadFrequently: true })!,
    p = new Pen(c)
  c.scale(canvas.width / w, canvas.height / h)
  c.fillStyle = shade
  c.fillRect(0, 0, w, 25)
  for (let i = 0; i < w / 2 + 22; i += 46) {
    for (const side of [0, 1])
      p.at(
        side ? w - i : i,
        18,
        0,
        () => {
          p.path('M-27 0 Q0 22 0 44 Q2 23 26 0Z', shade, edge, 1.4)
          p.dot(0, 3, 6, wood, 17, 0, edge)
          p.dot(0, 14, 2, '#ec9032')
        },
        side ? -1 : 1,
        1,
      )
  }
  for (const side of [0, 1])
    p.at(
      side ? w : 0,
      0,
      0,
      () => {
        c.fillStyle = wood
        c.fillRect(0, 0, 29, h)
        // A continuous songket border, with the larger scrolls on wide stages only.
        c.fillStyle = edge
        c.fillRect(26, 0, 2, h)
        for (let y = 0; y < h; y += 60) {
          p.at(14, y, 0, () => {
            p.path('M0 -28 L10 0 0 28 -10 0Z', shade, edge, 1.6)
            p.path('M0 -16 L6 0 0 16 -6 0Z', '#e99840')
            p.dot(0, 0, 3, shade, 8)
          })
        }
        if (width / height > 1.23) {
          for (let y = h / 2 - 240; y <= h / 2 + 240; y += 240) {
            p.at(21, y - 68, -0.57, () => bough(p, 0.55, 1), 1, -1)
            p.at(21, y + 68, 0.57, () => bough(p, 0.55, 1))
            p.path(`M29 ${y - 48} l32 48 -32 48Z`, wood, edge)
            p.dot(35, y, 7, '#e99840', 14)
          }
        }
        carvedCorner(p)
        p.at(0, h, 0, () => carvedCorner(p), 0.85, -0.85)
      },
      side ? -1 : 1,
      1,
    )
  return new CanvasTexture(canvas)
}
