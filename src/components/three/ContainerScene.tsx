'use client'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, type RefObject } from 'react'
import * as THREE from 'three'
import { buildContainer, swingDoors } from '@/lib/three/container'
import { contactShadow } from '@/lib/three/environment'
import type { ContainerOption } from '@/types/container'
import Stage from './Stage'

export interface ViewerControl {
  yaw: number
  pitch: number
  doors: number
  touched: boolean
}

export const HOME = { yaw: -1.0, pitch: 0 }
const FOV = 29

/**
 * Closest camera distance (and sideways shift) that keeps the whole box in
 * frame for a given turn, so the container always fills the stage.
 */
function frame(yaw: number, len: number, h: number, aspect: number) {
  const t = Math.tan((FOV * Math.PI) / 360)
  const c = Math.cos(yaw)
  const n = Math.sin(yaw)
  const pts = [1, -1].flatMap((a) => [1.24, -1.24].map((z) => [(a * len * c) / 2 + z * n, (-a * len * n) / 2 + z * c]))
  let lo = 6
  let hi = 60
  let cx = 0
  for (let i = 0; i < 18; i++) {
    const d = (lo + hi) / 2
    let a = -Infinity
    let b = Infinity
    let ok = true
    for (const [x, z] of pts) {
      const half = (d - z) * t
      const m = half * aspect * 0.9
      a = Math.max(a, x - m)
      b = Math.min(b, x + m)
      if (half * 1.56 < h) ok = false
    }
    if (ok && a <= b) {
      hi = d
      cx = (a + b) / 2
    } else lo = d
  }
  return [hi, cx] as const
}

function radial() {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const g = c.getContext('2d')!
  const r = g.createRadialGradient(128, 128, 20, 128, 128, 128)
  r.addColorStop(0, 'rgba(255,255,255,1)')
  r.addColorStop(0.55, 'rgba(255,255,255,.92)')
  r.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = r
  g.fillRect(0, 0, 256, 256)
  return new THREE.CanvasTexture(c)
}

function Model({ option, control }: { option: ContainerOption; control: RefObject<ViewerControl> }) {
  const { camera, size } = useThree()
  const spin = useRef<THREE.Group>(null)
  const prev = useRef(option.model)
  const st = useRef({ yaw: HOME.yaw - 0.9, pitch: 0, doors: 0, morph: 1, sx: 1, sy: 1, dist: 0, cx: 0, t: 0 })

  const kit = useMemo(() => {
    const m = buildContainer({ ...option.model, label: option.label.replace(' High', '\nHIGH').toUpperCase() })
    const mirror = m.group.clone(true)
    mirror.scale.y = -1
    const sh = contactShadow(option.model.length, 2.44, 0.8, '0,6,14')
    sh.position.y = 0.012
    return { m, mirror, sh }
  }, [option])

  const floor = useMemo(() => {
    const t = radial()
    return { t, geo: new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), mat: new THREE.MeshBasicMaterial({ map: t, color: '#052337', transparent: true, opacity: 0.84, depthWrite: false }) }
  }, [])

  useEffect(() => {
    const p = prev.current
    const s = st.current
    s.sx = p.length / option.model.length
    s.sy = p.height / option.model.height
    s.morph = p === option.model ? 1 : 0
    prev.current = option.model
    return () => {
      kit.m.dispose()
    }
  }, [option, kit])

  useEffect(
    () => () => {
      floor.mat.dispose()
      floor.geo.dispose()
      floor.t.dispose()
    },
    [floor],
  )

  useFrame((_, dt0) => {
    const dt = Math.min(dt0, 0.05)
    const s = st.current
    const c = control.current
    s.t += dt
    const k = 1 - Math.exp(-dt * 6)
    const sway = c.touched ? 0 : Math.sin(s.t * 0.45) * 0.13
    s.yaw += (c.yaw + sway - s.yaw) * k * (c.touched ? 1 : 0.5)
    s.pitch += (c.pitch - s.pitch) * k
    s.doors += (c.doors - s.doors) * (1 - Math.exp(-dt * 3.2))
    s.morph = Math.min(1, s.morph + dt / 0.65)
    const e = 1 - Math.pow(1 - s.morph, 3)
    const sx = s.sx + (1 - s.sx) * e
    const sy = s.sy + (1 - s.sy) * e
    const g = spin.current
    if (g) {
      g.rotation.y = s.yaw
      g.scale.set(sx, sy, 1)
    }
    swingDoors(kit.m.group, s.doors)
    swingDoors(kit.mirror, s.doors)

    const len = option.model.length * sx
    const [want, cx] = frame(s.yaw, len, option.model.height * sy, size.width / size.height)
    const f = s.dist ? k : 1
    s.dist += (want - s.dist) * f
    s.cx += (cx - s.cx) * f
    const el = 0.075 + s.pitch
    camera.position.set(s.cx, 1.35 + Math.sin(el) * s.dist, Math.cos(el) * s.dist)
    camera.lookAt(s.cx, 1.22, 0)
  })

  return (
    <>
      <group ref={spin}>
        <primitive object={kit.mirror} />
        <mesh geometry={floor.geo} material={floor.mat} scale={[option.model.length * 1.75, 1, 12]} renderOrder={1} />
        <primitive object={kit.sh} renderOrder={2} />
        <primitive object={kit.m.group} />
      </group>
      <directionalLight position={[-3, 7, 9]} intensity={1.9} color="#e8fbff" />
      <pointLight position={[-9, 2.4, 4]} intensity={60} color="#19e5c4" />
      <pointLight position={[9, 1.4, 5]} intensity={34} color="#ffb060" />
    </>
  )
}

export default function ContainerScene({ option, control, active }: { option: ContainerOption; control: RefObject<ViewerControl>; active: boolean }) {
  return (
    <Stage active={active} mood="night" intensity={0.75} camera={{ position: [0, 3, 18], fov: FOV }}>
      <Model option={option} control={control} />
    </Stage>
  )
}
