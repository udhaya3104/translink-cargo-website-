'use client'
import { useFrame, useLoader, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { buildDevice } from '@/lib/three/devices'
import Stage from './Stage'

const screens = ['/art/screen-customer.webp', '/art/screen-customer2.webp', '/art/screen-driver.webp', '/art/screen-driver2.webp']

function Phones({ show }: { show: boolean }) {
  const tex = useLoader(THREE.TextureLoader, screens)
  const { gl, size, camera } = useThree()
  const a = useRef<THREE.Group>(null)
  const b = useRef<THREE.Group>(null)
  const t = useRef(0)
  const k = useRef(0)

  const kit = useMemo(() => {
    tex.forEach((x) => {
      x.colorSpace = THREE.SRGBColorSpace
      x.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy())
    })
    return [0, 2].map((i) => {
      const d = buildDevice({ screen: tex[i], metal: i ? '#6b6259' : '#4c5a63' })
      // Second screen sits just above the first and cross-fades.
      const top = new THREE.Mesh((d.group.children.find((c) => (c as THREE.Mesh).material === d.screen) as THREE.Mesh).geometry, new THREE.MeshBasicMaterial({ map: tex[i + 1], transparent: true, opacity: 0, toneMapped: false }))
      top.position.z = 0.0465
      d.group.add(top)
      return { d, top: top.material as THREE.MeshBasicMaterial }
    })
  }, [tex, gl])
  useEffect(
    () => () => {
      kit.forEach((x) => {
        x.d.dispose()
        x.top.dispose()
      })
    },
    [kit],
  )
  useEffect(() => {
    const c = camera as THREE.PerspectiveCamera
    c.position.z = size.width / size.height < 1.02 ? 5.1 : 4.55
    c.updateProjectionMatrix()
  }, [camera, size])

  useFrame(({ pointer }, dt0) => {
    const dt = Math.min(dt0, 0.05)
    t.current += dt
    if (show) k.current = Math.min(1, k.current + dt / 1.5)
    const e = 1 - Math.pow(1 - k.current, 4)
    const T = t.current
    const put = (g: THREE.Group | null, s: 1 | -1) => {
      if (!g) return
      g.position.set(s * (0.52 + (1 - e) * 1.7), Math.sin(T * 0.8 + s) * 0.018 + (1 - e) * -0.5, s > 0 ? 0.02 : 0)
      g.rotation.set(-0.05 - pointer.y * 0.05, s * -(0.36 + (1 - e) * 1.5) + pointer.x * 0.1 + Math.sin(T * 0.5 + s) * 0.022, s * -0.085)
    }
    put(a.current, -1)
    put(b.current, 1)
    kit.forEach((x, i) => {
      const c = (T + i * 2.6) % 9
      x.top.opacity = THREE.MathUtils.smoothstep(c, 4, 4.7) * (1 - THREE.MathUtils.smoothstep(c, 8.3, 9))
    })
  })
  return (
    <>
      <group ref={a}>
        <primitive object={kit[0].d.group} />
      </group>
      <group ref={b}>
        <primitive object={kit[1].d.group} />
      </group>
      <directionalLight position={[2, 4, 5]} intensity={1.2} />
      <pointLight position={[0, -1.4, 1.6]} intensity={5} color="#19e5c4" />
      <pointLight position={[2.4, 0.2, -1.2]} intensity={14} color="#ffb060" />
    </>
  )
}

export default function PhonesScene({ active, show }: { active: boolean; show: boolean }) {
  return (
    <Stage active={active} mood="night" intensity={0.95} camera={{ position: [0, 0, 4.55], fov: 26 }}>
      <Phones show={show} />
    </Stage>
  )
}
