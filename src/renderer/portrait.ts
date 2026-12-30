import type { DNA } from '../engine/dna'
import { describe, encode } from '../engine/dna'
import { personality, type Lang } from '../engine/catalog'
import { canvas, brush } from './paint'
import { texture, stick } from './food'
import { Stack } from '../physics/stack'
const cache = new Map<string, string>()
export function portrait(d: DNA, large = false) {
  const key = encode(d)
  if (!large && cache.has(key)) return cache.get(key)!
  const s = new Stack(d)
  const c = canvas(390, s.height + 10, large ? 3 : 0.8)
  c.translate(195, s.height + 3)
  c.drawImage(stick(), -12, -130, 24, 130)
  s.layers.forEach((l, i) =>
    c.drawImage(texture(d, l.id, 'idle', i < s.layers.length - 1), -l.w / 2, l.y - l.h / 2, l.w, l.h),
  )
  const url = c.canvas.toDataURL()
  if (!large) {
    if (cache.size > 48) cache.delete(cache.keys().next().value!)
    cache.set(key, url)
  }
  return url
}
export async function saveCard(d: DNA, l: Lang) {
  await document.fonts.ready
  const img = new Image()
  img.src = portrait(d, true)
  await img.decode()
  const c = canvas(1080, 1500, 1),
    { linear, sparkle, oval } = brush(c)
  const { id, nick, name } = describe(d, l)
  c.fillStyle = linear(0, 1500, '#ffccd9', '#ffefe4', '#ffd6e1')
  c.fillRect(0, 0, 1080, 1500)
  for (let j = 0; j < 38; j++) {
    c.fillStyle = '#ffffff38'
    c.fillRect(42 * j, 0, 19, 1500)
    c.fillRect(0, 42 * j, 1080, 19)
  }
  c.strokeStyle = 'white'
  c.lineWidth = 16
  c.beginPath()
  c.roundRect(34, 34, 1012, 1432, 60)
  c.stroke()
  c.textAlign = 'center'
  c.fillStyle = '#eb4570'
  c.font = '72px "Fredoka One"'
  c.fillText('Tanghulu', 540, 147)
  for (const [x, y] of [
    [200, 340],
    [843, 660],
    [172, 790],
    [900, 310],
    [738, 932],
  ])
    sparkle(x, y, 38)
  oval(540, 965, 172, 25, '#dc75963d')
  const w = (746 * img.width) / img.height
  c.drawImage(img, 540 - w / 2, 197, w, 746)
  c.fillStyle = '#602f40'
  c.font = '800 76px "Baloo 2"'
  c.fillText(nick, 540, 1080)
  c.fillStyle = '#cf3761'
  c.font = '900 34px "Nunito Variable"'
  c.fillText(
    personality(d.personality).title[l] +
      '   •   ' +
      (l ? '第' + d.generation + '代' : 'Gen ' + d.generation) +
      '   •   #' +
      id,
    540,
    1140,
  )
  c.fillStyle = '#602f40'
  c.font = '800 37px "Nunito Variable"'
  let line = '',
    y = 1220
  for (const word of name.split(l ? '' : ' ')) {
    const next = line + (l ? '' : ' ') + word
    if (c.measureText(next).width > 875) {
      c.fillText(line, 540, y)
      line = word
      y += 49
    } else line = next
  }
  c.fillText(line, 540, y)
  return c.canvas.toDataURL()
}
