import { Pen, ink, ruby, blue, gold, jade, pearl, hole } from './carving'

export function dragon(p: Pen) {
  const spine =
    'M-326 395 C-311 691 236 472 194 713 C172 843 -241 793 -213 636 C-195 535 190 672 97 502 C47 429 -252 470 -176 251 Q-149 168 -40 225'
  p.line(spine, ink, 109)
  p.line(spine, jade, 98)
  p.along(spine, 24, (i, x, y, a) =>
    p.at(x, y, a, () => {
      const side = i < 25 ? -1 : i < 57 ? 1 : -1
      p.at(
        0,
        0,
        0,
        () => {
          p.leaf(0, -46, -0.6, 34 + (i % 3) * 7, 22, i % 2 ? ruby : gold)
          p.line('M-12 -36 H14', ink, 16)
          p.dot(0, -36, 7, hole, 4, 0.2)
          p.line('M-12 31 H12', gold, 25)
          p.line('M4 21 L-6 40', ink, 6)
          p.line('M9 23 L0 39', hole, 4)
          p.leaf(0, 15, -0.08, 46, 26, i % 2 ? blue : ruby)
        },
        1,
        side,
      )
    }),
  )
  for (let i = 0; i < 5; i++) p.leaf(-308, 436, i * 0.22 - 0.53, 120 - i * 7, 34, i % 2 ? ruby : gold)
  p.brooch(-318, 410, 39)
  p.path(
    'M-89 215 Q-41 104 37 133 Q92 148 140 204 Q178 220 190 176 C225 169 247 204 211 235 Q226 260 174 249 Q89 228 59 307 Q-32 373 -109 309 Q-145 257 -89 215',
    jade,
    ink,
    7,
  )
  p.path('M-55 235 Q-173 228 -204 95 Q-98 176 -12 156 Q-76 63 -58 12 Q-21 95 74 144 L113 183Z', ruby, ink, 6)
  p.band('M-190 115 Q-118 205 -21 184 M-53 31 Q-35 114 52 142', 17)
  for (let i = 0; i < 6; i++)
    p.leaf(-35, 201 + i * 17, -0.99 - i * 0.24, 123 - i * 9, 45, i % 2 ? blue : gold)
  p.path('M-25 181 C-9 106 88 146 108 213 Q48 275 -25 181Z', ruby, ink, 6)
  p.path('M4 181 Q64 139 97 212 Q39 236 4 181', hole)
  p.dot(57, 193, 21, ink)
  p.dot(65, 189, 6)
  p.band('M-24 165 Q47 99 121 188', 19)
  p.brooch(-54, 243, 39, ruby)
  p.brooch(-92, 305, 24)
  p.line('M113 227 C168 115 278 218 298 116 Q324 175 230 180', ink, 9)
  p.band('M51 291 Q105 198 208 240', 17, ruby)
  p.dot(191, 212, 12, hole, 6, -0.3)
  for (let i = 0; i < 8; i++)
    p.at(90 + 16 * i, 268 - 21 * Math.sin(i * 0.36) - i, -0.5 + i * 0.1, () => {
      p.path('M-8 -6 L8 -6 0 16Z', pearl, ink, 3)
    })
  p.path('M149 244 L178 245 Q178 288 139 308 Q157 280 149 244', ink)
  p.path('M157 250 L170 250 153 292Z', hole)
}
export function dragonJaw(p: Pen) {
  p.path('M-39 -26 Q36 29 144 -13 Q194 -8 164 22 Q13 88 -35 28Z', ruby, ink, 8)
  for (let i = 0; i < 8; i++)
    p.at(25 + 16 * i, -i * i * 0.28 + 6, 0, () => p.path('M-8 0 L3 -18 8 0Z', pearl, ink, 4))
  p.band('M-18 12 Q55 50 165 4', 16)
  p.path('M26 0 C111 -93 131 -11 183 -65 Q143 1 104 -24 Q64 -32 46 4', ink)
  p.brooch(-5, 12, 31)
  for (let i = 0; i < 4; i++) p.leaf(55 + i * 15, 47 - i * 2, 3.4 - i * 0.1, 48 - i * 6, 22, ruby)
}
