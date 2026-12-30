import { useEffect, useRef } from 'react'
import { Stack } from '../physics/stack'
import { Mesh } from '../renderer/mesh'
import { stick, texture, crack } from '../renderer/food'
import type { DNA } from '../engine/dna'
import type { Mood } from '../renderer/fruit'
let audio: AudioContext | undefined
export function sound(f = 390, to = 720, seconds = 0.16) {
  try {
    audio ??= new AudioContext()
    if (audio.state === 'suspended') void audio.resume()
    const t = audio.currentTime,
      o = audio.createOscillator(),
      g = audio.createGain()
    o.frequency.value = f
    o.frequency.exponentialRampToValueAtTime(to, t + seconds)
    g.gain.setValueAtTime(0.001, t)
    g.gain.exponentialRampToValueAtTime(0.11, t + 0.012)
    g.gain.exponentialRampToValueAtTime(0.001, t + seconds)
    o.connect(g)
    g.connect(audio.destination)
    o.start(t)
    o.stop(t + seconds)
  } catch {}
}
function snap() {
  if (!audio) return
  const a = audio,
    noise = a.createBuffer(1, Math.ceil(0.065 * a.sampleRate), a.sampleRate)
  const data = noise.getChannelData(0)
  for (let j = 0; j < data.length; j++)
    data[j] = (Math.random() - 0.5) * 0.32 * Math.pow(1 - j / data.length, 5)
  const src = a.createBufferSource()
  src.buffer = noise
  src.connect(a.destination)
  src.start()
}
export function burst(el: HTMLElement, x: number, y: number, count = 12) {
  for (let i = 0; i < count; i++) {
    const p = document.createElement('i'),
      a = i * 2.4,
      r = 40 + Math.random() * count * 4
    p.className = 'sugar'
    p.style.cssText =
      'left:' +
      x +
      'px;top:' +
      y +
      'px;background:' +
      ['#fff', '#ff759c', '#f9c041', '#c992f9', '#95d45b'][i % 5]
    el.appendChild(p)
    const anim = p.animate(
      [
        { transform: 'scale(.3)' },
        {
          transform:
            'translate(' + Math.cos(a) * r + 'px,' + (Math.sin(a) * r - 36) + 'px) rotate(110deg)',
        },
        {
          transform:
            'translate(' + Math.cos(a) * r * 1.2 + 'px,' + (Math.sin(a) * r + 70) + 'px) rotate(260deg)',
          opacity: 0,
        },
      ],
      { duration: 700 + Math.random() * 450, easing: 'ease-out' },
    )
    anim.onfinish = () => p.remove()
  }
}
export function Stage({
  dna,
  muted,
  celebrate = 0,
  label,
}: {
  dna: DNA
  muted: boolean
  celebrate?: number
  label: string
}) {
  const ref = useRef<HTMLCanvasElement>(null),
    state = useRef({ dna, muted, celebrate })
  state.current = { dna, muted, celebrate }
  useEffect(() => {
    const el = ref.current!,
      host = el.parentElement!,
      mesh = new Mesh(el)
    let d = state.current.dna,
      lastPose = 0
    const stack = new Stack(d),
      wood = stick()
    let startX = 0,
      startY = 0,
      scale = 1,
      base = 0,
      ratio = 1,
      inputRatio = 1,
      pointer = -1
    const sprites = new Map<string, HTMLCanvasElement>()
    let fracture: { until: number; image?: HTMLCanvasElement; key?: string } | undefined
    function heal() {
      if (fracture?.image) mesh.discard(fracture.image)
      fracture = undefined
    }
    function press(e: PointerEvent) {
      if (pointer !== -1) return
      const box = el.getBoundingClientRect()
      inputRatio = el.width / box.width
      startX = e.clientX
      startY = e.clientY
      if (
        !stack.press(
          ((e.clientX - box.left - box.width / 2) * inputRatio) / scale,
          ((e.clientY - box.top) * inputRatio - base) / scale,
        )
      )
        return
      pointer = e.pointerId
      el.setPointerCapture(pointer)
      heal()
      const brittle = !d.personality[1] || stack.layers[stack.contact.index].spec.material === 'crisp'
      if (brittle) fracture = { until: stack.time + 0.46 }
      if (!state.current.muted) {
        sound(450, 125, 0.21)
        if (brittle) snap()
      }
      burst(
        host,
        ((e.clientX - box.left) * inputRatio) / ratio,
        ((e.clientY - box.top) * inputRatio) / ratio,
        6,
      )
    }
    function move(e: PointerEvent) {
      if (pointer !== e.pointerId) return
      stack.contact.dx = ((e.clientX - startX) * inputRatio) / scale
      stack.contact.dy = ((e.clientY - startY) * inputRatio) / scale
    }
    function release(e: PointerEvent) {
      if (pointer !== e.pointerId) return
      pointer = -1
      stack.release()
      if (!state.current.muted) sound(225, 620)
    }
    stack.onLand = () => {
      if (!state.current.muted) sound(570, 245, 0.12)
    }
    el.onpointerdown = press
    el.onpointermove = move
    el.onlostpointercapture = release
    el.onpointerup = release
    el.onpointercancel = release
    function resize() {
      ratio = Math.max(1.75, Math.min(2, devicePixelRatio))
      el.width = Math.round(host.clientWidth * ratio)
      el.height = Math.round(host.clientHeight * ratio)
    }
    const obs = new ResizeObserver(resize)
    obs.observe(host)
    resize()
    let frame = 0,
      last = performance.now()
    function draw(now: number) {
      if (d !== state.current.dna) {
        d = state.current.dna
        heal()
        stack.update(d)
        mesh.remove()
        sprites.clear()
      }
      if (!state.current.celebrate) lastPose = 0
      if (state.current.celebrate !== lastPose) {
        lastPose = state.current.celebrate
        stack.pose = 1
        burst(host, host.clientWidth / 2, host.clientHeight / 2, 52)
        if (!state.current.muted) sound(275, 1130, 0.42)
      }
      let delta = Math.min(0.05, (now - last) / 1000)
      last = now
      while (delta > 0) {
        const dt = Math.min(delta, 1 / 120)
        stack.step(dt)
        delta -= dt
      }
      const { width: w, height: h } = el
      scale = Math.min(
        w / 403,
        h /
          (stack.view.x + 34 + Math.sin(Math.PI * stack.pose) * 74 + Math.max(0, -stack.dragY.x) * 0.8),
      )
      base = (h + stack.view.x * scale) / 2
      if (fracture && stack.time > fracture.until) heal()
      const mood: Mood =
        stack.held || stack.tap > 0
          ? stack.traits.squeeze === 'shock'
            ? 'shock'
            : 'squeeze'
          : stack.pose
            ? 'pose'
            : stack.impact
              ? 'joy'
              : stack.time % stack.traits.blink > stack.traits.blink - 0.14
                ? 'blink'
                : 'idle'
      mesh.clear()
      mesh.draw(wood, stack, -1, scale, base)
      stack.layers.forEach((l, i) => {
        const key = i ? String(i) : mood
        if (!sprites.has(key)) sprites.set(key, texture(d, l.id, mood, i < stack.layers.length - 1))
        let image = sprites.get(key)!
        if (fracture && i === stack.contact.index) {
          if (!fracture.image || fracture.key !== key) {
            if (fracture.image) mesh.discard(fracture.image)
            fracture.image = crack(image, stack.contact.u, stack.contact.v)
            fracture.key = key
          }
          image = fracture.image
        }
        mesh.draw(image, stack, i, scale, base)
      })
      frame = requestAnimationFrame(draw)
    }
    draw(last)
    return () => {
      cancelAnimationFrame(frame)
      obs.disconnect()
      mesh.remove()
      mesh.gl?.getExtension('WEBGL_lose_context')?.loseContext()
    }
  }, [])
  return (
    <div className="stage">
      <canvas ref={ref} aria-label={label} />
    </div>
  )
}
