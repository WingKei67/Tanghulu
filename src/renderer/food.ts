import { brush, canvas, type Ctx } from './paint'
import { face, fruit, type Mood } from './fruit'
import { seeded, type DNA } from '../engine/dna'
import { toppings } from '../engine/catalog'
import { pieceArt, thumb } from './art'

function swirl(c: Ctx, art: string) {
  const { path, linear, oval } = brush(c)
  const [a, b, d, e] =
    art === 'matcha'
      ? ['#efffa2', '#b7da5b', '#82b530', '#47811c']
      : art === 'taro'
        ? ['#fff1ff', '#e6c4fb', '#cc93ed', '#9354bc']
        : ['#ffffff', '#fff7e5', '#ffe4c0', '#db9d74']
  function ribbon(p: string, y: number, end: number) {
    path(p, linear(y, end, d, a, b, b, d, e), e + '88', 0.8)
  }
  ribbon('M15 60 C-17 91 44 99 100 98 Q200 100 192 73 Q191 55 159 52 Z', 45, 101)
  ribbon('M176 40 C216 70 179 86 87 82 C33 81 -15 69 17 46 Q40 29 87 35Z', 29, 84)
  ribbon('M52 30 C25 30 8 58 75 61 C146 65 201 52 166 31 Q152 22 106 20Z', 16, 62)
  ribbon('M112 1 C107 18 165 14 146 34 C133 47 47 48 57 30 Q61 17 86 13 Q100 10 112 1', 1, 44)
  path('M22 49 Q17 59 50 62 M73 26 L84 23 M105 50 Q137 51 152 44', null, '#ffffffa8', 4)
  if (art === 'taro') {
    const r = seeded(513)
    for (let j = 0; j < 55; j++) oval(r() * 144 + 30, r() * 47 + 41, 1.4, 1.2, '#7825a547')
  }
}
// Picker art for materials that have no solid shape of their own.
export function flowArt(c: Ctx, art: string) {
  c.save()
  c.scale(0.44, 0.62)
  c.translate(-100, -54)
  if (art === 'chocolate') {
    // A glossy melted pool with a snapped square resting in it.
    const { path, linear, oval } = brush(c)
    path(
      'M6 52 C4 30 40 20 78 24 C112 14 168 18 190 42 C202 58 186 70 178 68 C172 68 172 92 160 92 C148 92 152 74 138 74 C126 74 126 84 114 84 C102 84 104 72 90 74 C76 76 78 100 64 99 C50 98 56 74 40 72 C22 72 8 66 6 52Z',
      linear(16, 100, '#b06c47', '#7c3f24', '#56261a', '#371510'),
      '#35140f',
      1.4,
    )
    path('M20 48 C30 34 56 30 76 33', null, '#ffe3cfb8', 5)
    oval(66, 88, 3, 5, '#ffe3cf80')
    c.save()
    c.translate(112, 32)
    c.rotate(-0.14)
    for (const [x, y] of [
      [-30, 4],
      [4, 4],
      [-30, -20],
      [4, -20],
    ]) {
      path(
        `M${x} ${y} h32 v22 h-32Z`,
        linear(y, y + 22, '#a8613f', '#74371f', '#4b1f14'),
        '#3d1810',
        1.4,
      )
      path(`M${x + 5} ${y + 5} h22 v11 h-22Z`, '#8a482c', '#c98763', 1.2)
    }
    c.restore()
  } else if (art !== 'sago') swirl(c, art)
  else {
    const { path, oval, linear, rad, glow } = brush(c),
      r = seeded(522)
    const body = path(
      'M2 56 C2 10 51 3 100 3 C157 3 198 16 198 55 C198 88 156 98 99 98 C44 98 2 87 2 56Z',
      linear(0, 100, '#fff4a8', '#ffce48', '#ff9b14', '#f57110'),
      '#e4810e',
      1.3,
    )
    c.save()
    c.clip(body)
    glow(100, 88, 64, 25, '#fff86cad')
    for (let i = 0; i < 60; i++) {
      const x = r() * 194 + 4,
        y = r() * 88 + 7
      oval(x, y, 5, 4, rad(x, y, 5, '#ffffdf', '#fff3bfd4', '#ffc73f'))
    }
    for (let i = 0; i < 8; i++) {
      c.save()
      c.translate(i * 25 + 12, 22 + r() * 46)
      c.rotate(r() - 0.5)
      c.fillStyle = linear(-10, 10, '#fff077', '#ffcb22', '#ff8417')
      c.beginPath()
      c.roundRect(-13, -9, 26, 18, 4)
      c.fill()
      c.restore()
    }
    for (let i = 0; i < 16; i++) oval(r() * 130 + 36, 13 + r() * 50, 6, 3.5, '#ff7668', r())
    c.restore()
  }
  c.restore()
}
export function texture(d: DNA, index: number, mood: Mood, covered: boolean) {
  if (index === -1) {
    const c = canvas(300, 290)
    c.translate(0, 16)
    fruit(c, d.headFruit, false, d.shell, d.seed, !covered)
    face(c, d, mood)
    if (covered) {
      const { path, linear } = brush(c)
      if ([0, 2, 5].includes(d.headFruit)) {
        for (const side of [-1, 1]) {
          c.save()
          c.translate(150, 0)
          c.scale(side, 1)
          path(
            'M44 8 Q129 -2 146 44 Q102 53 71 28 Q58 72 21 64 Q12 49 10 19',
            linear(8, 66, '#337911', '#82ce1a', '#b5ed35', '#53aa13'),
            '#579a19',
            1.8,
          )
          path('M87 21 Q108 22 129 37 M59 29 Q47 47 36 49', null, '#eaff8888', 4)
          c.restore()
        }
      }
      c.globalCompositeOperation = 'source-atop'
      brush(c).glow(150, 21, 143, 47, '#710729a6')
    }
    return c.canvas
  }
  const t = toppings[index],
    c = canvas(210, 105, 2.4)
  c.translate(105, 53)
  c.save()
  if (t.role === 'flow') {
    c.scale(1.6, 1.2)
    flowArt(c, t.art)
  } else {
    c.scale(100 / t.h, 100 / t.h)
    pieceArt(c, t.art)
  }
  c.restore()
  return c.canvas
}
export const icon = (id: number) => thumb(id, flowArt)
export function stick() {
  const c = canvas(24, 130),
    g = c.createLinearGradient(1, 0, 23, 0)
  ;['#c2743a', '#ffe1a2', '#ffc373', '#e9924d', '#c7783c'].forEach((x, i) => g.addColorStop(i / 4, x))
  c.beginPath()
  c.roundRect(1, 0, 22, 128, 11)
  c.fillStyle = g
  c.fill()
  c.fillStyle = brush(c).linear(0, 78, '#924519', '#b34f15a6', '#bc6a2800')
  c.fillRect(1, 10, 22, 68)
  return c.canvas
}
// A temporary shell texture follows the same vertices as the candy underneath.
export function crack(original: HTMLCanvasElement, u: number, v: number) {
  const { width: w, height: h } = original
  const c = canvas(w, h, 1)
  c.drawImage(original, 0, 0)
  c.globalCompositeOperation = 'source-atop'
  c.translate((u + 0.5) * w, (v + 0.5) * h)
  const unit = Math.min(w, h) / 290
  c.scale(unit, unit)
  const { path, sparkle } = brush(c)
  for (let i = 0; i < 5; i++) {
    c.rotate(1.2566)
    const line = i % 2 ? 'M0 0L13 7L23 1L51 11M23 1L32 -11' : 'M0 0L19 -4L29 9L40 3'
    path(line, null, '#9323473b', 3.5)
    path(line, null, '#fffff9dc', 1.8)
  }
  sparkle(0, 0, 10)
  return c.canvas
}
