import { seeded, type Block, type StopLayout } from '../blocks'

export const HOTELS = 15
const WALLS = ['#34457c', '#45407e', '#2c5576', '#54406f', '#3a5a8c']
const SIGNS = ['#ff6a45', '#62f2cf', '#ffd07a', '#ff8fb0', '#8fc7ff']

/** Selfbook: 15 hotels on a hillside street, opening one after another. */
export function street(): StopLayout {
  const random = seeded(5)
  const solid: Block[] = [
    { at: [0, 0, 9.2], size: [60, 0.05, 4.2], color: '#0f1833' },
    { at: [0, 0, 6.5], size: [60, 0.16, 1.3], color: '#33416e' },
    { at: [0, 0, 11.9], size: [60, 0.16, 1.3], color: '#33416e' },
  ]
  const lit: Block[] = []
  for (let x = -27; x <= 27; x += 3) lit.push({ at: [x, 0.06, 9.2], size: [1.2, 0.02, 0.1], color: '#6d7bb0' })
  for (let x = -26; x <= 26; x += 6.5) {
    solid.push({ at: [x, 0.16, 6.2], size: [0.1, 2.5, 0.1], color: '#55639a' })
    lit.push({ at: [x, 2.66, 6.2], size: [0.32, 0.32, 0.32], color: '#ffe2a6' })
  }
  for (let n = 0; n < HOTELS; n++) {
    const row = Math.floor(n / 5)
    const col = n % 5
    const x = -11.6 + col * 5.8 + (row % 2) * 1.4
    const z = 3 - row * 7.4
    const base = row * 1.6
    const floors = [3, 5, 7][row] + Math.floor(random() * 2.99)
    const [w, d] = [4.5, 4.6]
    const h = floors * 1.35 + 1.5
    const color = WALLS[n % WALLS.length]
    const open = 0.03 + (n / HOTELS) * 0.82
    const lightUp = () => {
      const at = open + random() * 0.07
      return [at, at + 0.02] as [number, number]
    }
    if (base) solid.push({ at: [x, 0, z], size: [5.8, base, 7.4], color: '#1f2c55' })
    solid.push({ at: [x, base, z], size: [w, h, d], color })
    solid.push({ at: [x, base + h, z], size: [w + 0.35, 0.28, d + 0.35], color: '#6674ad' })
    solid.push({ at: [x + 0.7, base + h + 0.28, z - 0.6], size: [1.5, 0.9, 1.5], color })
    solid.push({ at: [x, base + 1.42, z + d / 2 + 0.35], size: [2, 0.12, 0.8], color: SIGNS[n % 5] })
    lit.push({ at: [x, base + 0.1, z + d / 2 + 0.02], size: [1.1, 1.15, 0.06], color: '#ffe2a6', unlit: '#1b2547', when: [open, open + 0.02] })
    lit.push({ at: [x - w / 2 - 0.22, base + h * 0.42, z + d / 2 - 0.3], size: [0.16, h * 0.42, 0.62], color: SIGNS[n % 5], unlit: '#2a3560', when: [open, open + 0.03] })
    for (let f = 0; f < floors; f++) {
      const y = base + 1.95 + f * 1.35
      for (let c = 0; c < 3; c++)
        lit.push({ at: [x - 1.4 + c * 1.4, y, z + d / 2 + 0.01], size: [0.74, 0.86, 0.05], color: random() > 0.3 ? '#ffd07a' : '#ffb25c', unlit: '#1d294f', when: random() > 0.12 ? lightUp() : [2, 3] })
      for (let c = 0; c < 2; c++)
        lit.push({ at: [x + w / 2 + 0.01, y, z - 1 + c * 2], size: [0.05, 0.86, 0.74], color: '#ffc26b', unlit: '#1d294f', when: random() > 0.25 ? lightUp() : [2, 3] })
    }
  }
  return { solid, lit }
}
