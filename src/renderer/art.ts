import { brush, canvas, type Ctx } from './paint'
import { seeded } from '../engine/dna'
import { toppings } from '../engine/catalog'

// Every piece is drawn upright around the origin at its catalog size.
// Specular highlights are added later in screen space, so all pieces share one light.
type Draw = (c: Ctx, variant: number) => void

function dots(
  c: Ctx,
  seed: number,
  n: number,
  w: number,
  h: number,
  fn: (x: number, y: number) => void,
) {
  const r = seeded(seed)
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2,
      d = Math.sqrt(r())
    fn(Math.cos(a) * d * w, Math.sin(a) * d * h)
  }
}
function leaf(c: Ctx, x: number, y: number, size: number, angle: number) {
  const { path, linear } = brush(c)
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(size, size)
  path(
    'M0 0 C.12 -.42 .62 -.5 1.04 -.12 C.78 .28 .3 .34 0 0Z',
    linear(-0.4, 0.3, '#d3f277', '#8fd335', '#47991f'),
    '#4f8f22',
    0.045,
  )
  path('M.08 -.01 Q.5 -.16 .88 -.1', null, '#e9ffa5b0', 0.045)
  c.restore()
}
function stem(c: Ctx, d: string, width: number) {
  const { path } = brush(c)
  path(d, null, '#6b3d1f', width)
  path(d, null, '#a86b36', width * 0.5)
}
const ball = (c: Ctx, r: number, colors: string[], edge: string, ry = r) => {
  const { oval, rad } = brush(c)
  return oval(0, 0, r, ry, rad(-r * 0.3, -r * 0.34, r * 1.5, ...colors), 0, edge, 1)
}
const draw: Record<string, Draw> = {
  apple(c) {
    const { path, rad, glow } = brush(c)
    const body = path(
      'M0 -39 C12 -50 34 -50 46 -36 C60 -19 57 14 41 37 C31 52 14 56 0 49 C-14 56 -31 52 -41 37 C-57 14 -60 -19 -46 -36 C-34 -50 -12 -50 0 -39Z',
      rad(-16, -18, 82, '#ff9a7c', '#ff5d53', '#f22f3c', '#d2122f', '#a50a2b'),
      '#a3102c',
      1.2,
    )
    c.save()
    c.clip(body)
    glow(24, -26, 34, 34, '#ffd45c9c')
    const r = seeded(18)
    for (let i = 0; i < 26; i++) {
      const x = r() * 100 - 50
      path(
        `M${x * 0.42} -38 Q${x * 0.95} ${-20 + r() * 12} ${x} ${r() * 26}`,
        null,
        i % 2 ? '#ffca6b30' : '#b9082a26',
        1 + r() * 1.6,
      )
    }
    glow(0, -42, 24, 13, '#6d1016b0')
    c.restore()
    stem(c, 'M0 -36 Q0 -50 8 -57', 5)
    leaf(c, 3, -45, 34, -0.12)
  },
  banana(c) {
    const { path, linear, glow } = brush(c)
    // Two fingers joined at the stem.
    for (const back of [1, 0]) {
      c.save()
      if (back) {
        c.translate(5, -7)
        c.rotate(-0.24)
        c.scale(0.94, 0.94)
      }
      const body = path(
        'M56 -42 C62 -40 65 -35 62 -29 C60 14 27 47 -29 46 C-46 46 -62 40 -69 30 C-72 24 -67 18 -60 20 C-15 30 27 12 44 -34 C46 -41 50 -44 56 -42Z',
        linear(-40, 48, '#fff29a', '#ffe04e', '#ffc822', '#f2a010'),
        '#c9820f',
        1.3,
      )
      c.save()
      c.clip(body)
      if (back) glow(0, 40, 80, 40, '#c4740a70')
      path('M55 -36 C52 14 18 38 -62 30', null, '#fff7b8a8', 5)
      path('M60 -30 C56 20 20 44 -58 39', null, '#dd910f73', 3)
      path('M-72 18 L-59 20 L-60 38 L-74 34Z', '#6b4520')
      const r = seeded(19 + back)
      for (let i = 0; i < 9; i++) {
        const t = r()
        path(`M${50 - t * 90} ${-8 + t * 44} l${2 + r() * 5} ${-1 - r() * 2}`, null, '#a8641478', 1.3)
      }
      c.restore()
      c.restore()
    }
    path(
      'M46 -34 C47 -45 52 -52 57 -53 L66 -50 C64 -44 65 -37 62 -27Z',
      linear(-52, -28, '#8d6a24', '#c9b23c', '#f5d13f'),
      '#94691c',
      1.1,
    )
  },
  mango(c) {
    const { path, rad, glow } = brush(c)
    const body = path(
      'M-47 -28 C-32 -52 14 -57 42 -35 C62 -19 60 4 63 19 C62 43 32 54 -8 50 C-46 46 -67 24 -61 0 C-59 -13 -54 -20 -47 -28Z',
      rad(-20, -18, 88, '#fff29e', '#ffd84c', '#ffb51d', '#ff8a24', '#ef5c1c'),
      '#d46a10',
      1.2,
    )
    c.save()
    c.clip(body)
    glow(44, -26, 42, 34, '#ff4d3f9c')
    glow(-46, 34, 38, 28, '#a8d63c5c')
    dots(c, 17, 60, 60, 48, (x, y) => brush(c).oval(x, y, 0.8, 0.8, '#fff3b48c'))
    c.restore()
    stem(c, 'M-36 -37 Q-40 -46 -36 -52', 4.5)
    leaf(c, -37, -43, 30, -0.35)
  },
  peach(c) {
    const { path, rad, glow } = brush(c)
    const body = path(
      'M4 -41 C28 -58 58 -34 57 0 C56 30 30 48 1 55 C-30 49 -57 30 -57 0 C-57 -36 -26 -58 4 -41Z',
      rad(-18, -16, 78, '#fff3cf', '#ffd9b0', '#ffb197', '#ff8a8c', '#f2587a'),
      '#e0617c',
      1.2,
    )
    c.save()
    c.clip(body)
    glow(34, -12, 36, 44, '#ff4d7a80')
    glow(-26, 34, 32, 22, '#ffe39a8c')
    path('M4 -42 C-14 -22 -14 14 0 54', null, '#e4546f8c', 3.4)
    path('M1 -40 C-18 -20 -18 14 -4 52', null, '#fff1e09c', 2.2)
    dots(c, 13, 130, 56, 52, (x, y) => brush(c).oval(x, y, 0.7, 0.7, '#ffffff66'))
    c.restore()
    stem(c, 'M4 -38 Q3 -47 7 -51', 4.6)
    leaf(c, 5, -43, 36, 0.06)
    c.save()
    c.scale(-1, 1)
    leaf(c, -5, -43, 26, -0.1)
    c.restore()
  },
  orange(c) {
    const { oval, path } = brush(c)
    const body = ball(c, 54, ['#ffe08a', '#ffbf3b', '#ff9d18', '#f97b0c', '#d95300'], '#cf5c05', 52)
    c.save()
    c.clip(body)
    dots(c, 14, 170, 54, 52, (x, y) => {
      oval(x, y, 1.25, 1, '#c24d0040')
      oval(x, y + 1.1, 1, 0.6, '#fff1b066')
    })
    c.restore()
    c.save()
    c.translate(0, -44)
    path('M-9 1 L-4 -3 L-3 -8 L1 -4 L7 -6 L6 0 L10 4 L3 4 L-1 8 L-3 4Z', '#5d9a26', '#3e7219', 0.8)
    c.restore()
    leaf(c, 2, -45, 34, -0.2)
  },
  kiwi(c) {
    const { oval, path, rad, linear } = brush(c)
    ball(c, 52, ['#c99b62', '#a87842', '#7d5228', '#5b3718'], '#5b3a1b', 50)
    const r = seeded(16)
    for (let i = 0; i < 90; i++) {
      const a = r() * 6.283
      path(
        `M${Math.cos(a) * 49} ${Math.sin(a) * 47} l${Math.cos(a) * 4} ${Math.sin(a) * 4}`,
        null,
        '#8a5d30aa',
        0.8,
      )
    }
    c.save()
    c.translate(-1, -1)
    oval(0, 0, 46.5, 44.5, rad(0, 0, 46, '#fbffd0', '#d9f07a', '#a5da35', '#7cbd1f', '#5d9d18'))
    for (let i = 0; i < 44; i++) {
      const a = (i / 44) * 6.283 + r() * 0.05
      path(
        `M${Math.cos(a) * 15} ${Math.sin(a) * 13.5} L${Math.cos(a) * 43} ${Math.sin(a) * 41}`,
        null,
        i % 2 ? '#eaffa06e' : '#5a9a1640',
        1.6,
      )
    }
    oval(0, 0, 15, 12.5, rad(0, 0, 15, '#fffff2', '#f7fbd2', '#dcee9a'), 0.3)
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * 6.283 + r() * 0.12,
        d = 0.9 + r() * 0.24
      oval(Math.cos(a) * 23 * d, Math.sin(a) * 21 * d, 3.1, 1.6, '#3a2517', a)
      oval(Math.cos(a) * 22 * d, Math.sin(a) * 20 * d - 0.6, 0.9, 0.5, '#ffffffb0', a)
    }
    c.lineWidth = 2
    c.strokeStyle = linear(-46, 46, '#f3ffc4', '#d5ef89')
    c.beginPath()
    c.ellipse(0, 0, 45.5, 43.5, 0, 0, 6.3)
    c.stroke()
    c.restore()
  },
  strawberry(c, variant) {
    const { path, oval, rad, linear } = brush(c)
    const body = path(
      'M0 -23 C14 -31 30 -22 29 -5 C28 13 13 30 0 32 C-13 30 -28 13 -29 -5 C-30 -22 -14 -31 0 -23Z',
      rad(-9, -10, 46, '#ff9a86', '#ff5a5f', '#f5263f', '#d60d33', '#a80529'),
      '#a90a2c',
      1,
    )
    c.save()
    c.clip(body)
    for (const [x, y] of [
      [-18, -9],
      [-6, -12],
      [7, -11],
      [19, -8],
      [-12, 3],
      [1, 1],
      [14, 4],
      [-6, 14],
      [7, 15],
      [0, 25],
      [-20, 7],
      [22, 7],
    ]) {
      oval(x, y + 0.4, 1.9, 2.7, '#a5062a66')
      oval(x, y, 1.4, 2.1, linear(y - 2, y + 2, '#fff3a4', '#ffb52e'))
    }
    c.restore()
    for (const a of variant % 2 ? [-2.9, -2.2, -1.2, -0.5, 0.1] : [-3.1, -2.5, -1.6, -0.8, -0.1])
      leaf(c, 0, -23, 16, a + 0.12)
    stem(c, 'M0 -24 q0 -5 3 -8', 3)
  },
  grape(c, variant) {
    const { glow } = brush(c)
    const body = ball(
      c,
      22,
      variant % 3 === 2
        ? ['#f3c4ff', '#c07bee', '#8c3fcb', '#6220a0', '#43117a']
        : ['#e5b6ff', '#ab69ec', '#7a36c2', '#551a97', '#38106c'],
      '#421473',
      21.5,
    )
    c.save()
    c.clip(body)
    glow(6, 14, 16, 9, '#ff8bf07a')
    glow(-4, -4, 18, 16, '#ffffff24')
    c.restore()
  },
  blueberry(c, variant) {
    const { path, oval, glow } = brush(c)
    const body = ball(c, 21, ['#c5d8ff', '#839bee', '#4e5fd0', '#333a9f', '#20216d'], '#262566')
    c.save()
    c.clip(body)
    glow(-3, -5, 19, 17, '#e6efff3d')
    glow(6, 14, 14, 8, '#a98bff66')
    c.restore()
    c.save()
    c.translate([-3, 4, 1, -6][variant % 4], [-7, -6, -9, -3][variant % 4])
    c.scale(1, 0.72)
    path('M0 -9 L3 -4 L9 -4 L6 1 L8 7 L2 5 L-3 9 L-4 3 L-10 1 L-5 -3 L-5 -9Z', '#23235f', '#6d7de0', 1.1)
    oval(0, 0, 3.4, 3.4, '#454ea8')
    c.restore()
  },
  hawthorn(c, variant) {
    const { path, oval } = brush(c)
    const body = ball(c, 25, ['#ff9d83', '#f34c45', '#d3182f', '#a80a28', '#7c0520'], '#7d0c22', 24)
    c.save()
    c.clip(body)
    dots(c, 15 + variant, 26, 23, 22, (x, y) => {
      oval(x, y, 1.15, 1.15, '#ffd9a8c9')
      oval(x + 0.3, y + 0.5, 0.6, 0.6, '#c4744a80')
    })
    c.restore()
    c.save()
    c.translate([2, -4, 5][variant % 3], -15)
    c.scale(1, 0.62)
    path('M0 -9 L3 -3 L10 -3 L5 2 L7 9 L0 5 L-7 9 L-5 2 L-10 -3 L-3 -3Z', '#5a2a17', '#8e5030', 1)
    oval(0, 1, 3, 3, '#2f130c')
    c.restore()
  },
  mochi(c, variant) {
    const { path, linear, oval, glow } = brush(c)
    const tint = [
      ['#fffdf8', '#fff3e8', '#ffe0d2', '#eab9a4'],
      ['#fff3f6', '#ffd9e3', '#ffbccd', '#ea8fa8'],
      ['#f9ffe9', '#e2f3bf', '#c3df92', '#93b765'],
    ][variant % 3]
    const body = path(
      'M-32 5 C-32 -16 -17 -26 1 -26 C20 -26 32 -14 32 5 C32 21 18 26 0 26 C-19 26 -32 21 -32 5Z',
      linear(-26, 27, ...tint),
      tint[3],
      1,
    )
    c.save()
    c.clip(body)
    glow(0, 22, 26, 9, '#ffffff70')
    dots(c, variant, 70, 32, 26, (x, y) => oval(x, y, 0.8, 0.8, '#ffffffd0'))
    c.restore()
  },
  rice(c, variant) {
    const { path, linear, oval } = brush(c)
    const body = path(
      'M-29 7 C-28 -12 -12 -24 1 -24 C15 -24 29 -11 29 7 C28 20 16 24 0 24 C-17 24 -29 20 -29 7Z',
      linear(-24, 24, '#fffef6', '#fbf1dc', '#e6cda6'),
      '#c9a97c',
      1,
    )
    c.save()
    c.clip(body)
    const r = seeded(110 + variant)
    dots(c, 11 + variant, 120, 30, 25, (x, y) =>
      oval(
        x,
        y,
        4.6,
        2.3,
        linear(y - 2, y + 2.4, '#ffffff', '#fff9ea', '#e8d3ad'),
        r() * 3,
        '#c7a5767a',
        0.5,
      ),
    )
    c.restore()
  },
  pistachio(c, variant) {
    const { oval, path, rad, linear } = brush(c)
    c.scale(variant % 2 ? -0.43 : 0.43, 0.46)
    oval(0, 2, 40, 28, linear(-25, 29, '#fff2c4', '#eec48a', '#b98350'), 0, '#a3713f', 2)
    oval(0, -5, 35, 20, '#7d4636')
    oval(0, -6, 31, 18, rad(-9, -12, 38, '#edf29a', '#a9cb3d', '#76992a', '#557321'))
    path('M-26 -9 Q0 -22 25 -10 M-24 0 Q0 -9 26 -2', null, '#8a5270a0', 2.4)
    path(
      'M-40 0 Q0 25 40 0 Q34 27 -1 31 Q-35 26 -40 0',
      linear(3, 30, '#fff4d2', '#ecc78f', '#bb8450'),
      '#a3713f',
      1.6,
    )
  },
  butter(c, variant) {
    const { path, linear, oval } = brush(c)
    const shape = [
      'M-28 15 L-17 -20 L20 -24 L29 5 L8 23Z',
      'M-27 -9 L4 -24 L28 -10 L20 20 L-16 22Z',
      'M-24 -20 L22 -17 L28 13 L-4 24 L-29 8Z',
    ][variant % 3]
    c.save()
    c.translate(1.5, 4)
    path(shape, '#b8651a', '#9d5413', 1.4)
    c.restore()
    const body = path(shape, linear(-24, 24, '#ffeaa1', '#ffcf62', '#f3a93a'), '#d5892a', 1.2)
    c.save()
    c.clip(body)
    dots(c, 10 + variant, 24, 28, 23, (x, y) => oval(x, y, 1.6, 1.1, '#b8641a70'))
    dots(c, 30 + variant, 18, 28, 23, (x, y) => oval(x, y, 1.5, 1.5, '#fff6cfa8'))
    c.restore()
  },
  milk(c, variant) {
    const { path, linear } = brush(c)
    if (variant % 2) c.scale(-1, 1)
    // A soft sheet folded over itself.
    path(
      'M-50 -12 C-36 -34 -12 -31 4 -23 C20 -15 36 -28 50 -13 C54 3 46 13 41 27 C31 34 24 19 13 21 C1 23 -4 34 -17 29 C-27 25 -33 13 -43 15 C-53 10 -54 -2 -50 -12Z',
      linear(-31, 32, '#fffef8', '#fff3d3', '#ffe6b0', '#ecc27a'),
      '#dcae66',
      1.1,
    )
    path('M-44 -10 C-29 -25 -10 -21 4 -12 C18 -4 34 -14 46 -8', null, '#ffffffd9', 3.4)
    path('M-40 1 C-24 -10 -10 -5 4 3 C17 10 30 1 43 4', null, '#dca95a66', 1.8)
    path('M-33 9 C-20 1 -8 6 1 12 M14 14 C24 8 33 13 39 14', null, '#fffbeac9', 2.6)
  },
}
export const hasPiece = (art: string) => art in draw
export function pieceArt(c: Ctx, art: string, variant = 0) {
  c.save()
  draw[art](c, variant)
  c.restore()
}
// Shared light: warm top-left key, cool shade at bottom right, crisp specular spots.
export function light(c: Ctx, w: number, h: number, gloss = 1) {
  const { glow, oval } = brush(c)
  const r = Math.min(w, h) / 2
  c.save()
  c.globalCompositeOperation = 'source-atop'
  glow(w * 0.34, h * 0.42, w * 0.62, h * 0.52, '#5a0f4a55')
  glow(-w * 0.2, -h * 0.24, w * 0.42, h * 0.4, '#fffbe559')
  if (gloss > 0) {
    c.globalAlpha = gloss
    oval(-w * 0.19, -h * 0.24, r * 0.27, r * 0.14, '#fffffff0', -0.62)
    oval(-w * 0.31, -h * 0.07, r * 0.07, r * 0.09, '#ffffffd0', 0.3)
  }
  c.restore()
}
export const glossOf: Record<string, number> = {
  rice: 0.25,
  butter: 0.35,
  milk: 0,
  pistachio: 0.5,
  peach: 0.6,
  kiwi: 0.7,
}

const clump: Record<string, [number, number, number, number][]> = {
  // x, y, scale, angle for the picker thumbnail
  strawberry: [[0, 0, 1.12, 0.08]],
  grape: [
    [-22, -18, 0.76, 0],
    [2, -21, 0.76, 0],
    [24, -15, 0.76, 0],
    [-11, 1, 0.76, 0],
    [14, 3, 0.76, 0],
    [1, 20, 0.76, 0],
  ],
  blueberry: [
    [2, -14, 0.92, 0],
    [-19, 11, 0.92, 0],
    [21, 11, 0.92, 0],
  ],
  hawthorn: [
    [-20, 4, 0.92, -0.2],
    [21, 5, 0.86, 0.3],
    [2, -9, 0.92, 0],
  ],
  mochi: [
    [-20, -8, 0.8, -0.06],
    [20, -4, 0.8, 0.1],
    [0, 12, 0.86, 0],
  ],
  rice: [
    [-17, 5, 0.94, 0],
    [20, 1, 0.9, 0.1],
  ],
  pistachio: [
    [-18, -7, 1.15, -0.3],
    [18, -9, 1.1, 0.3],
    [0, 13, 1.25, 0],
  ],
  butter: [
    [12, -8, 0.95, 0.3],
    [-10, 6, 1.05, -0.1],
  ],
  milk: [[0, 0, 0.86, 0]],
}
const thumbs = new Map<number, string>()
export function thumb(id: number, flowArt: (c: Ctx, art: string) => void) {
  if (thumbs.has(id)) return thumbs.get(id)!
  const t = toppings[id],
    c = canvas(100, 80)
  c.translate(50, 42)
  if (t.role === 'flow') flowArt(c, t.art)
  else
    (clump[t.art] ?? [[0, 0, t.w > 130 ? 0.56 : 0.63, 0]]).forEach(([x, y, s, a], i) => {
      const p = canvas(100, 100)
      p.translate(50, 52)
      p.scale(s, s)
      p.save()
      p.rotate(a)
      pieceArt(p, t.art, i)
      p.restore()
      light(p, t.w, t.h, glossOf[t.art] ?? 1)
      c.drawImage(p.canvas, x - 50, y - 52, 100, 100)
    })
  const url = c.canvas.toDataURL()
  thumbs.set(id, url)
  return url
}
