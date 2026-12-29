import { seeded, type Block, type StopLayout } from '../blocks'

const SIGNAL = '#e8502e'

/** The neighborhood around an empty lot. The open side faces the camera. */
function neighbors(colors: string[]): Block[] {
  const random = seeded(7)
  const blocks: Block[] = []
  const add = (x: number, z: number, w: number, d: number, h: number) => {
    const color = colors[Math.floor(random() * colors.length)]
    blocks.push({ at: [x, 0, z], size: [w, h, d], color })
    if (h > 5 && random() > 0.35)
      blocks.push({ at: [x + (random() - 0.5) * w * 0.4, h, z], size: [w * 0.45, 0.9 + random(), d * 0.4], color })
  }
  for (let row = 0; row < 4; row++) {
    for (let x = -44; x <= 40; x += 6.6) {
      const h = 2.6 + random() * (3.5 + row * 2.6)
      add(x + (random() - 0.5) * 1.2, -11 - row * 8, 4.6 + random() * 1.2, 5.4, h)
    }
  }
  for (const [x, z] of [[-14, 0], [-14.5, 7], [14.5, -3], [21.5, -3], [21.5, 4]] as const)
    add(x, z, 5.4, 5.6, 2.4 + random() * 3)
  return blocks
}

/** Low slab, corner stakes and the string line between them. */
function lot(slab: string, line: string): Block[] {
  const blocks: Block[] = [{ at: [0, 0, 0], size: [15, 0.12, 10], color: slab }]
  const [w, d] = [6.9, 4.4]
  for (const x of [-w, 0, w])
    for (const z of [-d, d]) blocks.push({ at: [x, 0.12, z], size: [0.12, 0.85, 0.12], color: line })
  for (const z of [-d, d]) blocks.push({ at: [0, 0.8, z], size: [w * 2, 0.035, 0.035], color: line })
  for (const x of [-w, w]) blocks.push({ at: [x, 0.8, 0], size: [0.035, 0.035, d * 2], color: line })
  return blocks
}

/** The first blocks: a corner of wall going up one course at a time. */
function firstBlocks(): Block[] {
  const blocks: Block[] = []
  const cells: [number, number, number][] = []
  for (let i = 0; i < 6; i++) cells.push([-2.6 + i * 1.55, 0, -2.6])
  for (let i = 1; i < 4; i++) cells.push([-2.6, 0, -2.6 + i * 1.55])
  for (let i = 0; i < 4; i++) cells.push([-2.6 + i * 1.55, 1, -2.6])
  for (let i = 1; i < 3; i++) cells.push([-2.6, 1, -2.6 + i * 1.55])
  for (let i = 0; i < 2; i++) cells.push([-2.6 + i * 1.55, 2, -2.6])
  cells.forEach(([x, course, z], i) => {
    const start = (i / cells.length) * 0.8
    blocks.push({
      at: [x, 0.12 + course * 1.02, z],
      size: [1.48, 1, 1.48],
      color: SIGNAL,
      when: [start, start + 0.2],
      via: [0, 13 + (i % 3) * 2, 0],
    })
  })
  return blocks
}

export const hero = (): StopLayout => ({
  solid: [
    ...firstBlocks(),
    ...lot('#e3d6bd', '#12203a'),
    ...neighbors(['#c3d1d3', '#d3d9d4', '#b5c8ce', '#dcdcd0']),
  ],
  lit: [],
})

/** Contact: the next empty lot, with a full pallet waiting beside it. */
export function nextLot(): StopLayout {
  const pallet: Block[] = [{ at: [1.6, 0.12, 0.6], size: [3.4, 0.16, 3.4], color: '#8a4a3c' }]
  for (let y = 0; y < 3; y++)
    for (let x = 0; x < 2; x++)
      for (let z = 0; z < 2; z++)
        pallet.push({ at: [0.82 + x * 1.55, 0.28 + y * 1.02, -0.18 + z * 1.55], size: [1.48, 1, 1.48], color: SIGNAL })
  return {
    solid: [...pallet, ...lot('#f3c6a0', '#4c2140'), ...neighbors(['#eab495', '#e2a48b', '#f1c3a0', '#d99a88'])],
    lit: [],
  }
}
