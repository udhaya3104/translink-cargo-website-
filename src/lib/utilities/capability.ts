export type Capability = { webgl: boolean; tier: 0 | 1 | 2; reason: string }
let cached: Capability | null = null

/**
 * 0 = static artwork, 1 = lightweight plates, 2 = plates and full 3D scenes.
 * Software renderers and data-saver connections stay on the static artwork.
 */
export function getCapability(): Capability {
  if (cached) return cached
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } }
  if (nav.connection?.saveData) return (cached = { webgl: false, tier: 0, reason: 'save-data' })
  const c = document.createElement('canvas')
  const gl = c.getContext('webgl2')
  if (!gl) return (cached = { webgl: false, tier: 0, reason: 'no-webgl2' })
  const ext = gl.getExtension('WEBGL_debug_renderer_info')
  const name = String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER))
  gl.getExtension('WEBGL_lose_context')?.loseContext()
  if (/swiftshader|llvmpipe|software|basic render/i.test(name)) return (cached = { webgl: false, tier: 0, reason: 'software-renderer' })
  const weak = (nav.deviceMemory ?? 8) < 3 || (nav.hardwareConcurrency ?? 8) < 4
  return (cached = { webgl: true, tier: weak ? 1 : 2, reason: name })
}

let slow = false
/** For the full-screen scenes: also answers no after one of them ran too slowly on this device. */
export const getSceneCapability = (): Capability => (slow ? { webgl: false, tier: 0, reason: 'too-slow' } : getCapability())
export const markScenesSlow = () => {
  slow = true
}
