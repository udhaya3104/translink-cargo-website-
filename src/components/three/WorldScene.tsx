'use client'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, type RefObject } from 'react'
import type * as THREE from 'three'
import { buildWorld, type WorldKind } from '@/lib/three/world'
import Stage, { Adaptive, warm } from './Stage'

interface Props {
  kind: WorldKind
  tier: 1 | 2
  /** Document offsets where one section hands over to the next. */
  marks: RefObject<number[]>
  onLive: () => void
}

function World({ kind, tier, marks, onLive }: Props) {
  const { gl, scene, camera, size } = useThree()
  const st = useRef({ s: -1, t: 0, n: 0, px: 0, py: 0, ready: false })
  const world = useMemo(() => buildWorld(kind, tier), [kind, tier])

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

  // The canvas sits behind the page content, so the pointer is read from the window.
  useEffect(() => {
    const on = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      st.current.px = (e.clientX / window.innerWidth) * 2 - 1
      st.current.py = 1 - (e.clientY / window.innerHeight) * 2
    }
    window.addEventListener('pointermove', on, { passive: true })
    return () => window.removeEventListener('pointermove', on)
  }, [])

  useFrame((_, dt0) => {
    const dt = Math.min(dt0, 0.05)
    const s = st.current
    if (!s.ready) return
    s.t += dt
    const vh = window.innerHeight
    const y = window.scrollY + vh * 0.5
    const zone = vh * 0.42
    let to = 0
    for (const m of marks.current) to += Math.min(1, Math.max(0, (y - (m - zone)) / (zone * 2)))
    s.s = s.s < 0 ? to : s.s + (to - s.s) * (1 - Math.exp(-dt * 5))
    world.update({ s: s.s, t: s.t, dt, px: s.px, py: s.py, w: size.width, h: size.height }, camera as THREE.PerspectiveCamera)
    if (++s.n === 3) onLive()
  })
  return <primitive object={world.root} />
}

export default function WorldScene({ active, onSlow, ...rest }: Props & { active: boolean; onSlow: () => void }) {
  return (
    <Stage active={active} mood="night" intensity={0.62} camera={{ position: [20, 4, 24], fov: 33 }} far={420} dpr={rest.tier > 1 ? [1, 1.3] : [0.8, 1]}>
      <World {...rest} />
      <Adaptive onSlow={onSlow} />
    </Stage>
  )
}
