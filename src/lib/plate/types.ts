export type Vec2 = [number, number]
export type Rect = [number, number, number, number]
export type RGB = [number, number, number]

/** An elliptical wheel, in art-space pixels. The shader un-warps it, spins it, and warps it back. */
export interface WheelDef {
  c: Vec2
  rx: number
  ry: number
}

export interface SpriteDef {
  id: string
  src: string
  /** x, y, width, height in art space */
  rect: Rect
  /** Parallax weight: 0 = locked to the horizon, 1 = closest to the camera. */
  depth?: number
  /** Transform origin in art space. Defaults to the centre of the rect. */
  pivot?: Vec2
  wheels?: WheelDef[]
  /** Projective placement (TL, TR, BR, BL) – used for device screens and doors. */
  corners?: [Vec2, Vec2, Vec2, Vec2]
  initial?: Partial<SpriteState>
}

export interface SpriteState {
  x: number
  y: number
  scale: number
  rot: number
  alpha: number
  bright: number
  /** Wheel angle in radians. */
  wheel: number
  /** Overrides `corners` when set. */
  corners: [Vec2, Vec2, Vec2, Vec2] | null
}

export interface TrailDef {
  id: string
  pts: Vec2[]
  width: Vec2
  color: RGB
  speed?: number
  /** Number of travelling light pulses along the curve. */
  pulses?: number
  /** Constant glow, 0..1 */
  base?: number
  depth?: number
  /** `normal` keeps the trail visible on white artwork. */
  blend?: 'add' | 'normal'
  /** Drawn beneath the sprite with this id. */
  below?: string
  initial?: Partial<TrailState>
}

export interface TrailState {
  reveal: number
  alpha: number
}

export interface GlowDef {
  id: string
  at: Vec2
  r: number
  color: RGB
  alpha?: number
  /** Horizontal lens streak, 0..1 */
  streak?: number
  /** Breathing amount, 0..1 */
  flicker?: number
  depth?: number
  /** Follow the transform of this sprite. */
  follow?: string
}

export interface GlowState {
  alpha: number
  scale: number
  x: number
  y: number
}

export interface PlateState {
  sprites: Record<string, SpriteState>
  trails: Record<string, TrailState>
  glows: Record<string, GlowState>
  /** Zone light levels (see PlateDef.zones). */
  zones: number[]
  /** Extra camera offset in art pixels, usually scroll driven. */
  cam: { x: number; y: number }
  /** Global speed multiplier for road / wheels. */
  drive: number
}

export interface PlateDef {
  id: string
  size: Vec2
  /** `/art/<name>` – resolves to `<name>-<width>.webp` */
  base: string
  widths: number[]
  mask?: string
  depth?: string
  /** Poster (fully composited still) */
  poster: string
  posterWidths: number[]
  /** Road flow towards a vanishing point */
  flow?: { vp: Vec2; speed: number; amount: number }
  water?: { amp: number; speed?: number }
  lights?: number
  parallax?: number
  /** Horizontal light zones, [x0, x1] in art space, at most four. */
  zones?: Vec2[]
  zoneFloor?: number
  /** Feather to transparency at the edges: left, top, right, bottom (art px). */
  fade?: [number, number, number, number]
  sprites?: SpriteDef[]
  trails?: TrailDef[]
  glows?: GlowDef[]
  /** Runs each frame; drives ambient motion by mutating the state. */
  tick?: (t: number, dt: number, s: PlateState) => void
}
