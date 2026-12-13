import { Pen, ink, brass, gold, jade, blue, ruby, pearl, hole, carve } from './carving'
import { clown, monkey, monkeyJaw, prince } from './faces'
import { dragon, dragonJaw } from './naga'

export const names = ['Seri Rama', 'Hanuman', 'Wak Long', 'Sang Naga']
export const fullNames = ['Seri Rama', 'Hanuman Kera Putih', 'Wak Long', 'Sang Naga']
const skins = [jade, pearl, brass]
const heads = [prince, monkey, clown]

function legs(p: Pen, k: number) {
  const monkey = k === 1
  p.path(
    'M-199 750 Q-206 823 9 805 Q206 799 203 731 Q250 806 146 818 Q-22 839 -143 824 Q-235 810 -199 750Z',
    brass,
    ink,
    5,
  )
  p.dots('M-193 798 Q-154 835 148 809 Q207 797 210 767', 10, 3, hole, 5, -0.3)
  for (const side of [-1, 1]) {
    const back = side < 0
    p.at(monkey ? 110 * side : 94 * side, 645, back ? 0.18 : -0.17, () => {
      p.path(
        'M-49 -54 L50 -50 Q15 29 25 122 Q53 131 81 112 Q95 106 91 119 L88 126 Q98 130 88 136 Q90 143 81 146 Q85 154 67 155 L-32 159 Q-45 147 -31 126 Q-12 46 -49 -54Z',
        skins[k],
        ink,
        6,
      )
      p.path('M-49 61 Q-23 86 26 55 L63 -16 -84 -29Z', blue, ink, 6)
      p.band('M-52 43 Q-1 67 37 37', 19)
      p.band('M-37 64 Q-7 79 32 59', 12, ruby)
      p.band('M-26 110 Q-4 123 25 104', 17, ruby)
      p.flower(6, 108, 17, 7, gold)
      for (let i = 0; i < 4; i++) p.line(`M61 ${128 + i * 7} l19 -7`, hole, 2.7)
    })
  }
  p.leaf(-189, 775, -0.2, 68, 23)
}
function checkCloth(p: Pen, k: number) {
  const clown = k === 2
  const pants = clown
    ? 'M-88 449 Q-140 479 -159 636 Q-137 689 -36 691 L-7 646 15 688 Q119 694 164 644 Q189 525 122 451Z'
    : 'M-75 449 Q-184 468 -192 598 Q-203 631 -173 650 L-50 670 0 601 59 670 189 644 Q198 504 71 457Z'
  p.path(pants, clown ? blue : jade, ink, 7)
  p.c.save()
  p.c.clip(new Path2D(pants))
  if (clown) {
    for (let i = 0; i < 8; i++) {
      const stripe = 'M-168 ' + (474 + i * 29) + ' q96 53 168 7 q76 48 181 -11'
      p.band(stripe, 15, i % 2 ? gold : ruby)
    }
  } else {
    for (let i = -15; i <= 15; i++) {
      const offset = i * 29
      for (const direction of [-1, 1]) {
        const d = 'M' + offset + ' 432 l' + direction * 200 + ' 245'
        p.line(d, ink, 11)
        p.line(d, i % 2 ? brass : ruby, 6)
      }
    }
    for (let j = 0; j < 12; j++)
      for (let i = -7; i < 7; i++) {
        const x = i * 29 + (j % 2) * 14.5,
          y = 432 + j * 17.76
        p.dot(x, y, 5, hole, 6)
      }
  }
  p.c.restore()
  p.band('M-175 634 Q-103 670 -48 650 L2 601 51 653 Q123 671 180 630', 21, gold)
  p.path('M-77 462 Q-44 581 -18 677 L17 711 56 636 Q32 539 40 474Z', ruby, ink, 4)
  p.band('M-57 475 Q-25 598 -7 666 L16 690 42 637 Q16 530 24 491', 13, brass)
  for (let i = 0; i < 4; i++) p.flower(-18 + i * 9, 510 + i * 41, 18, 7, blue)
  p.band('M-93 466 Q-5 511 93 466', 25, ruby)
  p.brooch(-27, 484, 30)
}
function costume(p: Pen) {
  const sarong =
    'M-72 455 Q-96 479 -120 495 C-162 516 -165 543 -181 610 L-157 666 Q-55 718 0 648 Q81 696 169 649 L188 614 C150 556 98 483 62 456Z'
  p.path(sarong, blue, ink, 7)
  p.batik(sarong, 172, 497, 710, 46)
  p.band('M-168 621 Q-67 673 0 628 Q73 673 175 621', 16, gold)
  p.band('M-158 663 Q-54 704 0 647 Q77 690 165 647', 18, brass)
  const fold = 'M-95 480 Q4 475 71 459 Q56 494 60 530 Q66 577 116 623 Q19 626 -56 550Z'
  p.path(fold, ruby, ink, 6)
  p.band('M-90 482 Q-21 614 110 622', 16)
  for (let i = 0; i < 4; i++)
    p.dots(`M${-64 + 31 * i} 488 Q${-10 + i * 20} ${578 - 10 * i} ${75 + i * 3} ${603 - 4 * i}`, 9, 2.5)
  p.path('M35 469 Q-153 522 -276 429 Q-234 591 -47 546Z', blue, ink, 6)
  p.band('M-272 438 Q-179 535 4 484', 14, brass)
  p.dots('M-241 478 Q-154 555 -23 511', 10, 3, hole, 7, 0.6)
  p.dots('M-216 510 Q-157 558 -59 537', 9, 2.7)
  p.path('M-73 506 Q-163 579 -284 562 Q-213 656 -47 542Z', ruby, ink, 5)
  p.band('M-266 569 Q-173 592 -66 518', 13, gold)
  p.dots('M-235 581 Q-161 618 -58 534', 9, 2.9, hole, 6, 0.5)
  for (let i = 0; i < 4; i++) p.leaf(-126 + i * 12, 555 - i * 4, -2.84, 71 - i * 4, 21, i % 2 ? blue : gold)
  p.band('M-83 465 Q-22 503 68 467', 26, gold)
  p.brooch(-29, 482, 33)
}
function body(p: Pen, k: number) {
  const monkey = k === 1
  if (monkey) {
    const tail =
      'M-69 549 C-270 634 -362 268 -244 182 C-185 143 -144 204 -171 244 Q-195 276 -216 246 Q-231 222 -207 214'
    p.band(tail, 30, brass)
    p.dots(tail, 22, 5.3, hole)
    p.leaf(-219, 226, 0.97, 53, 21, ruby)
    p.flower(-171, 195, 18)
  }
  legs(p, k)
  const chest =
    k === 2
      ? 'M-122 336 Q-49 308 106 334 C99 381 177 452 75 505 Q-13 556 -89 479Z'
      : 'M-121 335 Q-60 287 7 304 Q71 318 123 328 Q137 387 95 411 Q68 431 61 474 Q0 502 -74 459 Q-74 427 -105 408Z'
  p.path(chest, k === 2 ? brass : skins[k], ink, 6)
  p.path('M-125 329 Q-91 380 11 401 Q-78 417 -66 463 Q-85 405 -143 386Z', ruby, ink, 5)
  p.band('M-110 335 Q-89 371 25 401 Q-67 419 -70 449', 15)
  p.path('M-66 303 Q-8 370 94 322 Q120 377 25 422 Q-49 409 -66 303Z', blue, ink, 5)
  p.band('M-58 308 Q-11 393 91 337', 22)
  p.band('M-56 340 Q2 465 101 354', 14, ruby)
  if (k === 0) costume(p)
  else checkCloth(p, k)
  heads[k](p)
  p.brooch(17, 391, 33, ruby)
  p.leaf(17, 401, Math.PI, 53, 24)
  p.flower(-87, 351, 21, 7, ruby)
  p.dots('M-54 418 Q-37 459 40 461', 10, 3, hole, 4, 0.25)
}

// Local +x points along each bone. Rings conceal the pin joints.
function limb(p: Pen, k: number, lower: boolean, far: boolean) {
  const length = lower ? 140 : 147
  const broad = k === 1
  p.at(
    0,
    0,
    0,
    () => {
      p.path(
        lower
          ? 'M-3 -18 C50 -27 72 -13 139 -13 L145 14 C86 12 12 29 -4 18 Q-29 2 -3 -18Z'
          : 'M-17 26 C-49 -34 5 -45 48 -29 Q111 -18 148 -18 Q177 1 145 20 Q96 19 62 27 Q2 40 -17 26',
        skins[k],
        ink,
        5,
      )
      if (!lower) {
        p.path('M-3 -39 C33 -30 58 -60 96 -65 Q66 -38 78 24 Q40 46 0 34Z', broad ? blue : ruby, ink, 5)
        for (let i = 0; i < 3; i++) p.leaf(35 + i * 16, 5, 0.23 + i * 0.22, 57, 24, i === 1 ? ruby : gold)
        p.band('M65 -38 Q51 -3 68 25', 17, brass)
        p.brooch(0, 0, 35, broad ? ruby : jade)
      } else {
        p.line('M108 18 C110 -3 85 -13 82 -43 Q121 -29 133 -12', ruby, 10)
        p.band('M107 -21 Q119 0 107 19', 14, ruby)
        p.brooch(118, 0, 22)
        p.brooch(0, 0, 18, blue)
      }
      if (broad) p.dots(`M${lower ? 26 : 87} -12 q16 13 31 4`, 8, 2.3)
      if (!far && k === 2) p.dot(length - 45, 4, 4, ruby)
    },
    1,
    broad ? 1.24 : 1,
  )
}
function hand(p: Pen, k: number, far: boolean) {
  if (far) {
    p.path('M-21 1 Q-25 -26 9 -29 Q30 -21 23 9 Q5 39 -18 20Z', skins[k], ink, 4)
    for (let i = 0; i < 4; i++) p.dot(7, -15 + i * 10, 20, skins[k], 6, 0.18, ink, 3)
    p.dot(-8, -11, 10, skins[k], 18, 0.6, ink, 3)
    return
  }
  if (k === 1) {
    p.path(
      'M-8 15 Q-24 9 -29 -24 Q-58 -45 -53 -67 Q-50 -73 -40 -60 L-14 -47 Q-31 -83 -21 -88 Q-13 -92 -2 -71 Q36 -41 17 -8Z',
      pearl,
      ink,
      5,
    )
    for (let i = 0; i < 4; i++)
      p.at(18 - i * 6, -21 - i * 8, -0.08 * i, () =>
        p.path('M-4 0 Q23 -22 -22 -68 Q-49 -91 -48 -72 Q-13 -50 -18 -13', pearl, ink, 4),
      )
    p.line('M-44 -54 Q-23 -25 -5 -35', ink, 3)
  } else {
    p.path('M-9 9 Q-22 -5 -25 -23 L-45 -47 Q-50 -66 -35 -56 L-16 -47 14 -62 Q31 -19 14 2Z', skins[k], ink, 4)
    for (let i = 0; i < 4; i++)
      p.at(-12 + 8 * i, -30, -0.07 + i * 0.12, () =>
        p.path('M-4 -1 Q1 -40 -47 -64 Q-10 -59 4 -39 Q15 -22 8 1', skins[k], ink, 3),
      )
    p.dots('M-13 -31 Q-3 -15 13 -21', 7, 2)
  }
  p.brooch(0, 0, 14, ruby)
}
function prop(p: Pen, k: number) {
  if (k === 1) {
    p.path('M-12 102 L-11 -321 12 -322 11 102Z', brass, ink, 5)
    p.dots('M0 -306 V85', 15, 4.5, hole, 6, 0.52)
    for (const i of [-1, 1])
      p.at(0, i === 1 ? -290 : 81, i === 1 ? 0 : Math.PI, () => {
        p.leaf(0, -13, 0, 92, 40)
        p.leaf(0, -11, 0.48, 42, 17, ruby)
        p.leaf(0, -11, -0.48, 42, 17, ruby)
        p.brooch(0, -9, 23, blue)
        p.band('M-14 16H14', 12)
      })
  } else if (k === 2) {
    p.line('M-13 235 Q41 -303 -15 -249 Q-42 -227 -22 -206', ink, 24)
    p.band('M-13 235 Q41 -303 -15 -249 Q-42 -227 -22 -206', 14, gold)
  } else {
    const bow = 'M-82 -379 C-145 -255 -87 -198 -43 -126 Q-6 -70 0 0 Q-9 87 -62 118 Q-93 137 -81 91'
    p.line('M-82 -375 L-65 116', ink, 3)
    p.band(bow, 23, brass)
    for (let i = 0; i < 4; i++) p.leaf(-67 - i * 8, -157 - i * 15, -0.95, 70 - i * 3, 25, i % 2 ? gold : ruby)
    p.brooch(-91, -205, 25, ruby)
    p.leaf(-94, -346, 0.28, 99, 34)
    p.leaf(-97, -307, -0.56, 62, 21, ruby)
    p.leaf(-81, 108, 0.3, 59, 20, jade)
  }
}
export function figure(k: number) {
  if (k === 3)
    return {
      body: carve(-373, 0, 732, 860, dragon),
      jaw: carve(-63, -68, 257, 169, dragonJaw),
    }
  // Reuse the leather sheets on each cast change, including the articulated pieces.
  const limbs = [false, true].flatMap((lower) =>
    [false, true].map((far) => carve(-46, -92, 228, 155, (p) => limb(p, k, lower, far))),
  )
  const hands = [false, true].map((far) => carve(-85, -154, 141, 205, (p) => hand(p, k, far)))
  return {
    body: carve(-335, 0, 601, 861, (p) => body(p, k)),
    jaw: k === 1 ? carve(-45, -48, 160, 102, monkeyJaw) : undefined,
    limb: (lower: boolean, far: boolean) => limbs[Number(lower) * 2 + Number(far)],
    hand: (far: boolean) => hands[Number(far)],
    prop: carve(-171, -457, 245, 710, (p) => prop(p, k)),
  }
}
