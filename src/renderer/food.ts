import { brush, canvas, type Ctx } from './paint'
import { face, fruit, type Mood } from './fruit'
import { seeded, type DNA } from '../engine/dna'
import { toppings } from '../engine/catalog'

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
export function foodArt(c: Ctx, art: string, icon = false) {
  const { oval, rad, linear, path, glow, sparkle } = brush(c)
  const r = seeded(522)
  if (art === 'strawberry') {
    c.save()
    c.translate(icon ? 42 : 3, 6)
    c.scale(icon ? 0.39 : 0.646, 0.34)
    fruit(c, 0, true)
    c.restore()
  } else if (['taro', 'cream', 'matcha'].includes(art)) swirl(c, art)
  else if (art === 'blueberry') {
    for (const [x, y, angle] of [
      [96, 31, -0.3],
      [49, 62, -0.9],
      [147, 62, 0.6],
    ]) {
      c.save()
      c.translate(x, y)
      c.scale(0.31, 0.245)
      c.rotate(angle)
      c.translate(-150, -136)
      fruit(c, 4, true)
      c.restore()
    }
  } else if (art === 'mochi' || art === 'rice' || art === 'sago') {
    const s = art === 'sago'
    const body = path(
      'M2 56 C2 10 51 3 100 3 C157 3 198 16 198 55 C198 88 156 98 99 98 C44 98 2 87 2 56Z',
      s
        ? linear(0, 100, '#fff4a8', '#ffce48', '#ff9b14', '#f57110')
        : linear(0, 100, '#ffeccc', '#fffef4', '#fff5e8', '#ffddc8', '#ce947c'),
      s ? '#e4810e' : '#e0aa8b',
      1.3,
    )
    c.save()
    c.clip(body)
    glow(100, 88, 64, 25, s ? '#fff86cad' : '#fffce4a3')
    if (s) {
      for (let i = 0; i < 60; i++) {
        const x = r() * 194 + 4,
          y = r() * 88 + 7
        oval(x, y, 4, 5, rad(x, y, 5, '#ffffdf', '#fff3bfd4', '#ffc73f'))
      }
      for (let i = 0; i < 8; i++) {
        c.save()
        c.translate(i * 25 + 12, 22 + r() * 26)
        c.rotate(r() - 0.5)
        c.fillStyle = linear(-15, 13, '#fff077', '#ffcb22', '#ff8417')
        c.beginPath()
        c.roundRect(-12, -12, 24, 24, 4)
        c.fill()
        c.restore()
      }
      for (let i = 0; i < 16; i++) oval(r() * 130 + 36, 13 + r() * 18, 4, 6, '#ff7668', r())
    } else if (art === 'rice') {
      for (let i = 0; i < 360; i++) {
        const x = r() * 200,
          y = r() * 95
        oval(
          x,
          y,
          7,
          4,
          linear(y - 4, y + 5, '#fffef3', '#fffbe9', '#eaceaa'),
          r() * 3,
          '#dbbd9866',
          0.6,
        )
      }
    } else {
      for (let i = 0; i < 230; i++)
        oval(r() * 200, r() * 96, 0.8, 0.85, i % 2 ? '#b75b2930' : '#ffffffc4')
      oval(40, 32, 19, 7, '#ffffffed', -0.5)
      oval(21, 49, 4, 5, 'white')
    }
    c.restore()
  } else if (art === 'pistachio') {
    for (const [x, y, a] of [
      [88, 34, -0.18],
      [136, 39, 0.24],
      [50, 58, 0.56],
      [152, 62, -0.62],
      [100, 65, -0.15],
    ]) {
      c.save()
      c.translate(x, y)
      c.rotate(a)
      oval(0, 0, 40, 28, linear(-27, 27, '#fff2b2', '#e8ad5c', '#a56b3a'), 0, '#b1732d', 1.5)
      oval(0, -6, 37, 20, '#834636')
      oval(0, -6, 30, 18, rad(-9, -12, 34, '#e6ed74', '#92bd24', '#537615'))
      path(
        'M-40 -2 Q0 26 40 -2 Q33 26 -2 28 Q-36 23 -40 -2',
        linear(1, 25, '#ffecac', '#e2b071', '#b77939'),
      )
      c.restore()
    }
  } else if (art === 'milk') {
    for (let i = 0; i < 4; i++) {
      c.save()
      c.translate(i % 2 ? 4 : -1, 60 - i * 19)
      path(
        'M5 5 Q37 -23 83 -3 T191 -10 L192 18 Q163 31 119 26 T5 21Z',
        linear(-12, 30, '#fffced', '#ffe9ab', '#fff9df', '#e5b06b'),
        '#ddab68',
        1,
      )
      path('M5 5 Q59 41 191 -10', null, '#fff8d5', 7)
      c.restore()
    }
  } else {
    const choc = art === 'chocolate'
    for (let i = 0; i < (choc ? 1 : 3); i++) {
      c.save()
      c.translate(0, choc ? 0 : 47 - i * 23)
      c.scale(1, choc ? 1 : 0.56)
      path(
        'M4 44 L103 11 L196 45 L196 65 L104 96 L4 65Z',
        linear(
          45,
          99,
          ...(choc ? ['#a16246', '#552419', '#391815'] : ['#ffdd71', '#e89723', '#b85816']),
        ),
      )
      path(
        'M4 44 L96 3 L196 42 L104 80Z',
        linear(0, 80, ...(choc ? ['#cd8363', '#54221c'] : ['#ffe691', '#ffbf39'])),
      )
      if (choc) {
        for (let j = 0; j < 3; j++)
          for (let k = 0; k < 3; k++) {
            c.save()
            c.translate(96 + (j - k) * 31, 4 + (j + k) * 12)
            path(
              'M-27 10 L-23 5 L0 -4 L23 5 L28 11 L28 15 L0 25 L-28 15Z',
              linear(-1, 20, '#e09975', '#a35b40', '#552116', '#431815'),
              '#612615',
              1,
            )
            path('M-21 6 L0 -2 L22 6 L0 14Z', '#a35939', '#d88b67', 1.5)
            c.restore()
          }
      } else for (let j = 0; j < 70; j++) oval(12 + r() * 174, 43 + r() * 23, 2, 4, '#b467194f')
      c.restore()
    }
  }
  if (icon && art === 'sago') sparkle(150, 50, 11)
}
export function texture(d: DNA, index: number, mood: Mood, covered: boolean) {
  if (index === -1) {
    const c = canvas(300, 290)
    c.translate(0, 16)
    fruit(c, d.baseFruit, false, d.shell, d.seed, !covered)
    face(c, d, mood)
    if (covered) {
      const { path, linear } = brush(c)
      if ([0, 2, 5].includes(d.baseFruit)) {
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
    c = canvas(t.w, t.h, 2.4)
  c.scale(t.w / 200, t.h / 100)
  foodArt(c, t.art)
  if (covered) {
    c.globalCompositeOperation = 'source-atop'
    brush(c).glow(100, 16, 85, 31, '#91357a69')
  }
  return c.canvas
}
const icons = new Map<string, string>()
export function icon(k: string) {
  if (icons.has(k)) return icons.get(k)!
  const c = canvas(100, 76)
  if (k[0] === 'f') {
    c.translate(15, 6)
    c.scale(0.233, 0.247)
    fruit(c, +k.slice(1), true)
  } else {
    const t = toppings[+k]
    const w = t.art === 'strawberry' ? 120 : 94,
      h = ['matcha', 'cream', 'taro'].includes(t.art)
        ? 70
        : t.art === 'strawberry'
          ? 73
          : t.art === 'mochi'
            ? 52
            : 60
    c.translate((100 - w) / 2, (76 - h) / 2)
    c.scale(w / 200, h / 100)
    foodArt(c, t.art, true)
  }
  icons.set(k, c.canvas.toDataURL())
  return icons.get(k)!
}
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
