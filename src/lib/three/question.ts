import * as THREE from 'three'

/** Chunky, bevelled question mark built from swept curves (no font file needed). */
export function buildQuestionMark() {
  const group = new THREE.Group()
  const trash: { dispose: () => void }[] = []
  const keep = <T extends { dispose: () => void }>(x: T) => (trash.push(x), x)
  const mat = keep(new THREE.MeshPhysicalMaterial({ color: '#00897b', metalness: 0.2, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.08, sheen: 0.3 }))
  const half = 0.27
  const line: [number, number][] = []
  for (let i = 0; i <= 26; i++) {
    const a = Math.PI * 0.97 - (i / 26) * Math.PI * 1.36
    line.push([Math.cos(a) * 0.68, 1.55 + Math.sin(a) * 0.68])
  }
  const end = line[line.length - 1]
  const c = new THREE.CubicBezierCurve(new THREE.Vector2(...end), new THREE.Vector2(end[0] - 0.24, end[1] - 0.22), new THREE.Vector2(0, 0.86), new THREE.Vector2(0, 0.42))
  c.getPoints(14).slice(1).forEach((p) => line.push([p.x, p.y]))
  const L: THREE.Vector2[] = []
  const R: THREE.Vector2[] = []
  line.forEach((p, i) => {
    const a = line[Math.max(0, i - 1)]
    const b = line[Math.min(line.length - 1, i + 1)]
    const l = Math.hypot(b[0] - a[0], b[1] - a[1])
    const n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]
    L.push(new THREE.Vector2(p[0] + n[0] * half, p[1] + n[1] * half))
    R.push(new THREE.Vector2(p[0] - n[0] * half, p[1] - n[1] * half))
  })
  const shape = new THREE.Shape([...L, ...R.reverse()])
  const opt = { depth: 0.34, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.07, bevelSegments: 8, curveSegments: 32 }
  const g = keep(new THREE.ExtrudeGeometry(shape, opt))
  g.translate(0, 0, -0.17)
  group.add(new THREE.Mesh(g, mat))
  const dot = new THREE.Shape()
  dot.absarc(0, -0.16, 0.27, 0, Math.PI * 2, false)
  const dg = keep(new THREE.ExtrudeGeometry(dot, { ...opt, curveSegments: 40 }))
  dg.translate(0, 0, -0.17)
  group.add(new THREE.Mesh(dg, mat))
  group.traverse((o) => ((o as THREE.Mesh).castShadow = true))
  return { group, dispose: () => trash.forEach((t) => t.dispose()) }
}

export function buildSpeechBubble() {
  const group = new THREE.Group()
  const trash: { dispose: () => void }[] = []
  const keep = <T extends { dispose: () => void }>(x: T) => (trash.push(x), x)
  const s = new THREE.Shape()
  const [w, h, r] = [1.15, 0.74, 0.2]
  s.moveTo(-w / 2 + r, -h / 2)
  s.lineTo(-0.2, -h / 2)
  s.lineTo(-0.34, -h / 2 - 0.24)
  s.lineTo(0.08, -h / 2)
  s.lineTo(w / 2 - r, -h / 2)
  s.absarc(w / 2 - r, -h / 2 + r, r, -Math.PI / 2, 0, false)
  s.lineTo(w / 2, h / 2 - r)
  s.absarc(w / 2 - r, h / 2 - r, r, 0, Math.PI / 2, false)
  s.lineTo(-w / 2 + r, h / 2)
  s.absarc(-w / 2 + r, h / 2 - r, r, Math.PI / 2, Math.PI, false)
  s.lineTo(-w / 2, -h / 2 + r)
  s.absarc(-w / 2 + r, -h / 2 + r, r, Math.PI, Math.PI * 1.5, false)
  const g = keep(new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: true, bevelSize: 0.035, bevelThickness: 0.035, bevelSegments: 6, curveSegments: 20 }))
  group.add(new THREE.Mesh(g, keep(new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.1 }))))
  const dm = keep(new THREE.MeshPhysicalMaterial({ color: '#ffad32', roughness: 0.25, clearcoat: 1 }))
  const dg = keep(new THREE.SphereGeometry(0.075, 24, 18))
  ;[-0.26, 0, 0.26].forEach((x) => {
    const m = new THREE.Mesh(dg, dm)
    m.position.set(x, 0, 0.16)
    group.add(m)
  })
  return { group, dispose: () => trash.forEach((t) => t.dispose()) }
}
