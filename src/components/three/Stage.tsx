'use client'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import * as THREE from 'three'
import { createEnvironment, type LightMood } from '@/lib/three/environment'
import { DETAIL } from '@/lib/three/kit'

function Lights({ mood, intensity }: { mood: LightMood; intensity: number }) {
  const { gl, scene, camera } = useThree()
  useEffect(() => {
    camera.layers.enable(DETAIL)
    const rt = createEnvironment(gl, mood)
    scene.environment = rt.texture
    scene.environmentIntensity = intensity
    return () => {
      scene.environment = null
      rt.dispose()
    }
  }, [gl, scene, camera, mood, intensity])
  return null
}

/**
 * Uploads every texture and compiles every shader before the first visible
 * frame, so nothing stalls later when a new object scrolls into view.
 */
export function warm(gl: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera) {
  scene.traverse((o) => {
    const m = (o as THREE.Mesh).material
    for (const x of Array.isArray(m) ? m : m ? [m] : []) for (const v of Object.values(x)) if ((v as THREE.Texture)?.isTexture && (v as THREE.Texture).image) gl.initTexture(v as THREE.Texture)
  })
  return gl.compileAsync(scene, camera)
}

const isPhone = () => window.matchMedia('(max-width: 1023px)').matches

/**
 * Phone screens pack 2–3 pixels per point, so the desktop cap looks blurred there.
 * They get up to 2, limited by the total number of pixels to draw.
 */
function forScreen([lo, hi]: [number, number]): [number, number] {
  if (!isPhone()) return [lo, hi]
  const affordable = Math.sqrt(1.7e6 / (window.innerWidth * window.innerHeight))
  return [Math.max(1, lo), Math.max(hi, Math.min(lo < 1 ? 1.5 : 2, affordable))]
}

/**
 * Lowers the resolution step by step when the device cannot hold a smooth rate,
 * and calls `onSlow` when even the lowest one stutters for several seconds.
 */
export function Adaptive({ min = isPhone() ? 1.2 : 0.7, onSlow }: { min?: number; onSlow?: () => void }) {
  const setDpr = useThree((s) => s.setDpr)
  const gl = useThree((s) => s.gl)
  const st = useRef({ n: 0, t: 0, skip: 0.7, bad: 0 })
  useFrame((_, dt) => {
    const s = st.current
    if (dt > 1) return
    if (s.skip > 0) {
      s.skip -= dt
      return
    }
    s.n++
    s.t += dt
    if (s.t < 1.2) return
    const fps = s.n / s.t
    s.n = s.t = 0
    const now = gl.getPixelRatio()
    if (fps < 42 && now > min) {
      setDpr(Math.max(min, now * (fps < 28 ? 0.76 : 0.87)))
      s.skip = 0.4
    }
    s.bad = fps < 16 ? s.bad + 1 : 0
    if (s.bad === 3) onSlow?.()
  })
  return null
}

interface Props {
  active: boolean
  mood?: LightMood
  intensity?: number
  camera: { position: [number, number, number]; fov: number }
  children: ReactNode
  className?: string
  dpr?: [number, number]
  far?: number
}

/** Shared R3F setup: capped DPR, transparent background, rendering only while on screen. */
export default function Stage({ active, mood = 'night', intensity = 0.9, camera, children, className, dpr = [1, 1.6], far = 120 }: Props) {
  const [ratio] = useState(() => forScreen(dpr))
  return (
    <Canvas
      className={className}
      aria-hidden
      dpr={ratio}
      frameloop={active ? 'always' : 'never'}
      camera={{ ...camera, near: 0.1, far }}
      gl={{ alpha: true, antialias: true, powerPreference: 'high-performance', toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.08 }}
      style={{ touchAction: 'pan-y' }}
    >
      <Lights mood={mood} intensity={intensity} />
      {children}
    </Canvas>
  )
}
