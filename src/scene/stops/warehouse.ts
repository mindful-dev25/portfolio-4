import { seeded, type Block, type StopLayout } from '../blocks'

const BAYS = 12
const NEAR = 7
const BAY = 3.3
const FAR = NEAR - BAYS * BAY

/** Where the scan has reached, as a z position, for a point in the story. */
export const scanZ = (story: number) => NEAR + 1 + (FAR - NEAR - 1) * Math.min(1, Math.max(0, (story - 0.05) / 0.62))
const scannedAt = (z: number) => 0.05 + ((NEAR + 1 - z) / (NEAR + 1 - FAR)) * 0.62

/** Signal drops here. Tags scanned later wait in amber until the sync. */
export const OFFLINE = 0.3
export const SYNC = 0.76

const BOXES = ['#c79a72', '#b58463', '#d9b48c', '#a8788a', '#8f86ab']

/** Acceliot: a warehouse aisle where a scan lights up RFID tags, offline or not. */
export function warehouse(): StopLayout {
  const random = seeded(11)
  const solid: Block[] = [{ at: [0, 0, NEAR - (BAYS * BAY) / 2], size: [5.2, 0.04, BAYS * BAY], color: '#565b88' }]
  const lit: Block[] = []
  for (const side of [-1, 1]) {
    const x = side * 4
    for (let b = 0; b <= BAYS; b++)
      for (const dx of [-0.95, 0.95])
        solid.push({ at: [x + dx, 0, NEAR - b * BAY], size: [0.16, 7.4, 0.16], color: '#e8502e' })
    for (let level = 0; level < 3; level++)
      solid.push({ at: [x, 0.35 + level * 2.35, NEAR - (BAYS * BAY) / 2], size: [2.1, 0.14, BAYS * BAY], color: '#f08a5c' })
    for (let b = 0; b < BAYS; b++)
      for (let level = 0; level < 3; level++)
        for (let k = 0; k < 2; k++) {
          const z = NEAR - b * BAY - 0.9 - k * 1.5
          const y = 0.49 + level * 2.35
          const h = 1 + random() * 0.75
          solid.push({ at: [x, y, z], size: [1.7, h, 1.25], color: BOXES[Math.floor(random() * BOXES.length)] })
          const face = x - side * 0.88
          const tagY = y + h * 0.4
          const read = scannedAt(z)
          const online = read < OFFLINE
          lit.push({
            at: [face, tagY, z],
            size: [0.05, 0.34, 0.56],
            color: online ? '#62f2cf' : '#ffb03a',
            unlit: '#3a3f66',
            when: [read, read + 0.015],
          })
          if (!online) {
            const sync = SYNC + ((read - OFFLINE) / 0.4) * 0.14
            lit.push({ at: [face - side * 0.03, tagY, z], size: [0.05, 0.34, 0.56], color: '#62f2cf', when: [sync, sync + 0.04], grow: true })
          }
        }
  }
  return { solid, lit }
}
