import { Pen, ink, brass, gold, jade, blue, ruby, pearl, hole } from './carving'

function eye(p: Pen, x: number, y: number, scale = 1) {
  p.at(
    x,
    y,
    0,
    () => {
      p.path('M-30 -7 Q-14 -6 -9 -11 Q6 -19 21 3 Q-2 21 -23 -3Z', ink)
      p.path('M-19 -3 Q1 -18 18 3 Q-1 11 -19 -3Z', hole)
      p.dot(6, 0, 6.5, ink)
      p.dot(8, -2, 1.7)
      p.line('M-30 -16 C-7 -13 -6 -33 19 -9', gold, 5)
      p.line('M-27 -17 C-7 -15 -6 -30 16 -12', hole, 2.5)
    },
    scale,
  )
}

export function prince(p: Pen) {
  p.path(
    'M-43 308 Q-37 273 -64 227 C-87 163 62 138 90 205 Q97 217 98 227 C105 243 126 253 140 262 Q137 266 119 266 L114 271 125 276 114 280 Q120 281 119 284 L109 289 Q113 309 92 309 C68 309 63 304 52 333 L22 367Z',
    jade,
    ink,
    5,
  )
  p.line('M41 260 Q58 299 93 301', brass, 3)
  p.line('M91 269 Q104 278 114 275 L121 276', ruby, 5)
  p.path('M91 272 L118 277 Q98 282 91 272', hole)
  p.dot(111, 260, 3.4, ink, 2)
  eye(p, 77, 234, 0.94)
  p.dots('M28 255 Q42 288 73 300', 7, 1.8)
  // The tall tiered mahkota and its winged ear ornaments
  p.path(
    'M-98 276 C-69 225 -98 195 -65 145 Q-44 104 -46 68 L-42 15 Q-32 59 -6 96 Q-6 131 43 157 Q81 174 99 211 Q31 177 13 233 L8 286Z',
    blue,
    ink,
    5,
  )
  p.leaf(-35, 71, -0.165, 70, 23)
  p.path('M-53 136 L-46 43 -20 87 2 126Z', brass, ink, 4)
  p.dots('M-42 61 Q-34 102 -14 125', 8, 2.5, hole, 3.4)
  for (let i = 0; i < 3; i++)
    p.band(`M${-49 - i * 3} ${77 + i * 19} l${28 + i * 11} ${-7 - i * 2}`, 10, i === 1 ? ruby : gold)
  p.leaf(-25, 161, -0.18, 68, 39, jade)
  p.leaf(-49, 162, -0.52, 58, 26)
  p.leaf(1, 156, 0.25, 47, 25, ruby)
  for (let r = 0; r < 3; r++) {
    const d = ['M-81 202 Q-42 101 49 171', 'M-79 224 Q-27 113 74 190', 'M-64 232 Q3 133 93 207'][r]
    p.line(d, ink, 16)
    p.along(d, 21, (i, x, y, a) => p.leaf(x, y, a - 0.47, 33, 22, (i + r) % 2 ? gold : ruby))
    p.band(d, 10, r === 1 ? jade : gold)
  }
  p.path('M-77 258 C-40 191 17 159 97 206 L99 215 C48 187 25 220 24 253 Q14 278 -28 287Z', ruby, ink, 4)
  p.dots('M-60 253 C-27 195 39 173 92 206', 10, 3, hole, 5, 0.51)
  p.band('M13 249 Q20 180 96 210', 11, gold)
  for (let i = 0; i < 5; i++)
    p.leaf(-48 + i * 8, 267 + i * 5, -1.1 - i * 0.17, 101 - i * 9, 31, [blue, jade, gold, ruby, gold][i])
  p.path('M-106 205 C-47 237 -78 298 16 249 Q33 282 -17 301 Q-99 326 -106 205', blue, ink, 4)
  p.dots('M-98 223 Q-69 314 -14 285', 9, 2.6, hole, 5, -0.5)
  p.flower(-52, 269, 24, 8, gold)
  p.brooch(4, 263, 29)
  p.leaf(11, 316, 3.05, 49, 25)
  p.flower(11, 301, 16)
}

export function monkey(p: Pen) {
  p.path(
    'M-73 368 Q-41 317 -65 260 C-92 190 -23 128 70 169 Q102 176 122 202 C167 169 198 202 186 225 Q198 227 190 237 Q200 257 167 253 Q116 238 62 292 L22 346Z',
    pearl,
    ink,
    6,
  )
  p.path(
    'M-45 306 Q-31 281 -72 207 Q-55 147 33 159 Q88 151 119 205 Q116 223 151 238 Q109 236 59 291 L40 337Z',
    ruby,
    ink,
    4,
  )
  p.path('M69 260 Q120 199 177 229 L191 248 C149 238 109 250 79 280Z', ink)
  p.line('M66 263 Q136 184 186 242', gold, 7)
  p.dots('M72 264 Q132 191 184 242', 7, 2.4)
  p.path('M126 206 C155 164 205 199 181 227 Q163 212 126 218Z', ruby, ink, 4)
  p.path('M148 211 Q160 193 169 210 Q157 205 148 211', hole)
  p.path('M105 178 Q44 151 4 203 Q33 185 65 203 L116 204Z', ink)
  p.path('M11 194 Q46 155 97 182 Q55 169 11 194', hole)
  p.path('M7 213 Q36 191 70 197 Q98 202 106 220 Q76 257 7 213', ink)
  p.path('M18 211 Q73 181 99 219 Q60 242 18 211', hole)
  p.dot(71, 213, 16, ink)
  p.dot(76, 207, 4)
  p.line('M7 222 Q32 249 66 242', gold, 7)
  p.dots('M7 222 Q32 249 66 242', 7, 2.2)
  p.dots('M36 273 Q4 249 1 211', 10, 3, hole, 5, 0.5)
  for (let i = 0; i < 8; i++)
    p.at(100 + i * 10, 260 - Math.sin(i * 0.31) * 15 - i * 1.2, -0.52 + i * 0.08, () =>
      p.path('M-5 0 L4 -2 4 11 -3 10Z', pearl, ink, 2.5),
    )
  p.path('M139 242 L156 242 Q154 265 136 279 Q143 262 139 242', pearl, ink, 4)
  p.path('M140 250 L151 246 142 268Z', hole)
  p.path(
    'M-66 297 C-55 218 -111 134 -50 98 Q-45 150 25 141 Q-12 178 -6 228 Q-5 265 50 295 L17 328Z',
    blue,
    ink,
    5,
  )
  for (let i = 0; i < 6; i++)
    p.leaf(-53 + i * 22, 173 - Math.cos(i * 0.4) * 15, -0.44 + i * 0.18, 46 - i * 3, 29, i % 2 ? gold : ruby)
  p.band('M-51 148 Q22 113 102 176', 17, gold)
  p.band('M-40 169 Q42 128 102 181', 10, jade)
  p.brooch(-17, 153, 24, ruby)
  for (let i = 0; i < 5; i++)
    p.leaf(-33, 199 + i * 19, -0.71 - i * 0.26, 91 - i * 4, 35, [ruby, blue, jade, gold, ruby][i])
  p.band('M-8 167 Q-48 251 43 300', 16, brass)
  p.brooch(-36, 234, 32, ruby)
  p.flower(-38, 285, 18, 7, gold)
}

export function monkeyJaw(p: Pen) {
  p.path(
    'M-31 -18 Q18 9 76 -13 Q109 -23 101 -4 Q106 3 98 8 Q108 18 81 24 Q73 49 36 40 L-23 24Z',
    ruby,
    ink,
    6,
  )
  p.band('M-6 9 Q35 30 92 1', 11, gold)
  for (let i = 0; i < 6; i++)
    p.at(36 + i * 10, -3 - i * i * 0.55, -0.08 * i, () => p.path('M-4 0 L-4 -10 4 -13 5 0Z', pearl, ink, 2.6))
  p.path('M55 -9 Q64 -35 77 -38 L69 -11Z', ink)
  p.brooch(-4, 0, 18, blue)
}

export function clown(p: Pen) {
  p.path(
    'M-33 366 L-19 307 C-120 283 -84 135 8 142 C87 142 110 195 105 222 C200 234 156 268 103 250 L101 269 L126 279 101 288 Q132 309 86 324 L69 383Z',
    brass,
    ink,
    6,
  )
  p.path('M-71 265 Q-124 104 13 135 C89 124 99 191 99 191 Q23 147 -6 236Z', ink)
  p.path('M-89 182 Q-11 147 75 204 L45 229 Q-18 192 -77 228Z', ruby, ink, 5)
  p.band('M-79 198 Q-6 171 56 215', 15)
  p.leaf(-47, 199, -1.6, 80, 33)
  p.leaf(-48, 195, -2.05, 86, 35, blue)
  p.brooch(-53, 205, 22)
  p.path('M36 232 Q70 190 99 227 Q79 264 36 232', hole)
  p.dot(80, 227, 13, ink)
  p.dot(85, 223, 4)
  p.line('M49 211 Q78 192 100 211', ink, 7)
  p.dot(127, 241, 5, ink, 3)
  p.path('M57 263 Q85 247 112 264 Q71 275 55 262', ink)
  p.path('M43 264 Q75 282 119 277 Q69 303 43 264', hole)
  p.dot(79, 279, 6, ink, 9)
  p.dot(-11, 262, 22, ruby, 27, 0.4, ink, 5)
  p.line('M-22 261 Q-12 242 -1 255 L-9 272', hole, 5)
  p.brooch(-18, 290, 15)
  p.path('M42 303 Q84 330 112 308 Q122 384 77 412 Q95 376 70 354Z', ink)
  p.dots('M70 324 Q101 335 93 373', 9, 2.5)
}
