'use client'
import { useFrame, useLoader, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, type RefObject } from 'react'
import * as THREE from 'three'
import { buildJourney } from '@/lib/three/journey'
import Stage, { Adaptive, warm } from './Stage'

const screens = ['/art/screen-customer.webp', '/art/screen-driver.webp']

function Journey({ progress, tier, onLive }: { progress: RefObject<number>; tier: 1 | 2; onLive: () => void }) {
  const tex = useLoader(THREE.TextureLoader, screens)
  const { gl, scene, camera, size } = useThree()
  const st = useRef({ p: -1, t: 0, frames: 0, ready: false })
  const world = useMemo(() => {
    tex.forEach((x) => {
      x.colorSpace = THREE.SRGBColorSpace
      x.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy())
    })
    gl.localClippingEnabled = true
    return buildJourney({ customer: tex[0], driver: tex[1] }, tier)
  }, [tex, gl, tier])

  useEffect(() => {
    scene.fog = world.fog
    st.current.ready = false
    let dead = false
    warm(gl, scene, camera).then(() => {
      if (!dead) st.current.ready = true
    })
    return () => {
      dead = true
      scene.fog = null
      world.dispose()
    }
  }, [scene, world, gl, camera])

  useFrame(({ pointer }, dt0) => {
    const dt = Math.min(dt0, 0.05)
    const s = st.current
    if (!s.ready) return
    s.t += dt
    const to = progress.current
    s.p = s.p < 0 ? to : s.p + (to - s.p) * (1 - Math.exp(-dt * 5.5))
    world.update({ p: s.p, t: s.t, dt, aspect: size.width / size.height, px: pointer.x, py: pointer.y, w: size.width, h: size.height }, camera as THREE.PerspectiveCamera)
    if (++s.frames === 3) onLive()
  })
  return <primitive object={world.root} />
}

export default function JourneyScene({ active, tier, onSlow, ...rest }: { active: boolean; onSlow: () => void; progress: RefObject<number>; tier: 1 | 2; onLive: () => void }) {
  return (
    <Stage active={active} mood="night" intensity={0.62} camera={{ position: [20, 3, 15], fov: 33 }} far={420} dpr={tier > 1 ? [1, 1.35] : [0.8, 1]}>
      <Journey tier={tier} {...rest} />
      <Adaptive onSlow={onSlow} />
    </Stage>
  )
}
