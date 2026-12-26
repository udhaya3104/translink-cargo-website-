import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

export interface DeviceModel {
  group: THREE.Group
  screen: THREE.MeshBasicMaterial
  dispose: () => void
}

function roundedShape(w: number, h: number, r: number) {
  const s = new THREE.Shape()
  const [x, y] = [-w / 2, -h / 2]
  s.moveTo(x + r, y)
  s.lineTo(x + w - r, y)
  s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false)
  s.lineTo(x + w, y + h - r)
  s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false)
  s.lineTo(x + r, y + h)
  s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false)
  s.lineTo(x, y + r)
  s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false)
  return s
}

function face(w: number, h: number, r: number) {
  const g = new THREE.ShapeGeometry(roundedShape(w, h, r), 18)
  const p = g.attributes.position
  const uv = g.attributes.uv
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5)
  return g
}

/** Phone (default) or tablet with a metal band, glass and a live screen material. */
export function buildDevice(o: { w?: number; h?: number; d?: number; r?: number; bezel?: number; metal?: string; screen?: THREE.Texture | null } = {}): DeviceModel {
  const { w = 0.76, h = 1.58, d = 0.088, r = 0.125, bezel = 0.028, metal = '#5b5f66', screen = null } = o
  const group = new THREE.Group()
  const trash: { dispose: () => void }[] = []
  const keep = <T extends { dispose: () => void }>(x: T) => (trash.push(x), x)
  const bevel = 0.014
  const body = keep(new THREE.ExtrudeGeometry(roundedShape(w - bevel * 2, h - bevel * 2, r - bevel), { depth: d - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 5, curveSegments: 24 }))
  body.translate(0, 0, -d / 2 + bevel)
  const band = keep(new THREE.MeshPhysicalMaterial({ color: metal, metalness: 1, roughness: 0.24, clearcoat: 0.4 }))
  group.add(new THREE.Mesh(body, band))
  const glass = keep(new THREE.MeshPhysicalMaterial({ color: '#05070a', metalness: 0.2, roughness: 0.12, clearcoat: 1 }))
  const front = new THREE.Mesh(keep(face(w - 0.014, h - 0.014, r - 0.007)), glass)
  front.position.z = d / 2 + 0.0006
  group.add(front)
  const back = new THREE.Mesh(front.geometry, keep(new THREE.MeshPhysicalMaterial({ color: '#1b2430', metalness: 0.4, roughness: 0.35, clearcoat: 0.6 })))
  back.rotation.y = Math.PI
  back.position.z = -d / 2 - 0.0006
  group.add(back)
  const sm = keep(new THREE.MeshBasicMaterial({ map: screen, color: screen ? '#ffffff' : '#0b2036', toneMapped: false }))
  const sg = keep(face(w - bezel * 2, h - bezel * 2, r - bezel * 0.8))
  const sc = new THREE.Mesh(sg, sm)
  sc.position.z = d / 2 + 0.0018
  group.add(sc)
  // Soft reflection across the glass
  const sheen = new THREE.Mesh(sg, keep(new THREE.MeshPhysicalMaterial({ transparent: true, opacity: 0.1, metalness: 0, roughness: 0.05, clearcoat: 1, color: '#ffffff', depthWrite: false })))
  sheen.position.z = d / 2 + 0.003
  group.add(sheen)
  const btn = (x: number, y: number, l: number) => {
    const m = new THREE.Mesh(keep(new RoundedBoxGeometry(0.014, l, d * 0.34, 2, 0.005)), band)
    m.position.set(x, y, 0)
    group.add(m)
  }
  btn(-w / 2 - 0.004, h * 0.27, 0.075)
  btn(-w / 2 - 0.004, h * 0.165, 0.135)
  btn(-w / 2 - 0.004, h * 0.055, 0.135)
  btn(w / 2 + 0.004, h * 0.14, 0.2)
  return { group, screen: sm, dispose: () => trash.forEach((t) => t.dispose()) }
}
