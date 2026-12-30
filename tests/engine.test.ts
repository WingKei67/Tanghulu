import test from 'node:test'
import assert from 'node:assert/strict'
import {
  describe,
  encode,
  decode,
  generate,
  initial,
  loadList,
  migrate,
  parse,
  validate,
  type DNA,
} from '../src/engine/dna'
import { breed } from '../src/engine/genetics'
import { personality, pickerOrder, toppings } from '../src/engine/catalog'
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
    { toppings: Array.from({ length: 11 }, (_, i) => i) },
    { toppings: [3, 3] },
    { toppings: [20] },
    { headFruit: 8 },
    { eyes: 12 },
    { personality: [1, 0] },
    { version: 3 },
    { mouth: 1.1 },
    { generation: 0 },
    { toppings: [null] },
    { shell: '1' },
  ])
    assert.throws(() => validate({ ...initial, ...change }))
})
test('names and IDs follow the topping order in both languages', () => {
  const d = { ...initial, headFruit: 1, toppings: [0, 1, 2] },
    rev = { ...d, toppings: [2, 1, 0] }
  assert.equal(describe(rev, 0).name, 'Grape Strawberry Taro Paste Mochi Tanghulu')
  assert.equal(describe(d, 1).name, '葡萄麻薯芋泥草莓冰糖葫芦')
  assert.equal(describe({ ...d, toppings: [] }, 0).name, 'Grape Tanghulu')
  assert.notEqual(describe(d, 0).id, describe(rev, 0).id)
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
test('topping IDs are frozen', () => {
  assert.deepEqual(
    toppings.map((t) => t.id + t.art),
    (
      '0mochi 1taro 2strawberry 3matcha 4sago 5pistachio 6chocolate 7blueberry 8cream 9milk 10butter ' +
      '11rice 12grape 13peach 14orange 15hawthorn 16kiwi 17mango 18apple 19banana'
    ).split(' '),
  )
  assert.deepEqual(
    [...pickerOrder].sort((x, y) => x - y),
    toppings.map((t) => t.id),
  )
})
test('v1 links, JSON and saved lists migrate', () => {
  const old = {
    version: 1,
    seed: 99,
    baseFruit: 2,
    ingredients: [6, 8, 0, 9, 0],
    eyes: 0,
    eyebrows: 1,
    mouth: 3,
    blush: 1,
    makeup: 0,
    expression: 1,
    shell: 2,
    personality: [0, 0, 1, 0],
    generation: 1,
  }
  const d = parse('http://example.test/#dna=AQAAAGMAAQIAAQMBAAECAAABAAYIAAkA')
  assert.equal(d.version, 2)
  assert.equal(d.headFruit, 2)
  assert.deepEqual(d.toppings, [6, 8, 0, 9])
  assert.deepEqual([d.mouth, d.shell, d.personality], [3, 2, [0, 0, 1, 0]])
  assert.deepEqual(parse(JSON.stringify(old)), d)
  assert.deepEqual(decode(encode(d)), d)
  for (const code of ['AQAAQDAAAQAAAAAAAAAAAAEAAQABAg', 'AQAAQDAAAQIAAAAAAAAAAAEAAQABAgMEBQYHCAk'])
    validate(parse(code))
  // A repeat that collapses to the same character and a broken entry are both dropped.
  assert.deepEqual(loadList([old, { ...old, ingredients: [6, 8, 0, 9] }, { version: 1 }, null]), [d])
  for (const change of [{ baseFruit: 8 }, { ingredients: [12] }, { ingredients: Array(11).fill(0) }])
    assert.throws(() => migrate({ ...old, ...change }))
})
const a: DNA = { ...initial, toppings: [0, 1, 2, 3, 4, 12, 13] }
const b: DNA = {
  ...initial,
  headFruit: 3,
  makeup: 2,
  eyes: 4,
  personality: [1, 0, 1, 0],
  toppings: [0, 4, 5, 6, 7, 8, 9, 10, 11, 19],
}
test('breeding repeats, always keeps shared toppings, and caps the total', () => {
  for (let seed = 0; seed < 450; seed++) {
    const event = breed(a, b, seed)
    assert.deepEqual(event, breed(a, b, seed))
    const d = validate(event.child)
    assert.equal(d.generation, 2)
    assert.ok(d.toppings.includes(0) && d.toppings.includes(4))
    assert.ok(d.toppings.length <= 10)
  }
  assert.deepEqual(breed(b, b, 33).child.toppings, b.toppings)
})
test('parental contributions, mutations and independent trait probabilities', () => {
  let headA = 0,
    headB = 0,
    both = 0,
    rare = 0,
    eye = 0,
    makeup = 0
  for (let seed = 0; seed < 5000; seed++) {
    const { child: d, sources } = breed(a, b, seed)
    headA += +(d.headFruit === 0)
    headB += +(d.headFruit === 3)
    both += +(
      d.personality.some((v, i) => v === a.personality[i]) &&
      d.personality.some((v, i) => v === b.personality[i])
    )
    rare += +(d.shell === 3)
    eye += +(d.eyes === 4)
    makeup += +(sources.makeup === 'mutation')
  }
  for (const [actual, expected] of [
    [headA, 0.45],
    [headB, 0.45],
    [both, 0.875],
    [rare, 0.01],
    [eye, 0.5],
    [makeup, 0.2],
  ])
    assert.ok(Math.abs(actual / 5000 - expected) < (expected === 0.01 ? 0.005 : 0.025))
})
test('all 0–10 heights, all toppings, adjacent layers in contact', () => {
  for (let n = 0; n <= 10; n++)
    for (let i = 0; i < toppings.length; i++) {
      const d = {
        ...initial,
        toppings: Array.from({ length: n }, (_, j) => (i + j) % toppings.length),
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
  const s = new Stack({ ...initial, toppings: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] })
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
  s.update({ ...initial, toppings: [...initial.toppings, 0] })
  let landed = 0,
    compression = 0,
    lower = 0
  s.onLand = () => landed++
  for (let i = 0; i < 480; i++) {
    s.step(1 / 120)
    compression = Math.max(compression, s.layers[5].squash.x)
    lower = Math.max(lower, s.layers[4].squash.x)
  }
  assert.equal(landed, 1)
  assert.ok(compression > 0.2 && lower > 0.05)
  assert.ok(Math.abs(s.layers[5].squash.x) < 0.02)
})
test('force mutations independently of parental traits', () => {
  const result = breed(a, b, 99, {
    parentA: 0.5,
    headMutation: 1,
    makeupMutation: 1,
    rare: 1,
    unique: 0,
  })
  assert.equal(result.sources.headFruit, 'mutation')
  assert.equal(result.sources.makeup, 'mutation')
  assert.ok(![a.headFruit, b.headFruit].includes(result.child.headFruit))
  assert.ok(![a.makeup, b.makeup].includes(result.child.makeup))
  assert.equal(result.child.shell, 3)
  assert.deepEqual(result.child.toppings, [0, 4])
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
