import * as THREE from 'three'

export type LightMood = 'day' | 'night'

/**
 * Image-based lighting generated in code: a small room of soft boxes is
 * pre-filtered with PMREM, so there is no HDR file to download.
 */
export function createEnvironment(renderer: THREE.WebGLRenderer, mood: LightMood) {
  const scene = new THREE.Scene()
  const day = mood === 'day'
  scene.background = new THREE.Color(day ? '#c9d6e2' : '#0a1c2e')
  const geo = new THREE.BoxGeometry(1, 1, 1)
  const mats: THREE.Material[] = []
  const panel = (color: string, power: number, pos: [number, number, number], size: [number, number, number]) => {
    const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power) })
    mats.push(m)
    const b = new THREE.Mesh(geo, m)
    b.position.set(...pos)
    b.scale.set(...size)
    b.lookAt(0, 0, 0)
    scene.add(b)
  }
  if (day) {
    panel('#ffffff', 7, [0, 9, 2], [9, 7, 0.1])
    panel('#ffffff', 5, [9, 4, 6], [5, 7, 0.1])
    panel('#dff2ff', 3.2, [-9, 4, 4], [4, 9, 0.1])
    panel('#fff1dc', 2.4, [4, 3, -9], [10, 4, 0.1])
    panel('#7d8a97', 0.8, [0, -8, 0], [22, 22, 0.1])
  } else {
    panel('#d9f6ff', 7, [2, 9, 3], [9, 2.2, 0.1])
    panel('#dffcff', 6, [9, 4, 5], [1.6, 7, 0.1])
    panel('#22e0c6', 3.4, [-9, 2, 4], [3, 6, 0.1])
    panel('#ffb45a', 5, [7, 1.2, -8], [6, 1.6, 0.1])
    panel('#4aa7ff', 2, [-4, 5, 9], [8, 2, 0.1])
    panel('#0c6f78', 1.2, [0, -7, 2], [18, 18, 0.1])
  }
  const pm = new THREE.PMREMGenerator(renderer)
  const rt = pm.fromScene(scene, 0.03)
  pm.dispose()
  geo.dispose()
  mats.forEach((m) => m.dispose())
  return rt
}

/** Soft contact shadow (radial or box) as a transparent plane. */
export function contactShadow(w: number, d: number, opacity = 0.55, color = '4,14,24') {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const g = c.getContext('2d')!
  g.filter = 'blur(16px)'
  g.fillStyle = `rgba(${color},1)`
  g.fillRect(46, 46, 164, 164)
  const t = new THREE.CanvasTexture(c)
  const m = new THREE.Mesh(new THREE.PlaneGeometry((w * 256) / 164, (d * 256) / 164), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity, depthWrite: false, toneMapped: false }))
  m.rotation.x = -Math.PI / 2
  return m
}
