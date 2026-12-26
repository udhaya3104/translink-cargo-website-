import type { PlateDef, RGB, Vec2 } from '@/lib/plate/types'

const TEAL: RGB = [0.1, 0.95, 0.82]
const AMBER: RGB = [1, 0.62, 0.16]
const COOL: RGB = [0.62, 0.92, 1]
const WARM: RGB = [1, 0.74, 0.36]

/** Slow hand-held camera drift shared by the cinematic plates. */
const drift = (t: number, a = 5): Vec2 => [Math.sin(t * 0.23) * a, Math.sin(t * 0.31 + 1) * a * 0.35]
/** Suspension: a slow roll plus a small, fast road buzz. */
const suspension = (t: number) => ({ y: Math.sin(t * 2.1) * 0.7 + Math.sin(t * 11.3) * 0.22 + Math.sin(t * 17.9) * 0.12, rot: Math.sin(t * 1.7) * 0.0013 })

export const heroPlate: PlateDef = {
  id: 'hero',
  size: [1536, 563],
  base: '/art/hero',
  widths: [1536, 2560],
  poster: '/art/hero-poster',
  posterWidths: [828, 1536, 2560],
  mask: '/art/hero-mask.webp',
  depth: '/art/hero-depth.webp',
  flow: { vp: [1700, 330], speed: 0.62, amount: 0.055 },
  water: { amp: 1.5, speed: 1 },
  lights: 0.75,
  parallax: 15,
  sprites: [
    { id: 'bird1', src: '/art/hero-bird1.webp', rect: [668, 28, 78, 46], depth: 0.2 },
    { id: 'bird2', src: '/art/hero-bird2.webp', rect: [578, 78, 46, 36], depth: 0.15 },
    {
      id: 'truck',
      src: '/art/hero-truck.webp',
      rect: [778, 74, 592, 398],
      depth: 0.8,
      pivot: [1080, 470],
      wheels: [
        { c: [1057, 418], rx: 20, ry: 50 },
        { c: [1164.7, 407.5], rx: 14, ry: 38 },
        { c: [1194.7, 403.8], rx: 11.5, ry: 35 },
        { c: [1308.9, 390], rx: 7.6, ry: 28.5 },
        { c: [1325.8, 389], rx: 6.6, ry: 27 },
        { c: [1341, 388], rx: 6, ry: 25 },
      ],
    },
  ],
  trails: [
    { id: 'teal', pts: [[1400, 341], [1482, 353], [1506, 380], [1440, 408], [1300, 449], [1180, 482], [1050, 520], [900, 566]], width: [5, 17], color: TEAL, speed: 0.42, pulses: 2, base: 0.06, depth: 0.7, below: 'truck' },
    { id: 'amber', pts: [[790, 402], [690, 418], [560, 440], [420, 463], [240, 488], [100, 506], [-20, 520]], width: [6, 10], color: AMBER, speed: 0.34, pulses: 1.6, base: 0.04, depth: 0.65, below: 'truck' },
  ],
  glows: [
    { id: 'lampL', at: [798, 388], r: 62, color: COOL, alpha: 0.5, streak: 0.5, follow: 'truck', depth: 0.8 },
    { id: 'lampR', at: [966, 383], r: 84, color: COOL, alpha: 0.6, streak: 0.55, follow: 'truck', depth: 0.8 },
    { id: 'sun', at: [492, 344], r: 90, color: [1, 0.5, 0.3], alpha: 0.32, flicker: 0.25, depth: 0.1 },
    { id: 'crane', at: [1283, 152], r: 34, color: WARM, alpha: 0.35, flicker: 0.5, depth: 0.3 },
  ],
  tick: (t, dt, s) => {
    const k = s.sprites.truck
    const u = suspension(t)
    k.y = u.y
    k.rot = u.rot
    k.wheel += dt * 11 * s.drive
    ;[s.cam.x, s.cam.y] = drift(t, 6)
    for (const [id, v, a] of [['bird1', 7, 0], ['bird2', 5, 2]] as const) {
      const b = s.sprites[id]
      const p = ((t * v + a * 60) % 420) / 420
      b.x = 60 - p * 420
      b.y = Math.sin(t * 0.8 + a) * 7 - p * 26
      b.rot = Math.sin(t * 1.1 + a) * 0.05
      b.alpha = Math.min(1, p * 9, (1 - p) * 7)
    }
  },
}

export const bannerPlate: PlateDef = {
  id: 'banner',
  size: [1672, 941],
  base: '/art/banner',
  widths: [1536, 2560],
  poster: '/art/banner-poster',
  posterWidths: [828, 1536, 2560],
  mask: '/art/banner-mask.webp',
  depth: '/art/banner-depth.webp',
  flow: { vp: [1850, 590], speed: 0.68, amount: 0.06 },
  water: { amp: 1.4 },
  lights: 0.6,
  parallax: 18,
  sprites: [
    {
      id: 'truck',
      src: '/art/banner-truck.webp',
      rect: [962, 264, 690, 436],
      depth: 0.8,
      pivot: [1300, 690],
      wheels: [
        { c: [1280, 626], rx: 20, ry: 54 },
        { c: [1397.6, 620], rx: 14.5, ry: 43 },
        { c: [1429.4, 617.6], rx: 12.5, ry: 41 },
        { c: [1575.3, 608], rx: 8.6, ry: 31 },
        { c: [1593, 607], rx: 8, ry: 30 },
        { c: [1612, 607], rx: 8, ry: 30 },
      ],
    },
  ],
  trails: [
    { id: 'teal', pts: [[1690, 646], [1560, 690], [1430, 736], [1300, 792], [1180, 860], [1060, 950]], width: [7, 26], color: TEAL, speed: 0.5, pulses: 1.8, base: 0.05, depth: 0.9 },
    { id: 'amberR', pts: [[1475, 735], [1390, 800], [1320, 870], [1240, 950]], width: [4, 15], color: AMBER, speed: 0.46, pulses: 1.2, base: 0.04, depth: 0.95 },
    { id: 'amberL', pts: [[975, 688], [800, 705], [600, 728], [400, 752], [200, 775], [-10, 797]], width: [7, 9], color: AMBER, speed: 0.38, pulses: 1.6, base: 0.04, depth: 0.7, below: 'truck' },
    { id: 'tealL', pts: [[975, 654], [700, 690], [400, 722], [-10, 753]], width: [5, 6], color: TEAL, speed: 0.3, pulses: 1.4, base: 0.03, depth: 0.6, below: 'truck' },
  ],
  glows: [
    { id: 'lampL', at: [986, 595], r: 105, color: WARM, alpha: 0.55, streak: 0.6, follow: 'truck', depth: 0.8 },
    { id: 'lampR', at: [1177, 583], r: 130, color: WARM, alpha: 0.6, streak: 0.6, follow: 'truck', depth: 0.8 },
    { id: 'sun', at: [957, 402], r: 190, color: [1, 0.6, 0.2], alpha: 0.42, flicker: 0.18, streak: 0.4, depth: 0.05 },
  ],
  tick: (t, dt, s) => {
    const k = s.sprites.truck
    const u = suspension(t)
    k.y = u.y * 1.5
    k.x = Math.sin(t * 0.5) * 7
    k.rot = u.rot * 1.1
    k.wheel += dt * 12 * s.drive
    ;[s.cam.x, s.cam.y] = drift(t, 7)
  },
}

export const footerPlate: PlateDef = {
  id: 'footer',
  size: [1672, 842],
  base: '/art/footer',
  widths: [1280, 2200],
  poster: '/art/footer-poster',
  posterWidths: [828, 1536, 2200],
  mask: '/art/footer-mask.webp',
  depth: '/art/footer-depth.webp',
  water: { amp: 1.9, speed: 0.8 },
  lights: 0.8,
  parallax: 9,
  trails: [
    { id: 'arc1', pts: [[660, 507], [780, 447], [950, 409], [1120, 402], [1300, 420], [1480, 465], [1610, 510]], width: [3, 4], color: TEAL, speed: 0.1, pulses: 1, base: 0.05 },
    { id: 'arc2', pts: [[1340, 396], [1480, 363], [1600, 348], [1690, 345]], width: [3, 4], color: TEAL, speed: 0.13, pulses: 1, base: 0.05 },
  ],
  glows: [{ id: 'hook', at: [1092, 612], r: 42, color: WARM, alpha: 0.3, flicker: 0.4 }],
  tick: (t, _dt, s) => {
    ;[s.cam.x, s.cam.y] = drift(t * 0.7, 4)
  },
}

export const appsPlate: PlateDef = {
  id: 'apps',
  size: [1672, 941],
  base: '/art/apps',
  widths: [1280, 2200],
  poster: '/art/apps-poster',
  posterWidths: [828, 1536, 2200],
  mask: '/art/apps-mask.webp',
  depth: '/art/apps-depth.webp',
  water: { amp: 1.2, speed: 0.7 },
  lights: 0.7,
  parallax: 16,
  trails: [
    { id: 'amberL', pts: [[385, 751], [200, 770], [90, 788], [50, 806], [110, 832], [290, 850], [440, 880]], width: [4, 9], color: AMBER, speed: 0.24, pulses: 1.4, base: 0.05, depth: 0.7 },
    { id: 'tealL', pts: [[440, 768], [260, 784], [178, 810], [205, 846], [380, 884], [620, 946]], width: [4, 16], color: TEAL, speed: 0.22, pulses: 1.3, base: 0.05, depth: 0.8 },
    { id: 'tealR', pts: [[1680, 884], [1480, 858], [1320, 830], [1130, 802]], width: [14, 5], color: TEAL, speed: 0.26, pulses: 1.3, base: 0.05, depth: 0.8 },
    { id: 'amberR', pts: [[1680, 918], [1480, 886], [1320, 850], [1140, 816]], width: [12, 4], color: AMBER, speed: 0.22, pulses: 1.2, base: 0.05, depth: 0.8 },
  ],
  tick: (t, _dt, s) => {
    ;[s.cam.x, s.cam.y] = drift(t, 6)
  },
}

/** Pin 2 (origin, upper right) → pin 1 (destination, lower left). */
export const coverageRoute: Vec2[] = [[1541, 141], [1600, 172], [1608, 206], [1550, 236], [1470, 262], [1400, 296], [1330, 326], [1306, 352], [1250, 378], [1192, 418], [1212, 452], [1300, 490], [1400, 520], [1486, 560], [1500, 604], [1436, 648], [1290, 694], [1145, 720], [1030, 752], [935, 781]]

export const coveragePlate: PlateDef = {
  id: 'coverage',
  size: [1672, 941],
  base: '/art/coverage',
  widths: [1280, 2200],
  poster: '/art/coverage-poster',
  posterWidths: [828, 1536, 2200],
  mask: '/art/coverage-mask.webp',
  depth: '/art/coverage-depth.webp',
  water: { amp: 1.7, speed: 0.9 },
  lights: 0.5,
  parallax: 16,
  sprites: [
    {
      id: 'truck',
      src: '/art/coverage-truck.webp',
      rect: [1132, 540, 322, 196],
      depth: 0.7,
      pivot: [1290, 715],
      wheels: [
        { c: [1221.5, 711.5], rx: 9.5, ry: 11.5 },
        { c: [1287.5, 694], rx: 9, ry: 11 },
        { c: [1374, 669.5], rx: 8.5, ry: 11 },
        { c: [1394, 664.5], rx: 8.5, ry: 11 },
        { c: [1414.5, 659], rx: 8.5, ry: 11 },
      ],
    },
    { id: 'pin1', src: '/art/coverage-pin1.webp', rect: [866, 598, 138, 184], depth: 0.8, pivot: [935, 780] },
    { id: 'pin2', src: '/art/coverage-pin2.webp', rect: [1503, 38, 76, 104], depth: 0.45, pivot: [1541, 139] },
  ],
  trails: [{ id: 'route', pts: coverageRoute, width: [6, 15], color: [1, 0.68, 0.14], speed: 0.2, pulses: 2.4, base: 0.3, depth: 0.6, blend: 'normal', below: 'truck' }],
  glows: [
    { id: 'ring1', at: [935, 780], r: 70, color: [1, 0.66, 0.2], alpha: 0.4, flicker: 0.4, depth: 0.8 },
    { id: 'ring2', at: [1541, 139], r: 36, color: [1, 0.66, 0.2], alpha: 0.4, flicker: 0.4, depth: 0.45 },
    { id: 'lamp', at: [1200, 706], r: 30, color: WARM, alpha: 0.45, follow: 'truck', depth: 0.7 },
  ],
  tick: (t, _dt, s) => {
    ;[s.cam.x, s.cam.y] = drift(t, 5)
    const a = s.sprites.pin1
    const b = s.sprites.pin2
    if (a.alpha > 0.98) a.y = -Math.abs(Math.sin(t * 1.3)) * 7
    if (b.alpha > 0.98) b.y = -Math.abs(Math.sin(t * 1.3 + 1.2)) * 4
  },
}

export const aboutPlate: PlateDef = {
  id: 'about',
  size: [1072, 941],
  base: '/art/about',
  widths: [1072, 1900],
  poster: '/art/about-poster',
  posterWidths: [700, 1072, 1900],
  mask: '/art/about-mask.webp',
  water: { amp: 1.6 },
  parallax: 14,
  sprites: [
    { id: 'phone', src: '/art/about-phone.webp', rect: [176, 76, 392, 562], depth: 0.65, pivot: [390, 600] },
    { id: 'screenA', src: '/art/about-screen-a.webp', rect: [212, 94, 331, 505], depth: 0.65, pivot: [390, 600], corners: [[218.5, 93.1], [423.2, 126.8], [543.2, 564.1], [320.3, 595]], initial: { alpha: 0 } },
    { id: 'screenB', src: '/art/about-screen-b.webp', rect: [212, 94, 331, 505], depth: 0.65, pivot: [390, 600], corners: [[218.5, 93.1], [423.2, 126.8], [543.2, 564.1], [320.3, 595]] },
    {
      id: 'truck',
      src: '/art/about-truck.webp',
      rect: [418, 486, 528, 316],
      depth: 0.95,
      pivot: [640, 780],
      wheels: [
        { c: [622, 747], rx: 14, ry: 28 },
        { c: [721, 723], rx: 12.5, ry: 26 },
        { c: [752, 714], rx: 11.5, ry: 25 },
        { c: [881, 666], rx: 9, ry: 23 },
        { c: [902, 659], rx: 8.5, ry: 22 },
        { c: [921, 653], rx: 8, ry: 21 },
      ],
    },
    { id: 'pin1', src: '/art/about-pin1.webp', rect: [228, 632, 82, 130], depth: 0.9, pivot: [268, 750] },
    { id: 'pin2', src: '/art/about-pin2.webp', rect: [908, 402, 60, 92], depth: 0.6, pivot: [938, 484] },
  ],
  trails: [
    { id: 'toPort', pts: [[300, 549], [190, 578], [136, 622], [146, 676], [236, 708], [360, 721], [560, 745], [780, 722], [930, 672], [1012, 600], [1004, 540], [920, 492], [760, 448], [600, 414], [512, 384], [498, 350], [540, 322]], width: [7, 5], color: [0.02, 0.76, 0.66], speed: 0.16, pulses: 2.6, base: 0.18, depth: 0.7, blend: 'normal', below: 'phone' },
    { id: 'amber', pts: [[300, 556], [204, 588], [156, 626], [164, 668], [250, 698], [372, 712]], width: [5, 5], color: AMBER, speed: 0.28, pulses: 1.2, base: 0.1, depth: 0.7, blend: 'normal', below: 'phone' },
  ],
  glows: [{ id: 'lamp', at: [560, 733], r: 40, color: WARM, alpha: 0.35, follow: 'truck', depth: 0.95 }],
  tick: (t, dt, s) => {
    ;[s.cam.x, s.cam.y] = drift(t, 3)
    const f = Math.sin(t * 0.9) * 4
    for (const id of ['phone', 'screenA', 'screenB']) s.sprites[id].rot = Math.sin(t * 0.6) * 0.006
    s.glows.lamp.alpha = 0.35
    const k = s.sprites.truck
    k.wheel += dt * 7 * s.drive
    k.rot = Math.sin(t * 1.6) * 0.0012
    if (s.sprites.pin1.alpha > 0.98) s.sprites.pin1.y = -Math.abs(f)
    if (s.sprites.pin2.alpha > 0.98) s.sprites.pin2.y = -Math.abs(Math.cos(t * 0.9) * 4)
  },
}

export const howPlate: PlateDef = {
  id: 'how',
  size: [1672, 941],
  base: '/art/how',
  widths: [1672, 2600],
  poster: '/art/how-poster',
  posterWidths: [828, 1672, 2600],
  mask: '/art/how-mask.webp',
  lights: 0.35,
  parallax: 10,
  zones: [[20, 400], [405, 780], [780, 1190], [1195, 1700]],
  zoneFloor: 0.52,
  sprites: [
    { id: 'magnifier', src: '/art/how-magnifier.webp', rect: [596, 388, 146, 140], depth: 0.75, pivot: [652, 448] },
    { id: 'plane', src: '/art/how-plane.webp', rect: [300, 304, 98, 70], depth: 0.8 },
    { id: 'driver', src: '/art/how-driver.webp', rect: [884, 258, 187.2, 319.8], depth: 0.65, pivot: [978, 566] },
    { id: 'bubble', src: '/art/how-bubble.webp', rect: [1030, 244, 140, 156], depth: 0.75, pivot: [1064, 394] },
    {
      id: 'truck',
      src: '/art/how-truck.webp',
      rect: [1200, 344, 360, 204],
      depth: 0.65,
      pivot: [1380, 520],
      wheels: [
        { c: [1355, 507], rx: 13, ry: 25 },
        { c: [1389, 502], rx: 12, ry: 24 },
        { c: [1489, 484], rx: 8, ry: 18 },
        { c: [1530, 479], rx: 7.5, ry: 17 },
      ],
    },
    { id: 'pin', src: '/art/how-pin.webp', rect: [1508, 174, 70, 86], depth: 0.6, pivot: [1542, 256] },
  ],
  trails: [
    { id: 't0', pts: [[-10, 508], [40, 488], [110, 478]], width: [6, 6], color: AMBER, speed: 0.5, pulses: 1, base: 0.1 },
    { id: 't1', pts: [[300, 490], [360, 497], [408, 516], [440, 540], [480, 552]], width: [6, 7], color: TEAL, speed: 0.5, pulses: 1.2, base: 0.2 },
    { id: 't2', pts: [[690, 548], [735, 526], [795, 528], [830, 548], [870, 560]], width: [6, 7], color: TEAL, speed: 0.5, pulses: 1.2, base: 0.2 },
    { id: 't3', pts: [[1040, 536], [1090, 507], [1150, 508], [1195, 522], [1240, 536]], width: [6, 7], color: TEAL, speed: 0.5, pulses: 1.2, base: 0.2 },
    { id: 't4', pts: [[1190, 576], [1330, 546], [1470, 514], [1580, 480], [1620, 446], [1596, 424]], width: [8, 4], color: AMBER, speed: 0.34, pulses: 1.4, base: 0.12, below: 'truck' },
  ],
  glows: [
    { id: 'pin', at: [1542, 214], r: 70, color: TEAL, alpha: 0.35, flicker: 0.35, follow: 'pin' },
    { id: 'tail', at: [1290, 494], r: 34, color: [1, 0.2, 0.1], alpha: 0.4, flicker: 0.2, follow: 'truck' },
    { id: 'tailL', at: [1225, 493], r: 34, color: [1, 0.2, 0.1], alpha: 0.4, flicker: 0.2, follow: 'truck' },
  ],
}

export const importPlate: PlateDef = {
  id: 'card-import',
  size: [481, 251],
  base: '/art/card-import',
  widths: [960, 1440],
  poster: '/art/card-import-poster',
  posterWidths: [720, 1200],
  mask: '/art/card-import-mask.webp',
  depth: '/art/card-import-depth.webp',
  water: { amp: 0.9, speed: 1 },
  parallax: 7,
  sprites: [{ id: 'load', src: '/art/card-import-load.webp', rect: [236, 8, 162, 168], depth: 0.7, pivot: [312, 10] }],
  glows: [{ id: 'lamp', at: [356, 18], r: 22, color: WARM, alpha: 0.3, flicker: 0.4 }],
  tick: (t, _dt, s) => {
    const k = s.sprites.load
    k.y = -2.5 + Math.sin(t * 0.9) * 4 * s.drive
    k.rot = Math.sin(t * 1.15) * 0.012 * s.drive
  },
}

export const exportPlate: PlateDef = {
  id: 'card-export',
  size: [480, 251],
  base: '/art/card-export',
  widths: [960, 1440],
  poster: '/art/card-export-poster',
  posterWidths: [720, 1200],
  mask: '/art/card-export-mask.webp',
  depth: '/art/card-export-depth.webp',
  lights: 0.5,
  parallax: 7,
  sprites: [
    {
      id: 'truck',
      src: '/art/card-export-truck.webp',
      rect: [192, 92, 210, 116],
      depth: 0.7,
      pivot: [290, 195],
      wheels: [
        { c: [260.5, 187.5], rx: 6.8, ry: 11.5 },
        { c: [310.5, 185.4], rx: 6.2, ry: 10.6 },
        { c: [366.7, 180.4], rx: 5.8, ry: 9.8 },
        { c: [378.9, 179.6], rx: 5.2, ry: 9.4 },
      ],
    },
  ],
  glows: [
    { id: 'lamp1', at: [316, 88], r: 22, color: WARM, alpha: 0.3, flicker: 0.3 },
    { id: 'lamp2', at: [462, 88], r: 22, color: WARM, alpha: 0.3, flicker: 0.3 },
    { id: 'door', at: [400, 110], r: 56, color: WARM, alpha: 0.12 },
    { id: 'head', at: [236, 179], r: 16, color: [1, 0.9, 0.7], alpha: 0.4, follow: 'truck' },
  ],
  tick: (t, dt, s) => {
    // Rolls out of the loading bay and eases back, wheels locked to the travel.
    const k = s.sprites.truck
    const x = -Math.sin(t * 0.55) * 7 * s.drive
    const dx = dt > 0 ? x - k.x : 0
    k.x = x
    k.y = -x * 0.17 + Math.sin(t * 5) * 0.12
    k.wheel -= dx / 9
  },
}

export const emptyPlate: PlateDef = {
  id: 'card-empty',
  size: [497, 251],
  base: '/art/card-empty',
  widths: [960, 1440],
  poster: '/art/card-empty-poster',
  posterWidths: [720, 1200],
  mask: '/art/card-empty-mask.webp',
  depth: '/art/card-empty-depth.webp',
  parallax: 7,
  sprites: [{ id: 'door', src: '/art/card-empty-door.webp', rect: [258, 68, 60, 134], depth: 0.6 }],
  glows: [{ id: 'inside', at: [372, 120], r: 74, color: [0.7, 0.85, 1], alpha: 0.1, flicker: 0.5 }],
  tick: (t, _dt, s) => {
    // Swing on the hinge at x = 318: the free edge travels in depth, so it
    // changes width and height together.
    const o = 0.5 + 0.5 * Math.sin(t * 0.8)
    const a = 1 - o * 0.42 * s.drive
    const hx = 318
    const w = 60 * a
    const g = (1 - a) * 9
    s.sprites.door.corners = [[hx - w, 68 - g], [hx, 68], [hx, 202], [hx - w, 202 + g]]
  },
}
