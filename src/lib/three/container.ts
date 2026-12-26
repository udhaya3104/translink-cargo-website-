import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { fuse } from './kit'

/**
 * Procedural ISO-style shipping container.
 * Origin: centre of the footprint, floor at y = 0. Length runs along X with the
 * doors at +X, so a camera at (+X, +Y, +Z) sees the doors and the branded side.
 * Proportions follow the common 20 / 40 / 45 ft outlines; no figures are shown
 * to visitors.
 */
export interface ContainerSpec {
  length: number
  height: number
  color?: string
  accent?: string
  interior?: string
  branded?: boolean
  highCube?: boolean
  label?: string
  /** Lettering on a flat overlay instead of the ribs: stays readable at low angles. */
  overlay?: boolean
}

export interface ContainerModel {
  group: THREE.Group
  /** 0 = closed, 1 = fully open */
  setDoors: (open: number) => void
  dispose: () => void
}

const W = 2.44

function canvas(w: number, h: number) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return [c, c.getContext('2d')!] as const
}

/** Mark used on every branded surface. Drawn in a 104 × 90 box. */
export function drawMark(g: CanvasRenderingContext2D, x: number, y: number, s: number, light: string, mid: string, dark: string) {
  g.save()
  g.translate(x, y)
  g.scale(s, s)
  const path = (d: string, f: string) => {
    g.fillStyle = f
    g.fill(new Path2D(d))
  }
  path('M32 35.4 63 33.6 55.5 67 16 88Z', mid)
  path('M32 35.4 63 33.6 58.4 54Z', dark)
  path('M1 36.6 11.2 14Q13.2 9.4 18.2 9L102 1.4 90.6 28Q88.2 33 82.4 33.2Z', light)
  path('M102 1.4 90.6 28Q88.2 33 82.4 33.2L1 36.6 30 22Z', mid)
  g.restore()
}

function noise(g: CanvasRenderingContext2D, w: number, h: number, n: number, a: number) {
  let s = 7
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647
  for (let i = 0; i < n; i++) {
    const v = r() > 0.5 ? 255 : 0
    g.fillStyle = `rgba(${v},${v},${v},${a * r()})`
    const l = 2 + r() * 60
    g.fillRect(r() * w, r() * h, r() > 0.5 ? 1 + r() * 2 : l, r() > 0.5 ? l : 1 + r() * 2)
  }
}

function sideTexture(spec: Required<ContainerSpec>) {
  // Paint only (no lettering) needs far less resolution
  const h = spec.branded ? 512 : 256
  const w = Math.min(4096, Math.round((h * spec.length) / spec.height))
  const [c, g] = canvas(w, h)
  const base = new THREE.Color(spec.color)
  g.fillStyle = `#${base.getHexString()}`
  g.fillRect(0, 0, w, h)
  const v = g.createLinearGradient(0, 0, 0, h)
  v.addColorStop(0, 'rgba(255,255,255,.07)')
  v.addColorStop(0.5, 'rgba(255,255,255,0)')
  v.addColorStop(1, 'rgba(0,20,25,.28)')
  g.fillStyle = v
  g.fillRect(0, 0, w, h)
  noise(g, w, h, 900, 0.045)
  // Ambient occlusion baked into the corrugation recesses
  const n = Math.max(2, Math.round((spec.length - 0.3) / 0.27))
  const p = w / n
  for (let i = 0; i < n; i++) {
    const a = g.createLinearGradient(i * p, 0, (i + 1) * p, 0)
    a.addColorStop(0, 'rgba(255,255,255,.05)')
    a.addColorStop(0.22, 'rgba(255,255,255,.09)')
    a.addColorStop(0.3, 'rgba(0,16,22,.34)')
    a.addColorStop(0.62, 'rgba(0,16,22,.3)')
    a.addColorStop(0.9, 'rgba(0,16,22,.1)')
    a.addColorStop(1, 'rgba(255,255,255,.05)')
    g.fillStyle = a
    g.fillRect(i * p, 0, p + 1, h)
  }
  if (spec.branded) {
    const m = h * 0.4
    const s = m / 90
    g.font = `800 ${h * 0.23}px Manrope, "Arial Black", Arial, sans-serif`
    const text = 'TRANSLINK CARGO'
    const tw = g.measureText(text).width
    const total = 104 * s + h * 0.07 + tw
    const k = Math.min(1, (w * 0.84) / total)
    g.save()
    g.translate(w / 2 - (total * k) / 2, h / 2)
    g.scale(k, k)
    drawMark(g, 0, -m / 2, s, '#3df0d6', '#17cdb6', '#0b9e90')
    g.fillStyle = '#f2f7f7'
    g.textBaseline = 'middle'
    g.fillText(text, 104 * s + h * 0.07, h * 0.012)
    g.restore()
  }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

let brand: THREE.CanvasTexture | null = null
/** Mark and name on a transparent ground, for flat overlays and the hologram. Shared, so it is never disposed. */
export function brandTexture() {
  if (brand) return brand
  const [c, g] = canvas(2048, 448)
  drawMark(g, 120, 62, 3.5, '#6ff8e3', '#22dcc6', '#0fb3a3')
  g.fillStyle = '#ffffff'
  g.font = '800 190px Manrope, "Arial Black", Arial, sans-serif'
  g.textBaseline = 'middle'
  g.fillText('TRANSLINK CARGO', 540, 234, 1450)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return (brand = t)
}

/** The lettering alone on black: a touch of self-light keeps the brand readable at every angle. */
function brandGlow(src: THREE.CanvasTexture) {
  const from = src.image as HTMLCanvasElement
  const w = Math.round(from.width / 2)
  const h = Math.round(from.height / 2)
  const [c, g] = canvas(w, h)
  g.drawImage(from, 0, 0, w, h)
  const d = g.getImageData(0, 0, w, h)
  for (let i = 0; i < d.data.length; i += 4) {
    const bright = Math.min(1, Math.max(0, (d.data[i + 1] - 172) / 40))
    for (let k = 0; k < 3; k++) d.data[i + k] *= bright
  }
  g.putImageData(d, 0, 0)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

/** Trapezoidal corrugated sheet in the XY plane, bulging towards +Z. */
function corrugated(width: number, height: number, pitch: number, depth: number, vertical = true) {
  const span = vertical ? width : height
  const n = Math.max(2, Math.round(span / pitch))
  const p = span / n
  const prof: [number, number][] = []
  for (let i = 0; i < n; i++) {
    const o = i * p
    prof.push([o, 0], [o + p * 0.24, 0], [o + p * 0.5, -depth], [o + p * 0.74, -depth])
  }
  prof.push([span, 0])
  const pos: number[] = []
  const uv: number[] = []
  for (let i = 0; i < prof.length - 1; i++) {
    const [a, za] = prof[i]
    const [b, zb] = prof[i + 1]
    const q = vertical
      ? [
          [a, 0, za],
          [b, 0, zb],
          [b, height, zb],
          [a, height, za],
        ]
      : [
          [0, a, za],
          [width, a, za],
          [width, b, zb],
          [0, b, zb],
        ]
    for (const k of [0, 1, 2, 0, 2, 3]) {
      pos.push(q[k][0] - width / 2, q[k][1] - height / 2, q[k][2])
      uv.push(q[k][0] / width, q[k][1] / height)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.computeVertexNormals()
  return g
}

const box = (w: number, h: number, d: number, x: number, y: number, z: number, r = 0.012) => {
  const g = r > 0 ? new RoundedBoxGeometry(w, h, d, r < 0.018 ? 1 : 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1)) : new THREE.BoxGeometry(w, h, d)
  g.translate(x, y, z)
  return g.index ? g.toNonIndexed() : g
}
const rod = (r: number, l: number, x: number, y: number, z: number, axis: 'x' | 'y' | 'z' = 'y') => {
  const g = new THREE.CylinderGeometry(r, r, l, 14)
  if (axis === 'x') g.rotateZ(Math.PI / 2)
  if (axis === 'z') g.rotateX(Math.PI / 2)
  g.translate(x, y, z)
  return g.toNonIndexed()
}

/** Works on the model and on clones of it (used for the floor reflection). */
export function swingDoors(root: THREE.Object3D, open: number) {
  for (const s of [1, -1]) {
    const p = root.getObjectByName(`door:${s}`)
    if (p) p.rotation.y = -s * open * 1.95
  }
}

export function buildContainer(input: ContainerSpec): ContainerModel {
  const spec: Required<ContainerSpec> = {
    color: '#0b8784',
    accent: '#ffb020',
    interior: '#c9d2d6',
    branded: true,
    highCube: false,
    label: '',
    overlay: false,
    ...(Object.fromEntries(Object.entries(input).filter(([, v]) => v !== undefined)) as unknown as ContainerSpec),
  }
  const { length: L, height: H } = spec
  const group = new THREE.Group()
  const trash: { dispose: () => void }[] = []
  const keep = <T extends { dispose: () => void }>(x: T) => (trash.push(x), x)

  const paint = keep(new THREE.MeshPhysicalMaterial({ color: spec.color, metalness: 0.25, roughness: 0.46, clearcoat: 0.35, clearcoatRoughness: 0.4 }))
  const rail = keep(paint.clone())
  rail.color.multiplyScalar(0.86)
  const dark = keep(new THREE.MeshStandardMaterial({ color: '#0b1116', roughness: 0.85 }))
  const steel = keep(new THREE.MeshStandardMaterial({ color: '#d5dde1', metalness: 0.95, roughness: 0.26 }))
  const inner = keep(new THREE.MeshStandardMaterial({ name: 'lining', color: spec.interior, roughness: 0.75, metalness: 0.1, side: THREE.DoubleSide }))
  const floor = keep(new THREE.MeshStandardMaterial({ color: '#7b6350', roughness: 0.9 }))

  const add = (g: THREE.BufferGeometry, m: THREE.Material, parent: THREE.Object3D = group) => {
    const mesh = new THREE.Mesh(keep(g), m)
    mesh.castShadow = true
    mesh.receiveShadow = true
    parent.add(mesh)
    return mesh
  }
  const merged = (gs: THREE.BufferGeometry[]) => {
    const m = mergeGeometries(gs, false)!
    gs.forEach((g) => g.dispose())
    return m
  }

  const post = 0.15
  const bottom = 0.16
  const top = 0.1
  const panelH = H - bottom - top
  const panelL = L - post * 2

  // Side walls with projected branding (one texture serves both sides)
  const tex = keep(sideTexture(spec.overlay ? { ...spec, branded: false } : spec))
  const m = keep(paint.clone())
  m.map = tex
  m.color.set('#ffffff')
  if (spec.branded && !spec.overlay) {
    m.emissiveMap = keep(brandGlow(tex))
    m.emissive.set('#ffffff')
    m.emissiveIntensity = 0.42
  }
  for (const s of [1, -1] as const) {
    const g = corrugated(panelL, panelH, 0.27, 0.05)
    if (s < 0) g.rotateY(Math.PI)
    g.translate(0, bottom + panelH / 2, (W / 2 - 0.012) * s)
    add(g, m)
    const back = corrugated(panelL, panelH, 0.27, 0.05)
    back.translate(0, bottom + panelH / 2, 0)
    if (s < 0) back.rotateY(Math.PI)
    back.translate(0, 0, (W / 2 - 0.03) * s)
    add(back, inner)
  }
  if (spec.branded && spec.overlay) {
    const letters = brandTexture()
    const m = keep(new THREE.MeshStandardMaterial({ map: letters, transparent: true, emissive: '#ffffff', emissiveMap: letters, emissiveIntensity: 0.4, roughness: 0.45, polygonOffset: true, polygonOffsetFactor: -2 }))
    const w = Math.min(L * 0.84, 10.2)
    const g = keep(new THREE.PlaneGeometry(w, w * (448 / 2048)))
    for (const s of [1, -1]) {
      const d = new THREE.Mesh(g, m)
      d.position.set(0, H / 2 + 0.03, s * (W / 2 + 0.006))
      if (s < 0) d.rotation.y = Math.PI
      group.add(d)
    }
  }
  // Front wall (-X)
  const plain = keep(Object.assign(paint.clone(), { side: THREE.DoubleSide }))
  const front = corrugated(W - post * 2, panelH, 0.25, 0.05)
  front.rotateY(-Math.PI / 2)
  front.translate(-L / 2 + 0.012, bottom + panelH / 2, 0)
  add(front, plain)
  // Roof
  const roof = corrugated(panelL, W - 0.12, 0.21, 0.022)
  roof.rotateX(-Math.PI / 2)
  roof.translate(0, H - 0.028, 0)
  add(roof, plain)
  add(box(L - 0.1, 0.06, W - 0.12, 0, bottom, 0, 0), floor)

  // Frame
  const frame: THREE.BufferGeometry[] = []
  for (const z of [1, -1]) {
    frame.push(box(L - 0.2, bottom, 0.07, 0, bottom / 2 + 0.01, z * (W / 2 - 0.035)))
    frame.push(box(L - 0.2, top, 0.07, 0, H - top / 2 - 0.005, z * (W / 2 - 0.035)))
    for (const x of [1, -1]) frame.push(box(post, H - 0.2, post, x * (L / 2 - post / 2), H / 2, z * (W / 2 - post / 2), 0.025))
  }
  for (const x of [1, -1]) {
    frame.push(box(0.1, bottom - 0.01, W - 0.3, x * (L / 2 - 0.05), bottom / 2 + 0.01, 0))
    frame.push(box(0.1, 0.13, W - 0.3, x * (L / 2 - 0.05), H - 0.07, 0))
  }
  add(merged(frame), rail)

  // Fork pockets
  const pockets: THREE.BufferGeometry[] = []
  for (const z of [1, -1]) for (const x of [-1.05, 1.05]) pockets.push(box(0.36, 0.1, 0.02, x, 0.09, z * (W / 2 + 0.001), 0))
  // Corner castings with their oval apertures
  const cast: THREE.BufferGeometry[] = []
  for (const x of [1, -1])
    for (const z of [1, -1])
      for (const y of [0.06, H - 0.06]) {
        cast.push(box(0.2, 0.135, 0.185, x * (L / 2 - 0.094), y, z * (W / 2 - 0.086), 0.02))
        const o1 = new THREE.CapsuleGeometry(0.026, 0.05, 3, 10)
        o1.scale(1, 1, 0.12)
        o1.translate(x * (L / 2 - 0.094), y, z * (W / 2 + 0.0065))
        const o2 = new THREE.CapsuleGeometry(0.026, 0.05, 3, 10)
        o2.scale(0.12, 1, 1)
        o2.translate(x * (L / 2 + 0.006), y, z * (W / 2 - 0.086))
        const o3 = new THREE.CapsuleGeometry(0.03, 0.055, 3, 10)
        o3.rotateZ(Math.PI / 2)
        o3.scale(1, 0.1, 1)
        o3.translate(x * (L / 2 - 0.094), y > 1 ? H + 0.0075 : -0.0075, z * (W / 2 - 0.086))
        pockets.push(o1.toNonIndexed(), o2.toNonIndexed(), o3.toNonIndexed())
      }
  add(merged(cast), rail)
  add(merged(pockets), dark)

  // High-cube hazard chevrons
  if (spec.highCube) {
    const [c, g] = canvas(256, 48)
    g.fillStyle = '#15181a'
    g.fillRect(0, 0, 256, 48)
    g.fillStyle = spec.accent
    for (let i = -1; i < 7; i++) {
      g.beginPath()
      g.moveTo(i * 44, 48)
      g.lineTo(i * 44 + 22, 48)
      g.lineTo(i * 44 + 46, 0)
      g.lineTo(i * 44 + 24, 0)
      g.fill()
    }
    const tx = keep(new THREE.CanvasTexture(c))
    tx.colorSpace = THREE.SRGBColorSpace
    const m = keep(new THREE.MeshStandardMaterial({ map: tx, roughness: 0.55 }))
    const mk = (w: number) => keep(new THREE.PlaneGeometry(w, 0.075))
    for (const x of [1, -1])
      for (const z of [1, -1]) {
        const a = new THREE.Mesh(mk(0.5), m)
        a.position.set(x * (L / 2 - 0.47), H - 0.055, z * (W / 2 + 0.002))
        if (z < 0) a.rotation.y = Math.PI
        group.add(a)
        if (x > 0) {
          const b = new THREE.Mesh(mk(0.42), m)
          b.position.set(L / 2 + 0.003, H - 0.07, z * (W / 2 - 0.42))
          b.rotation.y = Math.PI / 2
          group.add(b)
        }
      }
  }

  // Doors
  const doorW = (W - post * 2) / 2
  const doorH = H - bottom - 0.15
  for (const s of [1, -1] as const) {
    const pivot = new THREE.Group()
    pivot.name = `door:${s}`
    pivot.position.set(L / 2 - 0.045, bottom + doorH / 2 + 0.005, s * (W / 2 - post + 0.005))
    // leaf spans from the hinge (local z = 0) towards the centre (-s)
    const mid = (-s * doorW) / 2
    const skin: THREE.BufferGeometry[] = []
    skin.push(box(0.03, doorH - 0.03, doorW - 0.03, -0.012, 0, mid, 0))
    const fw = 0.075
    skin.push(box(0.05, doorH - 0.02, fw, 0.004, 0, -s * fw * 0.6, 0.008), box(0.05, doorH - 0.02, fw, 0.004, 0, -s * (doorW - fw * 0.6), 0.008))
    const rows = 5
    for (let i = 0; i <= rows; i++) skin.push(box(0.046, i % rows ? 0.13 : 0.09, doorW - 0.06, 0.003, -doorH / 2 + 0.05 + ((doorH - 0.1) * i) / rows, mid, 0.014))
    add(merged(skin), paint, pivot)
    add(box(0.012, doorH - 0.05, doorW - 0.05, -0.034, 0, mid, 0), inner, pivot)
    add(box(0.03, doorH, 0.018, 0.004, 0, -s * (doorW - 0.004), 0), dark, pivot)

    const bars: THREE.BufferGeometry[] = []
    for (const f of [0.3, 0.76]) {
      const z = -s * doorW * f
      bars.push(rod(0.021, doorH + 0.05, 0.075, 0, z))
      for (const y of [-doorH / 2 + 0.03, doorH / 2 - 0.03]) bars.push(box(0.075, 0.1, 0.1, 0.065, y, z, 0.01))
      for (const y of [-0.32, 0.12, 0.42]) bars.push(box(0.05, 0.05, 0.09, 0.05, y * doorH, z, 0.008))
      const hy = -doorH * 0.21
      bars.push(box(0.03, 0.045, 0.085, 0.098, hy, z, 0.008))
      bars.push(rod(0.013, doorW * 0.36, 0.108, hy, z - s * doorW * 0.12 * (f > 0.5 ? -1 : 1), 'z'))
      bars.push(box(0.05, 0.085, 0.05, 0.07, hy, z - s * doorW * 0.27 * (f > 0.5 ? -1 : 1), 0.008))
    }
    add(merged(bars), steel, pivot)
    const hinges: THREE.BufferGeometry[] = []
    for (const y of [-0.4, -0.14, 0.14, 0.4]) hinges.push(box(0.06, 0.12, 0.16, 0.012, y * doorH, s * 0.012, 0.012), rod(0.026, 0.16, 0.03, y * doorH, s * 0.05))
    add(merged(hinges), rail, pivot)
    group.add(pivot)

    // Door decals
    const [c, g] = canvas(512, 512)
    g.clearRect(0, 0, 512, 512)
    if (s < 0) {
      g.fillStyle = 'rgba(244,249,249,.95)'
      g.font = '700 64px Manrope, Arial, sans-serif'
      if (spec.branded) g.fillText('TLC', 40, 86)
      g.font = '700 54px Manrope, Arial, sans-serif'
      spec.label.split('\n').forEach((t, i) => g.fillText(t, 40, 160 + i * 62))
      g.globalAlpha = 0.7
      for (let i = 0; i < 6; i++) g.fillRect(40, 330 + i * 26, [250, 190, 230, 170, 240, 140][i], 7)
    } else if (spec.branded) {
      drawMark(g, 120, 60, 2.6, '#3df0d6', '#17cdb6', '#0b9e90')
      g.fillStyle = spec.accent
      g.beginPath()
      g.moveTo(256, 360)
      g.lineTo(310, 456)
      g.lineTo(202, 456)
      g.closePath()
      g.fill()
      g.fillStyle = '#1a1a1a'
      g.fillRect(250, 390, 12, 34)
      g.fillRect(250, 432, 12, 11)
    }
    const tx = keep(new THREE.CanvasTexture(c))
    tx.colorSpace = THREE.SRGBColorSpace
    tx.anisotropy = 8
    const dm = new THREE.Mesh(keep(new THREE.PlaneGeometry(doorW * 0.9, doorW * 0.9)), keep(new THREE.MeshStandardMaterial({ map: tx, transparent: true, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2 })))
    dm.rotation.y = Math.PI / 2
    dm.position.set(0.028, doorH * 0.27, mid)
    pivot.add(dm)
  }

  const setDoors = (o: number) => swingDoors(group, o)
  setDoors(0)
  fuse(group, keep, (x) => x === dark || x === steel)
  return { group, setDoors, dispose: () => trash.forEach((t) => t.dispose()) }
}
