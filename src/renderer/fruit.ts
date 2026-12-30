import { brush, type Ctx } from './paint'
import type { DNA } from '../engine/dna'
import { seeded } from '../engine/dna'
const palettes = [
  ['#ff9181', '#ff6c73', '#ff394b', '#ef1234', '#c80b32', '#ff916a'],
  ['#e9baff', '#c588f7', '#9651d6', '#671bb2', '#490c7b', '#c170ee'],
  ['#fff8ce', '#ffd7ad', '#ff9b93', '#ff7282', '#f34267', '#ffbc89'],
  ['#fff388', '#ffce52', '#ff9b10', '#f5670b', '#dc4800', '#ffbd2b'],
  ['#c9e8ff', '#96b2ff', '#586ae1', '#3536ab', '#241580', '#9777ff'],
  ['#ffb092', '#ff5962', '#ea0a33', '#be001f', '#8a0527', '#fe4950'],
  ['#f4ff94', '#d3ee61', '#94d239', '#5aac25', '#347f16', '#b6e449'],
  ['#fff6ae', '#ffdf63', '#ffbd19', '#ff8927', '#f5540c', '#ffb740'],
]
export function crown(c: Ctx, wide = false) {
  const { path, linear } = brush(c)
  c.save()
  c.translate(150, 28)
  if (wide) c.scale(1.35, 0.85)
  path(
    'M-9 0 Q-5 -39 13 -39 Q25 -37 15 -27 Q5 -14 9 0',
    linear(-35, 3, '#abde4c', '#4f9d24', '#27712a'),
    '#437819',
    2,
  )
  for (const dir of [-1, 1]) {
    c.save()
    c.scale(dir, 1)
    path(
      'M-3 -3 Q44 -41 83 -13 Q56 16 -3 10',
      linear(-26, 13, '#ddf870', '#99d72f', '#3d9b14', '#217322'),
      '#5a941c',
      1.6,
    )
    path(
      'M-8 -3 Q79 -18 103 33 Q77 53 7 14',
      linear(-5, 37, '#abe849', '#7cc71e', '#35851a'),
      '#478220',
      2,
    )
    path('M31 0 Q69 2 87 22 Q59 7 31 8', '#dcff79ac')
    c.restore()
  }
  path(
    'M-53 4 Q-20 -17 33 0 Q28 34 -19 52 Q-40 49 -53 4',
    linear(-2, 54, '#c2f33b', '#83d610', '#3b9511'),
    '#3b871c',
    2,
  )
  path('M-12 4 Q-9 16 -20 38 Q6 10 1 2', '#e5ff8f99')
  c.restore()
}
const berry =
  'M150 13 C245 -4 311 49 291 146 C277 212 214 264 150 266 C86 264 23 212 9 146 C-11 49 55 -4 150 13Z'
const peach =
  'M150 26 C66 -24 -3 53 6 145 C13 218 93 251 150 268 C210 249 287 223 294 145 C303 54 240 -25 150 26Z'
const mango =
  'M35 80 C56 13 146 -17 225 26 C288 59 268 130 293 170 C282 242 206 279 115 260 C12 238 -15 167 35 80Z'
export function fruit(c: Ctx, i: number, small = false, shell = 0, seed = 0, leaves = true) {
  const p = palettes[i],
    { oval, linear, rad, path, glow, sparkle } = brush(c)
  const fill = rad(123, 95, 178, ...p)
  const body =
    i === 0 || i === 2 || i === 7
      ? path(i === 0 ? berry : i === 2 ? peach : mango, fill, p[4], 2)
      : oval(150, 136, 146, 130, fill, 0, p[4], 2)
  c.save()
  c.clip(body)
  // Radial edge lighting and bounced light
  glow(168, 263, 146, 74, p[5] + 'ee')
  glow(263, 165, 60, 118, '#fff3984a')
  glow(66, 61, 136, 106, '#ffffd940')
  c.lineWidth = 11
  c.strokeStyle = linear(0, 268, '#fff8dc83', '#ffffff20', '#fff4b088')
  c.stroke(body)
  if (i === 0) {
    const dots = small
      ? [
          [54, 83],
          [119, 91],
          [189, 79],
          [247, 102],
          [73, 148],
          [149, 153],
          [215, 157],
          [113, 209],
          [180, 214],
        ]
      : [
          [42, 95],
          [76, 65],
          [119, 78],
          [169, 67],
          [215, 73],
          [259, 90],
          [25, 135],
          [274, 137],
          [54, 204],
          [95, 222],
          [145, 239],
          [194, 220],
          [244, 205],
        ]
    for (const [x, y] of dots) {
      c.save()
      c.translate(x, y)
      c.rotate((150 - x) * 0.003)
      if (small) c.scale(1.65, 1.55)
      oval(0, 0, 5, 8, '#b813294a')
      oval(0, 1, 4, 6.3, linear(-4, 8, '#fffaad', '#ffc440', '#f58815'))
      oval(-0.7, -2, 2.5, 3, '#fffdd3')
      c.restore()
    }
  }
  const random = seeded(seed)
  if (i === 3 || i === 5 || i === 6)
    for (let j = 0; j < 240; j++) {
      const x = random() * 300,
        y = random() * 270
      oval(x, y, 1 + random(), 1.5, '#66220019')
      oval(x, y + 1.6, 1.5, 1, '#ffffcf57')
    }
  if (i === 6) {
    oval(150, 137, 118, 110, rad(150, 137, 110, '#fffcad', '#e8f889', '#bcf33a', '#97cd14'))
    for (let j = 0; j < 30; j++) {
      const a = j * 0.2094
      oval(150 + 103 * Math.cos(a), 137 + 92 * Math.sin(a), 5, 2.5, '#553520', a)
    }
  }
  if (i === 2) path('M149 26 Q106 74 129 105 Q114 59 168 24', '#f36c6669')
  if (i === 4) {
    c.save()
    c.translate(150, 40)
    c.scale(1, 0.55)
    path(
      'M-56 -1 L-32 -18 L-30 -42 L0 -25 L32 -42 L31 -18 L58 0 L29 12 L22 39 L0 25 L-33 39 L-32 17Z',
      '#27207b',
    )
    oval(0, 0, 26, 16, '#5545ac')
    c.restore()
  }
  if (shell === 1) {
    c.strokeStyle = '#ffbf43bc'
    c.lineWidth = 21
    c.stroke(body)
  }
  if (shell === 3) {
    c.strokeStyle = linear(0, 265, '#fff476', '#9afad7', '#ddd1ff', '#ffbfff', '#ffff93')
    c.lineWidth = 20
    c.stroke(body)
  }
  if (shell >= 2)
    for (let j = 0; j < 80; j++) sparkle(random() * 300, random() * 270, random() * 6, '#ffffffa1')
  // sugar gloss
  path(
    'M18 96 C22 47 60 23 102 24 C69 35 40 59 36 99 Q15 127 18 96',
    linear(27, 107, '#fffde5c9', '#fff8e412'),
  )
  oval(50, 56, 23, 11, '#fffef0ec', -0.72)
  oval(29, 83, 6, 8, '#fffffae1', 0.4)
  oval(253, 58, 16, 7, '#fff4e7ab', 0.85)
  path('M13 144 Q9 109 25 85 Q17 128 23 148 Q20 162 13 144', '#fff5d68c')
  path(
    'M24 167 C61 272 229 279 275 162 Q255 247 151 259 Q60 250 24 167',
    linear(179, 259, '#ffd28500', '#ff998e6a', '#ffddaaa6'),
  )
  path('M274 157 Q257 213 195 239 Q253 225 274 157', '#ffdeb2a3')
  sparkle(261, 112, 11)
  oval(278, 97, 3.5, 6, '#fff8eaaf', -0.32)
  oval(91, 229, 8, 2.5, '#fffdcc92', 0.51)
  sparkle(43, 112, 5)
  sparkle(73, 213, 5, '#ffffebb0')
  c.restore()
  if (leaves && i !== 4 && i !== 6) crown(c, !small)
  if (i === 5) oval(147, 254, 11, 5, '#671327')
}
export type Mood = 'idle' | 'blink' | 'joy' | 'shock' | 'pose' | 'squeeze'
export function face(c: Ctx, d: DNA, mood: Mood) {
  const { path, oval, linear, rad, glow, heart, sparkle } = brush(c)
  const ink = '#441d28',
    squeezed = mood === 'squeeze' || mood === 'joy',
    wink = mood === 'pose'
  const expr = d.expression
  c.save()
  c.translate(150, 148 + (expr === 1 ? 9 : 0))
  if (expr === 2) c.rotate(-0.085)
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    if (d.blush !== 3) {
      const color = ['#ff96aa', '#ffae7c', '#ebb1fe'][d.blush]
      glow(91, 24, 39, 25, '#fa204cba')
      oval(91, 23, 26, 14, color + 'cb')
      for (let j = 0; j < 3; j++) path('M' + (79 + 9 * j) + ' 27 l4 -8', null, '#fff5daab', 3)
    }
    if (d.makeup === 1)
      for (let j = 0; j < 3; j++) oval(83 + j * 10, 12 - 6 * (j % 2), 2.6, 2.6, '#ae372f')
    if (d.makeup === 2) sparkle(97, 9, 15, '#fff394')
    if (d.makeup === 3) heart(96, 18, 12, '#fff7ce')
    c.translate(58, -6)
    if (d.eyebrows !== 3) {
      c.save()
      c.translate(0, mood === 'shock' ? -7 : 0)
      if (d.eyebrows === 2) c.rotate(0.48)
      path('M-10 -34 Q-2 -41 10 -35', null, ink, d.eyebrows === 1 ? 7 : 4.8)
      c.restore()
    }
    const eye =
      mood === 'blink'
        ? 2
        : squeezed
          ? 1
          : wink
            ? side > 0
              ? 1
              : 0
            : mood === 'shock'
              ? 0
              : d.eyes === 4
                ? side < 0
                  ? 1
                  : 0
                : d.eyes
    if (eye === 0) {
      if (expr === 3) c.scale(1, 0.74)
      if (mood === 'shock') c.scale(1.2, 1.2)
      oval(0, 1, 18.5, 22.5, '#97153433')
      oval(0, 0, 17.7, 21, linear(-15, 21, '#341922', '#200f19', '#522429', '#8a4934'), 0, '#3b1620', 2)
      oval(-6 * side, -8, 6.2, 6.6, '#fffefb')
      oval(6 * side, 6.5, 3.1, 3.1, '#fffbe9')
      if (expr === 3) sparkle(0, 3, 9)
    } else if (eye === 1)
      path(squeezed && d.personality[0] ? 'M13 -10 L-13 1 L14 9' : 'M-14 5 Q0 -16 14 5', null, ink, 7)
    else if (eye === 2) path('M-13 -1 Q0 10 13 -1', null, ink, 6)
    else heart(0, 0, 24, '#951437')
    c.restore()
  }
  c.translate(0, 14)
  const mouth = mood === 'shock' ? 2 : squeezed || wink ? 3 : d.mouth
  if (mouth === 0 || mouth === 3) {
    if (mouth === 3) c.scale(1.32, 1.23)
    path('M-17 0 Q0 5 17 0 C17 32 -17 32 -17 0', '#53202a', ink, 5)
    path('M-11 14 Q-2 6 11 13 Q1 28 -11 14', '#ff8990')
  } else if (mouth === 1) path('M-19 2 Q-13 16 0 4 Q13 16 19 2', null, ink, 5)
  else if (mouth === 2) oval(0, 9, 9, 11, rad(0, 19, 13, '#f78688', ink))
  else path('M-12 12 Q0 -1 12 12', null, ink, 5)
  if (expr === 2) oval(6, 19, 7, 9, '#ff9ca0')
  c.restore()
}
