import test from 'node:test'
import assert from 'node:assert/strict'
import {
  describe,
  encode,
  decode,
  generate,
  initial,
  parse,
  validate,
  type DNA,
} from '../src/engine/dna'
import { breed } from '../src/engine/genetics'
import { personality, toppings } from '../src/engine/catalog'
import { Stack } from '../src/physics/stack'
test('generation, IDs, JSON and URL round trips include boundary seeds', () => {
  for (const seed of [
    0,
    1,
    2,
    256,
    65536,
    2147483647,
    4294967295,
    ...Array.from({ length: 150 }, (_, i) => i * 97533),
  ]) {
    const d = generate(seed)
    assert.deepEqual(d, generate(seed))
    assert.deepEqual(d, parse(JSON.stringify(d)))
    assert.deepEqual(d, parse('http://example.test/#dna=' + encode(d)))
    assert.deepEqual(describe(d, 1), describe(decode(encode(d)), 1))
  }
})
test('rejects malformed and unsupported schemas', () => {
  for (const value of ['#dna=', 'invalid', '{}', '%%%', encode(initial) + '!!'])
    assert.throws(() => parse(value))
  for (const change of [
    { seed: -1 },
    { ingredients: Array(11).fill(0) },
    { eyes: 12 },
    { personality: [1, 0] },
    { version: 2 },
    { mouth: 1.1 },
    { generation: 0 },
    { ingredients: [null] },
    { shell: '1' },
  ])
    assert.throws(() => validate({ ...initial, ...change }))
})
test('names and IDs follow bottom-to-top stack order in both languages', () => {
  const rev = { ...initial, ingredients: [2, 1, 0] }
  assert.match(describe(rev, 0).name, /Strawberry Taro Paste Mochi Tanghulu/)
  assert.match(describe(initial, 1).name, /麻薯芋泥草莓冰糖葫芦/)
  assert.notEqual(describe(initial, 0).id, describe(rev, 0).id)
})
test('personality has 16 distinct titles', () => {
  const names = new Set(
    Array.from(
      { length: 16 },
      (_, i) => personality([i & 1, (i >> 1) & 1, (i >> 2) & 1, (i >> 3) & 1]).title[0],
    ),
  )
  assert.equal(names.size, 16)
})
const a: DNA = { ...initial, ingredients: [0, 1, 0, 2, 2, 2, 3, 4, 4, 3] }
const b: DNA = {
  ...initial,
  baseFruit: 3,
  makeup: 2,
  eyes: 4,
  personality: [1, 0, 1, 0],
  ingredients: [0, 0, 0, 5, 6, 7, 8, 9, 10, 11],
}
test('breeding repeats, keeps duplicates shared, and caps the selected stack', () => {
  for (let seed = 0; seed < 450; seed++) {
    const event = breed(a, b, seed)
    assert.deepEqual(event, breed(a, b, seed))
    const d = validate(event.child)
    assert.equal(d.generation, 2)
    assert.equal(event.stack.filter((item) => item.source === 'both' && item.i === 0).length, 2)
    assert.ok(d.ingredients.length <= 10)
  }
  assert.equal(breed(a, a, 33).child.ingredients.length, 10)
})
test('parental contributions, mutations and independent trait probabilities', () => {
  let fruitA = 0,
    fruitB = 0,
    both = 0,
    rare = 0,
    eye = 0,
    makeup = 0
  for (let seed = 0; seed < 5000; seed++) {
    const { child: d, sources } = breed(a, b, seed)
    fruitA += +(d.baseFruit === 0)
    fruitB += +(d.baseFruit === 3)
    both += +(
      d.personality.some((v, i) => v === a.personality[i]) &&
      d.personality.some((v, i) => v === b.personality[i])
    )
    rare += +(d.shell === 3)
    eye += +(d.eyes === 4)
    makeup += +(sources.makeup === 'mutation')
  }
  for (const [actual, expected] of [
    [fruitA, 0.45],
    [fruitB, 0.45],
    [both, 0.875],
    [rare, 0.01],
    [eye, 0.5],
    [makeup, 0.2],
  ])
    assert.ok(Math.abs(actual / 5000 - expected) < (expected === 0.01 ? 0.005 : 0.025))
})
test('all 0–10 heights, all ingredients, adjacent layers in contact', () => {
  for (let n = 0; n <= 10; n++)
    for (let i = 0; i < toppings.length; i++) {
      const d = {
        ...initial,
        ingredients: Array.from({ length: n }, (_, j) => (i + j) % toppings.length),
      }
      assert.deepEqual(decode(encode(d)), d)
      const s = new Stack(d)
      for (let j = 1; j < s.layers.length; j++) {
        const a = s.layers[j - 1],
          b = s.layers[j]
        assert.ok(b.y < a.y && b.y + b.h / 2 > a.y - a.h / 2)
      }
      const last = s.layers.at(-1)!
      assert.ok(last.y - last.h / 2 >= -s.height - 1)
    }
})
test('localized press, recovery, bounded overstretch and rapid squeezing', () => {
  const s = new Stack({ ...initial, ingredients: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] })
  const base = s.layers[0]
  const tick = (n: number) => {
    while (n--) s.step(1 / 120)
  }
  for (const side of [-1, 1]) {
    assert.ok(s.press(base.x + side * 110, base.y))
    tick(40)
    const delta = (u: number) => Math.abs(s.point(0, u, 0)[0] - base.x - u * base.w)
    assert.ok(delta(side * 0.35) > delta(-side * 0.35) * 4)
    s.release()
    tick(360)
    assert.ok(Math.abs(s.force.x) < 0.001 && Math.abs(base.squash.x) < 0.02)
  }
  for (let i = 0; i < 150; i++) {
    const layer = s.layers[i % 11]
    s.press(layer.x, layer.y)
    s.contact.dx = 800 * (i % 2 ? -1 : 1)
    s.contact.dy = -500
    tick(10)
    s.release()
    tick(4)
    for (const l of s.layers) assert.ok(Math.abs(l.x) < 500 && l.h > 0 && Number.isFinite(l.y))
  }
  tick(500)
  for (const l of s.layers) assert.ok(Math.abs(l.squash.x) < 0.025 && Math.abs(l.sway.x) < 6)
})
test('fall, impact and recovery propagate into lower layers', () => {
  const s = new Stack(initial)
  s.update({ ...initial, ingredients: [0, 1, 2, 0] })
  let landed = 0,
    compression = 0,
    lower = 0
  s.onLand = () => landed++
  for (let i = 0; i < 480; i++) {
    s.step(1 / 120)
    compression = Math.max(compression, s.layers[4].squash.x)
    lower = Math.max(lower, s.layers[3].squash.x)
  }
  assert.equal(landed, 1)
  assert.ok(compression > 0.2 && lower > 0.05)
  assert.ok(Math.abs(s.layers[4].squash.x) < 0.02)
})
test('force mutations independently of parental traits', () => {
  const result = breed(a, b, 99, {
    parentA: 0.5,
    fruitMutation: 1,
    makeupMutation: 1,
    rare: 1,
    unique: 0,
  })
  assert.equal(result.sources.baseFruit, 'mutation')
  assert.equal(result.sources.makeup, 'mutation')
  assert.ok(![a.baseFruit, b.baseFruit].includes(result.child.baseFruit))
  assert.ok(![a.makeup, b.makeup].includes(result.child.makeup))
  assert.equal(result.child.shell, 3)
  assert.deepEqual(result.child.ingredients, [0, 0])
})
test('a quick tap triggers a visible squeeze, then settles', () => {
  const s = new Stack(initial)
  const base = s.layers[0]
  s.press(base.x, base.y)
  s.release()
  for (let i = 0; i < 18; i++) s.step(1 / 120)
  assert.ok(base.squash.x > 0.1)
  for (let i = 0; i < 300; i++) s.step(1 / 120)
  assert.ok(Math.abs(base.squash.x) < 0.02)
})
