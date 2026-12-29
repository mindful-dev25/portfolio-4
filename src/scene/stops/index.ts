import type { StopLayout, Vec3 } from '../blocks'
import { campus } from './campus'
import { city } from './city'
import { hero, nextLot } from './lot'
import { street } from './street'
import { studio } from './studio'
import { warehouse } from './warehouse'

export interface Shot {
  /** Camera position and target at the start and end of the stop's story, relative to the stop. */
  from: { eye: Vec3; look: Vec3 }
  to: { eye: Vec3; look: Vec3 }
}

/** Distance between stops. */
export const SPACING = 60

export const layouts: (() => StopLayout)[] = [hero, studio, warehouse, street, campus, city, nextLot]

export const shots: Shot[] = [
  { from: { eye: [13, 8.5, 25], look: [0, 3.2, 0] }, to: { eye: [9, 6, 21], look: [0, 2.6, 0] } },
  { from: { eye: [5, 21, 22.5], look: [1.2, 0, 0] }, to: { eye: [-5, 17.5, 20], look: [0.8, 0, 0.6] } },
  { from: { eye: [0.4, 3.9, 19], look: [0, 3.1, 0] }, to: { eye: [-0.6, 3.6, 5], look: [0, 3, -14] } },
  { from: { eye: [16, 11, 39], look: [1.4, 6.6, 0] }, to: { eye: [9, 14, 38], look: [1.4, 7.4, 0] } },
  { from: { eye: [14, 18, 29], look: [1, 1.6, 0] }, to: { eye: [-8, 16, 29], look: [1, 1.6, 0] } },
  // The skill city frames itself to fit the screen: see aimAtCity in city.ts.
  { from: { eye: [0, 5, 30], look: [0, 4, 0] }, to: { eye: [0, 5, 30], look: [0, 4, 0] } },
  { from: { eye: [-11, 9, 26], look: [0, 4.6, 0] }, to: { eye: [-7, 5, 22], look: [0, 3.6, 0] } },
]
