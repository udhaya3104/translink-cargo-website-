import { BASE_FS, BASE_VS, GLOW_FS, SPRITE_FS, SPRITE_VS, TRAIL_FS, TRAIL_VS } from './shaders'
import type { PlateDef, PlateState, SpriteDef, SpriteState, Vec2 } from './types'

/**
 * Cinematic plate engine.
 *
 * Draws one layered scene (background plate, cut-out sprites, light trails and
 * glows) with a few hundred lines of raw WebGL2, so the hero can move without
 * waiting for Three.js. One requestAnimationFrame loop drives every live plate;
 * plates outside the viewport do not render, and far-away plates are destroyed.
 */

type Prog = { p: WebGLProgram; u: (n: string) => WebGLUniformLocation | null; a: (n: string) => number }

const live = new Set<PlateEngine>()
let raf = 0
let last = 0

function loop(now: number) {
  raf = 0
  const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016)
  last = now
  let any = false
  for (const e of live) {
    if (e.visible) {
      e.frame(dt)
      any = true
    }
  }
  if (any) raf = requestAnimationFrame(loop)
  else last = 0
}
const wake = () => {
  if (!raf) raf = requestAnimationFrame(loop)
}

/** Gives the main thread back so input and scrolling stay responsive during set-up. */
const breathe = () => new Promise<void>((r) => setTimeout(r, 0))

/** Scenes are prepared one after another, never several in the same moment. */
let queue: Promise<unknown> = Promise.resolve()
function inTurn<T>(job: () => Promise<T>): Promise<T> {
  const run = queue.then(job, job)
  queue = run.catch(() => {})
  return run
}

function link(gl: WebGL2RenderingContext, vs: string, fs: string) {
  const p = gl.createProgram()!
  for (const [type, src] of [
    [gl.VERTEX_SHADER, vs],
    [gl.FRAGMENT_SHADER, fs],
  ] as const) {
    const s = gl.createShader(type)!
    gl.shaderSource(s, src)
    gl.compileShader(s)
    gl.attachShader(p, s)
    gl.deleteShader(s)
  }
  gl.linkProgram(p)
  return p
}

/** Links all programs first and asks for results only when the driver has finished in the background. */
async function compileAll(gl: WebGL2RenderingContext, src: [string, string][]): Promise<Prog[]> {
  const ext = gl.getExtension('KHR_parallel_shader_compile')
  const ps = src.map(([v, f]) => link(gl, v, f))
  if (ext) for (let i = 0; i < 200 && !ps.every((p) => gl.getProgramParameter(p, ext.COMPLETION_STATUS_KHR)); i++) await new Promise((r) => setTimeout(r, 16))
  const out: Prog[] = []
  for (const p of ps) {
    out.push(wrap(gl, p))
    await breathe()
  }
  return out
}

function wrap(gl: WebGL2RenderingContext, p: WebGLProgram): Prog {
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'plate shader failed')
  const cache = new Map<string, WebGLUniformLocation | null>()
  return {
    p,
    u: (n) => {
      if (!cache.has(n)) cache.set(n, gl.getUniformLocation(p, n))
      return cache.get(n)!
    },
    a: (n) => gl.getAttribLocation(p, n),
  }
}

async function bitmap(src: string, premultiply: boolean, signal: AbortSignal) {
  const r = await fetch(src, { signal, priority: 'low' } as RequestInit)
  if (!r.ok) throw new Error(`${src}: ${r.status}`)
  return createImageBitmap(await r.blob(), {
    premultiplyAlpha: premultiply ? 'premultiply' : 'none',
    colorSpaceConversion: 'none',
  })
}

/** Catmull-Rom sampling of the trail centre line. */
function sampleCurve(pts: Vec2[], n: number): Vec2[] {
  const out: Vec2[] = []
  const at = (i: number) => pts[Math.max(0, Math.min(pts.length - 1, i))]
  for (let k = 0; k <= n; k++) {
    const f = (k / n) * (pts.length - 1)
    const i = Math.min(pts.length - 2, Math.floor(f))
    const t = f - i
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
    const h = (j: 0 | 1) =>
      0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)
    out.push([h(0), h(1)])
  }
  return out
}

/** Point on a trail at u (0..1) – used to drive vehicles along a drawn route. */
export function pointOnCurve(pts: Vec2[], u: number): Vec2 {
  const s = sampleCurve(pts, 60)
  const f = Math.max(0, Math.min(1, u)) * 60
  const i = Math.min(59, Math.floor(f))
  return [s[i][0] + (s[i + 1][0] - s[i][0]) * (f - i), s[i][1] + (s[i + 1][1] - s[i][1]) * (f - i)]
}

export interface PlateView {
  /** Same meaning as CSS object-position, 0..1 */
  ax: number
  ay: number
}

export class PlateEngine {
  readonly canvas: HTMLCanvasElement
  readonly state: PlateState
  visible = false
  view: PlateView = { ax: 0.5, ay: 0.5 }

  private gl: WebGL2RenderingContext
  private base!: Prog
  private spr!: Prog
  private trl!: Prog
  private glw!: Prog
  private quad!: WebGLBuffer
  private dyn!: WebGLBuffer
  private vaoBase!: WebGLVertexArrayObject
  private vaoSpr!: WebGLVertexArrayObject
  private vaoGlow!: WebGLVertexArrayObject
  private trails: { vao: WebGLVertexArrayObject; n: number }[] = []
  private tex: Record<string, WebGLTexture> = {}
  private dims: Record<string, Vec2> = {}
  private abort = new AbortController()
  private t = 0
  private dead = false
  private ptr = { x: 0, y: 0, tx: 0, ty: 0 }
  private slow = 0
  private dpr: number
  private cw = 1
  private ch = 1

  constructor(
    readonly def: PlateDef,
    private host: HTMLElement,
    maxDpr = 1.5,
  ) {
    this.canvas = document.createElement('canvas')
    this.canvas.setAttribute('aria-hidden', 'true')
    const gl = this.canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance' })
    if (!gl) throw new Error('webgl2 unavailable')
    this.gl = gl
    this.dpr = Math.min(maxDpr, window.devicePixelRatio || 1)
    const sprites: PlateState['sprites'] = {}
    for (const s of def.sprites ?? [])
      sprites[s.id] = { x: 0, y: 0, scale: 1, rot: 0, alpha: 1, bright: 1, wheel: 0, corners: null, ...s.initial }
    const trails: PlateState['trails'] = {}
    for (const s of def.trails ?? []) trails[s.id] = { reveal: 1, alpha: 1, ...s.initial }
    const glows: PlateState['glows'] = {}
    for (const g of def.glows ?? []) glows[g.id] = { alpha: g.alpha ?? 1, scale: 1, x: 0, y: 0 }
    this.state = { sprites, trails, glows, zones: (def.zones ?? []).map(() => 1), cam: { x: 0, y: 0 }, drive: 1 }
    this.canvas.addEventListener('webglcontextlost', this.onLost)
  }

  private onLost = (e: Event) => {
    e.preventDefault()
    this.destroy()
  }

  load() {
    return inTurn(() => this.prepare())
  }

  private async prepare() {
    if (this.dead) return
    const { gl, def } = this
    ;[this.base, this.spr, this.trl, this.glw] = await compileAll(gl, [
      [BASE_VS, BASE_FS],
      [SPRITE_VS, SPRITE_FS],
      [TRAIL_VS, TRAIL_FS],
      [SPRITE_VS, GLOW_FS],
    ])
    if (this.dead) return
    this.quad = gl.createBuffer()!
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quad)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    this.vaoBase = gl.createVertexArray()!
    gl.bindVertexArray(this.vaoBase)
    gl.enableVertexAttribArray(this.base.a('p'))
    gl.vertexAttribPointer(this.base.a('p'), 2, gl.FLOAT, false, 0, 0)

    this.dyn = gl.createBuffer()!
    gl.bindBuffer(gl.ARRAY_BUFFER, this.dyn)
    gl.bufferData(gl.ARRAY_BUFFER, 4 * 20, gl.DYNAMIC_DRAW)
    const quadVao = (pr: Prog) => {
      const v = gl.createVertexArray()!
      gl.bindVertexArray(v)
      gl.enableVertexAttribArray(pr.a('p'))
      gl.vertexAttribPointer(pr.a('p'), 2, gl.FLOAT, false, 20, 0)
      gl.enableVertexAttribArray(pr.a('q'))
      gl.vertexAttribPointer(pr.a('q'), 3, gl.FLOAT, false, 20, 8)
      return v
    }
    this.vaoSpr = quadVao(this.spr)
    this.vaoGlow = quadVao(this.glw)

    for (const tr of def.trails ?? []) {
      const n = 64
      const c = sampleCurve(tr.pts, n)
      const v = new Float32Array((n + 1) * 8)
      for (let i = 0; i <= n; i++) {
        const a = c[Math.max(0, i - 1)]
        const b = c[Math.min(n, i + 1)]
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
        const w = tr.width[0] + (tr.width[1] - tr.width[0]) * (i / n)
        const nx = (-(b[1] - a[1]) / l) * w
        const ny = ((b[0] - a[0]) / l) * w
        v.set([c[i][0] + nx, c[i][1] + ny, i / n, 1, c[i][0] - nx, c[i][1] - ny, i / n, -1], i * 8)
      }
      const vao = gl.createVertexArray()!
      const buf = gl.createBuffer()!
      gl.bindVertexArray(vao)
      gl.bindBuffer(gl.ARRAY_BUFFER, buf)
      gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW)
      gl.enableVertexAttribArray(this.trl.a('p'))
      gl.vertexAttribPointer(this.trl.a('p'), 2, gl.FLOAT, false, 16, 0)
      gl.enableVertexAttribArray(this.trl.a('q'))
      gl.vertexAttribPointer(this.trl.a('q'), 2, gl.FLOAT, false, 16, 8)
      this.trails.push({ vao, n: (n + 1) * 2 })
    }

    const need = this.host.clientWidth * this.dpr
    const shown = Math.max(need, this.host.clientHeight * this.dpr * (def.size[0] / def.size[1]))
    const width = def.widths.find((w) => w >= shown * 0.85) ?? def.widths[def.widths.length - 1]
    await Promise.all([
      this.upload('base', `${def.base}-${width}.webp`, false),
      def.mask ? this.upload('mask', def.mask, false) : null,
      def.depth ? this.upload('depth', def.depth, false) : null,
      ...(def.sprites ?? []).map((s) => this.upload(`s:${s.id}`, s.src, true)),
    ])
    if (this.dead) return
    this.resize()
    live.add(this)
    this.frame(0)
  }

  private async upload(key: string, src: string, premultiply: boolean) {
    const img = await bitmap(src, premultiply, this.abort.signal)
    await breathe()
    if (this.dead) return img.close()
    const { gl } = this
    const t = gl.createTexture()!
    gl.bindTexture(gl.TEXTURE_2D, t)
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    this.tex[key] = t
    this.dims[key] = [img.width, img.height]
    img.close()
  }

  resize() {
    this.cw = Math.max(1, this.host.clientWidth)
    this.ch = Math.max(1, this.host.clientHeight)
    const w = Math.round(this.cw * this.dpr)
    const h = Math.round(this.ch * this.dpr)
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w
      this.canvas.height = h
      if (!this.visible && live.has(this)) this.frame(0)
    }
  }

  setVisible(v: boolean) {
    this.visible = v
    if (v) wake()
  }

  /** Pointer position over the scene, -1..1. */
  pointer(x: number, y: number) {
    this.ptr.tx = x
    this.ptr.ty = y
  }

  private setView(p: Prog) {
    const { gl } = this
    const [W, H] = this.def.size
    const s = Math.max(this.cw / W, this.ch / H)
    gl.uniform2f(p.u('uCanvas'), this.cw, this.ch)
    gl.uniform2f(p.u('uOff'), (this.cw - W * s) * this.view.ax, (this.ch - H * s) * this.view.ay)
    gl.uniform1f(p.u('uScale'), s)
  }

  private spriteCorners(d: SpriteDef, s: SpriteState, px: number, py: number): Vec2[] {
    const [x, y, w, h] = d.rect
    const src = s.corners ?? d.corners ?? [
      [x, y],
      [x + w, y],
      [x + w, y + h],
      [x, y + h],
    ]
    const [ox, oy] = d.pivot ?? [x + w / 2, y + h / 2]
    const c = Math.cos(s.rot) * s.scale
    const n = Math.sin(s.rot) * s.scale
    const k = (d.depth ?? 0.6) - 0.4
    return src.map(([a, b]) => [ox + (a - ox) * c - (b - oy) * n + s.x - px * k, oy + (a - ox) * n + (b - oy) * c + s.y - py * k] as Vec2)
  }

  /** Writes a projectively correct quad into the dynamic buffer. */
  private quadData(c: Vec2[]) {
    const [a, b, d, e] = c // TL TR BR BL
    const den = (d[0] - a[0]) * (e[1] - b[1]) - (d[1] - a[1]) * (e[0] - b[0])
    let q = [1, 1, 1, 1]
    if (Math.abs(den) > 1e-6) {
      const s = ((b[0] - a[0]) * (e[1] - b[1]) - (b[1] - a[1]) * (e[0] - b[0])) / den
      const ix = a[0] + (d[0] - a[0]) * s
      const iy = a[1] + (d[1] - a[1]) * s
      const r = [a, b, d, e].map((v) => Math.hypot(v[0] - ix, v[1] - iy))
      if (r.every((v) => v > 1e-3)) q = [(r[0] + r[2]) / r[2], (r[1] + r[3]) / r[3], (r[2] + r[0]) / r[0], (r[3] + r[1]) / r[1]]
    }
    const { gl } = this
    gl.bindBuffer(gl.ARRAY_BUFFER, this.dyn)
    gl.bufferSubData(
      gl.ARRAY_BUFFER,
      0,
      new Float32Array([...a, 0, 0, q[0], ...b, q[1], 0, q[1], ...e, 0, q[3], q[3], ...d, q[2], q[2], q[2]]),
    )
  }

  frame(dt: number) {
    if (this.dead) return
    const { gl, def, state } = this
    this.t += dt
    const t = this.t
    def.tick?.(t, dt, state)

    // Drop resolution once if the device cannot keep up.
    if (dt > 0.03) this.slow++
    else if (this.slow > 0) this.slow -= 0.25
    // Dense phone screens keep more, or the artwork would look blurred.
    const floor = window.devicePixelRatio >= 2 ? 1.1 : 0.75
    if (this.slow > 45 && this.dpr > floor + 0.05) {
      this.dpr = Math.max(floor, this.dpr * 0.72)
      this.slow = 0
      this.resize()
    }

    const pt = this.ptr
    pt.x += (pt.tx - pt.x) * Math.min(1, dt * 3)
    pt.y += (pt.ty - pt.y) * Math.min(1, dt * 3)
    const amt = def.parallax ?? 14
    const px = pt.x * amt + state.cam.x
    const py = pt.y * amt * 0.4 + state.cam.y

    gl.viewport(0, 0, this.canvas.width, this.canvas.height)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)

    const b = this.base
    gl.useProgram(b.p)
    this.setView(b)
    gl.uniform2f(b.u('uSize'), def.size[0], def.size[1])
    gl.uniform2f(b.u('uPar'), px, py)
    gl.uniform1f(b.u('uT'), t)
    gl.uniform2f(b.u('uVp'), def.flow?.vp[0] ?? 0, def.flow?.vp[1] ?? 0)
    gl.uniform1f(b.u('uFlowSpd'), (def.flow?.speed ?? 0) * 1)
    gl.uniform1f(b.u('uFlowAmt'), (def.flow?.amount ?? 0) * state.drive)
    gl.uniform1f(b.u('uWater'), def.water?.amp ?? 0)
    gl.uniform1f(b.u('uWaterSpd'), def.water?.speed ?? 1)
    gl.uniform1f(b.u('uLights'), def.lights ?? 0)
    gl.uniform1f(b.u('uHasMask'), this.tex.mask ? 1 : 0)
    gl.uniform1f(b.u('uHasDepth'), this.tex.depth ? 1 : 0)
    gl.uniform1f(b.u('uZN'), def.zones?.length ?? 0)
    gl.uniform1f(b.u('uZFloor'), def.zoneFloor ?? 0.35)
    if (def.zones) {
      const z = new Float32Array(16)
      def.zones.forEach((r, i) => z.set([r[0], r[1], state.zones[i], 0], i * 4))
      gl.uniform4fv(b.u('uZ[0]'), z)
    }
    gl.uniform4fv(b.u('uFade'), def.fade ?? [0, 0, 0, 0])
    ;(['base', 'mask', 'depth'] as const).forEach((k, i) => {
      gl.activeTexture(gl.TEXTURE0 + i)
      gl.bindTexture(gl.TEXTURE_2D, this.tex[k] ?? this.tex.base)
      gl.uniform1i(b.u(['uBase', 'uMask', 'uDepth'][i]), i)
    })
    gl.activeTexture(gl.TEXTURE0)
    gl.bindVertexArray(this.vaoBase)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)

    for (const s of def.sprites ?? []) {
      this.drawTrails(px, py, t, s.id)
      this.drawSprite(s, px, py)
    }
    this.drawTrails(px, py, t, undefined)
    this.drawGlows(px, py, t)
  }

  private drawSprite(d: SpriteDef, px: number, py: number) {
    const s = this.state.sprites[d.id]
    const tex = this.tex[`s:${d.id}`]
    if (!tex || s.alpha <= 0.002) return
    const { gl, spr } = this
    gl.useProgram(spr.p)
    this.setView(spr)
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.uniform1i(spr.u('uTex'), 0)
    gl.uniform1f(spr.u('uAlpha'), s.alpha)
    gl.uniform1f(spr.u('uBright'), s.bright)
    const n = d.wheels?.length ?? 0
    gl.uniform1i(spr.u('uWN'), n)
    if (n) {
      const w = new Float32Array(32)
      d.wheels!.forEach((k, i) => w.set([k.c[0] - d.rect[0], k.c[1] - d.rect[1], k.rx, k.ry], i * 4))
      gl.uniform4fv(spr.u('uW[0]'), w)
      gl.uniform2f(spr.u('uS'), d.rect[2], d.rect[3])
      gl.uniform1f(spr.u('uWA'), s.wheel)
      gl.uniform1f(spr.u('uWBlur'), 0.05 * Math.min(1.4, this.state.drive))
    }
    this.quadData(this.spriteCorners(d, s, px, py))
    gl.bindVertexArray(this.vaoSpr)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
  }

  private drawTrails(px: number, py: number, t: number, below: string | undefined) {
    const { gl, def, trl } = this
    def.trails?.forEach((d, i) => {
      if (d.below !== below) return
      const s = this.state.trails[d.id]
      if (s.alpha <= 0.002 || s.reveal <= 0) return
      const k = (d.depth ?? 0.6) - 0.4
      gl.useProgram(trl.p)
      this.setView(trl)
      gl.uniform2f(trl.u('uShift'), -px * k, -py * k)
      gl.uniform3fv(trl.u('uC'), d.color)
      gl.uniform1f(trl.u('uT'), t)
      gl.uniform1f(trl.u('uSpd'), d.speed ?? 0.35)
      gl.uniform1f(trl.u('uN'), d.pulses ?? 1)
      gl.uniform1f(trl.u('uBaseI'), d.base ?? 0.25)
      gl.uniform1f(trl.u('uReveal'), s.reveal)
      gl.uniform1f(trl.u('uAlpha'), s.alpha)
      gl.uniform1f(trl.u('uNormal'), d.blend === 'normal' ? 1 : 0)
      gl.blendFunc(gl.ONE, d.blend === 'normal' ? gl.ONE_MINUS_SRC_ALPHA : gl.ONE)
      gl.bindVertexArray(this.trails[i].vao)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, this.trails[i].n)
    })
  }

  private drawGlows(px: number, py: number, t: number) {
    const { gl, def, glw } = this
    if (!def.glows?.length) return
    gl.useProgram(glw.p)
    this.setView(glw)
    gl.bindVertexArray(this.vaoGlow)
    gl.blendFunc(gl.ONE, gl.ONE)
    def.glows.forEach((g, i) => {
      const s = this.state.glows[g.id]
      if (s.alpha <= 0.002) return
      const f = g.follow ? this.state.sprites[g.follow] : null
      const k = (g.depth ?? 0.6) - 0.4
      const x = g.at[0] + s.x + (f?.x ?? 0) - px * k
      const y = g.at[1] + s.y + (f?.y ?? 0) - py * k
      const r = g.r * s.scale
      gl.uniform3fv(glw.u('uC'), g.color)
      gl.uniform1f(glw.u('uStreak'), g.streak ?? 0)
      gl.uniform1f(glw.u('uAlpha'), s.alpha * (f ? f.alpha : 1) * (1 + (g.flicker ?? 0) * Math.sin(t * 1.6 + i * 2.1)))
      this.quadData([
        [x - r, y - r],
        [x + r, y - r],
        [x + r, y + r],
        [x - r, y + r],
      ])
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    })
  }

  destroy() {
    if (this.dead) return
    this.dead = true
    this.visible = false
    live.delete(this)
    this.abort.abort()
    this.canvas.removeEventListener('webglcontextlost', this.onLost)
    for (const t of Object.values(this.tex)) this.gl.deleteTexture(t)
    this.gl.getExtension('WEBGL_lose_context')?.loseContext()
    this.canvas.remove()
  }
}
