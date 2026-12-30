import { seeded, shuffled, validate, type DNA } from './dna'
import { features, headFruits, keys, maxToppings } from './catalog'
export const rules = { headMutation: 0.1, makeupMutation: 0.2, rare: 0.01, unique: 0.5, parentA: 0.5 }
export type Source = 'A' | 'B' | 'both' | 'mutation'
export function pool(a: DNA, b: DNA) {
  return [
    ...a.toppings.map((i) => ({ i, source: (b.toppings.includes(i) ? 'both' : 'A') as Source })),
    ...b.toppings.filter((i) => !a.toppings.includes(i)).map((i) => ({ i, source: 'B' as Source })),
  ]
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
  d.headFruit = inherit('headFruit', a.headFruit, b.headFruit, headFruits.length, config.headMutation)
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
  const extra = shuffled(
    candidates.filter((c) => c.source !== 'both' && r() < config.unique),
    r,
  )
  const selected = new Set([...common, ...extra].slice(0, maxToppings))
  const picked = candidates.filter((c) => selected.has(c))
  d.toppings = picked.map((c) => c.i)
  return { child: validate(d), sources, picked }
}
