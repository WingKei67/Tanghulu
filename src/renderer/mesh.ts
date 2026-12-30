import type { Stack } from '../physics/stack'
const N = 22,
  M = 16
// One shared indexed grid and only the visible textures live on the GPU.
export class Mesh {
  gl: WebGLRenderingContext | null
  ctx?: CanvasRenderingContext2D
  textures = new Map<HTMLCanvasElement, WebGLTexture>()
  vertices = new Float32Array((N + 1) * (M + 1) * 4)
  constructor(public canvas: HTMLCanvasElement) {
    const gl = (this.gl = canvas.getContext('webgl', {
      alpha: true,
      antialias: true,
      premultipliedAlpha: true,
    }))
    if (!gl) {
      this.ctx = canvas.getContext('2d')!
      return
    }
    const program = gl.createProgram()!
    function attach(type: number, source: string) {
      const shader = gl!.createShader(type)!
      gl!.shaderSource(shader, source)
      gl!.compileShader(shader)
      gl!.attachShader(program, shader)
      gl!.deleteShader(shader)
    }
    attach(
      gl.VERTEX_SHADER,
      'attribute vec4 vertex; varying vec2 uv; void main(){gl_Position=vec4(vertex.xy,0.,1.);uv=vertex.zw;}',
    )
    attach(
      gl.FRAGMENT_SHADER,
      'precision mediump float; varying vec2 uv; uniform sampler2D tex; void main(){gl_FragColor=texture2D(tex,uv);}',
    )
    gl.linkProgram(program)
    gl.useProgram(program)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    const loc = gl.getAttribLocation(program, 'vertex')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 4, gl.FLOAT, false, 0, 0)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer())
    const indices = []
    for (let y = 0; y < M; y++)
      for (let x = 0; x < N; x++) {
        const a = y * (N + 1) + x,
          b = a + N + 1
        indices.push(a, b, a + 1, b, b + 1, a + 1)
      }
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
  }
  clear() {
    const gl = this.gl,
      { width: w, height: h } = this.canvas
    if (gl) {
      gl.viewport(0, 0, w, h)
      gl.clear(gl.COLOR_BUFFER_BIT)
    } else this.ctx!.clearRect(0, 0, w, h)
  }
  discard(img: HTMLCanvasElement) {
    const tex = this.textures.get(img)
    if (tex) this.gl?.deleteTexture(tex)
    this.textures.delete(img)
  }
  remove() {
    const gl = this.gl
    if (gl) for (const tex of this.textures.values()) gl.deleteTexture(tex)
    this.textures.clear()
  }
  draw(img: HTMLCanvasElement, s: Stack, i: number, scale: number, base: number) {
    const gl = this.gl,
      { width: w, height: h } = this.canvas
    const layer = s.layers[0]
    if (!gl) {
      // CPU fallback uses intersecting horizontal and vertical displacement bands.
      const c = this.ctx!
      const l = s.layers[Math.max(0, i)]
      if (i < 0) {
        c.drawImage(img, w / 2 + (l.x - 12) * scale, base - 130 * scale, 24 * scale, 130 * scale)
        return
      }
      const dx = img.width / 32,
        dy = img.height / 32
      for (let b = 0; b < 32; b++)
        for (let a = 0; a < 32; a++) {
          const [x, y] = s.point(i, a / 32 - 0.5, b / 32 - 0.5),
            [x2, y2] = s.point(i, (a + 1) / 32 - 0.5, (b + 1) / 32 - 0.5)
          c.drawImage(
            img,
            a * dx,
            b * dy,
            dx,
            dy,
            w / 2 + x * scale,
            base + y * scale,
            (x2 - x) * scale + 0.65,
            (y2 - y) * scale + 0.65,
          )
        }
      return
    }
    let tex = this.textures.get(img)
    if (!tex) {
      tex = gl.createTexture()!
      this.textures.set(img, tex)
      gl.bindTexture(gl.TEXTURE_2D, tex)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
    } else gl.bindTexture(gl.TEXTURE_2D, tex)
    let k = 0
    for (let b = 0; b <= M; b++)
      for (let a = 0; a <= N; a++) {
        const u = a / N,
          v = b / M
        const [x, y] =
          i < 0
            ? [layer.x + (u - 0.5) * 24, (v - 1) * 130 + layer.y + layer.h / 2 + 80]
            : s.point(i, u - 0.5, v - 0.5)
        this.vertices[k++] = (x * scale * 2) / w
        this.vertices[k++] = 1 - ((base + y * scale) * 2) / h
        this.vertices[k++] = u
        this.vertices[k++] = v
      }
    gl.bufferData(gl.ARRAY_BUFFER, this.vertices, gl.DYNAMIC_DRAW)
    gl.drawElements(gl.TRIANGLES, N * M * 6, gl.UNSIGNED_SHORT, 0)
  }
}
