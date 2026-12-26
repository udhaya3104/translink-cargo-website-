import * as THREE from 'three'
import { drawMark } from './container'
import { bin, block, fuse, glow, makeCanvas, merge, profile, texture, tube } from './kit'

/**
 * Procedural cab-over tractor with a skeletal container trailer.
 * Forward is +X, ground is y = 0 and the container bed is centred on x = 0 at
 * y = BED, so a 40 ft container model drops straight onto it. No driver is modelled.
 */
export const BED = 1.26

export interface TruckModel {
  group: THREE.Group
  /** Distance travelled in metres – turns the wheels. */
  roll: (d: number) => void
  /** 0..1 head, tail and marker lights */
  lights: (v: number) => void
  dispose: () => void
}

const CAB = 6.62 // rear wall of the cab
const R = 0.52
const AXLES: [number, boolean][] = [
  [CAB + 0.98, false],
  [4.35, true],
  [2.98, true],
  [-2.55, true],
  [-3.88, true],
  [-5.21, true],
]

function lathe(pts: [number, number][], seg: number) {
  const g = new THREE.LatheGeometry(
    pts.map(([x, y]) => new THREE.Vector2(x, y)),
    seg,
  )
  g.rotateX(Math.PI / 2)
  return g
}

export function buildTruck(o: { color?: string; stripe?: string } = {}): TruckModel {
  const { color = '#eef4f7', stripe = '#0fb5a6' } = o
  const { keep, dispose } = bin()
  const group = new THREE.Group()
  const cab = new THREE.Group()
  cab.position.x = CAB
  group.add(cab)

  const paint = keep(new THREE.MeshPhysicalMaterial({ color, metalness: 0.15, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.12 }))
  const accent = keep(new THREE.MeshPhysicalMaterial({ color: stripe, metalness: 0.3, roughness: 0.3, clearcoat: 1 }))
  const black = keep(new THREE.MeshStandardMaterial({ color: '#0c1218', roughness: 0.62, metalness: 0.3 }))
  const frame = keep(new THREE.MeshStandardMaterial({ color: '#18222b', roughness: 0.5, metalness: 0.6 }))
  const glass = keep(new THREE.MeshPhysicalMaterial({ color: '#04101b', metalness: 0.6, roughness: 0.06, clearcoat: 1, envMapIntensity: 1.7 }))
  const chrome = keep(new THREE.MeshStandardMaterial({ color: '#cfd8dd', metalness: 1, roughness: 0.22 }))
  const rubber = keep(new THREE.MeshStandardMaterial({ color: '#101418', roughness: 0.92 }))
  const head = keep(new THREE.MeshStandardMaterial({ color: '#dff6ff', emissive: '#dff4ff', emissiveIntensity: 0, roughness: 0.2 }))
  const amber = keep(new THREE.MeshStandardMaterial({ color: '#8a4a0c', emissive: '#ff9a2b', emissiveIntensity: 0, roughness: 0.4 }))
  const red = keep(new THREE.MeshStandardMaterial({ color: '#5a0d10', emissive: '#ff2b2b', emissiveIntensity: 0, roughness: 0.4 }))
  const add = (g: THREE.BufferGeometry, m: THREE.Material, to: THREE.Object3D = group) => {
    const mesh = new THREE.Mesh(keep(g), m)
    to.add(mesh)
    return mesh
  }

  // Cab shell: rounded side profile with a wheel arch, extruded across the width
  const arch: [number, number][] = []
  for (let i = 0; i <= 14; i++) {
    const a = Math.PI - (i / 14) * Math.PI
    arch.push([0.98 + Math.cos(a) * 0.66, 0.6 + Math.sin(a) * 0.62])
  }
  const shell: [number, number][] = [
    [0, 0.98],
    [0.3, 0.98],
    ...arch,
    [1.68, 0.4],
    [2.2, 0.38],
    [2.32, 0.46],
    [2.36, 0.75],
    [2.36, 1.55],
    [2.33, 1.95],
    [2.25, 2.4],
    [2.1, 2.98],
    [2.0, 3.2],
    [1.82, 3.42],
    [1.5, 3.62],
    [1.05, 3.78],
    [0.5, 3.88],
    [0.05, 3.9],
    [0, 3.84],
  ]
  add(profile(shell, 2.48, 0.09), paint, cab)

  // Windscreen: slightly bowed glass that wraps on to the pillars
  const ws = new THREE.PlaneGeometry(2.2, 1.12, 18, 6)
  const wp = ws.attributes.position
  for (let i = 0; i < wp.count; i++) {
    const x = wp.getX(i)
    wp.setZ(i, 0.045 - Math.pow(Math.abs(x) / 1.1, 3.2) * 0.12)
  }
  ws.computeVertexNormals()
  ws.rotateY(Math.PI / 2)
  ws.rotateZ(0.232)
  ws.translate(2.245, 2.5, 0)
  add(ws, glass, cab)
  add(merge([block(0.34, 0.07, 2.26, 2.2, 3.14, 0, 0.03), block(0.02, 0.04, 2.1, 2.37, 1.93, 0)]), black, cab)

  // Grille, bumper and lower intake
  const slats: THREE.BufferGeometry[] = [block(0.06, 0.92, 1.72, 2.35, 1.36, 0, 0.03), block(0.08, 0.26, 1.3, 2.35, 0.6, 0, 0.04)]
  add(merge(slats), black, cab)
  add(merge([0, 1, 2, 3, 4].map((i) => block(0.05, 0.035, 1.6, 2.392, 1.02 + i * 0.155, 0, 0.012))), chrome, cab)
  add(block(0.03, 0.05, 2.3, 2.38, 0.86, 0, 0.01), accent, cab)

  // Brand on the grille panel
  const [bc, bg] = makeCanvas(512, 128)
  drawMark(bg, 34, 18, 0.95, '#5ff5de', '#1fd6c0', '#0b9e90')
  bg.fillStyle = '#f2f8f8'
  bg.font = '800 46px Manrope, Arial, sans-serif'
  bg.textBaseline = 'middle'
  bg.fillText('TRANSLINK CARGO', 146, 66, 350)
  const bt = keep(texture(bc))
  const bm = keep(new THREE.MeshStandardMaterial({ map: bt, transparent: true, emissive: '#ffffff', emissiveMap: bt, emissiveIntensity: 0.5, roughness: 0.4 }))
  const badge = add(new THREE.PlaneGeometry(1.24, 0.31), bm, cab)
  badge.rotation.y = Math.PI / 2
  badge.position.set(2.44, 1.71, 0)

  const backGlass = keep(Object.assign(glass.clone(), { side: THREE.DoubleSide }))
  const backAccent = keep(Object.assign(accent.clone(), { side: THREE.DoubleSide }))
  // Sides: windows, door seams, handles, steps, stripe, mirrors
  for (const s of [1, -1]) {
    const z = s * 1.244
    const win = new THREE.Shape([
      [0.62, 2.08],
      [1.98, 2.02],
      [1.86, 2.62],
      [1.66, 3.05],
      [0.62, 3.05],
    ].map(([x, y]) => new THREE.Vector2(x, y)))
    const wg = new THREE.ShapeGeometry(win)
    if (s < 0) wg.scale(1, 1, -1)
    const w = add(wg, glass, cab)
    w.position.z = z + s * 0.002
    if (s < 0) w.material = backGlass
    add(merge([block(0.018, 1.78, 0.012, 0.54, 2.2, z), block(0.018, 0.72, 0.012, 1.98, 1.62, z), block(1.44, 0.018, 0.012, 1.26, 1.28, z), block(0.52, 0.09, 0.5, 1.98, 0.52, s * 1.02, 0.02), block(0.34, 0.05, 0.3, 0.16, 1.02, s * 1.05)]), black, cab)
    add(merge([block(0.2, 0.045, 0.05, 0.76, 1.82, z + s * 0.015, 0.015), tube(0.022, 0.92, 0.36, 2.1, z + s * 0.05)]), chrome, cab)
    // Colour sweep along the door
    const st = new THREE.Shape([
      [0.02, 1.36],
      [2.3, 1.62],
      [2.3, 1.76],
      [0.02, 1.7],
    ].map(([x, y]) => new THREE.Vector2(x, y)))
    const sg = new THREE.ShapeGeometry(st)
    if (s < 0) sg.scale(1, 1, -1)
    const sm = add(sg, s < 0 ? backAccent : accent, cab)
    sm.position.z = z + s * 0.003
    // Mirrors
    add(merge([block(0.13, 0.66, 0.3, 2.42, 2.62, s * 1.46, 0.05), block(0.1, 0.24, 0.28, 2.42, 2.12, s * 1.46, 0.04), tube(0.018, 0.34, 2.28, 2.92, s * 1.32, 'z'), tube(0.018, 0.34, 2.28, 2.16, s * 1.32, 'z')]), black, cab)
    // Lamps: main unit plus an L-shaped daytime strip
    add(block(0.07, 0.17, 0.4, 2.345, 0.72, s * 0.94, 0.03), black, cab)
    add(merge([block(0.05, 0.1, 0.13, 2.372, 0.73, s * 0.86, 0.02), block(0.05, 0.1, 0.13, 2.36, 0.73, s * 1.02, 0.02), block(0.04, 0.028, 0.42, 2.37, 0.85, s * 0.95), block(0.04, 0.22, 0.028, 2.33, 0.95, s * 1.16)]), head, cab)
    // Tank, skirts and mudguards behind the cab
    add(block(1.5, 0.62, 0.55, 5.42, 0.72, s * 0.96, 0.09), s > 0 ? chrome : black)
    add(merge([block(0.05, 0.56, 0.57, 4.98, 0.72, s * 0.96), block(0.05, 0.56, 0.57, 5.86, 0.72, s * 0.96)]), black)
    add(profile([[5.0, 0.42], [6.24, 0.42], [6.24, 1.02], [5.06, 1.02]], 0.05, 0.015).translate(0, 0, s * 1.24), paint)
    for (const x of [4.35, 2.98]) {
      const mg = new THREE.TorusGeometry(R + 0.09, 0.035, 6, 18, Math.PI * 0.9)
      mg.scale(1, 1, 8)
      mg.rotateZ(Math.PI * 0.05)
      mg.translate(x, R, s * 0.96)
      add(mg.toNonIndexed(), black)
    }
  }
  // Roof marker lamps, horns
  const marks = [-0.86, -0.43, 0, 0.43, 0.86].map((z) => block(0.09, 0.05, 0.13, 1.7, 3.56, z, 0.015))
  add(merge(marks), amber, cab)
  // Bellows between cab and trailer
  add(block(0.1, 2.7, 2.2, -0.05, 2.35, 0, 0.03), black, cab)

  // Tractor chassis and fifth wheel
  add(merge([block(6.4, 0.24, 0.12, 5.4, 0.86, 0.42), block(6.4, 0.24, 0.12, 5.4, 0.86, -0.42), block(1.1, 0.14, 1.0, 3.66, 1.02, 0, 0.04), block(0.3, 0.3, 1.8, 7.6, 0.55, 0)]), frame)
  // Trailer skeleton
  const beams: THREE.BufferGeometry[] = []
  for (const s of [1, -1]) {
    beams.push(block(11.9, 0.09, 0.16, 0, 1.2, s * 0.5), block(9.6, 0.22, 0.05, -1.1, 1.06, s * 0.5), block(9.6, 0.05, 0.16, -1.1, 0.95, s * 0.5))
    beams.push(block(0.12, 0.8, 0.12, 1.5, 0.62, s * 0.78), block(0.3, 0.06, 0.3, 1.5, 0.2, s * 0.78))
    beams.push(block(3.9, 0.07, 0.1, -3.9, 0.98, s * 1.18), block(6, 0.5, 0.03, 0.2, 0.72, s * 1.2, 0.01))
  }
  for (const x of [-5.95, -4.4, -2.9, -1.4, 0.1, 1.6, 3.1, 4.6, 5.95]) beams.push(block(0.14, 0.12, 2.42, x, 1.18, 0))
  beams.push(block(0.1, 0.16, 2.4, -6.02, 0.62, 0, 0.02), block(0.08, 0.5, 0.1, -5.98, 0.88, 0.7), block(0.08, 0.5, 0.1, -5.98, 0.88, -0.7))
  add(merge(beams), frame)
  add(merge([1, -1].flatMap((s) => [block(0.05, 0.14, 0.46, -6.08, 0.98, s * 0.92, 0.02), block(0.05, 0.05, 0.3, -6.08, 0.62, s * 0.95)])), red)
  add(merge([1, -1].flatMap((s) => [-4.6, -1.6, 0.2, 2, 3.8, 5.6].map((x) => block(0.12, 0.05, 0.02, x, 1.18, s * 1.225)))), amber)

  // Wheels: two instanced parts (tyre and rim) share one spin
  const tyre = keep(lathe([[0.31, -0.15], [0.44, -0.15], [0.5, -0.12], [R, -0.08], [R, 0.08], [0.5, 0.12], [0.44, 0.15], [0.31, 0.15]], 36))
  const rimParts: THREE.BufferGeometry[] = [lathe([[0.32, 0.15], [0.3, 0.13], [0.275, 0.05], [0.2, 0.02], [0.13, 0.04], [0.12, 0.12], [0.09, 0.15], [0.0001, 0.15]], 30).toNonIndexed()]
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2
    rimParts.push(tube(0.018, 0.05, Math.cos(a) * 0.17, Math.sin(a) * 0.17, 0.05, 'z', 6), tube(0.034, 0.012, Math.cos(a + 0.31) * 0.235, Math.sin(a + 0.31) * 0.235, 0.036, 'z', 8))
  }
  const rim = keep(merge(rimParts))
  const spots: [number, number, number][] = []
  AXLES.forEach(([x, dual]) => {
    for (const s of [1, -1]) {
      spots.push([x, s * 1.08, s])
      if (dual) spots.push([x, s * 0.74, s])
    }
  })
  const tyres = new THREE.InstancedMesh(tyre, rubber, spots.length)
  const rims = new THREE.InstancedMesh(rim, chrome, spots.length)
  tyres.frustumCulled = rims.frustumCulled = false
  keep(tyres)
  keep(rims)
  group.add(tyres, rims)
  const m4 = new THREE.Matrix4()
  const q = new THREE.Quaternion()
  const e = new THREE.Euler()
  const v = new THREE.Vector3()
  const one = new THREE.Vector3(1, 1, 1)
  const roll = (d: number) => {
    spots.forEach(([x, z, s], i) => {
      e.set(0, s < 0 ? Math.PI : 0, (s < 0 ? 1 : -1) * (d / R))
      m4.compose(v.set(x, R, z), q.setFromEuler(e), one)
      tyres.setMatrixAt(i, m4)
      rims.setMatrixAt(i, m4)
    })
    tyres.instanceMatrix.needsUpdate = rims.instanceMatrix.needsUpdate = true
  }
  roll(0)

  // Light glow and beams
  const halos = [glow('#d8f3ff', 2.1, CAB + 2.55, 0.74, 0.94), glow('#d8f3ff', 2.1, CAB + 2.55, 0.74, -0.94), glow('#ff3a30', 1.5, -6.2, 0.98, 0.92), glow('#ff3a30', 1.5, -6.2, 0.98, -0.92), glow('#ffab4a', 1.1, CAB + 1.78, 3.62, 0.5), glow('#ffab4a', 1.1, CAB + 1.78, 3.62, -0.5)]
  halos.forEach((h) => keep(h.material))
  group.add(...halos)
  const beamGeo = keep(new THREE.PlaneGeometry(15, 6.4).rotateX(-Math.PI / 2).translate(7.5, 0, 0))
  const [cc, cg] = makeCanvas(256, 128)
  const grad = cg.createLinearGradient(0, 0, 256, 0)
  grad.addColorStop(0, 'rgba(255,255,255,.9)')
  grad.addColorStop(0.35, 'rgba(255,255,255,.4)')
  grad.addColorStop(1, 'rgba(255,255,255,0)')
  cg.filter = 'blur(7px)'
  cg.fillStyle = grad
  cg.beginPath()
  cg.moveTo(4, 40)
  cg.lineTo(252, 8)
  cg.lineTo(252, 120)
  cg.lineTo(4, 88)
  cg.fill()
  const beamMat = keep(new THREE.MeshBasicMaterial({ map: keep(texture(cc)), color: '#cfefff', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }))
  const beam = new THREE.Mesh(beamGeo, beamMat)
  beam.position.set(CAB + 2.5, 0.03, 0)
  group.add(beam)

  fuse(group, keep, (m) => m === accent || m === bm)

  const lights = (k: number) => {
    head.emissiveIntensity = 0.25 + k * 5
    amber.emissiveIntensity = 0.2 + k * 2.6
    red.emissiveIntensity = 0.15 + k * 2.6
    halos.forEach((h, i) => (h.material.opacity = k * (i < 2 ? 0.95 : i < 4 ? 0.6 : 0.55)))
    beamMat.opacity = k * 0.42
  }
  lights(0)
  return { group, roll, lights, dispose }
}
