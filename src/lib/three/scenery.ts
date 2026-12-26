import * as THREE from 'three'
import { drawMark } from './container'
import { bin, block, glow, haloTexture, makeCanvas, merge, texture, tube } from './kit'
import { miniContainer } from './mini'

/** Port scenery shared by the scroll journey and the page backgrounds. */

/** Corrugated hall with six lit bays facing +Z. */
export function warehouse() {
  const { keep, dispose } = bin()
  const group = new THREE.Group()
  const mesh = (g: THREE.BufferGeometry, m: THREE.Material) => {
    const o = new THREE.Mesh(keep(g), m)
    group.add(o)
    return o
  }
  const dark = keep(new THREE.MeshStandardMaterial({ color: '#142431', roughness: 0.55, metalness: 0.55 }))
  const neon = keep(new THREE.MeshBasicMaterial({ color: new THREE.Color('#19e5c4').multiplyScalar(1.9) }))
  const [wc, w] = makeCanvas(1024, 256)
  w.fillStyle = '#16384a'
  w.fillRect(0, 0, 1024, 256)
  for (let i = 0; i < 128; i++) {
    w.fillStyle = i % 2 ? 'rgba(255,255,255,.055)' : 'rgba(0,8,16,.24)'
    w.fillRect(i * 8, 0, 4, 256)
  }
  const sh = w.createLinearGradient(0, 0, 0, 256)
  sh.addColorStop(0, 'rgba(0,10,20,.45)')
  sh.addColorStop(0.55, 'rgba(255,190,110,.10)')
  sh.addColorStop(1, 'rgba(255,170,80,.24)')
  w.fillStyle = sh
  w.fillRect(0, 0, 1024, 256)
  mesh(block(54, 11, 22, 4, 5.5, -11), keep(new THREE.MeshStandardMaterial({ map: keep(texture(wc)), roughness: 0.6, metalness: 0.35 })))
  mesh(merge([block(55, 0.5, 23, 4, 11.1, -11, 0.05), block(54, 0.35, 3.4, 4, 6.2, 1.4, 0.05), block(54.4, 0.7, 0.25, 4, 0.35, 0.12)]), dark)
  mesh(merge([block(54, 0.07, 0.08, 4, 5.98, 3.1), block(55, 0.09, 0.1, 4, 10.7, 0.62)]), neon)

  const [dc, d] = makeCanvas(256, 256)
  const lit = d.createLinearGradient(0, 0, 0, 256)
  lit.addColorStop(0, '#fff0cf')
  lit.addColorStop(0.5, '#ffc676')
  lit.addColorStop(1, '#d8782a')
  d.fillStyle = lit
  d.fillRect(0, 0, 256, 256)
  // Racking and pallets inside, seen against the light
  d.fillStyle = 'rgba(90,42,12,.62)'
  for (const x of [18, 84, 150, 216]) d.fillRect(x, 60, 7, 196)
  for (const y of [104, 156, 208]) d.fillRect(18, y, 205, 6)
  for (let i = 0; i < 15; i++) d.fillRect(30 + (i % 5) * 38, 118 + Math.floor(i / 5) * 52, 26 - (i % 3) * 5, 38 - (i % 2) * 8)
  const bays: THREE.BufferGeometry[] = []
  const trims: THREE.BufferGeometry[] = []
  for (let i = 0; i < 6; i++) {
    const x = -18 + i * 8.8
    bays.push(new THREE.PlaneGeometry(5.2, 4.9).toNonIndexed().translate(x, 2.75, 0.03))
    trims.push(block(0.3, 5.2, 0.4, x - 2.75, 2.8, 0.1), block(0.3, 5.2, 0.4, x + 2.75, 2.8, 0.1), block(5.8, 0.35, 0.4, x, 5.35, 0.1))
  }
  mesh(merge(bays), keep(new THREE.MeshBasicMaterial({ map: keep(texture(dc)), color: new THREE.Color(1.5, 1.4, 1.3) })))
  mesh(merge(trims), dark)

  const [sc, s] = makeCanvas(1024, 200)
  drawMark(s, 40, 26, 1.6, '#6ff8e3', '#20d8c2', '#0b9e90')
  s.fillStyle = '#fff'
  s.font = '800 96px Manrope, Arial, sans-serif'
  s.textBaseline = 'middle'
  s.fillText('TRANSLINK CARGO', 236, 104, 772)
  const sign = mesh(new THREE.PlaneGeometry(15.3, 2.99), keep(new THREE.MeshBasicMaterial({ map: keep(texture(sc)), transparent: true, color: new THREE.Color(1.25, 1.25, 1.25) })))
  sign.position.set(-9.5, 8.55, 0.2)
  return { group, dispose }
}

/** A row of lamp posts along X with warm pools of light on the ground. */
export function lamps(from: number, to: number, step = 20, z = -7.4) {
  const { keep, dispose } = bin()
  const group = new THREE.Group()
  const posts: THREE.BufferGeometry[] = []
  const heads: THREE.BufferGeometry[] = []
  const pools: THREE.BufferGeometry[] = []
  for (let x = from; x < to; x += step) {
    posts.push(tube(0.09, 9.4, x, 4.7, z, 'y', 8), block(0.14, 0.1, 2.6, x, 9.35, z + 1.2))
    heads.push(block(0.34, 0.07, 0.9, x, 9.27, z + 2.1))
    pools.push(new THREE.PlaneGeometry(17, 13).rotateX(-Math.PI / 2).translate(x, 0.02, z + 3.2).toNonIndexed())
    const g = glow('#ffd6a0', 4.4, x, 9.2, z + 2.2, 0.75)
    keep(g.material)
    group.add(g)
  }
  group.add(
    new THREE.Mesh(keep(merge(posts)), keep(new THREE.MeshStandardMaterial({ color: '#142431', roughness: 0.55, metalness: 0.55 }))),
    new THREE.Mesh(keep(merge(heads)), keep(new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffc07a').multiplyScalar(2.2) }))),
    new THREE.Mesh(keep(merge(pools)), keep(new THREE.MeshBasicMaterial({ map: haloTexture(), color: '#ffb56a', transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false }))),
  )
  return { group, dispose }
}

/** Ship-to-shore cranes as distant silhouettes with aircraft-warning lights. */
export function quayCranes(at: [number, number][]) {
  const { keep, dispose } = bin()
  const group = new THREE.Group()
  const parts: THREE.BufferGeometry[] = []
  for (const [x, z] of at) {
    for (const a of [-8, 8]) for (const b of [-7, 7]) parts.push(block(1, 34, 1, x + a, 17, z + b))
    parts.push(block(18, 1.4, 1.2, x, 24, z + 7), block(18, 1.4, 1.2, x, 24, z - 7), block(2.2, 2, 78, x, 34, z + 14), block(1.2, 20, 1.2, x, 44, z), block(6, 4, 8, x, 36.5, z - 12))
    const stay = block(0.7, 0.7, 42, 0, 0, 0)
    stay.rotateX(0.47)
    stay.translate(x, 44, z + 19)
    parts.push(stay)
    for (const [gx, gy, gz, c, s] of [
      [x, 55, z, '#ff5040', 5],
      [x, 34, z + 52, '#ff5040', 4],
      [x - 6, 24, z + 8, '#ffd6a0', 6],
      [x + 6, 24, z + 8, '#d8f3ff', 6],
    ] as [number, number, number, string, number][]) {
      const g = glow(c, s, gx, gy, gz, 0.8)
      keep(g.material)
      group.add(g)
    }
  }
  group.add(new THREE.Mesh(keep(merge(parts)), keep(new THREE.MeshBasicMaterial({ color: '#123549', fog: true }))))
  return { group, dispose }
}

export function dust(count: number, min: [number, number, number], size: [number, number, number], rnd: () => number) {
  const { keep, dispose } = bin()
  const p = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) p.set([min[0] + rnd() * size[0], min[1] + rnd() * size[1], min[2] + rnd() * size[2]], i * 3)
  const g = keep(new THREE.BufferGeometry())
  g.setAttribute('position', new THREE.BufferAttribute(p, 3))
  const points = new THREE.Points(g, keep(new THREE.PointsMaterial({ map: haloTexture(), size: 0.17, color: '#9ff5e6', transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false })))
  return { points, dispose }
}

export type Slot = [x: number, y: number, z: number, turned: boolean, color: string]

/** Stacked containers. Only some carry the brand so the yard stays quiet behind the text. */
export function stacks(slots: Slot[], shade = 0.62) {
  const { keep, dispose } = bin()
  const group = new THREE.Group()
  const m4 = new THREE.Matrix4()
  const col = new THREE.Color()
  for (const branded of [true, false]) {
    const set = slots.filter((_, i) => (i % 6 === 2) === branded)
    if (!set.length) continue
    const kind = keep(miniContainer(branded))
    if (branded) kind.material.emissiveIntensity = 0.3
    const im = keep(new THREE.InstancedMesh(kind.geometry, kind.material, set.length))
    set.forEach(([x, y, z, turned, c], i) => {
      im.setMatrixAt(i, m4.makeRotationY(turned ? Math.PI : 0).setPosition(x, y, z))
      im.setColorAt(i, col.set(c).multiplyScalar(shade))
    })
    im.computeBoundingSphere()
    group.add(im)
  }
  return { group, dispose }
}

export const seeded = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647
