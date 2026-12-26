import * as THREE from 'three'
import { drawMark } from './container'
import { bin, block, makeCanvas, merge, texture } from './kit'

/**
 * Light-weight 40 ft container for instancing (about 170 triangles). The
 * corrugation comes from a generated normal map, the paint from the instance
 * colour and the lettering from an emissive map, so it stays white on any paint.
 * Centre of the box is the origin; doors face +X.
 */
export const MINI = { l: 12.19, h: 2.6, w: 2.44 }

export function miniContainer(branded = true) {
  const { keep, dispose } = bin()
  const W = 1024
  const H = 512
  const side = 218 // px height of one long side
  const [c, g] = makeCanvas(W, H)
  const [n, ng] = makeCanvas(W, H)
  const [e, eg] = makeCanvas(W, H)
  g.fillStyle = '#fff'
  g.fillRect(0, 0, W, H)
  ng.fillStyle = 'rgb(128,128,255)'
  ng.fillRect(0, 0, W, H)
  eg.fillStyle = '#000'
  eg.fillRect(0, 0, W, H)
  // Corrugated band for sides (top) and roof (below it)
  const ribs = 42
  const p = W / ribs
  for (const [y, h, depth] of [
    [0, side, 0.42],
    [side + 4, 120, 0.2],
  ] as const)
    for (let i = 0; i < ribs; i++) {
      const x = i * p
      g.fillStyle = `rgba(0,18,28,${depth * 0.75})`
      g.fillRect(x + p * 0.4, y, p * 0.36, h)
      g.fillStyle = `rgba(0,18,28,${depth * 0.35})`
      g.fillRect(x + p * 0.26, y, p * 0.14, h)
      ng.fillStyle = 'rgb(206,128,214)'
      ng.fillRect(x + p * 0.24, y, p * 0.18, h)
      ng.fillStyle = 'rgb(50,128,214)'
      ng.fillRect(x + p * 0.74, y, p * 0.18, h)
    }
  const shade = g.createLinearGradient(0, 0, 0, side)
  shade.addColorStop(0, 'rgba(255,255,255,0)')
  shade.addColorStop(1, 'rgba(0,14,24,.34)')
  g.fillStyle = shade
  g.fillRect(0, 0, W, side)
  // Door end
  const dy = side + 130
  const ds = H - dy
  g.fillStyle = 'rgba(0,14,24,.55)'
  g.fillRect(ds / 2 - 2, dy, 4, ds)
  for (const f of [0.16, 0.36, 0.64, 0.84]) {
    g.fillStyle = 'rgba(0,14,24,.5)'
    g.fillRect(ds * f - 1, dy + 6, 6, ds - 12)
    g.fillStyle = 'rgba(255,255,255,.95)'
    g.fillRect(ds * f - 2, dy + 6, 3, ds - 12)
  }
  for (let i = 1; i < 5; i++) {
    g.fillStyle = 'rgba(0,14,24,.22)'
    g.fillRect(4, dy + (ds * i) / 5, ds - 8, 5)
  }
  if (branded) {
    drawMark(eg, 150, 62, 1.06, '#bffdf2', '#8cf3e3', '#5fd8c8')
    eg.fillStyle = '#fff'
    eg.font = '800 68px Manrope, "Arial Black", Arial, sans-serif'
    eg.textBaseline = 'middle'
    eg.fillText('TRANSLINK CARGO', 282, side / 2 + 3, 600)
  }

  const uvRect = (geo: THREE.BufferGeometry, face: number, x: number, y: number, w: number, h: number) => {
    const uv = geo.attributes.uv as THREE.BufferAttribute
    for (let i = face * 6; i < face * 6 + 6; i++) uv.setXY(i, (x + uv.getX(i) * w) / W, 1 - (y + (1 - uv.getY(i)) * h) / H)
  }
  const { l, h, w } = MINI
  const core = block(l - 0.1, h - 0.1, w - 0.1, 0, 0, 0)
  uvRect(core, 0, 0, dy, ds, ds) // +X doors
  uvRect(core, 1, ds + 10, dy, 4, 4)
  uvRect(core, 2, 0, side + 6, W, 116) // roof
  uvRect(core, 3, ds + 10, dy, 4, 4)
  uvRect(core, 4, 0, 0, W, side) // +Z
  uvRect(core, 5, 0, 0, W, side) // -Z
  const beams: THREE.BufferGeometry[] = []
  for (const y of [1, -1]) {
    for (const z of [1, -1]) beams.push(block(l, 0.16, 0.12, 0, y * (h / 2 - 0.08), z * (w / 2 - 0.06)))
    for (const x of [1, -1]) beams.push(block(0.14, 0.16, w, x * (l / 2 - 0.07), y * (h / 2 - 0.08), 0))
  }
  for (const x of [1, -1]) for (const z of [1, -1]) beams.push(block(0.16, h, 0.16, x * (l / 2 - 0.08), 0, z * (w / 2 - 0.08)))
  for (const b of beams) for (let f = 0; f < 6; f++) uvRect(b, f, ds + 10, dy + 10, 4, 4)
  const geometry = keep(merge([core, ...beams]))
  const normalMap = keep(texture(n, false))
  const material = keep(
    new THREE.MeshStandardMaterial({
      map: keep(texture(c)),
      normalMap,
      normalScale: new THREE.Vector2(1.1, 1),
      emissiveMap: keep(texture(e)),
      emissive: '#ffffff',
      emissiveIntensity: 0.55,
      metalness: 0.25,
      roughness: 0.4,
    }),
  )
  return { geometry, material, dispose }
}

export const PAINTS = ['#0b8784', '#0a9d92', '#e8641c', '#2a5fd0', '#0f4f66', '#d9e2e6', '#f0a024', '#0b7378']
