import * as THREE from 'three'
import { buildContainer, swingDoors, type ContainerModel } from './container'
import { duskSky, wetFloor } from './floor'
import { bin, block, DETAIL, glow, haloTexture, makeCanvas, merge, smooth, texture, tube } from './kit'
import { MINI, PAINTS, miniContainer } from './mini'
import { dust, lamps, quayCranes, seeded, stacks, warehouse, type Slot } from './scenery'
import { BED, buildTruck } from './truck'

/**
 * Moving background shared by every page: a night terminal the camera flies
 * through while the page scrolls. Each page section is one shot.
 */
export type WorldKind = 'home' | 'about' | 'services' | 'import' | 'export' | 'empty' | 'book' | 'contact' | 'calm'
/** What the container fleet does during a shot. */
type Formation = 'mark' | 'lanes' | 'orbit' | 'helix'

interface Shot {
  pos: [number, number, number]
  look: [number, number, number]
  /** Picture shift on wide screens: + moves the subject right. */
  side: number
  /** Picture shift on tall screens: + moves the subject up. */
  up: number
}

const FOG = '#0b2436'
const DENSITY = 0.0105
/** Stations along the quay. */
const X = { trio: -58, import: 0, export: 62, empty: 124 }

const at = (x: number, pos: [number, number, number], look: [number, number, number], side: number, up: number): Shot => ({ pos: [x + pos[0], pos[1], pos[2]], look: [x + look[0], look[1], look[2]], side, up })

const SHOTS: Record<WorldKind, Shot[]> = {
  home: [at(0, [16, 8, 58], [0, 11.5, 0], 0, 0), at(0, [21, 7.5, 72], [0, 13.4, 0], 0.215, -0.2), at(0, [-22, 13, 56], [0, 11, 0], 0, 0.08), at(0, [15, 9, 60], [0, 12.5, 0], 0, 0), at(0, [-26, 7, 50], [0, 11, 0], 0, 0.05)],
  about: [at(0, [21, 7.5, 72], [0, 13.4, 0], 0.215, -0.2), at(0, [-26, 9, 44], [0, 10, 0], 0, 0.1), at(0, [28, 4.5, 42], [0, 9, 0], 0.2, 0.12), at(0, [-15, 9, 60], [0, 12.5, 0], 0, 0)],
  calm: [at(0, [16, 9, 58], [0, 12, 0], 0, 0), at(0, [-22, 12, 54], [0, 11, 0], 0, 0.05), at(0, [20, 7, 52], [0, 11, 0], 0.1, 0.05)],
  book: [at(X.trio, [17, 5, 33], [1, 6.6, -3], 0, 0), at(X.trio, [-16, 6, 31], [1, 6.6, -3], 0, 0)],
  contact: [at(X.trio, [17, 3.4, 28], [2.6, 5.4, -2], 0.2, -0.17), at(X.trio, [-13, 4.4, 27], [1, 6, -3], -0.2, 0.16)],
  services: [at(X.trio, [15, 3.4, 28], [0, 5.4, -2], 0.19, -0.17), at(X.import, [19, 3.1, 21], [0, 5.3, 0], 0.17, 0.16), at(X.export, [24, 2.6, 18], [3.4, 2.9, 0], -0.17, 0.16), at(X.empty, [17, 3.4, 14.5], [1.2, 2.2, 0], 0.18, 0.16)],
  import: [at(X.import, [19, 3.1, 21], [0, 5.3, 0], 0.18, -0.17), at(X.import, [-20, 2.2, 18], [0, 5, 0], -0.17, 0.16), at(X.import, [9, 15, 26], [0, 5, -4], 0, 0.1), at(X.import, [22, 1.9, 16], [0, 5.2, 0], 0.2, 0.16)],
  export: [at(X.export, [25, 2.6, 17], [3.4, 3, 0], 0.18, -0.17), at(X.export, [-21, 3.2, 17], [-1, 2.9, -1], -0.17, 0.16), at(X.export, [6, 14, 29], [1, 3.4, -5], 0, 0.1), at(X.export, [27, 1.5, 9], [4, 2.8, 0], 0.2, 0.16)],
  empty: [at(X.empty, [17, 3.4, 14.5], [1.2, 2.2, 0], 0.18, -0.17), at(X.empty, [21, 5.5, 5], [0, 2, 0], 0.2, 0.16)],
}

const FLEET: Partial<Record<WorldKind, Formation[]>> = {
  home: ['lanes', 'mark', 'orbit', 'helix', 'lanes'],
  about: ['mark', 'lanes', 'orbit', 'helix'],
  calm: ['helix', 'orbit', 'lanes'],
}

export interface WorldFrame {
  /** Current section as a float: 1.5 is half-way between the second and third. */
  s: number
  t: number
  dt: number
  px: number
  py: number
  w: number
  h: number
}

export function buildWorld(kind: WorldKind, quality: 1 | 2) {
  const { keep, dispose } = bin()
  const rnd = seeded(23)
  const root = new THREE.Group()
  const add = <T extends THREE.Object3D>(o: T, to: THREE.Object3D = root) => (to.add(o), o)
  const mesh = (g: THREE.BufferGeometry, m: THREE.Material, to: THREE.Object3D = root) => add(new THREE.Mesh(keep(g), m), to)
  const all = kind === 'services'
  /** The three service containers floating together, without their stations. */
  const trio = kind === 'book' || kind === 'contact'
  const plan = FLEET[kind]
  const has = { import: all || kind === 'import', export: all || kind === 'export', empty: all || kind === 'empty', fleet: !!plan }
  const shots = SHOTS[kind]
  const density = has.fleet ? 0.0062 : DENSITY
  const mid = all ? 40 : has.fleet ? 0 : trio ? X.trio : X[kind as 'import']
  const reach = all ? 130 : 62

  const steel = keep(new THREE.MeshStandardMaterial({ color: '#2b4152', roughness: 0.42, metalness: 0.7 }))
  const neon = keep(new THREE.MeshBasicMaterial({ color: new THREE.Color('#19e5c4').multiplyScalar(1.9) }))
  const amber = keep(new THREE.MeshPhysicalMaterial({ color: '#f2a024', roughness: 0.42, metalness: 0.35, clearcoat: 0.6 }))

  const sky = keep(duskSky(1.15))
  add(sky.mesh)
  const floor = keep(wetFloor({ width: reach * 2 + 140, depth: 420, res: quality > 1 ? [820, 460] : [512, 300], fog: FOG, density }))
  floor.mesh.position.set(mid, 0, 60)
  add(floor.mesh)

  // Yard, lamps and cranes behind the stations
  const slots: Slot[] = []
  const deep = has.fleet ? -34 : -17
  for (let x = mid - reach - 8; x < mid + reach + 8; x += 13.4) {
    if (has.export && Math.abs(x - X.export) < 36) continue
    for (const [z, max] of [
      [deep, 2],
      [deep - 3.7, 4],
      [deep - 11, 5],
    ] as const) {
      const n = 1 + Math.floor(rnd() * max)
      for (let i = 0; i < n; i++) slots.push([x + (rnd() - 0.5) * 0.7, MINI.h / 2 + i * (MINI.h + 0.03), z, rnd() > 0.5, PAINTS[Math.floor(rnd() * PAINTS.length)]])
    }
  }
  add(keep(stacks(slots, 0.55)).group)
  add(keep(lamps(mid - reach + 6, mid + reach, 24, has.fleet ? -20 : -8.6)).group)
  add(keep(quayCranes(all ? [[-46, -66], [22, -72], [88, -66], [150, -72]] : [[mid - 34, -66], [mid + 20, -74]])).group)
  const motes = keep(dust(quality > 1 ? 460 : 220, [mid - reach, 0, -14], [reach * 2, 14, 34], rnd))
  motes.points.layers.set(DETAIL)
  add(motes.points)

  // Sky lane: containers gliding along two lit rails above the yard
  const mini = keep(miniContainer())
  mini.material.emissiveIntensity = 0.4
  const m4 = new THREE.Matrix4()
  const col = new THREE.Color()
  const laneN = all ? 18 : 11
  const lane = keep(new THREE.InstancedMesh(mini.geometry, mini.material, laneN))
  lane.frustumCulled = false
  for (let i = 0; i < laneN; i++) lane.setColorAt(i, col.set(PAINTS[(i * 5) % PAINTS.length]).multiplyScalar(0.8))
  const laneZ = has.fleet ? -30 : -25
  const laneY = has.fleet ? 26 : 17.5
  add(lane)
  const span = reach * 2 + 60
  mesh(merge([block(span, 0.1, 0.1, mid, laneY - 1.6, laneZ + 0.9), block(span, 0.1, 0.1, mid, laneY - 1.6, laneZ - 0.9)]), neon)
  const streaks = keep(new THREE.InstancedMesh(keep(new THREE.PlaneGeometry(1, 1)), keep(new THREE.MeshBasicMaterial({ map: haloTexture(), transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide })), 26))
  streaks.frustumCulled = false
  const runs = Array.from({ length: 26 }, (_, i) => ({ x: rnd() * span, y: i % 2 ? 0.12 + rnd() * 0.3 : laneY - 1.6, z: i % 2 ? -5 - rnd() * 6 : laneZ + (i % 4 ? 0.9 : -0.9), l: 6 + rnd() * 12, v: 9 + rnd() * 20 }))
  runs.forEach((_, i) => streaks.setColorAt(i, col.set(i % 3 === 0 ? '#ffb057' : '#38f0d6')))
  add(streaks)

  // ── Stations ──────────────────────────────────────────────────────────────
  const box = (color: string, accent?: string) => keep(buildContainer({ length: 12.19, height: 2.9, color, accent, highCube: true, overlay: true, label: '40 FT\nHIGH' }))
  const cargo: { id: 'import' | 'export' | 'empty'; model: ContainerModel; trio: [number, number, number, number] }[] = []
  if (has.import || trio) cargo.push({ id: 'import', model: box('#0b8784'), trio: [2, 1.5, 3, -0.42] })
  if (has.export || trio) cargo.push({ id: 'export', model: box('#dd5a17', '#ffffff'), trio: [5.5, 5.5, -4.5, -0.2] })
  if (has.empty || trio) cargo.push({ id: 'empty', model: box('#2257cf'), trio: [0.5, 9.4, -11, -0.66] })
  cargo.forEach((c) => add(c.model.group))
  const linings: THREE.MeshStandardMaterial[] = []
  cargo
    .find((c) => c.id === 'empty')
    ?.model.group.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined
      if (m?.name === 'lining' && !linings.includes(m)) {
        m.emissive.set('#dcecff')
        linings.push(m)
      }
    })

  const stations: [THREE.Object3D, number][] = []
  // Import: gantry crane lowering a container on its spreader
  let crane: { head: THREE.Group; ropes: THREE.Mesh } | null = null
  if (has.import) {
    const g = add(new THREE.Group())
    g.position.x = X.import
    const legs: THREE.BufferGeometry[] = []
    for (const x of [-9.4, 9.4]) {
      for (const z of [-5.6, 5.6]) legs.push(block(0.85, 14.4, 0.85, x, 7.2, z, 0.08), block(1.7, 0.9, 1.5, x, 0.55, z, 0.1))
      legs.push(block(0.7, 0.8, 11.2, x, 1.5, 0), block(0.95, 1.2, 12.4, x, 14.3, 0, 0.08))
    }
    mesh(merge(legs), amber, g)
    mesh(merge([block(20.4, 1.1, 0.8, 0, 15.2, -2.2, 0.06), block(20.4, 1.1, 0.8, 0, 15.2, 2.2, 0.06), block(3.4, 1.3, 5.4, 0, 16.2, 0, 0.12)]), steel, g)
    mesh(merge([block(19, 0.09, 0.09, 0, 14.6, 2.62), block(0.1, 12, 0.1, 9.86, 7.6, 5.6), block(0.1, 12, 0.1, -9.86, 7.6, 5.6), block(0.09, 0.09, 11, 9.9, 13.8, 0)]), neon, g)
    const head = add(new THREE.Group(), g)
    mesh(merge([block(12.2, 0.3, 0.5, 0, 0.42, 0, 0.05), block(0.4, 0.34, 2.5, -5.95, 0.3, 0, 0.04), block(0.4, 0.34, 2.5, 5.95, 0.3, 0, 0.04), block(2.6, 0.7, 1.7, 0, 0.85, 0, 0.08)]), amber, head)
    const ropes = mesh(merge([1, -1].flatMap((a) => [1, -1].map((b) => tube(0.035, 1, a * 1.1, 0.5, b * 0.7, 'y', 6)))), keep(new THREE.MeshStandardMaterial({ color: '#9fb4bf', metalness: 0.9, roughness: 0.3 })), g)
    // Landing pad
    const pad = mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), keep(new THREE.MeshBasicMaterial({ map: keep(padTexture()), color: '#19e5c4', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })), g)
    pad.scale.set(15, 1, 5.4)
    pad.position.y = 0.03
    for (const x of [-9.4, 9.4]) keep(add(glow('#ffb057', 3.4, x, 14.7, 5.8, 0.85), g).material)
    crane = { head, ropes }
    stations.push([g, X.import])
  }

  // Export: truck leaving a lit warehouse
  const truck = has.export ? keep(buildTruck({ stripe: '#ef6b1f' })) : null
  if (truck) {
    add(truck.group)
    const hall = keep(warehouse())
    hall.group.position.set(X.export + 2, 0, -11)
    add(hall.group)
    stations.push([hall.group, X.export], [truck.group, X.export])
    keep(add(glow('#ffb668', 30, X.export + 4, 3, -9, 0.2)).material)
  }

  // Empty: container on a lit turntable, doors opening
  if (has.empty) {
    const g = add(new THREE.Group())
    g.position.x = X.empty
    mesh(new THREE.CylinderGeometry(8.2, 8.5, 0.3, 72).translate(0, 0.15, 0), keep(new THREE.MeshStandardMaterial({ color: '#1b2f40', roughness: 0.78, metalness: 0.4 })), g)
    mesh(new THREE.TorusGeometry(8.24, 0.055, 8, 96).rotateX(-Math.PI / 2).translate(0, 0.31, 0), keep(new THREE.MeshBasicMaterial({ color: new THREE.Color('#5b9bff').multiplyScalar(2) })), g)
    const ring = mesh(new THREE.PlaneGeometry(23, 23).rotateX(-Math.PI / 2), keep(new THREE.MeshBasicMaterial({ map: haloTexture(), color: '#3f82ff', transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false })), g)
    ring.position.y = 0.04
    stations.push([g, X.empty])
  }

  // Fleet: builds the brand "T", runs in lanes, orbits, or winds into a helix
  const cells: [number, number, number][] = []
  if (has.fleet) {
    for (const z of [0, -2.6]) {
      for (const y of [4, 5, 6]) for (const x of [-1, 0, 1]) cells.push([x, y, z])
      for (const y of [0, 1, 2, 3]) cells.push([0, y, z])
    }
  }
  const fleet = has.fleet ? keep(new THREE.InstancedMesh(mini.geometry, mini.material, cells.length)) : null
  const paint = cells.map(([, y], i) => {
    const mark = new THREE.Color(y > 3 ? (y === 6 ? '#17c9b6' : y === 5 ? '#0ea497' : '#0b8784') : y > 1 ? '#0d5f86' : '#0b4470')
    const flow = new THREE.Color(['#0c9a92', '#e8641c', '#2a5fd0'][i % 3])
    return { mark, flow }
  })
  const chaos = cells.map(() => ({ p: new THREE.Vector3((rnd() - 0.5) * 90, 2 + rnd() * 34, -30 + rnd() * 40), r: new THREE.Euler(rnd() * 3, rnd() * 6, rnd() * 3), d: rnd() }))
  if (fleet) {
    fleet.frustumCulled = false
    paint.forEach((c, i) => fleet.setColorAt(i, c.mark))
    add(fleet)
  }

  // Lights that follow the subject
  const key = add(new THREE.DirectionalLight('#dff4ff', 1.55))
  add(key.target)
  const tones = { trio: new THREE.Color('#cdeef2'), import: new THREE.Color('#8ff0e2'), export: new THREE.Color('#ffd9b8'), empty: new THREE.Color('#9cc4ff') }
  const mood = all ? [tones.trio, tones.import, tones.export, tones.empty] : shots.map((_, n) => (has.fleet ? (n % 2 ? tones.trio : tones.import) : tones[trio ? 'trio' : (kind as 'import')]))
  const fill = add(new THREE.PointLight('#19e5c4', 120, 44, 1.7))
  const rimL = add(new THREE.PointLight('#ff9d4d', 220, 50, 1.7))

  const v = { pos: new THREE.Vector3(), look: new THREE.Vector3(), a: new THREE.Vector3(), b: new THREE.Vector3(), one: new THREE.Vector3(1, 1, 1), sway: new THREE.Vector2(), q: new THREE.Quaternion(), q2: new THREE.Quaternion(), e: new THREE.Euler() }
  let born = 0

  /** Position and turn of fleet container `n` in a formation at time `t`. */
  const pose = (f: Formation, n: number, t: number, p: THREE.Vector3, q: THREE.Quaternion) => {
    const count = cells.length
    if (f === 'mark') {
      const [cx, cy, cz] = cells[n]
      const breathe = Math.sin(t * 0.7 + n * 0.9) * 0.16
      p.set(cx * (MINI.l + 0.35), 2.2 + cy * (MINI.h + 0.22) + breathe * 0.4 + MINI.h / 2, cz + breathe * 2.2)
      q.identity()
    } else if (f === 'lanes') {
      // Three lanes, one per kind of movement
      const L = n % 3
      const wide = 112
      const x = ((((Math.floor(n / 3) / Math.ceil(count / 3)) * wide + t * (3 + L) * (L === 1 ? -1 : 1)) % wide) + wide) % wide
      p.set(x - wide / 2, 3.2 + L * 6.1 + Math.sin(t * 0.8 + n) * 0.25, -5 + L * 3.2)
      q.identity()
    } else if (f === 'orbit') {
      const a = (n / count) * Math.PI * 2 + t * 0.13
      const r = 19 + (n % 2) * 6
      p.set(Math.cos(a) * r, 9.5 + Math.sin(a * 2 + n) * 1.2 + (n % 3) * 3.1 - 3, Math.sin(a) * r * 0.72 - 4)
      q.setFromEuler(v.e.set(0, -a + Math.PI / 2, 0.12))
    } else {
      // Two strands winding around each other
      const x = ((Math.floor(n / 2) + 0.5) / Math.ceil(count / 2) - 0.5) * 104
      const a = x * 0.075 + t * 0.34 + (n % 2) * Math.PI
      p.set(x, 12.6 + Math.sin(a) * 8, -7 + Math.cos(a) * 8)
      q.setFromEuler(v.e.set(a * 0.5, Math.sin(a) * 0.42, Math.cos(a) * 0.36))
    }
  }

  const update = (f: WorldFrame, camera: THREE.PerspectiveCamera) => {
    const { t, dt } = f
    const aspect = f.w / f.h
    born += dt
    const s = Math.min(shots.length - 1, Math.max(0, f.s))
    const i = Math.min(shots.length - 1, Math.floor(s))
    const A = shots[i]
    const B = shots[Math.min(shots.length - 1, i + 1)]
    const k = smooth(s - i, 0.16, 0.84)
    const mix = (a: number, b: number) => a + (b - a) * k

    floor.u.uTime.value = t
    motes.points.position.set(Math.sin(t * 0.1) * 2, Math.sin(t * 0.21) * 0.5, 0)

    // Sky lane and light streaks
    const wrap = (x: number) => mid - span / 2 + (((x % span) + span) % span)
    for (let n = 0; n < laneN; n++) lane.setMatrixAt(n, m4.makeRotationY(0).setPosition(wrap((n / laneN) * span + (n % 2) * 3 + t * 3.4), laneY + Math.sin(t * 0.7 + n * 1.7) * 0.12, laneZ))
    lane.instanceMatrix.needsUpdate = true
    runs.forEach((r, n) => streaks.setMatrixAt(n, m4.makeScale(r.l, 0.12, 1).setPosition(wrap(r.x + t * r.v * (n % 5 === 0 ? -1 : 1)), r.y, r.z)))
    streaks.instanceMatrix.needsUpdate = true

    // Containers: from the opening trio to their own station
    const away = all ? smooth(s, 0.12, 0.8) : trio ? 0 : 1
    const hoist = 3.5 + Math.sin(t * 0.42) * 1.5
    const out = truckOffset(t)
    cargo.forEach((c, n) => {
      const g = c.model.group
      const [tx, ty, tz, tr] = c.trio
      const flight = Math.sin(away * Math.PI) * 9
      let yaw = 0
      if (c.id === 'import') v.b.set(X.import, hoist, 0)
      if (c.id === 'export') {
        v.b.set(X.export + out, BED, 0)
        yaw = Math.PI
      }
      if (c.id === 'empty') {
        v.b.set(X.empty, 0.32, 0)
        yaw = -0.2 + Math.sin(t * 0.22) * 0.42
      }
      v.a.set(X.trio + tx, ty + Math.sin(t * 0.8 + n * 2) * 0.22, tz)
      g.position.lerpVectors(v.a, v.b, away)
      g.position.y += flight * (0.6 + n * 0.25)
      g.rotation.set(Math.sin(t * 0.6 + n) * 0.022 * (1 - away), tr + Math.sin(t * 0.33 + n) * 0.1 + (yaw - tr - Math.sin(t * 0.33 + n) * 0.1) * away, Math.cos(t * 0.5 + n) * 0.02 * (1 - away))
      if (c.id === 'empty') {
        const door = (0.5 - 0.5 * Math.cos(Math.min(1, ((t * 0.09) % 1) * 1.6) * Math.PI * 2)) * away
        const open = kind === 'empty' ? 0.35 + 0.65 * smooth(born, 0.6, 2.8) * (0.72 + 0.28 * Math.sin(t * 0.5)) : Math.max(door, 0.55 * away)
        swingDoors(g, open * 0.95)
        // The open box is lit from inside
        for (const m of linings) m.emissiveIntensity = 0.5 * open
      }
    })
    if (crane) {
      crane.head.position.y = hoist + 2.92
      crane.ropes.position.y = hoist + 4
      crane.ropes.scale.y = Math.max(0.1, 15.4 - hoist - 4)
    }
    if (truck) {
      truck.group.position.set(X.export + out, 0, 0)
      truck.roll(out)
      truck.lights(0.9 + 0.1 * Math.sin(t * 3))
    }

    // Fleet formations
    if (fleet && plan) {
      const enter = Math.min(1, born / 3.4)
      const from = plan[i]
      const to = plan[Math.min(plan.length - 1, i + 1)]
      const turn = from === to ? 0 : smooth(s - i, 0.18, 0.82)
      for (let n = 0; n < cells.length; n++) {
        const c = chaos[n]
        const e0 = smooth(enter, c.d * 0.45, 0.55 + c.d * 0.45)
        pose(from, n, t, v.a, v.q2)
        v.pos.lerpVectors(c.p, v.a, e0)
        v.q.setFromEuler(c.r).slerp(v.q2, e0)
        const kn = smooth(turn, c.d * 0.35, 0.65 + c.d * 0.35)
        if (kn > 0) {
          pose(to, n, t, v.b, v.q2)
          v.pos.lerp(v.b, kn)
          v.q.slerp(v.q2, kn)
        }
        fleet.setMatrixAt(n, m4.compose(v.pos, v.q, v.one))
        const a = from === 'mark' ? 0 : 1
        fleet.setColorAt(n, col.copy(paint[n].mark).lerp(paint[n].flow, a + ((to === 'mark' ? 0 : 1) - a) * kn))
      }
      fleet.instanceMatrix.needsUpdate = true
      if (fleet.instanceColor) fleet.instanceColor.needsUpdate = true
    }

    // Camera
    const wideK = Math.pow(Math.max(1, 1.62 / aspect), 0.62)
    v.sway.x += (f.px * 1.1 - v.sway.x) * Math.min(1, dt * 2.2)
    v.sway.y += (f.py * 0.5 - v.sway.y) * Math.min(1, dt * 2.2)
    v.look.set(mix(A.look[0], B.look[0]), mix(A.look[1], B.look[1]), mix(A.look[2], B.look[2]))
    v.pos.set(mix(A.pos[0], B.pos[0]), mix(A.pos[1], B.pos[1]), mix(A.pos[2], B.pos[2]))
    // Pull back in the middle of a move so stations pass at a distance
    const travel = Math.abs(A.look[0] - B.look[0]) > 20 ? Math.sin(k * Math.PI) : 0
    v.pos.z += travel * 9
    v.pos.y += travel * 2.5
    const intro = 1 + 0.22 * Math.pow(1 - Math.min(1, born / 2.6), 3)
    v.pos.sub(v.look).multiplyScalar(wideK * intro).add(v.look)
    v.pos.x += v.sway.x + Math.sin(t * 0.19) * 0.9
    v.pos.y = Math.max(0.9, v.pos.y + v.sway.y + Math.sin(t * 0.27) * 0.25)
    camera.position.copy(v.pos)
    camera.lookAt(v.look)
    if (aspect > 1.1) camera.setViewOffset(f.w, f.h, -mix(A.side, B.side) * f.w, 0, f.w, f.h)
    else camera.setViewOffset(f.w, f.h, 0, mix(A.up, B.up) * f.h, f.w, f.h)

    // Skip what the camera cannot see: far stations cost draw calls twice (view and reflection)
    if (all) {
      for (const [o, x] of stations) o.visible = Math.abs(camera.position.x - x) < 84
      cargo.forEach((c) => (c.model.group.visible = Math.abs(camera.position.x - c.model.group.position.x) < 84))
    }
    sky.mesh.position.set(camera.position.x, 0, camera.position.z)
    key.position.set(v.look.x + 14, 18, 20)
    key.target.position.copy(v.look)
    const big = has.fleet ? 2.3 : trio ? 1.3 : 1
    fill.position.set(v.look.x - 7 * big, 4.5 * big, 8.5 * big)
    rimL.position.set(v.look.x + 6 * big, 7 * big, -7.5 * big)
    fill.color.copy(mood[i]).lerp(mood[Math.min(mood.length - 1, i + 1)], k)
    fill.intensity = 110 * big * big
    rimL.intensity = 200 * big * big
  }

  return { root, update, fog: new THREE.FogExp2(FOG, density), stages: shots.length, dispose }
}

/** Truck cycle: roll in, wait at the dock, pull out, repeat. */
function truckOffset(t: number) {
  const c = (t + 5) % 24
  if (c < 5) return -58 * Math.pow(1 - c / 5, 3)
  if (c < 18.5) return 0
  return 58 * Math.pow((c - 18.5) / 5.5, 3)
}

function padTexture() {
  const [c, g] = makeCanvas(512, 184)
  g.strokeStyle = '#fff'
  g.lineWidth = 5
  g.shadowColor = '#fff'
  g.shadowBlur = 14
  g.strokeRect(22, 22, 468, 140)
  g.lineWidth = 11
  for (const [x, y, a, b] of [
    [22, 22, 1, 1],
    [490, 22, -1, 1],
    [22, 162, 1, -1],
    [490, 162, -1, -1],
  ]) {
    g.beginPath()
    g.moveTo(x + a * 46, y)
    g.lineTo(x, y)
    g.lineTo(x, y + b * 40)
    g.stroke()
  }
  return texture(c)
}
