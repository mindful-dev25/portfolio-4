import { seeded, type Block, type StopLayout, type Vec3 } from '../blocks'

/** The line sheet has 12 products in 3 columns and 4 rows. */
export const CELLS = 12
export const cellCenter = (i: number): Vec3 => [-2.5 + (i % 3) * 2.5, 0.72, -3.9 + Math.floor(i / 3) * 2.75]

/** Each agent works through the cells in order, a few cells behind the one before it. */
export const pickAt = (i: number) => 0.04 + (i / CELLS) * 0.62
export const LAG = 0.13

const PRODUCTS = ['#e8502e', '#1f5f74', '#f4c04e', '#7b2d4b', '#f7efe0', '#3b7f63']

/** Surefront: a studio table where three agents fill in a buyer line sheet. */
export function studio(): StopLayout {
  const random = seeded(3)
  const solid: Block[] = [
    { at: [0, 0, 0], size: [21, 0.5, 14.5], color: '#a4532c' },
    { at: [0, 0.5, 0.2], size: [8.6, 0.1, 12], color: '#fff6e4' },
    { at: [-1.6, 0.6, -5.4], size: [4.6, 0.05, 0.42], color: '#2b1207' },
  ]
  for (let i = 0; i < CELLS; i++) {
    const [x, , z] = cellCenter(i)
    const start = pickAt(i)
    const color = PRODUCTS[(i * 5) % PRODUCTS.length]
    const height = 0.35 + random() * 0.6
    // Picked from the catalog tray on the right.
    solid.push({ at: [x, 0.6, z - 0.25], size: [1.6, height, 1.15], color, when: [start, start + 0.07], via: [8 - x, 3.5, -1.5 - z] })
    // Copy written under it.
    const write = start + LAG
    solid.push({ at: [x - 0.1, 0.6, z + 0.62], size: [1.4, 0.05, 0.13], color: '#2b1207', when: [write, write + 0.05], via: [0, -0.3, 0] })
    solid.push({ at: [x - 0.35, 0.6, z + 0.87], size: [0.9, 0.05, 0.13], color: '#8a5a3c', when: [write + 0.02, write + 0.07], via: [0, -0.3, 0] })
    // Price checked.
    const check = start + LAG * 2
    solid.push({ at: [x + 0.62, 0.6, z + 0.8], size: [0.34, 0.12, 0.34], color: '#1d8a6b', when: [check, check + 0.05], via: [0, -0.5, 0] })
  }
  // Catalog tray
  solid.push({ at: [7.9, 0.5, -0.6], size: [3.8, 0.2, 9.4], color: '#6d3319' })
  for (let row = 0; row < 6; row++)
    for (let col = 0; col < 2; col++)
      solid.push({ at: [7.05 + col * 1.7, 0.7, -4.5 + row * 1.56], size: [1.35, 0.4 + random() * 0.8, 1.15], color: PRODUCTS[(row * 2 + col * 3) % 6] })
  // Finished sheets
  for (let i = 0; i < 7; i++)
    solid.push({ at: [-7.6 + random() * 0.3, 0.5 + i * 0.14, -2.6 + random() * 0.3], size: [4, 0.1, 5.6], color: i % 2 ? '#fff6e4' : '#f3dfbf', turn: (random() - 0.5) * 0.16 })
  for (let i = 0; i < 6; i++)
    solid.push({ at: [-8.6 + (i % 2) * 1.9, 1.49, -4 + Math.floor(i / 2) * 1.5], size: [1.3, 0.12, 0.9], color: PRODUCTS[i] })
  return { solid, lit: [] }
}
