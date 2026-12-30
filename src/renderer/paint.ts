export type Paint = string | CanvasGradient
export type Ctx = CanvasRenderingContext2D
export function canvas(w: number, h: number, scale = 2) {
  const el = document.createElement('canvas')
  el.width = Math.ceil(w * scale)
  el.height = Math.ceil(h * scale)
  const ctx = el.getContext('2d')!
  ctx.scale(el.width / w, el.height / h)
  ctx.lineJoin = ctx.lineCap = 'round'
  return ctx
}
export function brush(c: Ctx) {
  function shape(p: Path2D, f: Paint | null, s?: Paint, width = 1) {
    if (f) {
      c.fillStyle = f
      c.fill(p)
    }
    if (s) {
      c.strokeStyle = s
      c.lineWidth = width
      c.stroke(p)
    }
  }
  function path(d: string, f: Paint | null, s?: Paint, width = 1) {
    const p = new Path2D(d)
    shape(p, f, s, width)
    return p
  }
  function oval(x: number, y: number, w: number, h: number, f: Paint, angle = 0, s?: Paint, width = 1) {
    const p = new Path2D()
    p.ellipse(x, y, w, h, angle, 0, Math.PI * 2)
    shape(p, f, s, width)
    return p
  }
  function stops(g: CanvasGradient, colors: string[]) {
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v))
    return g
  }
  function linear(y: number, end: number, ...colors: string[]) {
    return stops(c.createLinearGradient(0, y, 0, end), colors)
  }
  function rad(x: number, y: number, r: number, ...colors: string[]) {
    return stops(c.createRadialGradient(x, y, 0, x, y, r), colors)
  }
  function glow(x: number, y: number, w: number, h: number, color: string) {
    c.save()
    c.translate(x, y)
    c.scale(w, h)
    oval(0, 0, 1, 1, rad(0, 0, 1, color, color.slice(0, 7) + '00'))
    c.restore()
  }
  function sparkle(x: number, y: number, size: number, color: Paint = '#fff') {
    c.save()
    c.translate(x, y)
    c.scale(size, size)
    path('M0 -1 Q.08 -.08 .82 0 Q.08 .08 0 1 Q-.08 .08 -.82 0 Q-.08 -.08 0 -1', color)
    c.restore()
  }
  function heart(x: number, y: number, size: number, color: Paint) {
    c.save()
    c.translate(x, y)
    c.scale(size, size)
    path('M0 -.45 C.55 -1.36 1.75 -.35 0 .95 C-1.75 -.35 -.55 -1.36 0 -.45', color)
    c.restore()
  }
  return { path, oval, linear, rad, glow, sparkle, heart }
}
