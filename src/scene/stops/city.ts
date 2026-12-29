import type { Vector3 } from 'three'
import { blocks, towers } from '../../skills'
import { seeded, type Block, type StopLayout } from '../blocks'

/** Skill blocks come first in this stop's layout, so block n is also skill n. */
export const CITY = 5
export const BLOCK = { width: 4.2, height: 0.96, depth: 2.4 }
const STEP = 4.7
const BASE = 0.95
const FRONT = 1.4

export const towerX = (tower: number) => (tower - (towers.length - 1) / 2) * STEP
/** Towers stand at slightly different depths, like a real street. */
const DEPTHS = [0, -1.5, 0.3, -1.1, 0.2, -1.4]
export const towerZ = (tower: number) => DEPTHS[tower]
export const blockBase = (i: number) => BASE + blocks[i].level * 1.02
export const PLINTH = { height: 0.85, front: FRONT }

/** Each tower's own light tint, always pale enough for dark lettering. */
const TINTS = ['#a9cfc6', '#bccfd2', '#a3c6cf', '#c4d2bd', '#b0c8d6', '#c9cfc4']

export function city(): StopLayout {
  const random = seeded(17)
  const solid: Block[] = blocks.map((b, i) => ({
    at: [towerX(b.tower), blockBase(i), towerZ(b.tower)],
    size: [BLOCK.width, BLOCK.height, BLOCK.depth],
    color: TINTS[b.tower],
  }))
  const lit: Block[] = []
  solid.push({ at: [0, 0, 0.6], size: [31, 0.1, 7.6], color: '#6fa3a3' })
  towers.forEach((tower, t) => {
    const [x, z] = [towerX(t), towerZ(t)]
    const roof = BASE + tower.skills.length * 1.02
    solid.push({ at: [x, 0.1, z], size: [BLOCK.width + 0.2, PLINTH.height, FRONT * 2], color: '#173a44' })
    // Rooftops: each tower gets its own.
    if (t % 3 === 0) {
      solid.push({ at: [x + 1, roof, z - 0.3], size: [0.14, 1.5, 0.14], color: '#e8502e' })
      lit.push({ at: [x + 1, roof + 1.5, z - 0.3], size: [0.28, 0.28, 0.28], color: '#ffd07a' })
      solid.push({ at: [x - 0.8, roof, z - 0.2], size: [1.3, 0.5, 1.2], color: '#e9e3cf' })
    } else if (t % 3 === 1) {
      solid.push({ at: [x - 0.9, roof, z - 0.2], size: [0.9, 0.35, 0.9], color: '#6b4a3e' })
      solid.push({ at: [x - 0.9, roof + 0.35, z - 0.2], size: [1.2, 0.85, 1.2], color: '#e8502e' })
    } else {
      for (const dx of [-1.2, 0, 1.2]) solid.push({ at: [x + dx, roof, z - 0.3], size: [0.75, 0.6 + (dx + 1.2) * 0.12, 0.75], color: '#2f9478' })
    }
  })
  for (const x of [-15, 15]) {
    solid.push({ at: [x, 0.1, 2.4], size: [0.24, 0.8, 0.24], color: '#6b4a3e' })
    solid.push({ at: [x, 0.8, 2.4], size: [1.2, 1.4, 1.2], color: '#2f9478', turn: 0.5 })
  }
  // A quiet skyline behind.
  for (let row = 0; row < 2; row++)
    for (let x = -44; x <= 44; x += 5.6)
      {
      const [px, pz, h] = [x + random() * 1.6, -13 - row * 8, 3 + random() * (3 + row * 1.6)]
      solid.push({ at: [px, 0, pz], size: [4 + random(), h, 4], color: row ? '#5b8a8f' : '#4b7a81' })
      for (let y = 1.2; y < h - 0.8; y += 1.3)
        for (const dx of [-1.2, 0, 1.2])
          if (random() > 0.72) lit.push({ at: [px + dx, y, pz + 2.01], size: [0.55, 0.65, 0.05], color: '#ffd07a' })
      }
  return { solid, lit }
}

const TAN = Math.tan((34 / 2) * (Math.PI / 180))

/** Room for the whole city at once. Matches the media query in styles.css. */
export const cityFits = (width: number, height: number) => width >= 1100 && height >= 620

/** Aim at the whole city when it fits, or at one tower. `focus` is an eased tower number. */
export function aimAtCity(eye: Vector3, look: Vector3, width: number, height: number, focus: number) {
  const aspect = width / height
  const x = CITY * 60
  if (cityFits(width, height)) {
    const distance = Math.max(31 / (2 * TAN * aspect), 17.4 / (2 * TAN))
    const lift = distance * TAN * 2 * 0.25
    look.set(x, lift, FRONT)
    eye.set(x, lift + 6.5, FRONT + distance)
    return
  }
  const distance = width > height ? 10.8 / (2 * TAN) : Math.max(6.4 / (2 * TAN * aspect), 15 / (2 * TAN))
  look.set(x + towerX(focus), 3.7, FRONT)
  eye.set(x + towerX(focus) + 1.5, 7, FRONT + distance)
}
