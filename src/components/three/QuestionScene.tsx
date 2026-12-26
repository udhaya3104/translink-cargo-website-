'use client'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { buildContainer } from '@/lib/three/container'
import { contactShadow } from '@/lib/three/environment'
import { buildQuestionMark, buildSpeechBubble } from '@/lib/three/question'
import Stage from './Stage'

function Props3d() {
  const root = useRef<THREE.Group>(null)
  const q = useRef<THREE.Group>(null)
  const b = useRef<THREE.Group>(null)
  const kit = useMemo(() => {
    const c = buildContainer({ length: 6.06, height: 2.59, label: '20 FT' })
    c.group.scale.setScalar(0.4)
    const s = contactShadow(2.6, 1.05, 0.42, '10,40,60')
    return { mark: buildQuestionMark(), bubble: buildSpeechBubble(), c, s }
  }, [])
  useEffect(
    () => () => {
      kit.mark.dispose()
      kit.bubble.dispose()
      kit.c.dispose()
    },
    [kit],
  )
  useFrame(({ clock, pointer }) => {
    const t = clock.elapsedTime
    if (root.current) {
      root.current.rotation.y += (pointer.x * 0.28 - root.current.rotation.y) * 0.05
      root.current.rotation.x += (-pointer.y * 0.08 - root.current.rotation.x) * 0.05
    }
    if (q.current) {
      q.current.position.y = 0.02 + Math.sin(t * 0.9) * 0.05
      q.current.rotation.y = -0.34 + Math.sin(t * 0.6) * 0.12
    }
    if (b.current) {
      b.current.position.y = 2.06 + Math.sin(t * 0.9 + 1.4) * 0.07
      b.current.rotation.z = Math.sin(t * 0.7) * 0.03
    }
  })
  return (
    <group ref={root}>
      <group ref={q}>
        <primitive object={kit.mark.group} />
      </group>
      <group ref={b} position={[1.42, 2.06, 0.15]} rotation-y={-0.28}>
        <primitive object={kit.bubble.group} />
      </group>
      <group position={[0.02, -1.62, 0]} rotation-y={-0.52}>
        <primitive object={kit.s} />
        <primitive object={kit.c.group} />
      </group>
      <directionalLight position={[5, 8, 7]} intensity={2.1} />
    </group>
  )
}

export default function QuestionScene({ active }: { active: boolean }) {
  return (
    <Stage active={active} mood="day" intensity={0.62} camera={{ position: [0.2, 0.55, 11.2], fov: 27 }}>
      <Props3d />
    </Stage>
  )
}
