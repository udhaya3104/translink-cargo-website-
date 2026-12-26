import * as THREE from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'

/**
 * Wet asphalt: a low-resolution planar reflection, stretched and broken up by
 * noise, over a dark base with lane lines, light pools and the glowing guide path.
 */
export function wetFloor(o: { width: number; depth: number; res: [number, number]; fog: string; density: number }) {
  const mesh = new Reflector(new THREE.PlaneGeometry(o.width, o.depth), {
    textureWidth: o.res[0],
    textureHeight: o.res[1],
    clipBias: 0.002,
    multisample: 0,
    shader: {
      name: 'WetFloor',
      uniforms: {
        color: { value: null },
        tDiffuse: { value: null },
        textureMatrix: { value: null },
        uTime: { value: 0 },
        uPath: { value: new THREE.Vector4(0, 1, 0, 0) },
        uFog: { value: new THREE.Color(o.fog) },
        uDensity: { value: o.density },
        uTint: { value: new THREE.Color('#19e5c4') },
      },
      vertexShader: /* glsl */ `
        uniform mat4 textureMatrix;
        varying vec4 vUv4;
        varying vec3 vW;
        void main() {
          vUv4 = textureMatrix * vec4(position, 1.0);
          vec4 w = modelMatrix * vec4(position, 1.0);
          vW = w.xyz;
          gl_Position = projectionMatrix * viewMatrix * w;
        }`,
      fragmentShader: /* glsl */ `
        uniform sampler2D tDiffuse;
        uniform vec3 color, uFog, uTint;
        uniform vec4 uPath; // from x, to x, intensity
        uniform float uTime, uDensity;
        varying vec4 vUv4;
        varying vec3 vW;
        float h2(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
        float ns(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
        void main() {
          vec2 p = vW.xz;
          float big = ns(p * 0.16) * 0.6 + ns(p * 0.42 + 7.0) * 0.4;
          float grain = ns(p * 9.0) * 0.6 + ns(p * 21.0) * 0.4;
          float dry = smoothstep(0.44, 0.72, big);
          vec3 V = normalize(cameraPosition - vW);
          float fres = pow(1.0 - clamp(V.y, 0.0, 1.0), 2.4);
          vec2 uv = vUv4.xy / vUv4.w;
          float dist = length(cameraPosition - vW);
          float spread = mix(0.006, 0.026, dry) * clamp(24.0 / dist, 0.4, 1.4);
          uv.x += (grain - 0.5) * 0.0035;
          vec3 r = vec3(0.0);
          float w = 0.0;
          for (int i = 0; i < 7; i++) {
            float k = float(i) - 3.0;
            float a = exp(-k * k * 0.16);
            r += texture2D(tDiffuse, uv + vec2(0.0006 * k, spread * k * 0.55)).rgb * a;
            w += a;
          }
          r = min(r / w, vec3(3.0));
          vec3 col = color * (0.55 + grain * 0.6) * (1.0 - 0.25 * dry);
          // Lane edges and dashes
          float edge = smoothstep(0.09, 0.05, abs(abs(p.y) - 4.1));
          float dash = smoothstep(0.08, 0.05, abs(p.y + 8.0)) * step(0.45, fract(p.x / 7.0));
          col += vec3(0.42, 0.5, 0.52) * (edge * 0.55 + dash * 0.4) * (0.55 + 0.45 * grain) * (1.0 - 0.4 * dry);
          col += r * mix(0.22, 0.95, fres) * mix(1.0, 0.42, dry);
          // Guide path: chevrons that run ahead of the container
          float on = smoothstep(uPath.x, uPath.x + 2.0, p.x) * (1.0 - smoothstep(uPath.y - 3.0, uPath.y, p.x)) * uPath.z;
          float az = abs(p.y);
          float ch = fract((p.x + az * 0.9) * 0.42 - uTime * 0.9);
          float chev = smoothstep(0.0, 0.1, ch) * (1.0 - smoothstep(0.16, 0.62, ch)) * (1.0 - smoothstep(0.75, 1.0, az));
          float rail = smoothstep(0.07, 0.02, abs(az - 1.45)) + 0.22 * exp(-pow((az - 1.45) * 3.0, 2.0));
          col += uTint * on * (chev * 0.42 + rail * 0.95);
          float f = 1.0 - exp(-uDensity * uDensity * dist * dist);
          gl_FragColor = vec4(mix(col, uFog, clamp(f, 0.0, 1.0)), 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    },
    color: '#0a1a26',
  })
  mesh.rotation.x = -Math.PI / 2
  // The reflection is blurred, so refreshing it every second frame is enough.
  const mirror = mesh.onBeforeRender
  let frame = 0
  mesh.onBeforeRender = (...a) => {
    if (frame++ % 2) return
    mesh.getReflectionCamera(a[2]).layers.set(0)
    mirror.apply(mesh, a)
  }
  const u = (mesh.material as THREE.ShaderMaterial).uniforms
  return { mesh, u, dispose: () => (mesh.geometry.dispose(), mesh.dispose()) }
}

/** Dusk sky: deep navy overhead, teal haze and a warm band low on the horizon. */
export function duskSky(warm = 1) {
  const geo = new THREE.SphereGeometry(170, 40, 24)
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: { uWarm: { value: warm } },
    vertexShader: `varying vec3 vD; void main() { vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      varying vec3 vD; uniform float uWarm;
      float h2(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
      float ns(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
      void main() {
        float y = max(vD.y, 0.0);
        float a = atan(vD.x, -vD.z);
        vec3 c = mix(vec3(0.018, 0.085, 0.14), vec3(0.003, 0.014, 0.034), smoothstep(0.0, 0.55, y));
        c += vec3(0.0, 0.11, 0.12) * exp(-y * 9.0) * (0.55 + 0.45 * sin(a * 1.5 + 2.2));
        float w = exp(-pow((a - 0.55) * 0.95, 2.0)) * uWarm;
        c += vec3(0.95, 0.36, 0.10) * exp(-y * 13.0) * w * 0.62;
        c += vec3(0.55, 0.12, 0.16) * exp(-pow((y - 0.13) * 7.0, 2.0)) * w * 0.12;
        float cl = ns(vec2(a * 5.0, y * 34.0)) * 0.6 + ns(vec2(a * 12.0, y * 70.0)) * 0.4;
        c += mix(vec3(0.02, 0.10, 0.13), vec3(0.55, 0.22, 0.09), w) * smoothstep(0.5, 0.85, cl) * exp(-y * 5.0) * 0.32;
        vec2 sg = vec2(a * 70.0, vD.y * 90.0);
        float st = step(0.985, h2(floor(sg))) * smoothstep(0.45, 0.0, length(fract(sg) - 0.5));
        c += vec3(0.6, 0.75, 0.8) * st * smoothstep(0.14, 0.4, y) * 0.5;
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
  const mesh = new THREE.Mesh(geo, mat)
  mesh.frustumCulled = false
  mesh.renderOrder = -10
  return { mesh, mat, dispose: () => (geo.dispose(), mat.dispose()) }
}
