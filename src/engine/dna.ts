import { fruits, toppings, features, keys, type Feature, type Lang } from './catalog'
export type DNA = Record<Feature, number> & {
  version: 1
  seed: number
  baseFruit: number
  ingredients: number[]
  personality: [number, number, number, number]
  generation: number
}
export const initial: DNA = {
  version: 1,
  seed: 16432,
  baseFruit: 0,
  ingredients: [0, 1, 2],
  eyes: 0,
  eyebrows: 0,
  mouth: 0,
  blush: 0,
  makeup: 0,
  expression: 0,
  shell: 0,
  personality: [0, 1, 0, 1],
  generation: 1,
}
export const newSeed = () => crypto.getRandomValues(new Uint32Array(1))[0]
export function seeded(seed: number) {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let n = state
    n = Math.imul(n ^ (n >>> 15), n | 1)
    n ^= n + Math.imul(n ^ (n >>> 7), n | 61)
    return ((n ^ (n >>> 14)) >>> 0) / 4294967296
  }
}
export function generate(seed: number): DNA {
  const rand = seeded(seed),
    pick = (n: number) => Math.floor(n * rand())
  const d: DNA = {
    ...initial,
    seed,
    baseFruit: pick(fruits.length),
    ingredients: Array.from({ length: 2 + pick(4) }, () => pick(toppings.length)),
    personality: [pick(2), pick(2), pick(2), pick(2)],
  }
  for (const k of keys) d[k] = pick(features[k].length - (k === 'shell' ? 1 : 0))
  return d
}
function inRange(n: number, max: number) {
  return Number.isInteger(n) && n >= 0 && n < max
}
export function validate(obj: unknown): DNA {
  const d = obj as DNA
  if (
    !d ||
    d.version !== 1 ||
    !inRange(d.seed, 2 ** 32) ||
    !inRange(d.baseFruit, fruits.length) ||
    !inRange(d.generation, 65536) ||
    d.generation === 0 ||
    !Array.isArray(d.ingredients) ||
    d.ingredients.length > 10 ||
    !d.ingredients.every((i) => inRange(i, toppings.length)) ||
    !Array.isArray(d.personality) ||
    d.personality.length !== 4 ||
    !d.personality.every((i) => inRange(i, 2)) ||
    !keys.every((k) => inRange(d[k], features[k].length))
  )
    throw Error('Invalid DNA')
  return Object.fromEntries(Object.keys(initial).map((k) => [k, d[k as keyof DNA]])) as DNA
}
export function encode(d: DNA) {
  validate(d)
  const bytes = [
    d.version,
    d.seed >>> 24,
    (d.seed >>> 16) & 255,
    (d.seed >>> 8) & 255,
    d.seed & 255,
    d.generation >> 8,
    d.generation & 255,
    d.baseFruit,
    ...keys.map((k) => d[k]),
    ...d.personality,
    ...d.ingredients,
  ]
  return btoa(String.fromCharCode(...bytes))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replaceAll('=', '')
}
export function decode(s: string) {
  if (!/^[\w-]{26,39}$/.test(s)) throw Error('Invalid code')
  const bytes = Array.from(atob(s.replaceAll('-', '+').replaceAll('_', '/')), (x) => x.charCodeAt(0))
  const [v, a, b, c, e, g, h, f, ...rest] = bytes
  const d = validate({
    version: v,
    seed: a * 2 ** 24 + b * 65536 + c * 256 + e,
    generation: g * 256 + h,
    baseFruit: f,
    ...Object.fromEntries(keys.map((k, i) => [k, rest[i]])),
    personality: rest.slice(keys.length, keys.length + 4),
    ingredients: rest.slice(keys.length + 4),
  })
  if (encode(d) !== s) throw Error('Invalid code')
  return d
}
export function parse(value: string) {
  const s = value.trim()
  return s.startsWith('{') ? validate(JSON.parse(s)) : decode(s.split('#dna=').pop()!)
}
export function describe(d: DNA, l: Lang) {
  const parts = [
    fruits[d.baseFruit][l],
    ...d.ingredients.map((i) => toppings[i].label[l]),
    l ? '冰糖葫芦' : 'Tanghulu',
  ]
  const nick =
    [
      ['Berry', '莓莓'],
      ['Boba', '波波'],
      ['Momo', '桃桃'],
      ['Sunny', '橙橙'],
      ['Blue', '蓝蓝'],
      ['Haw', '山山'],
      ['Kiki', '奇奇'],
      ['Mimi', '芒芒'],
    ][d.baseFruit][l] +
    [
      ['Pop', '酱'],
      ['Bun', '团子'],
      ['Bean', '豆'],
      ['Puff', '泡芙'],
      ['Moo', '牛奶'],
    ][d.seed % 5][l]
  let hash = 2166136261
  for (const c of encode(d)) hash = Math.imul(hash ^ c.charCodeAt(0), 16777619)
  return {
    nick,
    parts,
    name: parts.join(l ? '' : ' '),
    id: (hash >>> 0).toString(36).toUpperCase().padStart(7, '0'),
  }
}
