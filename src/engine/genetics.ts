import { seeded, validate, type DNA } from './dna'
import { features, fruits, keys } from './catalog'
export const rules = { fruitMutation: 0.1, makeupMutation: 0.2, rare: 0.01, unique: 0.5, parentA: 0.5 }
export type Source = 'A' | 'B' | 'both' | 'mutation'
export function pool(a: DNA, b: DNA) {
  const available = b.ingredients.slice()
  const out = a.ingredients.map((i) => {
    const idx = available.indexOf(i)
    if (idx >= 0) available.splice(idx, 1)
    return { i, source: (idx >= 0 ? 'both' : 'A') as Source }
  })
  return out.concat(available.map((i) => ({ i, source: 'B' })))
}
export function breed(a: DNA, b: DNA, seed: number, config = rules) {
  const r = seeded(seed),
    sources: Record<string, Source> = {}
  const d: DNA = {
    ...a,
    seed,
    personality: [...a.personality],
    generation: Math.min(65535, Math.max(a.generation, b.generation) + 1),
  }
  function inherit(k: string, x: number, y: number, count = 0, chance = 0) {
    if (chance && r() < chance) {
      sources[k] = 'mutation'
      if (k === 'shell') return 3
      const alternatives = Array.from({ length: count }, (_, i) => i).filter((v) => v !== x && v !== y)
      return alternatives[Math.floor(r() * alternatives.length)]
    }
    const chooseA = r() < config.parentA
    sources[k] = x === y ? 'both' : chooseA ? 'A' : 'B'
    return chooseA ? x : y
  }
  d.baseFruit = inherit('baseFruit', a.baseFruit, b.baseFruit, fruits.length, config.fruitMutation)
  for (const k of keys)
    d[k] = inherit(
      k,
      a[k],
      b[k],
      features[k].length,
      k === 'makeup' ? config.makeupMutation : k === 'shell' ? config.rare : 0,
    )
  d.personality.forEach((v, i) => (d.personality[i] = inherit(String(i), v, b.personality[i])))
  const candidates = pool(a, b)
  const common = candidates.filter((c) => c.source === 'both')
  const extra = candidates.filter((c) => c.source !== 'both' && r() < config.unique)
  for (let i = extra.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1))
    ;[extra[i], extra[j]] = [extra[j], extra[i]]
  }
  const selected = new Set([...common, ...extra].slice(0, 10))
  const stack = candidates.filter((c) => selected.has(c))
  d.ingredients = stack.map((c) => c.i)
  return { child: validate(d), sources, stack }
}
