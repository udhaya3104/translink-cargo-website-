'use client'
import type { ComponentProps } from 'react'
import { Plate } from './Plate'
import { bannerPlate, coveragePlate, emptyPlate, exportPlate, footerPlate, heroPlate, importPlate } from './scenes'

const scenes = { hero: heroPlate, banner: bannerPlate, footer: footerPlate, coverage: coveragePlate, import: importPlate, export: exportPlate, empty: emptyPlate }
export type SceneName = keyof typeof scenes

/** Lets server components place a scene by name (scene definitions contain functions). */
export function ScenePlate({ scene, ...rest }: { scene: SceneName } & Omit<ComponentProps<typeof Plate>, 'def' | 'onReady'>) {
  return <Plate def={scenes[scene]} {...rest} />
}
