import type { Block, StopLayout } from '../blocks'

const UNIT = 1.25
const KIT = ['#f2ecd9', '#f08a6a', '#ffc857', '#8fd0c3']

/** Six buildings, drawn as floor plans. Each number is the height in blocks. */
const PLANS: { x: number; z: number; rows: number[][] }[] = [
  { x: -7.4, z: -6.6, rows: [[3, 3, 3], [2, 4, 2]] },
  { x: 0, z: -8.2, rows: [[4, 6, 4], [2, 2, 2]] },
  { x: 7.4, z: -6.6, rows: [[5, 5], [5, 5], [1, 1]] },
  { x: 8.6, z: 2.4, rows: [[3, 2, 1], [3, 2, 1]] },
  { x: 2.8, z: 6.4, rows: [[1, 2, 2, 1]] },
  { x: -7.8, z: 2.8, rows: [[4, 1, 4], [2, 1, 2]] },
]
export const BUILDINGS = PLANS.length

/** Atomic Jolt: six buildings put together from one shared stack of blocks. */
export function campus(): StopLayout {
  const solid: Block[] = [
    { at: [0, 0, 0], size: [25, 0.1, 22], color: '#3f7a78' },
    { at: [0, 0.1, -0.6], size: [5.4, 0.16, 5.4], color: '#cfe1d2' },
  ]
  PLANS.forEach(({ x, z, rows }, n) => {
    const start = 0.03 + (n / BUILDINGS) * 0.8
    const [w, d] = [rows[0].length * UNIT, rows.length * UNIT]
    solid.push({ at: [x, 0.1, z], size: [w + 0.9, 0.12, d + 0.9], color: '#cfe1d2' })
    // A path from the shared stack to this building.
    const length = Math.hypot(x, z + 0.6)
    solid.push({ at: [x / 2, 0.1, (z - 0.6) / 2], size: [length, 0.04, 0.7], color: '#9cc4b8', turn: -Math.atan2(z + 0.6, x) })
    const tallest = Math.max(...rows.flat())
    let i = 0
    rows.forEach((row, r) =>
      row.forEach((height, c) => {
        const px = x + (c - (row.length - 1) / 2) * UNIT
        const pz = z + (r - (rows.length - 1) / 2) * UNIT
        for (let y = 0; y < height; y++) {
          const at = start + (y / tallest) * 0.09 + (i++ % 5) * 0.006
          const color = y === height - 1 ? KIT[2] : y === 0 ? KIT[3] : y % 2 ? KIT[0] : KIT[1]
          solid.push({
            at: [px, 0.22 + y * UNIT, pz],
            size: [UNIT * 0.96, UNIT * 0.97, UNIT * 0.96],
            color,
            when: [at, at + 0.05],
            via: [-px, 5 - y * 0.6, -0.6 - pz],
            fromNothing: true,
          })
        }
      }),
    )
  })
  // The shared kit itself never runs out.
  for (let y = 0; y < 3; y++)
    for (let c = 0; c < 9 - y * 5; c++) {
      if (y === 2) break
      const cols = y ? 2 : 3
      solid.push({
        at: [((c % cols) - (cols - 1) / 2) * UNIT, 0.26 + y * UNIT, -0.6 + (Math.floor(c / cols) - (cols - 1) / 2) * UNIT],
        size: [UNIT * 0.96, UNIT * 0.97, UNIT * 0.96],
        color: KIT[(c + y) % 4],
      })
    }
  for (const [x, z] of [[-3.6, 5], [-1.2, 8], [6.6, 7.6], [-10.6, 7.4], [11, -2], [-11.2, -2.2], [-3.8, -8.6], [3.9, -8.4], [11, 8]]) {
    solid.push({ at: [x, 0.1, z], size: [0.24, 0.8, 0.24], color: '#6b4a3e' })
    solid.push({ at: [x, 0.8, z], size: [1.2, 1.4, 1.2], color: '#2f9478', turn: x })
  }
  return { solid, lit: [{ at: [0, 0.26 + UNIT * 2, -0.6], size: [0.5, 0.5, 0.5], color: '#ffe08a' }] }
}
