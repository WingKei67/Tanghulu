import {
  toppings,
  features,
  keys,
  headFruits,
  maxToppings,
  nameSuffix,
  type Feature,
  type Lang,
} from './catalog'
export type DNA = Record<Feature, number> & {
  version: 2
  seed: number
  headFruit: number
  // Unique topping IDs. The order sets the name and the placement priority.
  toppings: number[]
  personality: [number, number, number, number]
  generation: number
}
export const initial: DNA = {
  version: 2,
  seed: 16432,
  headFruit: 0,
  toppings: [4, 18, 12, 19],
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
export function shuffled<T>(list: readonly T[], rand: () => number) {
  const out = [...list]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}
export function generate(seed: number): DNA {
  const rand = seeded(seed),
    pick = (n: number) => Math.floor(n * rand())
  const d: DNA = {
    ...initial,
    seed,
    headFruit: pick(headFruits.length),
    personality: [pick(2), pick(2), pick(2), pick(2)],
  }
  for (const k of keys) d[k] = pick(features[k].length - (k === 'shell' ? 1 : 0))
  d.toppings = shuffled(
    toppings.map((t) => t.id),
    rand,
  ).slice(0, 3 + pick(5))
  return d
}
function inRange(n: number, max: number) {
  return Number.isInteger(n) && n >= 0 && n < max
}
export function validate(obj: unknown): DNA {
  const d = obj as DNA
  if (
    !d ||
    d.version !== 2 ||
    !inRange(d.seed, 2 ** 32) ||
    !inRange(d.headFruit, headFruits.length) ||
    !inRange(d.generation, 65536) ||
    d.generation === 0 ||
    !Array.isArray(d.toppings) ||
    d.toppings.length > maxToppings ||
    new Set(d.toppings).size !== d.toppings.length ||
    !d.toppings.every((i) => inRange(i, toppings.length)) ||
    !Array.isArray(d.personality) ||
    d.personality.length !== 4 ||
    !d.personality.every((i) => inRange(i, 2)) ||
    !keys.every((k) => inRange(d[k], features[k].length))
  )
    throw Error('Invalid DNA')
  return Object.fromEntries(Object.keys(initial).map((k) => [k, d[k as keyof DNA]])) as DNA
}
// Version 1 called the head a base fruit and allowed repeated ingredients. IDs 0-11 still mean the same.
const v1Ingredients = 12
export function migrate(obj: unknown): DNA {
  const old = obj as Record<string, unknown> | null
  if (old?.version !== 1) return validate(obj)
  const { baseFruit, ingredients, ...rest } = old
  if (
    !Array.isArray(ingredients) ||
    ingredients.length > 10 ||
    !ingredients.every((i) => inRange(i, v1Ingredients))
  )
    throw Error('Invalid DNA')
  return validate({ ...rest, version: 2, headFruit: baseFruit, toppings: [...new Set(ingredients)] })
}
function toText(bytes: number[]) {
  return btoa(String.fromCharCode(...bytes))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replaceAll('=', '')
}
export function encode(d: DNA) {
  validate(d)
  return toText([
    d.version,
    d.seed >>> 24,
    (d.seed >>> 16) & 255,
    (d.seed >>> 8) & 255,
    d.seed & 255,
    d.generation >> 8,
    d.generation & 255,
    d.headFruit,
    ...keys.map((k) => d[k]),
    ...d.personality,
    ...d.toppings,
  ])
}
export function decode(s: string) {
  if (!/^[\w-]{26,39}$/.test(s)) throw Error('Invalid code')
  const bytes = Array.from(atob(s.replaceAll('-', '+').replaceAll('_', '/')), (x) => x.charCodeAt(0))
  if (toText(bytes) !== s) throw Error('Invalid code')
  const [version, a, b, c, e, g, h, head, ...rest] = bytes
  const n = keys.length,
    list = rest.slice(n + 4)
  // Both versions share one byte layout. Only the names and rules of the fields differ.
  return migrate({
    version,
    seed: a * 2 ** 24 + b * 65536 + c * 256 + e,
    generation: g * 256 + h,
    ...Object.fromEntries(keys.map((k, i) => [k, rest[i]])),
    personality: rest.slice(n, n + 4),
    ...(version === 1 ? { baseFruit: head, ingredients: list } : { headFruit: head, toppings: list }),
  })
}
export function parse(value: string) {
  const s = value.trim()
  return s.startsWith('{') ? migrate(JSON.parse(s)) : decode(s.split('#dna=').pop()!)
}
// Two v1 characters can become the same v2 character. One broken save must not hide the others.
export function loadList(list: unknown): DNA[] {
  const out = new Map<string, DNA>()
  for (const item of Array.isArray(list) ? list : [])
    try {
      const d = migrate(item)
      out.set(encode(d), d)
    } catch {}
  return [...out.values()]
}
export function describe(d: DNA, l: Lang) {
  const parts = [
    headFruits[d.headFruit].label[l],
    ...d.toppings.map((i) => toppings[i].label[l]),
    nameSuffix[l],
  ]
  const nick =
    headFruits[d.headFruit].nick[l] +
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
