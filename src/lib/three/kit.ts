import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

/** Small helpers shared by the procedural models. */
export type Disposable = { dispose: () => void }

export function bin() {
  const list: Disposable[] = []
  return {
    keep: <T extends Disposable>(x: T) => (list.push(x), x),
    dispose: () => list.forEach((x) => x.dispose()),
  }
}

export function makeCanvas(w: number, h: number) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return [c, c.getContext('2d')!] as const
}

export function texture(c: HTMLCanvasElement, srgb = true) {
  const t = new THREE.CanvasTexture(c)
  if (srgb) t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

const flat = (g: THREE.BufferGeometry) => (g.index ? g.toNonIndexed() : g)

export const block = (w: number, h: number, d: number, x: number, y: number, z: number, r = 0) => {
  const g = r > 0 ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1)) : new THREE.BoxGeometry(w, h, d)
  g.translate(x, y, z)
  return flat(g)
}

export const tube = (r: number, l: number, x: number, y: number, z: number, axis: 'x' | 'y' | 'z' = 'y', seg = 16) => {
  const g = new THREE.CylinderGeometry(r, r, l, seg)
  if (axis === 'x') g.rotateZ(Math.PI / 2)
  if (axis === 'z') g.rotateX(Math.PI / 2)
  g.translate(x, y, z)
  return flat(g)
}

export function merge(gs: THREE.BufferGeometry[]) {
  const m = mergeGeometries(gs, false)!
  gs.forEach((g) => g.dispose())
  return m
}

/** Extrudes a side profile (x forward, y up) across the width and centres it on z. */
export function profile(points: [number, number][], width: number, bevel = 0) {
  const s = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)))
  const g = new THREE.ExtrudeGeometry(s, { depth: width - bevel * 2, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: 4, curveSegments: 18 })
  g.translate(0, 0, -width / 2 + bevel)
  return flat(g)
}

let halo: THREE.CanvasTexture | null = null
/** Soft radial light used instead of a bloom pass. Shared, so it is never disposed. */
export function haloTexture() {
  if (halo) return halo
  const [c, g] = makeCanvas(128, 128)
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  r.addColorStop(0, 'rgba(255,255,255,1)')
  r.addColorStop(0.12, 'rgba(255,255,255,.62)')
  r.addColorStop(0.35, 'rgba(255,255,255,.18)')
  r.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = r
  g.fillRect(0, 0, 128, 128)
  return (halo = new THREE.CanvasTexture(c))
}

export function glow(color: string, size: number, x = 0, y = 0, z = 0, opacity = 1) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTexture(), color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false }))
  s.scale.setScalar(size)
  s.position.set(x, y, z)
  return s
}

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
export const ramp = (v: number, a: number, b: number) => clamp01((v - a) / (b - a))
export const smooth = (v: number, a = 0, b = 1) => {
  const t = ramp(v, a, b)
  return t * t * (3 - 2 * t)
}

/** Keyframed vectors with Hermite easing: passes through every key without sudden turns. */
export function track(keys: [number, ...number[]][]) {
  const n = keys[0].length - 1
  const slope = keys.map((_, i) =>
    Array.from({ length: n }, (_, k) => {
      const a = keys[Math.max(0, i - 1)]
      const b = keys[Math.min(keys.length - 1, i + 1)]
      return i === 0 || i === keys.length - 1 ? 0 : (b[k + 1] - a[k + 1]) / (b[0] - a[0])
    }),
  )
  const out = new Array<number>(n)
  return (t: number) => {
    let i = 0
    while (i < keys.length - 2 && t > keys[i + 1][0]) i++
    const a = keys[i]
    const b = keys[i + 1]
    const w = b[0] - a[0]
    const u = clamp01((t - a[0]) / w)
    const u2 = u * u
    const u3 = u2 * u
    for (let k = 0; k < n; k++) out[k] = (2 * u3 - 3 * u2 + 1) * a[k + 1] + (u3 - 2 * u2 + u) * w * slope[i][k] + (-2 * u3 + 3 * u2) * b[k + 1] + (u3 - u2) * w * slope[i + 1][k]
    return out
  }
}

/** Objects on this layer are drawn normally but left out of floor reflections. */
export const DETAIL = 1

/**
 * Bakes every plain mesh below `root` that shares a material into one mesh, so a
 * model costs a handful of draw calls instead of dozens. Named groups (moving
 * parts such as doors) keep their own node and are fused separately.
 */
export function fuse(root: THREE.Object3D, keep: <T extends Disposable>(x: T) => T, detail: (m: THREE.Material) => boolean = () => false) {
  root.updateMatrixWorld(true)
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert()
  const sets = new Map<THREE.Material, THREE.Mesh[]>()
  const parts: THREE.Object3D[] = []
  const walk = (o: THREE.Object3D) => {
    for (const c of [...o.children]) {
      if (c.name.startsWith('door:')) {
        parts.push(c)
        continue
      }
      const m = c as THREE.Mesh
      if (m.isMesh && !(c as THREE.InstancedMesh).isInstancedMesh && !Array.isArray(m.material) && m.children.length === 0) {
        const l = sets.get(m.material)
        if (l) l.push(m)
        else sets.set(m.material, [m])
      } else walk(c)
    }
  }
  walk(root)
  for (const [mat, list] of sets) {
    const gs = list.map((m) => {
      const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()
      for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k)
      g.clearGroups()
      return g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld))
    })
    const mesh = new THREE.Mesh(keep(merge(gs)), mat)
    mesh.castShadow = list[0].castShadow
    mesh.receiveShadow = list[0].receiveShadow
    if (detail(mat)) mesh.layers.set(DETAIL)
    list.forEach((m) => {
      m.removeFromParent()
      m.geometry.dispose()
    })
    root.add(mesh)
  }
  parts.forEach((p) => fuse(p, keep, detail))
}
