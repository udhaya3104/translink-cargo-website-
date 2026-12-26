import * as THREE from 'three'
import { brandTexture, buildContainer, drawMark } from './container'
import { buildDevice } from './devices'
import { duskSky, wetFloor } from './floor'
import { bin, block, DETAIL, glow, haloTexture, makeCanvas, merge, ramp, smooth, texture, track } from './kit'
import { MINI, PAINTS } from './mini'
import { dust, lamps, quayCranes, seeded, stacks, warehouse, type Slot } from './scenery'
import { BED, buildTruck } from './truck'

/** Positions along the road (metres). */
const GATE = 25
const DOCK = 58
const END = 116
const LEN = 12.19
const HIGH = 2.9
const FOG = '#0b2436'
const DENSITY = 0.0115

const boxPath = track([
  [0, -0.6],
  [0.05, 0.4],
  [0.22, 12.4],
  [0.29, 15.5],
  [0.46, 36],
  [0.53, 39.5],
  [0.69, DOCK],
  [1, DOCK],
])
/** Camera: offset from the subject, then look-at offset. */
const shots = track([
  [0, 21, 2.6, 15, 3.4, 3.9, 0],
  [0.12, 19.5, 2.2, 15.6, 1.4, 3.3, 0],
  [0.24, 19, 2.8, 15.5, 1.8, 3.3, 0],
  [0.36, 18.5, 3.4, 17, 1.4, 3.6, 0],
  [0.48, 24, 3.6, 17, 5.2, 3.2, 0],
  [0.6, 36, 2.7, 16.5, 13, 3.0, 0],
  [0.72, 24, 2.0, 14.5, 6.4, 2.8, 0],
  [0.82, 19.5, 1.35, 9.8, 3.2, 2.35, 0],
  [0.91, 19, 2.8, 15.5, 1.6, 3.2, -1],
  [1, 17.5, 5.6, 27, 0.6, 4.5, -4],
])
/** Sideways shift of the picture on wide screens, to keep the caption side calm. */
const shift = track([
  [0, 0.1],
  [0.25, 0.09],
  [0.38, 0.03],
  [0.55, 0.05],
  [0.75, 0.05],
  [1, 0.03],
])

function reviewPanel() {
  const [c, g] = makeCanvas(640, 760)
  const t = texture(c)
  const rows = ['Route', 'Dates', 'Container size', 'Cargo details']
  let last = -1
  const draw = (k: number) => {
    const n = Math.floor(k * rows.length + 0.001)
    if (n === last) return
    last = n
    g.clearRect(0, 0, 640, 760)
    const bg = g.createLinearGradient(0, 0, 640, 760)
    bg.addColorStop(0, 'rgba(14,74,98,.94)')
    bg.addColorStop(1, 'rgba(4,24,43,.96)')
    g.fillStyle = bg
    g.beginPath()
    g.roundRect(6, 6, 628, 748, 46)
    g.fill()
    g.lineWidth = 5
    g.strokeStyle = 'rgba(80,245,220,.75)'
    g.stroke()
    drawMark(g, 52, 48, 0.8, '#6ff8e3', '#20d8c2', '#0b9e90')
    g.fillStyle = '#fff'
    g.font = '800 50px Manrope, Arial, sans-serif'
    g.fillText('Booking review', 156, 104)
    rows.forEach((r, i) => {
      const y = 170 + i * 116
      const ok = i < n
      g.fillStyle = ok ? 'rgba(25,229,196,.17)' : 'rgba(255,255,255,.07)'
      g.beginPath()
      g.roundRect(44, y, 552, 96, 24)
      g.fill()
      g.fillStyle = '#f2fbfb'
      g.font = '700 40px Manrope, Arial, sans-serif'
      g.fillText(r, 78, y + 62)
      g.beginPath()
      g.arc(540, y + 48, 27, 0, 7)
      g.fillStyle = ok ? '#19e5c4' : 'rgba(255,255,255,.16)'
      g.fill()
      if (ok) {
        g.strokeStyle = '#03202c'
        g.lineWidth = 8
        g.lineCap = g.lineJoin = 'round'
        g.beginPath()
        g.moveTo(527, y + 49)
        g.lineTo(537, y + 59)
        g.lineTo(554, y + 38)
        g.stroke()
      }
    })
    g.fillStyle = 'rgba(255,255,255,.14)'
    g.beginPath()
    g.roundRect(44, 668, 552, 26, 13)
    g.fill()
    g.fillStyle = n === rows.length ? '#19e5c4' : '#ffad32'
    g.beginPath()
    g.roundRect(44, 668, Math.max(26, (552 * n) / rows.length), 26, 13)
    g.fill()
    t.needsUpdate = true
  }
  draw(0)
  return { t, draw }
}

export interface JourneyFrame {
  p: number
  t: number
  dt: number
  aspect: number
  px: number
  py: number
  w: number
  h: number
}

export function buildJourney(tex: { customer: THREE.Texture; driver: THREE.Texture }, quality: 1 | 2) {
  const { keep, dispose } = bin()
  const root = new THREE.Group()
  const add = <T extends THREE.Object3D>(o: T, to: THREE.Object3D = root) => (to.add(o), o)
  const mesh = (g: THREE.BufferGeometry, m: THREE.Material, to: THREE.Object3D = root) => add(new THREE.Mesh(keep(g), m), to)

  const steel = keep(new THREE.MeshStandardMaterial({ color: '#2b4152', roughness: 0.42, metalness: 0.7 }))
  const neon = keep(new THREE.MeshBasicMaterial({ color: new THREE.Color('#19e5c4').multiplyScalar(1.9) }))

  const sky = keep(duskSky())
  root.add(sky.mesh)
  const floor = keep(wetFloor({ width: 330, depth: 190, res: quality > 1 ? [820, 460] : [512, 300], fog: FOG, density: DENSITY }))
  floor.mesh.position.set(58, 0, -30)
  root.add(floor.mesh)

  // ── 1 · The phone the booking comes out of ────────────────────────────────
  const phone = keep(buildDevice({ w: 4.25, h: 9.05, d: 0.42, r: 0.66, bezel: 0.15, metal: '#6d7f8a', screen: tex.customer }))
  phone.group.position.set(-0.24, 4.62, 0)
  phone.group.rotation.y = Math.PI / 2
  phone.screen.color.setScalar(0.72)
  root.add(phone.group)
  const portal = keep(
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uT: { value: 0 }, uK: { value: 1 } },
      vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: `varying vec2 vP; uniform float uT, uK;
        float box(vec2 p, vec2 b){ vec2 d = abs(p) - b; return length(max(d,0.)) + min(max(d.x,d.y),0.); }
        void main(){ float d = box(vP, vec2(1.22,1.45));
          float rim = exp(-abs(d)*9.) * 1.5 + exp(-max(d,0.)*2.2) * .55 * step(0.,d);
          float rip = smoothstep(.12,0.,abs(fract(d*.9 - uT*.55) - .5)) * exp(-max(d,0.)*1.9) * step(0.,d) * .5;
          float fade = smoothstep(1.98,1.6,abs(vP.x));
          gl_FragColor = vec4(vec3(.10,.95,.80) * (rim * .62 + rip * .6) * uK * fade, 1.); }`,
    }),
  )
  const pm = mesh(new THREE.PlaneGeometry(3.95, 5.6), portal)
  pm.rotation.y = Math.PI / 2
  pm.position.set(0.005, BED + 0.35 + HIGH / 2, 0)

  // ── The container: hologram before the gate, painted steel after it ───────
  const cargo = add(new THREE.Group())
  const solid = keep(buildContainer({ length: LEN, height: HIGH, highCube: true, branded: false, label: '40 FT\nHIGH' }))
  solid.group.rotation.y = Math.PI
  cargo.add(solid.group)
  const cut = new THREE.Plane(new THREE.Vector3(1, 0, 0), -GATE)
  const solidMats = new Set<THREE.Material>()
  solid.group.traverse((o) => {
    const m = (o as THREE.Mesh).material as THREE.Material | undefined
    if (m) solidMats.add(m)
  })
  solidMats.forEach((m) => (m.clippingPlanes = [cut]))
  const letters = brandTexture()
  const decal = keep(new THREE.MeshStandardMaterial({ map: letters, transparent: true, emissive: '#ffffff', emissiveMap: letters, emissiveIntensity: 0.42, roughness: 0.45, clippingPlanes: [cut], polygonOffset: true, polygonOffsetFactor: -2 }))
  const dg0 = keep(new THREE.PlaneGeometry(10.2, 2.23))
  for (const s of [1, -1]) {
    const d = add(new THREE.Mesh(dg0, decal), cargo)
    d.position.set(0, HIGH / 2 + 0.03, s * 1.226)
    if (s < 0) d.rotation.y = Math.PI
  }
  const holoU = { uT: { value: 0 }, uFrom: { value: 0 }, uTo: { value: GATE }, uK: { value: 1 }, uMap: { value: letters } }
  const holo = keep(
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: holoU,
      vertexShader: `varying vec3 vL, vW, vN, vV; void main(){ vL = position; vec4 w = modelMatrix * vec4(position,1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `varying vec3 vL, vW, vN, vV; uniform float uT, uFrom, uTo, uK; uniform sampler2D uMap;
        void main(){ if (vW.x < uFrom || vW.x > uTo) discard;
          float f = pow(1. - abs(dot(normalize(vN), normalize(vV))), 2.);
          float side = step(.5, abs(vN.z)) + step(.5, abs(vN.y));
          float rib = side * smoothstep(.36, .5, abs(fract(vL.x / .54) - .5));
          float scan = .5 + .5 * sin(vL.y * 40. - uT * 5.);
          float sweep = smoothstep(.1, 0., abs(fract(vL.x * .07 - uT * .28) - .5));
          float hot = exp(-(uTo - vW.x) * 1.6) + exp(-(vW.x - uFrom) * 2.4) * .5;
          vec2 q = vec2(vL.x * sign(vN.z) / 10.2 + .5, (vL.y - 1.48) / 2.23 + .5);
          float t = 0.;
          if (abs(vN.z) > .5 && q.x > 0. && q.x < 1. && q.y > 0. && q.y < 1.) t = texture2D(uMap, q).a;
          vec3 base = mix(vec3(.004,.10,.13), vec3(.01,.30,.32), f) + vec3(.0,.03,.035) * scan;
          vec3 glowC = vec3(.10,.90,.78);
          vec3 c = base + glowC * (rib * .16 + f * .28 + sweep * .16 + hot * .9 + t * .75);
          gl_FragColor = vec4(c * uK, clamp(.62 + f * .2 + t * .3 + hot * .3, 0., .96));
          #include <colorspace_fragment>
        }`,
    }),
  )
  const hb = new THREE.BoxGeometry(LEN, HIGH, 2.44)
  hb.translate(0, HIGH / 2, 0)
  mesh(hb, holo, cargo)
  const lines = keep(new THREE.LineBasicMaterial({ color: '#7dffe9', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, clippingPlanes: [new THREE.Plane(new THREE.Vector3(-1, 0, 0), GATE), new THREE.Plane(new THREE.Vector3(1, 0, 0), 0)] }))
  const wire: number[] = []
  const eg = new THREE.EdgesGeometry(hb)
  wire.push(...(eg.attributes.position.array as Float32Array))
  eg.dispose()
  for (let i = 1; i < 22; i++) {
    const x = -LEN / 2 + (i * LEN) / 22
    for (const z of [1.22, -1.22]) wire.push(x, 0.12, z, x, HIGH - 0.12, z)
    wire.push(x, HIGH, 1.22, x, HIGH, -1.22)
  }
  const wg = keep(new THREE.BufferGeometry())
  wg.setAttribute('position', new THREE.Float32BufferAttribute(wire, 3))
  add(new THREE.LineSegments(wg, lines), cargo)
  // Bright seam where the hologram turns into steel
  const seam = keep(
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: { uK: { value: 0 } },
      vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: 'varying vec2 vP; uniform float uK; void main(){ vec2 d = abs(vP) - vec2(1.22,1.45); float s = length(max(d,0.)) + min(max(d.x,d.y),0.); gl_FragColor = vec4(vec3(.45,1.,.9) * (exp(-abs(s)*16.)*2. + exp(-abs(s)*3.)*.45) * uK, 1.); }',
    }),
  )
  const sm = mesh(new THREE.PlaneGeometry(4.4, 4.9), seam)
  sm.rotation.y = Math.PI / 2

  // ── 2 · Review gate ───────────────────────────────────────────────────────
  const gate = add(new THREE.Group())
  gate.position.x = GATE
  const gp: THREE.BufferGeometry[] = []
  const gn: THREE.BufferGeometry[] = []
  for (const s of [1, -1]) {
    gp.push(block(1.1, 6.5, 0.62, 0, 3.25, s * 2.85, 0.1), block(1.7, 0.3, 1.2, 0, 0.15, s * 2.95, 0.05), block(0.5, 1.1, 0.2, 0.2, 1.7, s * 3.24, 0.05))
    gn.push(block(0.1, 5.6, 0.06, 0.4, 3.1, s * 2.52), block(0.1, 5.6, 0.06, -0.4, 3.1, s * 2.52), block(0.06, 5.2, 0.05, 0.56, 3.2, s * 2.86))
  }
  gp.push(block(1.1, 0.75, 6.4, 0, 6.72, 0, 0.12))
  gn.push(block(0.1, 0.06, 5, 0.4, 6.32, 0), block(0.1, 0.06, 5, -0.4, 6.32, 0), block(0.05, 0.05, 5.7, 0.56, 6.72, 0))
  mesh(merge(gp), steel, gate)
  mesh(merge(gn), neon, gate)
  const curtain = keep(
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: { uT: { value: 0 }, uK: { value: 0.4 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: `varying vec2 vUv; uniform float uT, uK;
        void main(){ float y = fract(uT * .22); y = abs(y * 2. - 1.);
          float s = exp(-abs(vUv.y - y) * 60.) * 1.1 + exp(-abs(vUv.y - y) * 9.) * .24;
          float g = (smoothstep(.9,1.,abs(fract(vUv.x*24.)-.5)*2.) + smoothstep(.9,1.,abs(fract(vUv.y*27.)-.5)*2.)) * .10;
          float e = pow(abs(vUv.x - .5) * 2., 6.) * .4;
          gl_FragColor = vec4(vec3(.1,.92,.78) * (s + g + e + .03) * uK, 1.); }`,
    }),
  )
  const cm = mesh(new THREE.PlaneGeometry(5, 6.2), curtain, gate)
  cm.rotation.y = Math.PI / 2
  cm.position.y = 3.15
  const panel = reviewPanel()
  keep(panel.t)
  const pmat = keep(new THREE.MeshBasicMaterial({ map: panel.t, transparent: true, toneMapped: false, side: THREE.DoubleSide, fog: false }))
  const board = mesh(new THREE.PlaneGeometry(3.7, 4.4), pmat)
  board.position.set(GATE + 2.3, 7.3, -4.5)
  board.rotation.y = 0.74

  // ── 3 · Truck and the driver's phone ──────────────────────────────────────
  const truck = keep(buildTruck())
  root.add(truck.group)
  const dphone = keep(buildDevice({ w: 1.9, h: 4.05, d: 0.2, r: 0.3, bezel: 0.07, metal: '#7a6d5c', screen: tex.driver }))
  root.add(dphone.group)
  const [rc, rg] = makeCanvas(256, 256)
  rg.strokeStyle = '#fff'
  rg.lineWidth = 7
  rg.shadowColor = '#fff'
  rg.shadowBlur = 12
  rg.beginPath()
  rg.arc(128, 128, 106, 0, 7)
  rg.stroke()
  const ringT = keep(texture(rc))
  const rings = [0, 1, 2].map(() => {
    const m = keep(new THREE.SpriteMaterial({ map: ringT, color: '#ffb84d', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }))
    return add(new THREE.Sprite(m))
  })

  // ── 4 · Warehouse with lit bays and a destination pin ─────────────────────
  const house = add(keep(warehouse()).group)
  house.position.set(END + 2, 0, -9)
  // Pin
  const pin = add(new THREE.Group())
  const pinMat = keep(new THREE.MeshPhysicalMaterial({ color: '#16dcc0', emissive: '#0fae9c', emissiveIntensity: 0.85, roughness: 0.2, metalness: 0.2, clearcoat: 1 }))
  const drop = new THREE.LatheGeometry(
    Array.from({ length: 26 }, (_, i) => {
      const k = i / 25
      const a = -0.62 + k * (Math.PI / 2 + 0.62)
      return k < 0.02 ? new THREE.Vector2(0, -2.35) : new THREE.Vector2(Math.max(0, Math.cos(a) * 1.25), Math.sin(a) * 1.25)
    }),
    40,
  )
  mesh(drop, pinMat, pin)
  const hole = mesh(new THREE.SphereGeometry(0.56, 24, 18), keep(new THREE.MeshStandardMaterial({ color: '#f4fffd', emissive: '#ffffff', emissiveIntensity: 0.6 })), pin)
  hole.position.z = 0.88
  const pinHalo = add(glow('#19e5c4', 9, 0, 0, -0.4, 0.5), pin)
  keep(pinHalo.material)
  const hits = [0, 1].map(() => {
    const m = keep(new THREE.MeshBasicMaterial({ map: ringT, color: '#19e5c4', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }))
    const r = mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), m)
    r.position.set(END + 10.5, 0.04, 4.6)
    return r
  })

  // ── The yard around the road ──────────────────────────────────────────────
  const rnd = seeded(11)
  const slots: Slot[] = []
  for (let x = -34; x < 92; x += 13.4)
    for (const [z, max] of [
      [-13.5, 3],
      [-17.2, 4],
      [-24, 5],
    ] as const) {
      const n = 1 + Math.floor(rnd() * max)
      for (let i = 0; i < n; i++) slots.push([x + (rnd() - 0.5) * 0.7, MINI.h / 2 + i * (MINI.h + 0.03), z, rnd() <= 0.5, PAINTS[Math.floor(rnd() * PAINTS.length)]])
    }
  for (let i = 0; i < 8; i++) slots.push([-26 - (i % 4) * 13, MINI.h / 2 + (i > 3 ? MINI.h : 0), 9 + (i % 2) * 3, false, PAINTS[i]])
  add(keep(stacks(slots)).group)
  add(keep(lamps(-16, 150)).group)
  add(keep(quayCranes([[-8, -62], [34, -70], [78, -64]])).group)
  const motes = keep(dust(quality > 1 ? 420 : 200, [-20, 0, -14], [160, 11, 26], rnd))
  motes.points.layers.set(DETAIL)
  add(motes.points)
  const m4 = new THREE.Matrix4()
  const col = new THREE.Color()

  // Speed streaks beside the truck
  const streaks = keep(new THREE.InstancedMesh(keep(new THREE.PlaneGeometry(1, 1)), keep(new THREE.MeshBasicMaterial({ map: haloTexture(), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide })), 36))
  streaks.frustumCulled = false
  const lanes = Array.from({ length: 36 }, (_, i) => ({ x: rnd() * 60 - 40, y: 0.25 + rnd() * 5, z: i % 3 ? -2.6 - rnd() * 3.6 : 2.2 + rnd() * 2.2, l: 4 + rnd() * 9, v: 0.8 + rnd() * 1.4 }))
  lanes.forEach((_, i) => streaks.setColorAt(i, col.set(i % 4 === 0 ? '#ffb057' : '#38f0d6')))
  root.add(streaks)

  // Lights that travel with the subject
  const key = add(new THREE.DirectionalLight('#dff4ff', 1.5))
  key.position.set(14, 16, 18)
  const fill = add(new THREE.PointLight('#19e5c4', 90, 34, 1.7))
  const rim = add(new THREE.PointLight('#ff9d4d', 160, 40, 1.7))
  add(key.target)

  const cam = { pos: new THREE.Vector3(), look: new THREE.Vector3(), sway: new THREE.Vector2() }
  let travelled = 0

  const update = (f: JourneyFrame, camera: THREE.PerspectiveCamera) => {
    const { p, t, dt, aspect } = f
    const cx = boxPath(p)[0]
    const go = ramp(p, 0.755, 0.985)
    const drive = (go * go * go * (go * (go * 6 - 15) + 10)) * (END - DOCK)
    const land = smooth(p, 0.665, 0.715)
    const bob = (1 - smooth(p, 0.6, 0.66)) * Math.sin(t * 1.5) * 0.05
    const rumble = Math.sin(go * Math.PI) * Math.sin(t * 31) * 0.006
    cargo.position.set(cx + drive, BED + (1 - land) * 0.35 + bob + rumble, 0)
    truck.group.position.set(DOCK + drive, rumble, 0)
    truck.roll(drive)
    const accept = smooth(p, 0.56, 0.62)
    truck.lights(accept * (0.9 + 0.1 * Math.sin(t * 3)))

    // Hologram and gate
    const front = cx + LEN / 2
    const inGate = front > GATE - 0.2 && cx - LEN / 2 < GATE
    holoU.uT.value = portal.uniforms.uT.value = curtain.uniforms.uT.value = floor.u.uTime.value = t
    lines.opacity = 0.62 + Math.sin(t * 2.4) * 0.12
    portal.uniforms.uK.value = (1 - smooth(p, 0.19, 0.25)) * (0.85 + Math.sin(t * 2.6) * 0.15)
    seam.uniforms.uK.value += ((inGate ? 1 : 0) - seam.uniforms.uK.value) * Math.min(1, dt * 9)
    sm.position.set(GATE, cargo.position.y + HIGH / 2, 0)
    curtain.uniforms.uK.value = 0.55 + smooth(p, 0.2, 0.3) * 0.75 * (1 - smooth(p, 0.5, 0.58))
    solid.group.visible = front > GATE - 0.1
    panel.draw(ramp(p, 0.3, 0.47))
    const pb = smooth(p, 0.2, 0.28) * (1 - smooth(p, 0.54, 0.6))
    pmat.opacity = pb
    board.visible = pb > 0.01
    board.scale.setScalar(0.85 + pb * 0.15)
    board.position.y = 7.3 + Math.sin(t * 0.9) * 0.08
    floor.u.uPath.value.set(0.2, DOCK - 6.4, 1 - smooth(p, 0.7, 0.78))

    // Driver's phone: appears with the offer, leaves when the truck pulls out
    const dk = smooth(p, 0.5, 0.57) * (1 - smooth(p, 0.755, 0.8))
    dphone.group.visible = dk > 0.01
    dphone.group.scale.setScalar(Math.max(0.001, dk * (1 + Math.sin(ramp(p, 0.5, 0.6) * Math.PI) * 0.06)))
    dphone.group.position.set(DOCK + 12.2, 3.5 + Math.sin(t * 1.1) * 0.07, -3.4)
    dphone.group.rotation.set(-0.04, 0.62 + Math.sin(t * 0.6) * 0.05 + (1 - dk) * 1.6, 0.03)
    rings.forEach((r, i) => {
      const k = (t * 0.55 + i / 3) % 1
      r.position.copy(dphone.group.position)
      r.scale.setScalar(3.2 + k * 6)
      r.material.opacity = (1 - k) * 0.55 * dk
    })

    // Arrival
    const arr = ramp(p, 0.93, 0.99)
    const fall = arr < 1 ? arr * arr : 1
    const bounce = Math.sin(ramp(p, 0.985, 1) * Math.PI) * 0.35
    pin.visible = arr > 0
    pin.position.set(END + 10.5, 24 - fall * 14.6 + bounce + Math.sin(t * 1.3) * 0.1, 0.5)
    pin.scale.setScalar(1.28)
    pin.rotation.y = 0.55 + Math.sin(t * 0.8) * 0.4 + (1 - arr) * 5
    hits.forEach((h, i) => {
      const k = (t * 0.4 + i / 2) % 1
      h.scale.setScalar(3 + k * 13)
      ;(h.material as THREE.MeshBasicMaterial).opacity = arr >= 0.98 ? (1 - k) * 0.5 : 0
    })

    // Streaks
    const speed = Math.sin(go * Math.PI)
    travelled += dt * (4 + speed * 60)
    const sMat = streaks.material as THREE.MeshBasicMaterial
    sMat.opacity = speed * 0.5
    streaks.visible = speed > 0.02
    if (streaks.visible) {
      const bx = cargo.position.x
      lanes.forEach((l, i) => {
        const x = bx + 26 - ((((travelled * l.v - l.x) % 60) + 60) % 60)
        m4.makeScale(l.l * (0.5 + speed), 0.05, 1).setPosition(x, l.y, l.z)
        streaks.setMatrixAt(i, m4)
      })
      streaks.instanceMatrix.needsUpdate = true
    }
    motes.points.position.set(Math.sin(t * 0.09) * 2, Math.sin(t * 0.2) * 0.5, 0)

    // Camera
    const s = shots(p)
    const wide = Math.pow(Math.max(1, 1.62 / aspect), 0.68)
    if (aspect > 1.2) camera.setViewOffset(f.w, f.h, -shift(p)[0] * f.w, 0, f.w, f.h)
    else camera.setViewOffset(f.w, f.h, 0, f.h * 0.035, f.w, f.h)
    cam.sway.x += (f.px * 0.9 - cam.sway.x) * Math.min(1, dt * 2.5)
    cam.sway.y += (f.py * 0.4 - cam.sway.y) * Math.min(1, dt * 2.5)
    const sx = cargo.position.x
    cam.look.set(sx + s[3], s[4], s[5])
    cam.pos.set(sx + s[3] + (s[0] - s[3]) * wide, s[4] + (s[1] - s[4]) * wide + Math.sin(t * 0.35) * 0.08, (s[2] - s[5]) * wide + s[5])
    cam.pos.x += cam.sway.x + Math.sin(t * 0.27) * 0.18
    cam.pos.y = Math.max(0.7, cam.pos.y + cam.sway.y)
    camera.position.copy(cam.pos)
    camera.lookAt(cam.look)

    sky.mesh.position.set(camera.position.x, 0, camera.position.z)
    key.position.set(sx + 14, 16, 18)
    key.target.position.set(sx, 1, 0)
    fill.position.set(sx - 5, 3.4, 7.5)
    rim.position.set(sx + 3, 6, -8)
  }

  return { root, update, fog: new THREE.FogExp2(FOG, DENSITY), dispose }
}
