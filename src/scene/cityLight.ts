import { blocks, chosenBlock, shownTower, skillTour, towers } from '../skills'
import { journey } from './journey'
import { CITY } from './stops/city'

/** Eased light levels for the skill city, read by the block pool, labels and camera. */
export const cityLight = {
  tower: new Float32Array(towers.length),
  block: new Float32Array(blocks.length),
  focus: 0,
  version: 0,
}

/** Advance the scroll tour and ease the lights. Returns true while something is still changing. */
export function updateCity(dt: number) {
  const away = Math.abs(journey.position - CITY)
  if (away > 0.99) return false
  const tour = Math.min(towers.length - 1, Math.floor(journey.story[CITY] * towers.length))
  const open = away < 0.04
  // Scrolling on to the next tower lets go of the visitor's choice.
  if (tour !== skillTour.get().tour) skillTour.set({ tour, pick: null, hover: null })
  skillTour.set({ open })

  const state = skillTour.get()
  const [shown, chosen] = [shownTower(state), chosenBlock(state)]
  const k = 1 - Math.exp(-dt * 9)
  let moving = false
  const ease = (list: Float32Array, i: number, to: number) => {
    const gap = to - list[i]
    if (gap === 0) return
    list[i] = Math.abs(gap) < 0.004 ? to : list[i] + gap * k
    moving = true
  }
  for (let t = 0; t < towers.length; t++) ease(cityLight.tower, t, t === shown ? 1 : 0)
  for (let b = 0; b < blocks.length; b++) ease(cityLight.block, b, b === chosen ? 1 : 0)
  const gap = shown - cityLight.focus
  if (gap !== 0) {
    cityLight.focus = Math.abs(gap) < 0.002 ? shown : cityLight.focus + gap * (1 - Math.exp(-dt * 5))
    moving = true
  }
  if (moving) cityLight.version++
  return moving
}

export const TOWER_POP = 0.18
/** How far a block steps out of its tower. */
export const popOut = (i: number) => cityLight.tower[blocks[i].tower] * TOWER_POP + cityLight.block[i] * 0.55
