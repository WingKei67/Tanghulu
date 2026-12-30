import { materials, toppings, personality } from '../engine/catalog'
import type { DNA } from '../engine/dna'
export const clamp = (x: number, limit: number) => Math.max(-limit, Math.min(limit, x))
export class Spring {
  x = 0
  v = 0
  step(dt: number, target: number, f: number, damping: number, bound: number) {
    this.v += ((target - this.x) * f * f - 2 * damping * f * this.v) * dt
    this.x = clamp(this.x + this.v * dt, bound)
    if (Math.abs(this.x) === bound && this.x * this.v > 0) this.v = 0
  }
}
const fruit = { w: 323, h: 290, overlap: 0, material: 'fruit' } as const
type Spec = { w: number; h: number; overlap: number; material: keyof typeof materials }
export class Layer {
  spec: Spec
  squash = new Spring()
  sway = new Spring()
  drop = 0
  velocity = 0
  x = 0
  y = 0
  w = 0
  h = 0
  constructor(public id: number) {
    this.spec = id < 0 ? fruit : { w: 210, h: 105, overlap: 26, material: toppings[id].material }
  }
}
export type Contact = { index: number; u: number; v: number; dx: number; dy: number }
export class Stack {
  layers: Layer[] = []
  force = new Spring()
  dragX = new Spring()
  dragY = new Spring()
  contact: Contact = { index: 0, u: 0, v: 0, dx: 0, dy: 0 }
  held = false
  tap = 0
  view = new Spring()
  time = 0
  pose = 0
  impact = 0
  traits = personality([0, 1, 0, 1])
  onLand = () => {}
  constructor(d: DNA) {
    this.update(d, false)
    this.view.x = this.height
    this.position()
  }
  get height() {
    return this.layers.reduce((h, l, i) => h + l.spec.h - l.spec.overlap - (i === 1 ? 18 : 0), 84)
  }
  update(d: DNA, animate = true) {
    const prev = this.layers
    this.traits = personality(d.personality)
    const appending =
      d.toppings.length === prev.length && prev.every((l, i) => !i || l.id === d.toppings[i - 1])
    this.layers = [-1, ...d.toppings].map((id, i) => {
      if (prev[i]?.id === id) return prev[i]
      const layer = new Layer(id)
      if (animate && appending && i > 0 && i === prev.length) {
        layer.drop = 230 + prev[i - 1].drop
        layer.velocity = 25
      } else if (animate) layer.squash.v = 1.35
      return layer
    })
    if (!appending && this.height > this.view.x + 160) this.view.x = this.height
    this.held = false
    this.tap = 0
  }
  press(x: number, y: number) {
    const index = this.layers.findLastIndex(
      (l) => Math.abs(x - l.x) < l.w * 0.5 && Math.abs(y - l.y) < l.h * 0.49,
    )
    if (index < 0) return false
    const l = this.layers[index]
    this.contact = { index, u: (x - l.x) / l.w, v: (y - l.y) / l.h, dx: 0, dy: 0 }
    this.held = true
    this.tap = 0.14
    this.force.v = 4
    this.layers[index].squash.v = 2
    return true
  }
  release() {
    this.held = false
  }
  step(dt: number) {
    this.time += dt
    this.tap = Math.max(0, this.tap - dt)
    this.pose = Math.max(0, this.pose - dt)
    this.impact = Math.max(0, this.impact - dt)
    this.view.step(dt, this.height + (this.layers.at(-1)!.drop > 0 ? 140 : 0), 12, 0.84, 2000)
    const { index, dx, dy } = this.contact
    this.force.step(dt, +(this.held || this.tap > 0), 20, 0.52, 1.13)
    this.dragX.step(dt, this.held ? dx : 0, 19, 0.48, 112)
    this.dragY.step(dt, this.held ? dy : 0, 19, 0.49, 100)
    const { tempo, sway, spring } = this.traits
    for (let i = 0; i < this.layers.length; i++) {
      const l = this.layers[i]
      if (l.drop > 0) {
        l.velocity += 1710 * dt
        l.drop = Math.max(0, l.drop - l.velocity * dt)
        if (!l.drop) {
          for (let j = i; j >= 0; j--) {
            const target = this.layers[j]
            target.squash.v += 6.7 * materials[target.spec.material][2] * Math.pow(0.66, i - j)
            target.sway.v += ((i % 2) * 2 - 1) * 99 * Math.pow(0.69, i - j)
          }
          this.impact = 0.43
          this.onLand()
        }
      }
      const [freq, damping, soft] = materials[l.spec.material],
        dist = Math.abs(i - index)
      const direct = i === index
      const idle = Math.sin(this.time * tempo - i * 0.22)
      const pressure = this.force.x * (direct ? 0.18 : 0.046 / (dist || 1))
      const stretch = direct ? Math.min(0.25, (Math.abs(this.dragY.x) / l.spec.h) * 0.42) : 0
      l.squash.step(dt, (pressure - stretch) * soft + idle * 0.012 * sway, freq * spring, damping, 0.39)
      const drag =
        this.dragX.x *
        (direct ? 0.33 : i > index ? 0.085 / (i - index) : 0.08 / (index - i)) *
        Math.min(1, soft)
      l.sway.step(
        dt,
        drag + Math.sin(this.time * tempo * 0.55 - i * 0.44) * sway * (i ? 1.3 : 3),
        freq * 0.82,
        damping,
        42,
      )
    }
    this.position()
  }
  position() {
    let x = 0,
      bottom = -80
    const pose = Math.sin(this.pose * Math.PI) * this.traits.pose
    bottom -= Math.abs(pose) * 36
    for (const [i, l] of this.layers.entries()) {
      const s = l.spec
      l.h = s.h * (1 - l.squash.x)
      l.w = s.w * (1 + l.squash.x * materials[s.material][3])
      x += l.sway.x + pose * (i ? 7 : 10)
      l.x = x
      const prev = this.layers[i - 1]
      if (i) bottom += Math.min(s.overlap + (i === 1 ? 18 : 0), prev.h * 0.44, l.h * 0.54)
      l.y = bottom - l.h / 2 - l.drop
      bottom -= l.h
    }
  }
  // Parametric displacements in material coordinates, with the strongest pull at contact.
  point(i: number, u: number, v: number) {
    const l = this.layers[i],
      p = this.contact
    let x = l.x + l.w * u,
      y = l.y + l.h * v
    const soft = materials[l.spec.material][2],
      dist = Math.abs(i - p.index)
    if (dist <= 1) {
      const a = u - p.u,
        b = v - p.v + (p.index - i) * 0.72
      const influence = Math.exp(-6 * a * a - 4 * b * b) * soft * (dist ? 0.4 : 1)
      // Taper vertical displacement at seams, keeping both neighbors attached.
      const join = v > 0 ? i > 0 : i < this.layers.length - 1
      const anchor = join ? 1 - 3.55 * v * v : 1
      const indent = this.force.x * influence
      x += clamp(this.dragX.x * 0.57, l.w * 0.28) * influence - (p.u * 0.31 + a * 0.17) * l.w * indent
      y +=
        anchor *
        (clamp(this.dragY.x * 0.68, l.h * 0.33) * influence - (p.v * 0.29 + b * 0.23) * l.h * indent)
    }
    x -= v * l.sway.x * 0.78
    return [x, y]
  }
}
