# Design system

Tokens live in `src/app/globals.css` (`@theme` and `:root`).

## Colour

The whole site uses one night palette: navy surfaces, turquoise highlights, amber accents. There are no white sections. The only light surfaces are the pastel booking cards, which carry the `.day` class so their text turns dark.

| Token | Value | Use |
| --- | --- | --- |
| `navy` / `midnight` / `night` | `#071d36` / `#031326` / `#04182b` | Page and section backgrounds |
| `teal` | `#008779` | Solid shapes, borders, active tabs |
| `teal-ink` | `#3ff0d4` (`#00766a` inside `.day`) | Links and small accent text |
| `turquoise` / `mint` | `#19e5c4` / `#32f5d0` | Primary buttons, heading highlights |
| `amber` / `orange` | `#ffad32` / `#ff7a24` | Light trails, heading rules |
| `panel`, `mist`, `soft-mint` | `#082539` / `#0b3048` / `#0d4a56` | Raised surfaces, hover |
| `ink` / `body` | `#f4fbfd` / `#bdd1dd` | Text |

`.panel` is the glass card used everywhere. `.on-scene`, `.shade` and `.shade-top` keep text readable when it sits directly on the moving background.

## Type

Manrope (headings, buttons) and Inter (text), both served from `src/app/fonts`. Sizes are fluid `clamp()` values; `.h-section` is the standard section heading.

## Components

- Buttons: `.btn` with `-bright`, `-teal`, `-navy`, `-ghost`, `-outline`; at least 48 px high.
- `BookButton` is the only general "Book Container" action. It is a link to `/book` that opens the selector dialog.
- `Modal` uses the native `<dialog>`; `Accordion`, `Tilt`, `Reveal` are in `components/ui`.
- `Field`, `Notice` and `SimpleForm` carry form labels, hints, errors and retries.

## Motion

| Token | Duration | Use |
| --- | --- | --- |
| `--d-micro` | 220 ms | Hover, press |
| `--d-card` | 420 ms | Cards, accordion |
| `--d-reveal` | 800 ms | Section reveal |
| `--d-cine` | 1400 ms | Hero |

GSAP ScrollTrigger drives the homepage Coverage section. Motion handles small interactions. With "reduce motion" switched on, artwork stays still, nothing sticks, and How It Works becomes a plain list.

## 3D scenes

| Scene | Where | Code |
| --- | --- | --- |
| Journey: phone → review gate → truck → warehouse, driven by scroll | How It Works (home and `/how-it-works`) | `lib/three/journey.ts`, `components/three/JourneyScene.tsx` |
| Port world: one background the camera flies through, one shot per `data-stage` section | Every page | `lib/three/world.ts`, `components/pages/World.tsx`, `worldBlocks.tsx` |
| Container viewer, phones, question mark | Home | `components/three` |

Everything is modelled in code: `truck.ts`, `container.ts`, `mini.ts` (instanced containers), `scenery.ts` (warehouse, lamps, cranes), `floor.ts` (wet asphalt, sky). To add a shot, add a section with `data-stage` and one entry in `SHOTS` in `world.ts`.

World kinds: `home`, `about` and `calm` (FAQ, downloads, legal pages, lower part of How It Works) use a fleet of containers that changes formation – brand T, lanes, orbit, helix – as listed in `FLEET`. `services`, `import`, `export` and `empty` visit the crane, warehouse and turntable. `book` and `contact` show the three service containers. Sections without `data-stage` cover the world with their own artwork, and it pauses meanwhile.

Each scene starts as a still image (`journey-*`, `world-*`). The 3D version fades in once it is loaded and warmed up, stops when off screen, and lowers its resolution by itself on slow devices. If that is not enough, the still image takes over (`Adaptive` in `Stage.tsx`).

## Moving artwork

Each scene is a still image first; a WebGL2 canvas fades in over it once the page is idle. `src/components/plate/scenes.ts` describes the layers: water, road flow, wheels, light trails, lamps, depth. Data-saver mode, missing WebGL2 and software rendering keep the still image.

## Brand icon

`components/ui/Logo.tsx` draws the folded "T" with thickness on a dark glass tile, as SVG. It tilts on hover and a light passes over it every few seconds. `src/app/icon.svg` and `apple-icon.png` are the same drawing.
