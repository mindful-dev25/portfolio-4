import type { StopLayout, Vec3 } from '../blocks'
import { hero, nextLot } from './lot'

export interface Shot {
  /** Camera position and target at the start and end of the stop's story, relative to the stop. */
  from: { eye: Vec3; look: Vec3 }
  to: { eye: Vec3; look: Vec3 }
}

const empty = (): StopLayout => ({ solid: [], lit: [] })
const plain: Shot = { from: { eye: [12, 8, 22], look: [0, 2, 0] }, to: { eye: [8, 7, 22], look: [0, 2, 0] } }

/** Distance between stops. */
export const SPACING = 60

export const layouts: (() => StopLayout)[] = [hero, empty, empty, empty, empty, empty, nextLot]

export const shots: Shot[] = [
  { from: { eye: [13, 8.5, 25], look: [0, 3.2, 0] }, to: { eye: [9, 6, 21], look: [0, 2.6, 0] } },
  plain,
  plain,
  plain,
  plain,
  { from: { eye: [6, 14, 30], look: [0, 15, 0] }, to: { eye: [0, 18, 32], look: [0, 20, 0] } },
  { from: { eye: [-11, 9, 26], look: [0, 4.6, 0] }, to: { eye: [-7, 5, 22], look: [0, 3.6, 0] } },
]
